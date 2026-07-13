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
}

export const SPEEDS = [1.0, 0.75];

// S11: 可选 onEnded —— 每次自然播放完毕(包括重播)都会触发一次,不区分首播/重播,
// 由调用方自行用 ref 边缘检测「第一次播完」这类语义(遭遇页倒计时启动即如此用)。
export function useAudioPlayer(audioUrl: string | null, onEnded?: () => void): AudioPlayerControls {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [hasAudio, setHasAudio] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [loop, setLoopState] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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

  // Stop and clean up loop timer
  const stopSource = useCallback(() => {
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

    audio.playbackRate = speedRef.current;
    audio.currentTime = 0;

    const handleEnded = () => {
      setIsPlaying(false);
      audio.removeEventListener("ended", handleEnded);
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
      setIsPlaying(true);
    }).catch(() => {
      // Autoplay blocked — user needs to interact
      setIsPlaying(false);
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
  };
}
