import { spawn } from "node:child_process";
import { createRequire } from "node:module";

// ffmpeg-static 是纯 CJS 包，其 .d.ts 按 ESM 语法写（`export default`）在本项目的
// nodenext + verbatimModuleSyntax 组合下会解析成模块命名空间类型而非 string，
// 直接 `import ffmpegPath from "ffmpeg-static"` 编译不过；改走 createRequire 拿运行时真实值并手动断言类型。
const require = createRequire(import.meta.url);
const ffmpegPath = require("ffmpeg-static") as string | null;

/** webm/opus(浏览器 MediaRecorder 产物) → 16kHz mono 16-bit signed little-endian raw PCM，
 *  两家评测服务商（腾讯 SOE VoiceEncodeType=pcm、讯飞 ISE auf=audio/L16;rate=16000）都吃这个格式。
 *  全程走 stdin/stdout pipe，不落盘，符合"录音即评即弃"隐私铁律。
 *  ffmpeg 二进制随 `ffmpeg-static` npm 包一起安装（预编译静态二进制，随 node_modules 搬到任何机器都能跑），
 *  不依赖宿主机手动装系统 ffmpeg；仅在极少数没有预编译产物的平台（如 Alpine/musl 容器）需要退回系统安装。 */
export async function transcodeToPcm16kMono(input: Buffer): Promise<Buffer> {
  if (!ffmpegPath) {
    throw new Error("ffmpeg-static: no prebuilt ffmpeg binary for this platform");
  }
  return new Promise((resolve, reject) => {
    const ff = spawn(ffmpegPath, [
      "-hide_banner",
      "-loglevel", "error",
      "-i", "pipe:0",
      "-ar", "16000",
      "-ac", "1",
      "-f", "s16le",
      "pipe:1",
    ]);

    const outChunks: Buffer[] = [];
    const errChunks: Buffer[] = [];

    ff.stdout.on("data", (chunk: Buffer) => outChunks.push(chunk));
    ff.stderr.on("data", (chunk: Buffer) => errChunks.push(chunk));
    ff.stdin.on("error", () => {
      // ffmpeg 可能在读完输入前就因参数错误退出，这里吞掉 EPIPE，交由 close 事件统一报错
    });
    ff.on("error", (err) => reject(err)); // 常见于 ffmpeg 二进制未安装 / 不在 PATH
    ff.on("close", (code) => {
      if (code === 0) {
        resolve(Buffer.concat(outChunks));
      } else {
        reject(new Error(`ffmpeg exited with code ${code}: ${Buffer.concat(errChunks).toString("utf8").slice(0, 500)}`));
      }
    });

    ff.stdin.write(input);
    ff.stdin.end();
  });
}
