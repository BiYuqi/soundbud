// S12 跟读录音 —— 封装 MediaRecorder 生命周期 + 停止后自动送评。
// 状态机:idle → requesting →(recording → 自动/手动 stop)→ evaluating → result | degraded
//        请求权限被拒绝/浏览器不支持 → mic-denied(降级:无录音可比,仅文案+跳过按钮)。
import { useCallback, useEffect, useRef, useState } from "react";
import { evaluateSpeech, type SpeechEvaluateResponse } from "../api/speech";

const MAX_RECORD_MS = 8000;

export type SpeechRecordingPhase =
  | "idle"
  | "requesting"
  | "recording"
  | "evaluating"
  | "result"
  | "degraded"
  | "mic-denied";

export interface UseSpeechRecordingResult {
  phase: SpeechRecordingPhase;
  /** 自己录音的可播放 URL(录音完成后才有值,组件卸载/retry 时自动 revoke)。 */
  recordedUrl: string | null;
  result: SpeechEvaluateResponse | null;
  start: () => void;
  stop: () => void;
  /** 丢弃本次录音,回到 idle 重新来一遍。 */
  retry: () => void;
}

export function useSpeechRecording(phonemeId: number): UseSpeechRecordingResult {
  const [phase, setPhase] = useState<SpeechRecordingPhase>("idle");
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [result, setResult] = useState<SpeechEvaluateResponse | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const stopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const urlRef = useRef<string | null>(null);
  const mountedRef = useRef(true);

  const cleanupStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const clearStopTimer = useCallback(() => {
    if (stopTimerRef.current) {
      clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearStopTimer();
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }
      cleanupStream();
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
        urlRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const evaluate = useCallback(
    async (blob: Blob) => {
      setPhase("evaluating");
      try {
        const res = await evaluateSpeech(blob, phonemeId);
        if (!mountedRef.current) return;
        setResult(res);
        setPhase(res.available ? "result" : "degraded");
      } catch {
        if (!mountedRef.current) return;
        setResult(null);
        setPhase("degraded");
      }
    },
    [phonemeId],
  );

  const stop = useCallback(() => {
    clearStopTimer();
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === "inactive") return;
    recorder.stop();
  }, [clearStopTimer]);

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setPhase("mic-denied");
      return;
    }
    setPhase("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        clearStopTimer();
        cleanupStream();
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        const url = URL.createObjectURL(blob);
        urlRef.current = url;
        if (!mountedRef.current) return;
        setRecordedUrl(url);
        evaluate(blob);
      };

      recorder.start();
      setPhase("recording");
      stopTimerRef.current = setTimeout(stop, MAX_RECORD_MS);
    } catch {
      cleanupStream();
      if (mountedRef.current) setPhase("mic-denied");
    }
  }, [cleanupStream, clearStopTimer, evaluate, stop]);

  const retry = useCallback(() => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setRecordedUrl(null);
    setResult(null);
    setPhase("idle");
  }, []);

  return { phase, recordedUrl, result, start, stop, retry };
}
