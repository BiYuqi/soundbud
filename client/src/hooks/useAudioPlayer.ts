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

    const onCanPlay = () => {
      setIsLoading(false);
      setHasAudio(true);
      setHasError(false);
    };

    const onError = () => {
      setIsLoading(false);
      setHasError(true);
      setHasAudio(false);
    };

    audio.addEventListener("canplaythrough", onCanPlay, { once: true });
    audio.addEventListener("error", onError, { once: true });

    // Also handle case where audio loads very fast
    audio.addEventListener("loadeddata", () => {
      setIsLoading(false);
      setHasAudio(true);
    }, { once: true });

    audio.src = audioUrl;
    audio.playbackRate = speed;
    audioRef.current = audio;

    return () => {
      audio.removeEventListener("canplaythrough", onCanPlay);
      audio.removeEventListener("error", onError);
      playTokenRef.current++; // invalidate any in-flight play() tied to the outgoing audioUrl
      audio.pause();
      audio.src = "";
      audioRef.current = null;
      setIsPlaying(false);
      setHasAudio(false);
    };
  }, [audioUrl]);

  // Sync playbackRate when speed changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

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
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
  }, []);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    stopSource();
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
    if (audioRef.current) {
      setHasError(false);
      setIsLoading(true);
      audioRef.current.load();
    }
  }, []);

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
