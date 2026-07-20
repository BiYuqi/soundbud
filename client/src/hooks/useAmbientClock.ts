// S21 —— 氛围层状态时钟:日夜档位 + 下雨/彩虹判定,每 15s 重新按当前时间计算一次
// (确定性推导,见 game/ambient-hash.ts,不引入任何运行时随机源)。
import { useEffect, useState } from "react";
import { dayPhaseFor, isRainbowAt, isRainingAt, type DayPhase } from "../game/ambient-hash";

export interface AmbientClockState {
  phase: DayPhase;
  raining: boolean;
  rainbow: boolean;
}

const TICK_MS = 15_000;

function computeState(date: Date): AmbientClockState {
  return { phase: dayPhaseFor(date), raining: isRainingAt(date), rainbow: isRainbowAt(date) };
}

export function useAmbientClock(): AmbientClockState {
  const [state, setState] = useState<AmbientClockState>(() => computeState(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => setState(computeState(new Date())), TICK_MS);
    return () => window.clearInterval(id);
  }, []);

  return state;
}
