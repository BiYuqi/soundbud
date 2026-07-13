// S10 全站音效引擎 —— 纯 WebAudio 合成芯片音色,零音频素材/零外部依赖。
// 版权注意:不搬运任何游戏原声,所有音色均为手写振荡器/噪声+包络合成。
// celebration-sound.ts 的单例 AudioContext 已迁入此处,原文件删除。
let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

// ─── 静音开关(localStorage 持久化 + 简单 pub-sub 供 UI 响应式读取)───
const MUTE_KEY = "sfxMuted";
const listeners = new Set<() => void>();

function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

let muted = readMuted();

export function isSfxMuted(): boolean {
  return muted;
}

export function setSfxMuted(value: boolean) {
  muted = value;
  try {
    localStorage.setItem(MUTE_KEY, value ? "1" : "0");
  } catch {
    // ignore — 存储不可用时静音状态仅在本次会话内生效
  }
  listeners.forEach((fn) => fn());
}

export function toggleSfxMuted() {
  setSfxMuted(!muted);
}

export function subscribeSfxMuted(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function run(fn: (ctx: AudioContext, now: number) => void) {
  if (muted) return;
  try {
    const ctx = getCtx();
    fn(ctx, ctx.currentTime);
  } catch {
    // 音频合成是 best-effort,失败静默忽略
  }
}

interface ToneOpts {
  type?: OscillatorType;
  duration?: number;
  gain?: number;
  endFreq?: number;
}

function playTone(ctx: AudioContext, time: number, freq: number, opts: ToneOpts = {}) {
  const { type = "triangle", duration = 0.15, gain = 0.2, endFreq } = opts;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, time);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 1), time + duration);
  }
  g.gain.setValueAtTime(0, time);
  g.gain.linearRampToValueAtTime(gain, time + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, time + duration);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(time);
  osc.stop(time + duration + 0.02);
}

interface NoiseOpts {
  duration?: number;
  gain?: number;
  filterType?: BiquadFilterType;
  filterFreq?: number;
}

function playNoise(ctx: AudioContext, time: number, opts: NoiseOpts = {}) {
  const { duration = 0.15, gain = 0.15, filterType = "highpass", filterFreq = 2000 } = opts;
  const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, time);
  g.gain.exponentialRampToValueAtTime(0.0001, time + duration);
  src.connect(filter);
  filter.connect(g);
  g.connect(ctx.destination);
  src.start(time);
  src.stop(time + duration + 0.02);
}

// ─── 音效清单 ───────────────────────────────────────────

/** 听辨选对:上行双音「叮咚」 */
function correct() {
  run((ctx, now) => {
    playTone(ctx, now, 1046.5, { type: "square", duration: 0.1, gain: 0.2 });
    playTone(ctx, now + 0.09, 1318.5, { type: "square", duration: 0.15, gain: 0.2 });
  });
}

/** 听辨选错:短促下行「噗」,柔和不刺耳 */
function wrong() {
  run((ctx, now) => {
    playTone(ctx, now, 520, { type: "triangle", duration: 0.2, gain: 0.22, endFreq: 220 });
    playNoise(ctx, now, { duration: 0.1, gain: 0.08, filterType: "lowpass", filterFreq: 800 });
  });
}

/** 捕获成功:小上行琶音 + 噪声闪光 */
function catchSuccess() {
  run((ctx, now) => {
    [660, 880, 1320].forEach((freq, i) => {
      playTone(ctx, now + i * 0.07, freq, { type: "triangle", duration: 0.16, gain: 0.22 });
    });
    playNoise(ctx, now, { duration: 0.2, gain: 0.1, filterType: "highpass", filterFreq: 3500 });
  });
}

/** 音块/奖励入账:单音高频「叮」,可连发 */
function coin() {
  run((ctx, now) => {
    playTone(ctx, now, 987.77, { type: "square", duration: 0.05, gain: 0.18 });
    playTone(ctx, now + 0.05, 1318.5, { type: "square", duration: 0.12, gain: 0.18 });
  });
}

/** 倒计时最后 3 秒:木鱼短「嗒」 */
function tick() {
  run((ctx, now) => {
    playNoise(ctx, now, { duration: 0.04, gain: 0.15, filterType: "bandpass", filterFreq: 900 });
  });
}

/** 超时怪逃走:快速下滑音「嗖」 */
function timeout() {
  run((ctx, now) => {
    playTone(ctx, now, 900, { type: "sawtooth", duration: 0.3, gain: 0.18, endFreq: 120 });
  });
}

/** 合成成功:铁砧「铛」+ ta-da 短版 */
function forgeSuccess() {
  run((ctx, now) => {
    playNoise(ctx, now, { duration: 0.08, gain: 0.2, filterType: "bandpass", filterFreq: 2500 });
    playTone(ctx, now, 1200, { type: "square", duration: 0.1, gain: 0.15 });
    [523.25, 783.99].forEach((freq, i) => {
      playTone(ctx, now + 0.1 + i * 0.09, freq, { type: "triangle", duration: 0.2, gain: 0.22 });
    });
  });
}

/** 合成失败:弹簧「啵嘤」,搞笑向不刺耳 */
function forgeFail() {
  run((ctx, now) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    const dur = 0.35;
    const points = 24;
    const curve = new Float32Array(points);
    for (let i = 0; i < points; i++) {
      const t = i / (points - 1);
      const base = 500 * Math.pow(0.15, t);
      const wobble = Math.sin(t * Math.PI * 8) * 60 * (1 - t);
      curve[i] = Math.max(base + wobble, 60);
    }
    osc.frequency.setValueCurveAtTime(curve, now, dur);
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.2, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  });
}

/** 驯服完成:温暖三和弦 */
function tameDone() {
  run((ctx, now) => {
    [523.25, 659.25, 783.99].forEach((freq) => {
      playTone(ctx, now, freq, { type: "triangle", duration: 0.45, gain: 0.14 });
    });
  });
}

/** (S14)我方攻击命中:打击「咔」+ 低频冲击 */
function hit() {
  run((ctx, now) => {
    playNoise(ctx, now, { duration: 0.05, gain: 0.2, filterType: "highpass", filterFreq: 2000 });
    playTone(ctx, now, 110, { type: "sine", duration: 0.09, gain: 0.2 });
  });
}

/** (S14)Boss 反击:低沉「咚」 */
function hurt() {
  run((ctx, now) => {
    playTone(ctx, now, 90, { type: "sine", duration: 0.22, gain: 0.22, endFreq: 55 });
  });
}

/** (S14)连击递增:correct 变体,按连击数逐级升半音 */
function combo(level: number = 1) {
  run((ctx, now) => {
    const shift = Math.pow(2, Math.min(Math.max(level, 0), 12) / 12);
    playTone(ctx, now, 1046.5 * shift, { type: "square", duration: 0.09, gain: 0.2 });
    playTone(ctx, now + 0.08, 1318.5 * shift, { type: "square", duration: 0.14, gain: 0.2 });
  });
}

/** (S14)胜利:号角式上行乐句 */
function victory() {
  run((ctx, now) => {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      playTone(ctx, now + i * 0.09, freq, { type: "square", duration: 0.18, gain: 0.16 });
    });
  });
}

/** (S14)失败:温和下行,不羞辱 */
function defeat() {
  run((ctx, now) => {
    [523.25, 415.3, 349.23].forEach((freq, i) => {
      playTone(ctx, now + i * 0.12, freq, { type: "triangle", duration: 0.2, gain: 0.14 });
    });
  });
}

/** FTUE/升档:ta-da(原 celebration-sound.ts 迁入,逻辑不变) */
function celebration() {
  run((ctx, now) => {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      playTone(ctx, now + i * 0.08, freq, { type: "triangle", duration: 0.3, gain: 0.25 });
    });
    playNoise(ctx, now, { duration: 0.25, gain: 0.12, filterType: "highpass", filterFreq: 3000 });
  });
}

/** 主要 CTA 按钮:极短「哒」 */
function click() {
  run((ctx, now) => {
    playTone(ctx, now, 1500, { type: "square", duration: 0.03, gain: 0.12 });
  });
}

export const sfx = {
  correct,
  wrong,
  catchSuccess,
  coin,
  tick,
  timeout,
  forgeSuccess,
  forgeFail,
  tameDone,
  hit,
  hurt,
  combo,
  victory,
  defeat,
  celebration,
  click,
};
