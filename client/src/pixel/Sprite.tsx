import type { CSSProperties } from "react";
import { DEFAULT_SCALE, indexToColRow, type SheetMeta } from "./sheets";

export interface SpriteProps {
  /** 精灵表(TINY_DUNGEON 等)。 */
  sheet: SheetMeta;
  /** 表内列(0-based)。与 index 二选一。 */
  col?: number;
  /** 表内行(0-based)。 */
  row?: number;
  /** 表内线性索引(= row*cols + col),提供后覆盖 col/row。 */
  index?: number;
  /** 整数倍放大(默认 3)。非整数会破坏像素锐利,勿用。 */
  scale?: number;
  /** 无障碍描述;为纯装饰时留空即可(role=presentation)。 */
  alt?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * 渲染精灵表中的**单个** tile —— 用 background-position 裁切,`image-rendering: pixelated`。
 * 这是全项目像素图元的唯一入口:地图 tile / 角色 / 发音怪 / 图标都走它,不用裸 canvas 手绘。
 */
export function Sprite({
  sheet,
  col = 0,
  row = 0,
  index,
  scale = DEFAULT_SCALE,
  alt,
  className,
  style,
}: SpriteProps) {
  const pos = index != null ? indexToColRow(sheet, index) : { col, row };
  const size = sheet.tile * scale;

  return (
    <div
      role={alt ? "img" : "presentation"}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className={`pixelated shrink-0${className ? ` ${className}` : ""}`}
      style={{
        width: size,
        height: size,
        backgroundImage: `url(${sheet.url})`,
        backgroundRepeat: "no-repeat",
        // 表整体同比放大,再定位到目标 tile
        backgroundSize: `${sheet.cols * sheet.tile * scale}px ${sheet.rows * sheet.tile * scale}px`,
        backgroundPosition: `${-pos.col * sheet.tile * scale}px ${-pos.row * sheet.tile * scale}px`,
        ...style,
      }}
    />
  );
}
