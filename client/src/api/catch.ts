import { updateSave } from "../storage/save-store";
import { settleCatch, settleTame } from "../services/catch-service";
import type { CatchResultRequest, CatchResultResponse, CatchTameRequest, CatchTameResponse } from "../types/api";

export async function submitCatchResult(data: CatchResultRequest): Promise<CatchResultResponse> {
  return updateSave((save) => settleCatch(save, data));
}

export async function submitTame(data: CatchTameRequest): Promise<CatchTameResponse> {
  return updateSave((save) => settleTame(save, data.phonemeId));
}
