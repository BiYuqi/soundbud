// S12 跟读评测 —— multipart 上传录音,故不走 client.ts 的 request()(它固定
// Content-Type: application/json 并 JSON.stringify body,与 FormData 不兼容)。
// token/抛出体约定与 client.ts 保持一致。
import type { SpeechEvaluateResponse } from "../types/api";

export type { SpeechEvaluateResponse };

export async function evaluateSpeech(audioBlob: Blob, phonemeId: number): Promise<SpeechEvaluateResponse> {
  const token = localStorage.getItem("token");
  const form = new FormData();
  form.append("audio", audioBlob, "recording.webm");
  form.append("phonemeId", String(phonemeId));
  const res = await fetch("/api/speech/evaluate", {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: form,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: { code: "UNKNOWN", message: res.statusText } }));
    throw body;
  }
  return res.json();
}
