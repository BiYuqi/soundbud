// S11 遭遇倒计时配置:预设时长 + 用户档位持久化(localStorage)。
// pub-sub 结构仿 audio/sfx.ts 的静音开关(S10),供 profile 页三选一设置响应式读取。
export const COUNTDOWN_PRESETS = { fast: 3, normal: 5, slow: 8 } as const;

export type CountdownSpeed = keyof typeof COUNTDOWN_PRESETS;

/** tier3(双胞胎怪)倒计时额外加秒数——本来就难分辨,多给点时间。 */
export const TIER3_COUNTDOWN_BONUS_SECONDS = 2;

const SPEED_KEY = "countdownSpeed";
const DEFAULT_SPEED: CountdownSpeed = "normal";
const listeners = new Set<() => void>();

function isCountdownSpeed(v: string | null): v is CountdownSpeed {
  return v === "fast" || v === "normal" || v === "slow";
}

function readSpeed(): CountdownSpeed {
  try {
    const v = localStorage.getItem(SPEED_KEY);
    return isCountdownSpeed(v) ? v : DEFAULT_SPEED;
  } catch {
    return DEFAULT_SPEED;
  }
}

let speed = readSpeed();

export function getCountdownSpeed(): CountdownSpeed {
  return speed;
}

export function setCountdownSpeed(value: CountdownSpeed) {
  speed = value;
  try {
    localStorage.setItem(SPEED_KEY, value);
  } catch {
    // ignore — 存储不可用时档位仅在本次会话内生效
  }
  listeners.forEach((fn) => fn());
}

export function subscribeCountdownSpeed(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** 给定 tier 与当前用户档位,算出该次遭遇的倒计时总秒数。 */
export function computeCountdownSeconds(tier: 1 | 2 | 3): number {
  const base = COUNTDOWN_PRESETS[getCountdownSpeed()];
  return tier === 3 ? base + TIER3_COUNTDOWN_BONUS_SECONDS : base;
}
