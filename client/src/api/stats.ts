import { api } from "./client";
import type { StatsResponse } from "../types/api";

export function getStats(): Promise<StatsResponse> {
  return api.get("/stats");
}
