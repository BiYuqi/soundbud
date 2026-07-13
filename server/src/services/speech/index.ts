import { config } from "../../config.js";
import { TencentSoeEvaluator } from "./tencent-soe.js";
import { XfyunIseEvaluator } from "./xfyun-ise.js";
import type { SpeechEvaluator } from "./types.js";

export * from "./types.js";
export { mapStars } from "./stars.js";
export type { Stars } from "./stars.js";
export { generateComment } from "./comment.js";

export function getSpeechEvaluator(): SpeechEvaluator | null {
  if (config.speechProvider === "tencent" && config.tencentSecretId && config.tencentSecretKey) {
    return new TencentSoeEvaluator({ secretId: config.tencentSecretId, secretKey: config.tencentSecretKey });
  }
  if (config.speechProvider === "xfyun" && config.xfyunAppId && config.xfyunApiKey && config.xfyunApiSecret) {
    return new XfyunIseEvaluator({
      appId: config.xfyunAppId,
      apiKey: config.xfyunApiKey,
      apiSecret: config.xfyunApiSecret,
    });
  }
  return null;
}
