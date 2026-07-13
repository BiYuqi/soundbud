// 通用像素风卡片(S12)—— 白底 + 2px 深色描边 + 硬边偏移阴影 + 小圆角。
// 纯 CSS,无图片素材;取代 v1 已删除的 Kenney `.pixel-border` 系,后续页面可直接复用。
import type { ReactNode } from "react";

export interface PixelCardProps {
  children: ReactNode;
  /** 主题色(hex)—— 传入时在卡片顶部渲染一条细色带,呼应内容所属岛屿/分类主题色。 */
  accent?: string;
  /** 追加/覆盖 className,用于控制宽度、内边距等。 */
  className?: string;
}

export function PixelCard({ children, accent, className }: PixelCardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-lg border-2 border-land-700 bg-white p-5${className ? ` ${className}` : ""}`}
      style={{ boxShadow: "4px 4px 0 0 rgba(74,47,24,0.35)" }}
    >
      {accent && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5" style={{ backgroundColor: accent }} />
      )}
      {children}
    </div>
  );
}
