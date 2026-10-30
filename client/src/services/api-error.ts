// 本地版 API 抛错格式,与原后端 `{ error: { code, message } }` 保持一致(页面里 catch 后按此读取)。
import type { ApiError } from "../types/api";

export function apiError(code: string, message: string): ApiError {
  return { error: { code, message } };
}
