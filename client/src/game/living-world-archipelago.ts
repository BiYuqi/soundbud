// S19 19.1b —— /base 群岛地形,照参考图 docs/reference/tiny-swords-official-scene.jpeg 逐格复刻。
// 复刻范围:岛屿轮廓/相对位置/海岸线走向 + 树木植被;不复刻地面人物/羊群/建筑(留到 19.2 由用户圈定后再摆)。
// 掩码生成方式:36×28 网格逐格采样参考图颜色(水=青色高饱和度、陆地=其余)自动分类,
// 人工核对渲染叠图与原图逐岛比对+修补噪点后定稿,而非纯手绘猜测,一次性拿到高保真轮廓。
// 掩码/autotile 复用 island-terrain.ts(/map-sample 抽出的已验收算法),禁随机撒 tile。
import { TILE, computeLandCells, coastCells, maskSize } from "./island-terrain";

import tree1Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Wood/Trees/Tree1.png";
import tree2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Wood/Trees/Tree2.png";
import tree3Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Wood/Trees/Tree3.png";
import rock1Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks/Rock1.png";
import rock2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks/Rock2.png";
import rock3Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks/Rock3.png";
import waterRock1Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks in the Water/Water Rocks_01.png";
import waterRock2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks in the Water/Water Rocks_02.png";

// ════════════════════════════════════════════════════════════════
// 36×28 掩码('G'=陆地,'.'=海)。列/行比 36:28 = 参考图 1896:1474 的精确等比,
// 逐格对照参考图颜色分类(水域青色高饱和 vs 陆地其余色)生成,再叠图人工核对轮廓
// (城堡岛/中央高台/S形海峡/中流孤岛/西南塔岛/南部孤塔岛/东南村落/南缘碎岛均一一对应)。
// 右上角(参考图 LOGO 招牌位置)整块补实为陆地,留作密植森林(LOGO 预留区),不复刻招牌本体。
// ════════════════════════════════════════════════════════════════
export const ARCHIPELAGO_MASK: readonly string[] = [
  "....................................", // 0
  "....................................", // 1
  ".......................GGGGGGGGGGGGG", // 2  森林/LOGO 预留区起始
  "......G...G.G...........GGGGGGGGGGG", // 3
  "....G.GGGGGGG...........GGGGGGGGGGG", // 4
  "....GGGG..GGGGGG.G..G...GGGGGGGGGGG", // 5
  "..GGGGGG.GGGGGGGG..G....GGGGGGGGGGG", // 6  城堡岛主体 | S 形海峡 | 森林预留区
  "..GGGGGGGGGGGGGGGG.......GGGGGGGGGG", // 7
  "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG", // 8
  "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG", // 9  长地峡,连接左右两大区
  "..GGGGGGGGGGGGGGGGGGGGG.....GGGGGG.", // 10
  "..GGGGGGGGGGGGGGGGGGGG...GG....GG..", // 11
  "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGG....", // 12
  "..GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.", // 13
  "..G..GGGGGGGGGGGGGGGGGGGGGGGGGGGGG.", // 14
  "....GGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.", // 15
  "....GGGGGGGGGGG....GGGGGGGGGGGGGGG.", // 16
  "....GGGGGGGGGGG....GGGGGGGGGGGGGGG.", // 17
  "..GGGGGGGGG.......GGGGGGGGGGGGGGGGG", // 18
  "..GGGGGGGG..GG....GGGGGGGGGGGGGGG..", // 19  中流孤岛(棋盘缺口)
  "..GGGGGGGGGGG.....GGGGGGGGGGGGGGG..", // 20
  "..GGGGGGGGGG....G..GGGGGGGGGGGGGGG.", // 21
  "..GGGGGGG......GG..GGGGGGGGGGGGGGGG", // 22
  "...............GGG....GGGGGGGGGGGG.", // 23  南部孤塔岛
  "...............GGG....GGGGGGGGGGGG.", // 24
  "....GGGG.....GGGGG........GGGGGGG..", // 25  南缘两座碎岛
  "....................................", // 26
  "....................................", // 27
];

export const { cols: GRID_COLS, rows: GRID_ROWS, w: SCENE_W, h: SCENE_H } = maskSize(ARCHIPELAGO_MASK);

export const LAND_CELLS = computeLandCells(ARCHIPELAGO_MASK);
export const COAST_CELLS = coastCells(LAND_CELLS);

// 右上角(参考图 LOGO 所在位置)预留一片森林,本任务只留密植树木,不放 LOGO 本体。
export const LOGO_RESERVE_AREA = { x: 23 * TILE, y: 2 * TILE, w: (GRID_COLS - 23) * TILE, h: 8 * TILE };

export { TILE };

/** 精灵表装饰(横向多帧,frames>1 时用 CSS steps 逐帧动画)。坐标为「底部中点」像素坐标。 */
export interface SheetDecoDef {
  url: string;
  fw: number;
  fh: number;
  frames: number;
  x: number;
  y: number;
  dur: number;
}

/** 单张静态装饰(岩石等单帧图)。 */
export interface StaticDecoDef {
  url: string;
  w: number;
  h: number;
  x: number;
  y: number;
}

// ════════════════════════════════════════════════════════════════
// 树木(手写坐标,按参考图六处树簇分布对照新掩码重新落点,全部锚点核对落在陆地格内)。
// Tree1/2 = 1536×256(8 帧 192×256);Tree3 = 1536×192(8 帧 192×192)。
// ════════════════════════════════════════════════════════════════
export const TREES: readonly SheetDecoDef[] = [
  // 城堡岛西北角(对照参考图金黄色树簇)
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 400, y: 246, dur: 1.5 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 352, y: 374, dur: 1.6 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 304, y: 438, dur: 1.7 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 208, y: 512, dur: 1.8 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 160, y: 576, dur: 1.9 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 432, y: 576, dur: 2.0 },
  // 城堡岛西南(对照参考图较大橙色树簇)
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 272, y: 522, dur: 2.1 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 160, y: 586, dur: 2.2 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 560, y: 586, dur: 2.3 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 400, y: 630, dur: 2.4 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 288, y: 694, dur: 1.5 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 176, y: 758, dur: 1.6 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 528, y: 768, dur: 1.7 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 416, y: 832, dur: 1.8 },
  // 右上角森林预留区(LOGO 占位),密植针叶树
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 1712, y: 192, dur: 1.9 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 2128, y: 202, dur: 2.0 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 1760, y: 266, dur: 2.1 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 2224, y: 266, dur: 2.2 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 1808, y: 310, dur: 2.3 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 2272, y: 310, dur: 2.4 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 1904, y: 374, dur: 1.5 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 1488, y: 448, dur: 1.6 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 1952, y: 448, dur: 1.7 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 1584, y: 512, dur: 1.8 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 2000, y: 522, dur: 1.9 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 1632, y: 586, dur: 2.0 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 2096, y: 586, dur: 2.1 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 1680, y: 630, dur: 2.2 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 2144, y: 630, dur: 2.3 },
  // 东南村落区域(对照参考图秋色树簇)
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 1840, y: 1078, dur: 2.4 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 1936, y: 1152, dur: 1.5 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 2080, y: 1216, dur: 1.6 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 1776, y: 1344, dur: 1.7 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 1936, y: 1418, dur: 1.8 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 2080, y: 1482, dur: 1.9 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 2160, y: 1546, dur: 2.0 },
  // 西南塔楼小岛
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 144, y: 950, dur: 2.1 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 352, y: 1014, dur: 2.2 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 432, y: 1078, dur: 2.3 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 464, y: 1152, dur: 2.4 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 416, y: 1216, dur: 1.5 },
  // 南缘两座碎岛各一株
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 304, y: 1664, dur: 1.6 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 848, y: 1674, dur: 1.7 },
];

/** 岸边静态岩石(手写坐标,分布在五座主要岛屿的海岸格上)。 */
export const ROCKS: readonly StaticDecoDef[] = [
  { url: rock1Url, w: 64, h: 64, x: 160, y: 640 },
  { url: rock2Url, w: 64, h: 64, x: 2144, y: 1216 },
  { url: rock3Url, w: 64, h: 64, x: 160, y: 1216 },
  { url: rock1Url, w: 64, h: 64, x: 1056, y: 1472 },
  { url: rock2Url, w: 64, h: 64, x: 2272, y: 192 },
];

/** 水中礁石(精灵表,16 帧 64×64),落在 S 形海峡/开阔海域格。 */
export const WATER_ROCKS: readonly SheetDecoDef[] = [
  { url: waterRock1Url, fw: 64, fh: 64, frames: 16, x: 96, y: 256, dur: 2.0 },
  { url: waterRock2Url, fw: 64, fh: 64, frames: 16, x: 1568, y: 768, dur: 2.4 },
  { url: waterRock1Url, fw: 64, fh: 64, frames: 16, x: 2144, y: 832, dur: 2.2 },
];
