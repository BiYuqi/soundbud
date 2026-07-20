// S21 —— 海盗湾巡逻船的"靠岸/出海"状态,给船上乘客 + 岸上守卫的±1 联动效果用。
// 纯装饰、不连服务端:用挂载时刻(wall-clock)对齐 CSS 巡逻动画同一份时间轴算出的
// 靠岸时间窗,与 s21-boat-patrol keyframes(AmbientLayer.tsx)手动保持同步——
// 改那边的航线/靠岸时长时,这里的 DOCK_WINDOWS_SEC/TOTAL_SEC 要跟着改。
import { useEffect, useState } from "react";

const TOTAL_SEC = 111.436;
const DOCK_WINDOWS_SEC: readonly [number, number][] = [
  [8.179, 43.179],
  [68.256, 103.256],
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
