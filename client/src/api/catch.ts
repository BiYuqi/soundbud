import { api } from "./client";
import type { CatchResultRequest, CatchResultResponse, CatchTameRequest, CatchTameResponse } from "../types/api";

export function submitCatchResult(data: CatchResultRequest): Promise<CatchResultResponse> {
  return api.post("/catch/result", data);
}

export function submitTame(data: CatchTameRequest): Promise<CatchTameResponse> {
  return api.post("/catch/tame", data);
}
