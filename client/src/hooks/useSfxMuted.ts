// S10 静音开关状态订阅(useSyncExternalStore 读 sfx.ts 里的单例 pub-sub)。
import { useSyncExternalStore } from "react";
import { isSfxMuted, setSfxMuted, subscribeSfxMuted } from "../audio/sfx";

export function useSfxMuted(): [boolean, (value: boolean) => void] {
  const muted = useSyncExternalStore(subscribeSfxMuted, isSfxMuted);
  return [muted, setSfxMuted];
}
