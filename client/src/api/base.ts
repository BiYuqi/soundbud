import { readSave } from "../storage/save-store";
import { getBase as computeBase } from "../services/forest-service";
import type { BaseResponse } from "../types/api";

export async function getBase(): Promise<BaseResponse> {
  return computeBase(readSave());
}
