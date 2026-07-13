// S11 倒计时档位状态订阅(useSyncExternalStore 读 game/config.ts 里的单例 pub-sub,仿 useSfxMuted.ts)。
import { useSyncExternalStore } from "react";
import {
  getCountdownSpeed,
  setCountdownSpeed,
  subscribeCountdownSpeed,
  type CountdownSpeed,
} from "../game/config";

export function useCountdownSpeed(): [CountdownSpeed, (value: CountdownSpeed) => void] {
  const speed = useSyncExternalStore(subscribeCountdownSpeed, getCountdownSpeed);
  return [speed, setCountdownSpeed];
}
