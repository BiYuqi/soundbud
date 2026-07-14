// 家园岛(S5 合成台)专用大岛布局 —— 手法照抄 island-layouts.ts:手写 ASCII mask
// ('G'=陆地,'.'=海)+ 手写坐标装饰,禁止随机撒 tile。专供 /base 页使用(摆放网格等
// 合成台功能),与卷轴地图 /learn 完全独立,不加入 ALL_ISLANDS。
// (S1 阶段 island-layouts.ts 里曾有一个装饰性的缩略 HOME_ISLAND,S8 已删除;
// 本文件与其无关,不受影响。)
import blueCastleUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Blue Buildings/Castle.png";
import rock2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks/Rock2.png";
import bush3Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Bushes/Bushe3.png";
import tilemap2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color2.png";

/**
 * 14×11 手写掩码(还原成原始大小——上一版把它砍成 9 行导致整座岛缩水、
 * 顶到页面顶部,是过度修正,已撤销)。中间大片平地留给摆放网格,
 * 下方也留出空地给装饰物,不再是"内容挤在左上角"。
 */
export const BASE_ISLAND_MASK: readonly string[] = [
  "..............",
  "..GGGGGGGGGG..",
  ".GGGGGGGGGGGG.",
  "GGGGGGGGGGGGGG",
  "GGGGGGGGGGGGGG",
  "GGGGGGGGGGGGGG",
  "GGGGGGGGGGGGGG",
  "GGGGGGGGGGGGGG",
  "GGGGGGGGGGGGGG",
  ".GGGGGGGGGGGG.",
  "..GGGGGGGGGG..",
];

export const BASE_TILEMAP_URL = tilemap2Url;

/**
 * 手写零散装饰,避开城堡与摆放网格区域,摆在网格下方剩余的空地里。
 * rock2Url 是真正的单帧静态图(64×64),可以直接当 <img> 缩放显示。
 * bush3Url 实际是 1024×128 的 8 帧动画条(每帧 128×128,和 island-layouts.ts
 * 里其他岛用它做 SheetDecoDef 动画是同一张图)——之前当成静态单图硬塞进
 * 96×96 的 <img> 框,把整条 8 帧图压扁贴成了一坨花纹,是 bug。改成裁第 0
 * 帧(frameW/frameH 标注原生帧尺寸),按原生 128×128 显示,不再拉伸。
 */
export const BASE_STATIC_DECOS: TierDeco[] = [
  { url: rock2Url, w: 64, h: 64, x: 100, y: 650 },
  { url: bush3Url, w: 128, h: 128, x: 220, y: 690, frameW: 128, frameH: 128 },
];

export interface TierDeco {
  url: string;
  w: number;
  h: number;
  x: number;
  y: number;
  frameW?: number;
  frameH?: number;
}

/**
 * 城堡地标固定显示完整城堡,不随合成词数量变化(城堡默认一直在,和造词进度无关)。
 * 锚点 x=190 中心,y=300 底边。
 */
export const BASE_BUILDING: { url: string; w: number; h: number } = {
  url: blueCastleUrl,
  w: 320,
  h: 256,
};

/** 小客人 NPC(S13.3)固定停靠位——岛屿右下角近海岸处,不与摆放网格/装饰重叠。 */
export const BASE_ORDER_GUEST_ANCHOR = { x: 760, y: 680 };

/**
 * 摆放网格:5 列 × 4 行 = 20 格,够放 8 个初期配方还有余量。
 * mask 第 3~8 行(0-based)是唯一贯通满宽(x:0~896)的矩形安全区(y:192~576);
 * 首尾几行是收窄的海岸曲线,网格必须完全落在这个矩形里,否则边缘格子
 * 会切进变窄的海岸线、被水盖住。缩小 cell/step 换出上下左右余量,
 * 网格整体比安全区偏下(靠近网格自己的可用空间下沿,而不是贴着安全区顶边),
 * 城堡右侧留出空地更均衡,不再是"整块内容堆在左上角"。
 */
export const GRID_COLS = 5;
export const GRID_ROWS = 4;
const GRID_ORIGIN_X = 380;
const GRID_ORIGIN_Y = 224;
export const GRID_CELL = 76;
const GRID_STEP = 86; // cell + gap

export interface GridSlot {
  gridX: number;
  gridY: number;
  /** 格子左上角(用于渲染方形描边)。 */
  left: number;
  top: number;
  /** 实体锚点(格子底边中点,和 IslandScene 的建筑/装饰锚点约定一致)。 */
  anchorX: number;
  anchorY: number;
}

export function computeGridSlots(): GridSlot[] {
  const slots: GridSlot[] = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const left = GRID_ORIGIN_X + col * GRID_STEP;
      const top = GRID_ORIGIN_Y + row * GRID_STEP;
      slots.push({
        gridX: col,
        gridY: row,
        left,
        top,
        anchorX: left + GRID_CELL / 2,
        anchorY: top + GRID_CELL - 4,
      });
    }
  }
  return slots;
}
