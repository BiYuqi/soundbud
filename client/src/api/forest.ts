import { api } from "./client";
import type { ForestResponse } from "../types/api";

export function getForest(): Promise<ForestResponse> {
  return api.get("/forest");
}
