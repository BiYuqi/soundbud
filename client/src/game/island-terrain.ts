// 群岛地形共用工具 —— 从 /map-sample(已验收美术基准)抽出的手写掩码 + 四邻 autotile 算法。
// 每座岛各自提供一份 MASK('G'=陆地,'.'=海),本模块只负责把掩码转成可渲染的格子列表。
// Tilemap_colorN.png = 576×384,9 列 × 6 行,64px 网格,九宫格边缘索引见下表。

export const TILE = 64;

export function isLand(mask: readonly string[], x: number, y: number): boolean {
  if (y < 0 || y >= mask.length) return false;
  const row = mask[y];
  if (x < 0 || x >= row.length) return false;
  return row.charAt(x) === "G";
}

/** 依据四邻(N/E/S/W 是否为陆地)查 autotile 索引。凹角处用中心 tile,边缘线在邻格对接。 */
export function autotile(mask: readonly string[], x: number, y: number): number {
  const bits =
    (isLand(mask, x, y - 1) ? 1 : 0) |
    (isLand(mask, x + 1, y) ? 2 : 0) |
    (isLand(mask, x, y + 1) ? 4 : 0) |
    (isLand(mask, x - 1, y) ? 8 : 0);
  //            N          E          S          W
  const table: Record<number, number> = {
    0b1111: 10, // 四邻皆草 → 中心填充
    0b1110: 1, //  缺 N → 上边
    0b1011: 19, // 缺 S → 下边
    0b1101: 9, //  缺 W → 左边
    0b0111: 11, // 缺 E → 右边
    0b0110: 0, //  缺 N+W → 左上角
    0b1100: 2, //  缺 N+E → 右上角
    0b0011: 18, // 缺 S+W → 左下角
    0b1001: 20, // 缺 S+E → 右下角
    0b0101: 12, // 缺 E+W → 竖条中段
    0b0100: 3, //  只余 S → 竖条上端
    0b0001: 21, // 只余 N → 竖条下端
    0b1010: 28, // 缺 N+S → 横条中段
    0b0010: 27, // 只余 E → 横条左端
    0b1000: 29, // 只余 W → 横条右端
    0b0000: 30, // 四面环水 → 孤块小岛
  };
  return table[bits];
}

export interface LandCell {
  x: number;
  y: number;
  tile: number;
}

export function computeLandCells(mask: readonly string[]): LandCell[] {
  const cells: LandCell[] = [];
  for (let y = 0; y < mask.length; y++) {
    for (let x = 0; x < mask[y].length; x++) {
      if (isLand(mask, x, y)) cells.push({ x, y, tile: autotile(mask, x, y) });
    }
  }
  return cells;
}

/** 海岸格(非中心填充)→ 用于垫 192×192 泡沫贴图。 */
export function coastCells(land: readonly LandCell[]): LandCell[] {
  return land.filter((c) => c.tile !== 10);
}

export function maskSize(mask: readonly string[]): { cols: number; rows: number; w: number; h: number } {
  const cols = mask[0].length;
  const rows = mask.length;
  return { cols, rows, w: cols * TILE, h: rows * TILE };
}

export interface LandBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/**
 * 陆地实际像素包围盒(复用 computeLandCells,不重新遍历掩码)。
 * `maskSize().h` 是整个掩码网格高度,包含掩码里画的纯海域留白行,不能代表陆地视觉下边界
 * (S8 修复根因:栖息点 flip 判断误用 maskSize().h 导致贴边标签画出陆地范围、掉进海里)。
 */
export function landBounds(mask: readonly string[]): LandBounds {
  const cells = computeLandCells(mask);
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const c of cells) {
    minX = Math.min(minX, c.x * TILE);
    minY = Math.min(minY, c.y * TILE);
    maxX = Math.max(maxX, c.x * TILE + TILE);
    maxY = Math.max(maxY, c.y * TILE + TILE);
  }
  return { minX, minY, maxX, maxY };
}
