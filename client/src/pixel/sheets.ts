// 像素精灵表元数据 —— 全项目锁定 Kenney 16px 家族(见 assets/CREDITS.md)
import tinydungeonUrl from "../assets/pixel/tinydungeon/tilemap.png";
import uipackUrl from "../assets/pixel/ui/uipack.png";

/** 基准像素网格。所有 tile 均为 16×16,无间距(packed sheet)。 */
export const TILE = 16;

/** 默认整数倍放大(保持像素锐利,勿用非整数)。 */
export const DEFAULT_SCALE = 3;

export interface SheetMeta {
  /** import 后的图片 URL(Vite 打包,本地托管,非 CDN)。 */
  url: string;
  /** 单 tile 边长(px)。 */
  tile: number;
  /** 横向 tile 数(列)。 */
  cols: number;
  /** 纵向 tile 数(行)。 */
  rows: number;
}

/** Tiny Dungeon 打包表:192×176 = 12 列 × 11 行,16px 无间距。索引 = row*12 + col。 */
export const TINY_DUNGEON: SheetMeta = {
  url: tinydungeonUrl,
  tile: TILE,
  cols: 12,
  rows: 11,
};

/** Kenney UI Pack RPG 精灵表(9-slice 面板/按钮素材来源)。 */
export const UI_PACK: SheetMeta = {
  url: uipackUrl,
  tile: TILE,
  cols: 0,
  rows: 0,
};

/** index → {col,row}(行优先)。 */
export function indexToColRow(sheet: SheetMeta, index: number): { col: number; row: number } {
  return { col: index % sheet.cols, row: Math.floor(index / sheet.cols) };
}
