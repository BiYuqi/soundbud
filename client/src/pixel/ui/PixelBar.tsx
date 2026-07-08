import type { CSSProperties } from "react";
import { motion } from "framer-motion";

type BarKind = "hp" | "xp" | "crystal";

export interface PixelBarProps {
  value: number;
  max: number;
  kind?: BarKind;
  /** 显示 "value/max" 文字。 */
  showLabel?: boolean;
  /** 条高(px),默认 16。 */
  height?: number;
  className?: string;
  style?: CSSProperties;
}

const FILL: Record<BarKind, { color: string; track: string }> = {
  hp: { color: "#e5484d", track: "#4a2f18" },
  xp: { color: "#34b3f1", track: "#1c3a4a" },
  crystal: { color: "#35c9a3", track: "#0c2e27" },
};

/**
 * 像素血条/经验条 —— 硬边、像素描边,填充变化用 framer-motion 平滑过渡(战斗掉血/加经验)。
 */
export function PixelBar({ value, max, kind = "hp", showLabel = false, height = 16, className, style }: PixelBarProps) {
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const f = FILL[kind];
  return (
    <div
      className={`pixel-border relative overflow-hidden${className ? ` ${className}` : ""}`}
      style={{ ["--pb" as string]: "#292d38", background: f.track, height, ...style }}
    >
      <motion.div
        className="h-full"
        style={{ background: f.color }}
        initial={false}
        animate={{ width: `${pct * 100}%` }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
      />
      {showLabel && (
        <span
          className="font-pixel absolute inset-0 flex items-center justify-center text-white"
          style={{ fontSize: Math.max(8, height - 6), textShadow: "1px 1px 0 #000" }}
        >
          {Math.round(value)}/{max}
        </span>
      )}
    </div>
  );
}
