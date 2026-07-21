// S21 —— 海盗湾巡逻船的"靠岸/出海"状态,给船上乘客 + 岸上守卫的±1 联动效果用。
// 纯装饰、不连服务端:用挂载时刻(wall-clock)对齐 CSS 巡逻动画同一份时间轴算出的
// 靠岸时间窗,与 s21-boat-patrol keyframes(AmbientLayer.tsx)手动保持同步——
// 改那边的航线/靠岸时长时,这里的 DOCK_WINDOWS_SEC/TOTAL_SEC 要跟着改。
// 2026-07-21:改成环岛大巡航(见 AmbientLayer.tsx 注释),一圈总时长从 126.564s 变成
// 228.2564s,靠岸窗口(到达码头→离开码头的停靠时间段)按新时间轴重算,时长仍各 35s。
import { useEffect, useState } from "react";

const TOTAL_SEC = 228.2564;
const DOCK_WINDOWS_SEC: readonly [number, number][] = [
  [114.026, 149.026],
  [177.692, 212.692],
];

export function usePirateDockState(): boolean {
  const [epoch] = useState(() => Date.now());
  const [docked, setDocked] = useState(false);

  useEffect(() => {
    const compute = () => {
      const elapsed = ((Date.now() - epoch) / 1000) % TOTAL_SEC;
      setDocked(DOCK_WINDOWS_SEC.some(([start, end]) => elapsed >= start && elapsed < end));
    };
    compute();
    const id = window.setInterval(compute, 500);
    return () => window.clearInterval(id);
  }, [epoch]);

  return docked;
}
