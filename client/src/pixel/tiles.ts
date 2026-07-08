// Tiny Dungeon 命名 tile 索引(index = row*12 + col,12 列)。
//
// ⚠️ 以下为**临时**语义命名。精确对照见 /pixel-preview 预览页(列出全部 132 张
//    tile + 索引)。G3 地图 / G4 神庙 / G5 怪物据此按图选定后回填此表,避免瞎猜。
import { TINY_DUNGEON } from "./sheets";

/** 由列、行取 Tiny Dungeon tile 的线性索引。 */
export const td = (col: number, row: number): number => row * TINY_DUNGEON.cols + col;

/** 常用 tile 语义别名(临时,待预览页核对回填)。 */
export const TD = {
  // 地形(第一行多为地块/墙,provisional)
  floor: td(0, 0),
  wall: td(1, 0),
  // 角色/怪物/道具的具体索引待 G3+ 按预览页确定
} as const;
