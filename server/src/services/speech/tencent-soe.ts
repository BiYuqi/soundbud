import { createHash, createHmac, randomUUID } from "node:crypto";
import type { SpeechEvalInput, SpeechEvalResult, SpeechEvaluator } from "./types.js";

const HOST = "soe.tencentcloudapi.com";
const SERVICE = "soe";
const VERSION = "2018-07-24";
// NOTE (best-effort guess): SOE 的官方示例多以 ap-guangzhou 演示，文档未在本次抓取范围内
// 明确写出该字段是否对 soe 服务强制生效；TC3 签名的公共头部要求携带 X-TC-Region，故此处
// 沿用该值。若用户实际开通区域不同，需要用户在填 key 时确认/调整。
const REGION = "ap-guangzhou";

interface TencentSoeConfig {
  secretId: string;
  secretKey: string;
}

/**
 * 腾讯云 API 3.0 通用签名算法 TC3-HMAC-SHA256。
 * 算法本身是腾讯云所有产品共用的公共文档（非 SOE 专属），逐步核对官方文档字段实现：
 * https://cloud.tencent.com/document/api/213/30654
 */
function hmac(key: Buffer | string, msg: string): Buffer {
  return createHmac("sha256", key).update(msg, "utf8").digest();
}

function sha256Hex(msg: string): string {
  return createHash("sha256").update(msg, "utf8").digest("hex");
}

function tc3Sign(params: {
  secretId: string;
  secretKey: string;
  action: string;
  payload: string;
  timestamp: number;
}): { authorization: string; timestamp: number } {
  const { secretId, secretKey, action, payload, timestamp } = params;
  const date = new Date(timestamp * 1000).toISOString().slice(0, 10); // UTC YYYY-MM-DD

  // 1. CanonicalRequest
  const httpRequestMethod = "POST";
  const canonicalUri = "/";
  const canonicalQueryString = "";
  const canonicalHeaders = `content-type:application/json\nhost:${HOST}\nx-tc-action:${action.toLowerCase()}\n`;
  const signedHeaders = "content-type;host;x-tc-action";
  const hashedRequestPayload = sha256Hex(payload);
  const canonicalRequest = [
    httpRequestMethod,
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    signedHeaders,
    hashedRequestPayload,
  ].join("\n");

  // 2. StringToSign
  const algorithm = "TC3-HMAC-SHA256";
  const credentialScope = `${date}/${SERVICE}/tc3_request`;
  const hashedCanonicalRequest = sha256Hex(canonicalRequest);
  const stringToSign = [algorithm, String(timestamp), credentialScope, hashedCanonicalRequest].join("\n");

  // 3. Sign
  const secretDate = hmac(`TC3${secretKey}`, date);
  const secretService = hmac(secretDate, SERVICE);
  const secretSigning = hmac(secretService, "tc3_request");
  const signature = hmac(secretSigning, stringToSign).toString("hex");

  // 4. Authorization header
  const authorization = `${algorithm} Credential=${secretId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return { authorization, timestamp };
}

async function callSoeAction<T>(
  cfg: TencentSoeConfig,
  action: string,
  body: Record<string, unknown>
): Promise<T> {
  const payload = JSON.stringify(body);
  const timestamp = Math.floor(Date.now() / 1000);
  const { authorization } = tc3Sign({
    secretId: cfg.secretId,
    secretKey: cfg.secretKey,
    action,
    payload,
    timestamp,
  });

  const response = await fetch(`https://${HOST}/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Host: HOST,
      "X-TC-Action": action,
      "X-TC-Version": VERSION,
      "X-TC-Timestamp": String(timestamp),
      "X-TC-Region": REGION,
      Authorization: authorization,
    },
    body: payload,
  });

  const json = (await response.json()) as {
    Response?: { Error?: { Code: string; Message: string } } & T;
  };

  if (!response.ok || json.Response?.Error) {
    const err = json.Response?.Error;
    throw new Error(`TencentSOE ${action} failed: ${err?.Code ?? response.status} ${err?.Message ?? ""}`);
  }

  return json.Response as T;
}

interface WordPhoneInfo {
  PhoneName?: string;
  PronAccuracy?: number;
}

interface WordRsp {
  Word?: string;
  PhoneInfos?: WordPhoneInfo[];
}

interface TransmitOralProcessWithInitResponse {
  SessionId: string;
  RequestId: string;
  PronAccuracy?: number;
  PronFluency?: number;
  PronCompletion?: number;
  SuggestedScore?: number;
  Words?: WordRsp[];
  Status?: string;
}

/**
 * 腾讯云智聆口语评测（SOE 基础版）。
 *
 * 官方文档核对情况：
 * - InitOralProcess / TransmitOralProcess 字段：核对自
 *   https://cloud.tencent.com/document/product/884/19319 和
 *   https://cloud.tencent.com/document/product/884/19318
 * - 短音频一次性评测改用 TransmitOralProcessWithInit（Init+Transmit 合一，非流式场景官方推荐用法），
 *   核对自 https://cloud.tencent.com/document/product/884/32605（"常用实践"）。
 * - TC3-HMAC-SHA256 签名算法核对自 https://cloud.tencent.com/document/api/213/30654（腾讯云通用签名文档，非 SOE 专属）。
 *
 * 已知未验证 / best-effort 猜测点（务必在有真实 key 后回归测试）：
 * 1. VoiceFileType 只在文档中确认支持 raw(1)/wav(2)/mp3(3)/speex(4)，浏览器 MediaRecorder 产出的
 *    webm/opus 不在该枚举内。该问题已在上游解决：`routes/speech.ts` 在调用 evaluate() 之前会先用
 *    `transcodeToPcm16kMono()`（server/src/services/speech/transcode.ts，spawn 系统 ffmpeg，
 *    stdin/stdout pipe，不落盘）把音频转成 16k mono 16bit raw PCM，因此这里 input.audio 已经是
 *    真正的 raw(1)/pcm，VoiceFileType=1 + VoiceEncodeType=1 与实际数据格式一致。
 * 2. X-TC-Region 固定写死 ap-guangzhou，未在文档中找到 SOE 服务的强制区域要求，需要用户确认实际
 *    开通的区域是否一致。
 * 3. ScoreCoeff/EvalMode/ServerType 取用文档给出的取值范围内的合理默认值（评分严格度 2.0、
 *    单词评测模式 EvalMode=0、英文 ServerType=0），非文档给出的"推荐默认值"，可按实测效果调整。
 */
export class TencentSoeEvaluator implements SpeechEvaluator {
  constructor(private readonly cfg: TencentSoeConfig) {}

  async evaluate(input: SpeechEvalInput): Promise<SpeechEvalResult> {
    const sessionId = randomUUID();

    const response = await callSoeAction<TransmitOralProcessWithInitResponse>(
      this.cfg,
      "TransmitOralProcessWithInit",
      {
        SessionId: sessionId,
        RefText: input.refText,
        WorkMode: 1, // 非流式一次性评测
        EvalMode: 0, // 单词/字符评测模式
        ServerType: 0, // 英文
        ScoreCoeff: 2.0,
        SeqId: 1,
        IsEnd: 1,
        VoiceFileType: 1, // raw — 见上方已知缺口说明
        VoiceEncodeType: 1, // pcm
        UserVoiceData: input.audio.toString("base64"),
      }
    );

    const overall = response.SuggestedScore ?? response.PronAccuracy ?? 0;

    // 从 Words[0].PhoneInfos 里取音素级平均分作为 phonemeScore（目标音标对应第一个例词的首个/整体音素表现）。
    const phoneInfos = response.Words?.[0]?.PhoneInfos ?? [];
    const phoneScores = phoneInfos
      .map((p) => p.PronAccuracy)
      .filter((s): s is number => typeof s === "number" && s >= 0);
    const phonemeScore =
      phoneScores.length > 0
        ? phoneScores.reduce((sum, s) => sum + s, 0) / phoneScores.length
        : undefined;

    return { overall, phonemeScore };
  }
}
