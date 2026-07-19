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
  // 2026-07-19 改版:探险入口城堡放大 3 倍后(见 living-world-buildings.ts)吃掉了原来这片
  // 西北角+西南密林的全部落点,挡路的树按用户要求直接挪走,只在城堡右侧/前方留几株框边,
  // 不再贴着城堡贴图摆(避免"树长在房子里")。
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 400, y: 246, dur: 1.5 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 770, y: 460, dur: 1.6 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 820, y: 610, dur: 1.7 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 780, y: 740, dur: 1.8 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 300, y: 1100, dur: 1.9 },
  // 2026-07-19 三轮反复:①先补 5 株填空(x560-950/y780-930)+ 挪走原有 (550,1050);②再补 2
  // 株搭桥连上城堡那 3 株空隙;③用户拿完整截图(含城堡+海盗湾两个已知精确坐标的建筑,反推
  // 校准可信)画红框精确圈出 x440-1208/y778-1204 这片,指出框内的树要整体移除——框内正好
  // 覆盖①的全部 5 株 + 原有的 (550,1050),只留②搭桥的 2 株(680,700)/(870,720),它们在框外
  // (y700/720 < 框顶 778)。按此移除,不留残余。
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 680, y: 700, dur: 1.6 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 870, y: 720, dur: 1.7 },
  // 右上角森林预留区(LOGO 占位)。2026-07-19 用户在截图上画了三条竖线要求按三列种,
  // 三列每列 5 株的第一版有两个问题(用户第二轮截图指出):①西-中列间距(~230px)明显比
  // 中-东列间距(~85px)宽,三列看着不均匀——改成三列中心 x 统一按 180px 等距排(1570/1750/
  // 1915);②三列底部第 5 株正好堵住通往南边石桥的路(红框标出的那条南北向小径)——每列砍到
  // 4 株,行位 y 收在 165-510,给路留出 y520 往南的整段空地。东列(靠图鉴入口黄房子
  // x=2150,y=420 那侧)x 仍收在 1890-1920,右边缘不超过 2016,离建筑左墙(x=2022)留净空。
  // 西列
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 1560, y: 180, dur: 1.5 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 1600, y: 295, dur: 1.6 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 1570, y: 405, dur: 1.7 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 1610, y: 505, dur: 1.8 },
  // 中列
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 1740, y: 165, dur: 2.0 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 1780, y: 285, dur: 2.1 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 1730, y: 395, dur: 2.2 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 1770, y: 495, dur: 2.3 },
  // 东列(靠图鉴入口)
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 1900, y: 195, dur: 1.5 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 1920, y: 305, dur: 1.6 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 1890, y: 410, dur: 1.7 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 1910, y: 500, dur: 1.8 },
  // 2026-07-19 东区围栏动物角扩大(见 living-world-east-pen.ts)吃掉了原「东南村落区域」
  // 树簇的落点,7 株先原样挪到围栏东侧 col33(x2144)海岸窄条上——用户随后反馈"右侧的树太密
  // 了,减去几个":原因是 7 株按掩码里每一处可站陆地逐格摆,行距只有 64-128px,而树冠
  // 192-256px 高,密集堆叠。改成只保留 4 株,y 间距拉开到至少 256px(896/1152/1408/1600,
  // 均已用 ARCHIPELAGO_MASK 核对 col33 在这些行是陆地),不再逐格塞满。
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 2144, y: 896, dur: 2.4 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 2144, y: 1152, dur: 1.6 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 2144, y: 1408, dur: 1.8 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 2144, y: 1600, dur: 2.0 },
  // 西南塔楼小岛
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 144, y: 950, dur: 2.1 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 352, y: 1014, dur: 2.2 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 432, y: 1078, dur: 2.3 },
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 464, y: 1152, dur: 2.4 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 416, y: 1216, dur: 1.5 },
  // 南缘两座碎岛;左边这座是「成就」小屋所在岛,小屋放大幅度收回到 1.15 倍并贴着岛屿右侧
  // (x=440,见 living-world-buildings.ts)后岛屿左侧又空出来了,树挪回来贴着空隙摆。
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 260, y: 1650, dur: 1.6 },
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
