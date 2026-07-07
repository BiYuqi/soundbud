import { useState, useRef, useCallback, useEffect } from "react";
import { getAudioContext } from "../audio/AudioContext";

const bufferCache = new Map<string, AudioBuffer>();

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
}

const SPEEDS = [1.0, 0.75];

export function useAudioPlayer(audioUrl: string | null): AudioPlayerControls {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [loop, setLoop] = useState(false);

  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);

  // Load and decode audio
  const loadBuffer = useCallback(async () => {
    if (!audioUrl) return null;

    // Check cache first
    const cached = bufferCache.get(audioUrl);
    if (cached) return cached;

    setIsLoading(true);
    try {
      const ctx = getAudioContext();
      const response = await fetch(audioUrl);
      if (!response.ok) throw new Error(`Failed to fetch audio: ${response.status}`);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      bufferCache.set(audioUrl, audioBuffer);
      return audioBuffer;
    } catch {
      // Audio file not available — graceful degradation
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [audioUrl]);

  // Preload buffer when URL changes
  useEffect(() => {
    let cancelled = false;

    async function preload() {
      const buffer = await loadBuffer();
      if (!cancelled) {
        bufferRef.current = buffer;
      }
    }

    preload();
    return () => {
      cancelled = true;
    };
  }, [loadBuffer]);

  // Stop current source
  const stopSource = useCallback(() => {
    if (sourceRef.current) {
      try {
        sourceRef.current.stop();
      } catch {
        // Already stopped — ignore
      }
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const play = useCallback(() => {
    const buffer = bufferRef.current;
    if (!buffer) return;

    stopSource();

    const ctx = getAudioContext();
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = speed;
    source.loop = loop;
    source.connect(ctx.destination);

    source.onended = () => {
      if (sourceRef.current === source) {
        sourceRef.current = null;
        setIsPlaying(false);
      }
    };

    sourceRef.current = source;
    source.start(0);
    setIsPlaying(true);
  }, [speed, loop, stopSource]);

  const pause = useCallback(() => {
    stopSource();
  }, [stopSource]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSource();
    };
  }, [stopSource]);

  const hasAudio = bufferRef.current !== null;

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
  };
}

export { SPEEDS };
