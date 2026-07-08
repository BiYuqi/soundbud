import type { CSSProperties, ReactNode } from "react";

export interface PixelPanelProps {
  children: ReactNode;
  /** 底色调:羊皮纸(默认)/ 石板 / 木牌。 */
  tone?: "parchment" | "stone" | "wood";
  className?: string;
  style?: CSSProperties;
}

const TONE: Record<NonNullable<PixelPanelProps["tone"]>, { bg: string; border: string; text: string }> = {
  parchment: { bg: "bg-land-100", border: "#6b4423", text: "text-land-700" },
  stone: { bg: "bg-stone-200", border: "#292d38", text: "text-stone-600" },
  wood: { bg: "bg-land-400", border: "#4a2f18", text: "text-land-50" },
};

/**
 * 像素面板 —— 硬边、方角、像素描边(pixel-border,替代 canvas 手绘)。
 * 儿童友好:内边距足、字大。
 */
export function PixelPanel({ children, tone = "parchment", className, style }: PixelPanelProps) {
  const t = TONE[tone];
  return (
    <div
      className={`pixel-border ${t.bg} ${t.text} p-4${className ? ` ${className}` : ""}`}
      style={{ ["--pb" as string]: t.border, ...style }}
    >
      {children}
    </div>
  );
}
