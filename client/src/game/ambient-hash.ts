// S21 —— 确定性哈希工具。氛围效果(下雨/彩虹)的"随机性"一律由日期/小时派生,
// 禁止 Math.random(同一天同一小时,所有用户看到的雨窗完全一致,可复现)。
function hashString(input: string): number {
  let h = 2166136261; // FNV-1a 32-bit offset basis
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export type DayPhase = "dawn" | "day" | "dusk" | "night";

/** 按本地小时分四档:晨(5-8)/昼(8-18)/暮(18-20)/夜(20-5)。 */
export function dayPhaseFor(date: Date): DayPhase {
  const h = date.getHours();
  if (h >= 5 && h < 8) return "dawn";
  if (h >= 8 && h < 18) return "day";
  if (h >= 18 && h < 20) return "dusk";
  return "night";
}

const RAIN_HIT_RATE = 0.2; // ~20% 命中率
const RAIN_DURATION_SEC = 45;
const RAINBOW_DURATION_SEC = 20;

interface RainWindow {
  active: boolean;
  /** 雨窗在该小时内的起始分钟(0-59)。 */
  startMinute: number;
}

/** hash(YYYY-MM-DD-小时) 判定该小时是否有雨,以及雨窗起始分钟(同一 hash 派生,无二次随机源)。 */
function rainWindowFor(date: Date): RainWindow {
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}-${date.getHours()}`;
  const h = hashString(key);
  const active = h % 100 < RAIN_HIT_RATE * 100;
  const startMinute = (h >>> 8) % 60;
  return { active, startMinute };
}

/** 当前这一刻是否正在下雨。 */
export function isRainingAt(date: Date): boolean {
  const window = rainWindowFor(date);
  if (!window.active) return false;
  const minuteOfHour = date.getMinutes() + date.getSeconds() / 60;
  const endMinute = window.startMinute + RAIN_DURATION_SEC / 60;
  return minuteOfHour >= window.startMinute && minuteOfHour < endMinute;
}

/** 雨停后是否仍在彩虹展示窗口内(雨窗结束后 20s)。 */
export function isRainbowAt(date: Date): boolean {
  const window = rainWindowFor(date);
  if (!window.active) return false;
  const minuteOfHour = date.getMinutes() + date.getSeconds() / 60;
  const rainEndMinute = window.startMinute + RAIN_DURATION_SEC / 60;
  const rainbowEndMinute = rainEndMinute + RAINBOW_DURATION_SEC / 60;
  return minuteOfHour >= rainEndMinute && minuteOfHour < rainbowEndMinute;
}
