import { api } from "./client";
import type {
  BaseResponse,
  ForgeRequest,
  ForgeResponse,
  MoveBuildRequest,
  MoveBuildResponse,
  RecallBuildResponse,
  DeliverOrderResponse,
} from "../types/api";

export function getBase(): Promise<BaseResponse> {
  return api.get("/base");
}

export function forge(data: ForgeRequest): Promise<ForgeResponse> {
  return api.post("/base/forge", data);
}

export function moveBuild(buildId: number, data: MoveBuildRequest): Promise<MoveBuildResponse> {
  return api.patch(`/base/builds/${buildId}`, data);
}

export function recallBuild(buildId: number): Promise<RecallBuildResponse> {
  return api.delete(`/base/builds/${buildId}`);
}

export function deliverOrder(): Promise<DeliverOrderResponse> {
  return api.post("/base/order/deliver");
}
