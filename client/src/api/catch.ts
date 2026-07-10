import { api } from "./client";
import type { CatchResultRequest, CatchResultResponse } from "../types/api";

export function submitCatchResult(data: CatchResultRequest): Promise<CatchResultResponse> {
  return api.post("/catch/result", data);
}
