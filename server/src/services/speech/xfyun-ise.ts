import { createHmac } from "node:crypto";
import WebSocket from "ws";
import type { SpeechEvalInput, SpeechEvalResult, SpeechEvaluator } from "./types.js";

const HOST = "ise-api.xfyun.cn";
const PATH = "/v2/open-ise";
const FRAME_BYTES = 1280; // 16k*16bit*mono*40ms，官方文档给出的分片大小
const FRAME_INTERVAL_MS = 40;
const RESULT_TIMEOUT_MS = 15000;

interface XfyunIseConfig {
  appId: string;
  apiKey: string;
  apiSecret: string;
}

function buildAuthUrl(cfg: XfyunIseConfig): string {
  const date = new Date().toUTCString(); // RFC1123
  const signatureOrigin = `host: ${HOST}\ndate: ${date}\nGET ${PATH} HTTP/1.1`;
  const signatureSha = createHmac("sha256", cfg.apiSecret).update(signatureOrigin, "utf8").digest("base64");
  const authorizationOrigin = `api_key="${cfg.apiKey}", algorithm="hmac-sha256", headers="host date request-line", signature="${signatureSha}"`;
  const authorization = Buffer.from(authorizationOrigin, "utf8").toString("base64");
  const query = new URLSearchParams({ authorization, date, host: HOST });
  return `wss://${HOST}${PATH}?${query.toString()}`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface IseResponseMessage {
  code: number;
  message: string;
  sid?: string;
  data?: { status: number; data: string };
}

/**
 * 讯飞语音评测（ISE，流式版）WebSocket adapter。
 *
 * 官方文档核对情况（核对自 https://www.xfyun.cn/doc/Ise/IseAPI.html）：
 * - 鉴权 URL 签名（HMAC-SHA256 over host/date/request-line）：文档明确给出。
 * - 首帧 business 参数（sub/ent/category/cmd/aue/auf/ttp_skip/text/tte/rstcd）与三段式帧结构
 *   （status 0 参数帧 / status 1 音频帧 aus:2 / status 2 结束帧 aus:4）：文档明确给出。
 * - 响应帧 `data.data` 为 base64 编码的 XML 结果，`<word total_score="..">` 携带整体分、
 *   `<syll serr_msg=".." syll_accent="..">` 携带音节级别对错标记：文档明确给出（英文单词评测示例）。
 *
 * 已知未验证 / best-effort 猜测点（务必在有真实 key 后回归测试并按实测响应调整）：
 * 1. `auf: "audio/L16;rate=16000"` 要求 16k/16bit/mono 原始 PCM，但浏览器 MediaRecorder 录制的是
 *    webm/opus 容器，两者不匹配。该问题已在上游解决：`routes/speech.ts` 在调用 evaluate() 之前会先用
 *    `transcodeToPcm16kMono()`（server/src/services/speech/transcode.ts，spawn 系统 ffmpeg，
 *    stdin/stdout pipe，不落盘）把音频转成 16k mono 16bit raw PCM，因此这里收到的 input.audio 分片
 *    确实就是 L16/16000 PCM，与 auf 声明的格式一致，与腾讯 SOE adapter 同类问题的处理方式相同。
 * 2. 响应 XML 的完整外层包裹标签（如是否有 `<xml_result>` 根节点）本次抓取的文档摘要未给出完整原始样例，
 *    这里用宽松正则直接从解码后的整段 XML 文本里提取 `total_score`/`serr_msg` 属性，不依赖具体嵌套结构，
 *    以降低对外层标签猜错的风险；但仍建议拿到真实 key 后打印一次原始响应核对字段名。
 * 3. phonemeScore 用 syll 级别 `serr_msg` 统计正确率作为代理指标（0 视为无错误），文档未给出该场景下
 *    直接的数值化音素分字段，这是本实现的推断，不是文档确认字段。
 * 4. 帧发送节奏按 1280B/40ms 顺序发送（非并发），未做真正的实时音频节拍模拟，只是简单节流。
 */
export class XfyunIseEvaluator implements SpeechEvaluator {
  constructor(private readonly cfg: XfyunIseConfig) {}

  async evaluate(input: SpeechEvalInput): Promise<SpeechEvalResult> {
    const url = buildAuthUrl({ apiKey: this.cfg.apiKey, apiSecret: this.cfg.apiSecret, appId: this.cfg.appId });

    return new Promise<SpeechEvalResult>((resolve, reject) => {
      const ws = new WebSocket(url);
      let xmlChunks = "";
      let settled = false;
      const timeout = setTimeout(() => {
        if (!settled) {
          settled = true;
          ws.close();
          reject(new Error("XfyunISE timed out waiting for result"));
        }
      }, RESULT_TIMEOUT_MS);

      const finish = (fn: () => void): void => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        try {
          ws.close();
        } catch {
          // ignore
        }
        fn();
      };

      ws.on("open", () => {
        void (async () => {
          try {
            // 首帧：仅携带业务参数，不含音频
            const text = `﻿[word]\n${input.refText}`;
            ws.send(
              JSON.stringify({
                common: { app_id: this.cfg.appId },
                business: {
                  sub: "ise",
                  ent: "en_vip",
                  category: "read_word",
                  cmd: "ssb",
                  aue: "raw",
                  auf: "audio/L16;rate=16000",
                  ttp_skip: true,
                  text,
                  tte: "utf-8",
                  rstcd: "utf8",
                },
                data: { status: 0, data: "" },
              })
            );

            // 音频分片帧
            for (let offset = 0; offset < input.audio.length; offset += FRAME_BYTES) {
              const chunk = input.audio.subarray(offset, offset + FRAME_BYTES);
              ws.send(
                JSON.stringify({
                  business: { cmd: "auw", aus: 2 },
                  data: { status: 1, data: chunk.toString("base64") },
                })
              );
              await sleep(FRAME_INTERVAL_MS);
            }

            // 结束帧
            ws.send(
              JSON.stringify({
                business: { cmd: "auw", aus: 4 },
                data: { status: 2, data: "" },
              })
            );
          } catch (err) {
            finish(() => reject(err instanceof Error ? err : new Error(String(err))));
          }
        })();
      });

      ws.on("message", (raw: WebSocket.RawData) => {
        try {
          const msg = JSON.parse(raw.toString()) as IseResponseMessage;
          if (msg.code !== 0) {
            finish(() => reject(new Error(`XfyunISE error ${msg.code}: ${msg.message}`)));
            return;
          }
          if (msg.data?.data) {
            xmlChunks += msg.data.data;
          }
          if (msg.data?.status === 2) {
            finish(() => {
              try {
                resolve(parseIseXml(xmlChunks));
              } catch (err) {
                reject(err instanceof Error ? err : new Error(String(err)));
              }
            });
          }
        } catch (err) {
          finish(() => reject(err instanceof Error ? err : new Error(String(err))));
        }
      });

      ws.on("error", (err) => {
        finish(() => reject(err));
      });

      ws.on("close", (code, reason) => {
        finish(() => reject(new Error(`XfyunISE websocket closed before result: ${code} ${reason.toString()}`)));
      });
    });
  }
}

function parseIseXml(base64Xml: string): SpeechEvalResult {
  const xml = Buffer.from(base64Xml, "base64").toString("utf8");

  const totalScoreMatch = xml.match(/total_score="([\d.]+)"/);
  const overall = totalScoreMatch ? Number(totalScoreMatch[1]) : 0;

  const serrMatches = [...xml.matchAll(/serr_msg="(\d+)"/g)];
  let phonemeScore: number | undefined;
  if (serrMatches.length > 0) {
    const correct = serrMatches.filter((m) => m[1] === "0").length;
    phonemeScore = (correct / serrMatches.length) * 100;
  }

  return { overall, phonemeScore };
}
