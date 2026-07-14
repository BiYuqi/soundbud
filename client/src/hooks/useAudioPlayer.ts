import { useState, useRef, useCallback, useEffect } from "react";

export interface AudioPlayerControls {
  play: () => void;
  pause: () => void;
  isPlaying: boolean;
  speed: number;
  setSpeed: (speed: number) => void;
  loop: boolean;
  setLoop: (loop: boolean) => void;
  isLoading: boolean;
  hasAudio: boolean;
  hasError: boolean;
  retry: () => void;
  /** 浏览器自动播放策略拦截了这次 play() 请求(不是加载/解码失败,音频本身没问题,只是这次调用
      不被判定为"用户直接触发")。调用方应据此给一个醒目的"点这里听"提示,而不是静默卡住——
      海盗湾战斗页每回合自动播放,踩到这个策略的概率比其它页面高得多。真人点击触发的 play()
      不受此策略影响,会正常播放成功。 */
  autoplayBlocked: boolean;
}

export const SPEEDS = [1.0, 0.75];

// S11: 可选 onEnded —— 每次自然播放完毕(包括重播)都会触发一次,不区分首播/重播,
// 由调用方自行用 ref 边缘检测「第一次播完」这类语义(遭遇页倒计时启动即如此用)。
export function useAudioPlayer(audioUrl: string | null, onEnded?: () => void): AudioPlayerControls {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [hasAudio, setHasAudio] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [loop, setLoopState] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // S14 fix: bumped every time a new play/stop "takes over" the audio element. Any in-flight
  // play() promise or `ended` handler captured from a stale takeover checks this before touching
  // state, so a superseded call (e.g. auto-play effect + a hand click landing back-to-back) can't
  // clobber the state a newer call already set — this is what caused the "audio randomly pauses"
  // bug (a stale .catch() from an aborted play() was silently overwriting isPlaying).
  const playTokenRef = useRef(0);
  const loopRef = useRef(loop);
  loopRef.current = loop;
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const onEndedRef = useRef(onEnded);
  onEndedRef.current = onEnded;

  // canplaythrough/error/loadeddata 都是 { once: true } 一次性监听——原来只在"创建 Audio
  // 元素"这条效果里绑一次,retry() 靠 audioRef.current.load() 触发同一个元素重新加载时,
  // 上一轮的一次性监听早就在第一次触发后被浏览器自动摘掉了,没人再接得住重新加载的结果,
  // isLoading 会卡在 true 上出不来。抽成可重复调用的绑定函数,创建时和 retry() 时都调用同一份,
  // detachRef 保证重复绑定不会叠加出重复监听器/定时器。
  const detachLoadListenersRef = useRef<(() => void) | null>(null);

  const attachLoadListeners = useCallback((audio: HTMLAudioElement) => {
    detachLoadListenersRef.current?.();

    // 加载超时兜底:极少数情况下网络请求会挂起,既不触发 error 也不触发
    // loadeddata/canplaythrough(不是标准规范保证的行为,但真实遇到过——用户反馈战斗页
    // "声音突然卡住,点重听图标也没反应",排查发现 hasAudio 在这种情况下会卡在 false 上
    // 永远出不来:soundButton 按钮原来靠 `disabled={!hasAudio}` 挡住,卡在 false 就等于
    // 永久 disabled,点了没反应,而且没有任何报错——正对上用户描述的"卡住+点了没反应+控制台
    // 没报错"三条。8s 内三个信号(成功/失败/够快加载完)一个都没等到,就主动判定为失败,
    // 好歹给出一个"加载失败,点击重试"的可操作出口,不要无限静默等下去。
    const timeoutId = setTimeout(() => {
      setIsLoading(false);
      setHasError(true);
    }, 8000);

    const onCanPlay = () => {
      clearTimeout(timeoutId);
      setIsLoading(false);
      setHasAudio(true);
      setHasError(false);
    };

    const onError = () => {
      clearTimeout(timeoutId);
      setIsLoading(false);
      setHasError(true);
      setHasAudio(false);
    };

    // Also handle case where audio loads very fast
    const onLoadedData = () => {
      clearTimeout(timeoutId);
      setIsLoading(false);
      setHasAudio(true);
    };

    audio.addEventListener("canplaythrough", onCanPlay, { once: true });
    audio.addEventListener("error", onError, { once: true });
    audio.addEventListener("loadeddata", onLoadedData, { once: true });

    detachLoadListenersRef.current = () => {
      clearTimeout(timeoutId);
      audio.removeEventListener("canplaythrough", onCanPlay);
      audio.removeEventListener("error", onError);
      audio.removeEventListener("loadeddata", onLoadedData);
      detachLoadListenersRef.current = null;
    };
  }, []);

  // Create audio element and load
  useEffect(() => {
    if (!audioUrl) {
      setHasAudio(false);
      return;
    }

    setIsLoading(true);
    setHasError(false);
    setHasAudio(false);

    const audio = new Audio();
    audio.preload = "auto";
    attachLoadListeners(audio);

    audio.src = audioUrl;
    audio.playbackRate = speed;
    audioRef.current = audio;

    return () => {
      detachLoadListenersRef.current?.();
      playTokenRef.current++; // invalidate any in-flight play() tied to the outgoing audioUrl
      audio.pause();
      audio.src = "";
      audioRef.current = null;
      setIsPlaying(false);
      setHasAudio(false);
    };
  }, [audioUrl, attachLoadListeners]);

  // Sync playbackRate when speed changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  // 用户反馈"声音播完了,但倒计时没启动,点重听也没用"——排查(window.__audioDebug 实测数据 +
  // Playwright 复现:孩子在音频播放中途反复点重听按钮,taps=2 时命中)确认根因:原来每次 play()
  // 都新挂一个 { once:true } 的 ended 监听器,旧的如果在自然播完前就被下一次 play()/pause()
  // 打断,不会被摘除,会一直挂在同一个 audio 元素上——虽然靠 playTokenRef 兜底不会让陈旧监听器
  // 误触发 onEnded,但这种"允许同一元素上堆叠多个陈旧一次性监听器,靠事后 token 比对过滤"的
  // 设计本身就不稳,不同监听器的派发顺序/时机没有强保证。改成显式只保留"当前唯一有效"的一个
  // ended 监听器:每次真正中断播放(stopSource,无论是被新一轮 play() 调用还是外部 pause()
  // 触发)时立刻摘掉上一个监听器,而不是放任它留到"反正 token 不对会被过滤"。
  const endedHandlerRef = useRef<{ audio: HTMLAudioElement; handler: () => void } | null>(null);

  // Stop and clean up loop timer. Also bumps playTokenRef so any play() call currently "in
  // flight" (its audio.play() promise not yet settled) becomes stale — its .then()/.catch()
  // will see a mismatched token and skip touching state instead of clobbering whatever the
  // newer call already set.
  const stopSource = useCallback(() => {
    playTokenRef.current++;
    if (loopTimerRef.current) {
      clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    }
    if (audioRef.current) {
      if (endedHandlerRef.current && endedHandlerRef.current.audio === audioRef.current) {
        audioRef.current.removeEventListener("ended", endedHandlerRef.current.handler);
        endedHandlerRef.current = null;
      }
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
  }, []);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    stopSource(); // 顺带摘掉上一个(如果还没触发过)ended 监听器,见上方 endedHandlerRef 注释
    const token = playTokenRef.current;
    setAutoplayBlocked(false); // 这次调用(不管自动触发还是手动点击)先清掉上一次的拦截提示

    audio.playbackRate = speedRef.current;
    audio.currentTime = 0;

    const handleEnded = () => {
      if (playTokenRef.current !== token) return;
      setIsPlaying(false);
      onEndedRef.current?.();

      if (loopRef.current) {
        loopTimerRef.current = setTimeout(() => {
          loopTimerRef.current = null;
          play();
        }, 1500);
      }
    };

    endedHandlerRef.current = { audio, handler: handleEnded };
    audio.addEventListener("ended", handleEnded, { once: true });

    audio.play().then(() => {
      if (playTokenRef.current !== token) return;
      setIsPlaying(true);
    }).catch((err) => {
      if (playTokenRef.current !== token) return;
      // AbortError = this play() request was interrupted by a newer pause()/play() call (e.g.
      // the per-round auto-play effect firing right as the child taps the replay button) — the
      // newer call already owns playback state, so this is not a real playback failure and must
      // not stomp isPlaying/hasError. Any other error still degrades to "not playing" as before.
      if (err instanceof DOMException && err.name === "AbortError") return;
      setIsPlaying(false);
      // NotAllowedError = 浏览器自动播放策略拦截(这次 play() 没被判定为用户直接触发),
      // 不是加载/解码失败,单独标记出来,调用方可以给"点这里听"这类提示,而不是当成播放失败。
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        setAutoplayBlocked(true);
      }
    });
  }, [stopSource]);

  const pause = useCallback(() => {
    stopSource();
  }, [stopSource]);

  const setLoop = useCallback((l: boolean) => {
    setLoopState(l);
  }, []);

  const retry = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    setHasError(false);
    setIsLoading(true);
    // load() 触发同一个 <audio> 元素重新拉取当前 src——上一轮的一次性监听已经在首次触发时
    // 被摘掉了(见 attachLoadListeners 上方注释),这里必须重新绑一遍,否则这次重新加载的结果
    // 没有任何监听器能接住,isLoading 会再次卡死在 true。
    attachLoadListeners(audio);
    audio.load();
  }, [attachLoadListeners]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSource();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
    };
  }, [stopSource]);

  return {
    play,
    pause,
    isPlaying,
    speed,
    setSpeed,
    loop,
    setLoop,
    isLoading,
    hasAudio,
    hasError,
    retry,
    autoplayBlocked,
  };
}
