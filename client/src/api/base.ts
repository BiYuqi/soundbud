import { api } from "./client";
import type { BaseResponse } from "../types/api";

export function getBase(): Promise<BaseResponse> {
  return api.get("/base");
}
