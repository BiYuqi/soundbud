import type { CSSProperties } from "react";
import { DEFAULT_SCALE, TINY_DUNGEON, type SheetMeta } from "./sheets";
import { Sprite } from "./Sprite";

/** 一格:tile 索引;`null`/`-1` 表示空格(透明,不渲染)。 */
export type TileCell = number | null;

export interface TileGridProps {
  /** 二维 tile 索引数组(行优先)。每格是 sheet 内线性索引。 */
  tiles: TileCell[][];
  /** 使用的精灵表(默认 Tiny Dungeon)。 */
  sheet?: SheetMeta;
  scale?: number;
  className?: string;
  style?: CSSProperties;
  /** 点击回调(建造/地图交互用),给出格坐标。 */
  onCellClick?: (x: number, y: number) => void;
  /** 逐格叠加内容(如神庙高亮、角色小人),返回节点则覆盖在该格之上。 */
  renderOverlay?: (x: number, y: number) => React.ReactNode;
}

/**
 * 网格地图渲染 —— 接受 tile 二维数组,拼成像素场景。
 * G3 大陆地图 / G7 据点建造共用。纯 DOM 精灵图,无 canvas。
 */
export function TileGrid({
  tiles,
  sheet = TINY_DUNGEON,
  scale = DEFAULT_SCALE,
  className,
  style,
  onCellClick,
  renderOverlay,
}: TileGridProps) {
  const cell = sheet.tile * scale;
  const cols = tiles[0]?.length ?? 0;
  const rows = tiles.length;

  return (
    <div
      className={`pixelated relative${className ? ` ${className}` : ""}`}
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, ${cell}px)`,
        gridTemplateRows: `repeat(${rows}, ${cell}px)`,
        width: cols * cell,
        height: rows * cell,
        ...style,
      }}
    >
      {tiles.flatMap((rowArr, y) =>
        rowArr.map((idx, x) => {
          const overlay = renderOverlay?.(x, y);
          const interactive = !!onCellClick;
          return (
            <div
              key={`${x}-${y}`}
              className="relative"
              style={{ width: cell, height: cell, cursor: interactive ? "pointer" : undefined }}
              onClick={interactive ? () => onCellClick!(x, y) : undefined}
            >
              {idx != null && idx >= 0 && <Sprite sheet={sheet} index={idx} scale={scale} />}
              {overlay}
            </div>
          );
        }),
      )}
    </div>
  );
}
