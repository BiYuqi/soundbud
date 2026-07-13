// 家园岛(S5 合成台)专用大岛布局 —— 手法照抄 island-layouts.ts:手写 ASCII mask
// ('G'=陆地,'.'=海)+ 手写坐标装饰,禁止随机撒 tile。专供 /base 页使用(摆放网格等
// 合成台功能),与卷轴地图 /learn 完全独立,不加入 ALL_ISLANDS。
// (S1 阶段 island-layouts.ts 里曾有一个装饰性的缩略 HOME_ISLAND,S8 已删除;
// 本文件与其无关,不受影响。)
import blueCastleUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Blue Buildings/Castle.png";
import towerUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Blue Buildings/Tower.png";
import houseBlueUrl from "../assets/pixel/Tiny Swords/Factions/Knights/Buildings/House/House_Blue.png";
import houseConstructionUrl from "../assets/pixel/Tiny Swords/Factions/Knights/Buildings/House/House_Construction.png";
import rock2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks/Rock2.png";
import bush3Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Bushes/Bushe3.png";
import tilemap2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color2.png";

// S13.1 繁荣度装饰(老包 Deco/*.png,64×64 或近似原生尺寸的单帧静态图,PIL 核对过,
// 直接当 <img> 缩放显示,不用裁帧):01/02/03=蘑菇 小/中/大,04=小石头,07=小灌木,
// 09=大灌木,12=南瓜,16=警示牌,18=稻草人。Tiny Swords 两包均无「花/旗子」实物贴图
// (核对过 Decorations/ 目录只有 Bushes/Clouds/Rocks/Rubber Duck),故 spec 里的
// 花/旗子用蘑菇/南瓜/警示牌/稻草人代替,不臆造不存在的素材。
import deco01Url from "../assets/pixel/Tiny Swords/Deco/01.png";
import deco02Url from "../assets/pixel/Tiny Swords/Deco/02.png";
import deco03Url from "../assets/pixel/Tiny Swords/Deco/03.png";
import deco04Url from "../assets/pixel/Tiny Swords/Deco/04.png";
import deco07Url from "../assets/pixel/Tiny Swords/Deco/07.png";
import deco09Url from "../assets/pixel/Tiny Swords/Deco/09.png";
import deco12Url from "../assets/pixel/Tiny Swords/Deco/12.png";
import deco16Url from "../assets/pixel/Tiny Swords/Deco/16.png";
import deco18Url from "../assets/pixel/Tiny Swords/Deco/18.png";
// S13.1 篝火(唯一多帧装饰):896×128 = 7 帧 128×128,PIL 核对过。
import fireUrl from "../assets/pixel/Tiny Swords/Effects/Fire/Fire.png";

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

/**
 * S13.1 繁荣度视觉成长 —— 档位只由 builds.length 推导,不新增存储。
 * 0-2 荒芜 / 3-5 生机 / 6-9 开花 / ≥10 热闹。
 */
export function prosperityTier(buildCount: number): 0 | 1 | 2 | 3 {
  if (buildCount >= 10) return 3;
  if (buildCount >= 6) return 2;
  if (buildCount >= 3) return 1;
  return 0;
}

/**
 * 城堡地标随最高档换更气派的一帧,锚点(x=190 中心,y=300 底边)四档统一,
 * 只换 url/w/h。荒芜=工地木料堆(还没盖起来)→生机=茅草小屋→开花=石塔→热闹=城堡。
 */
export const BASE_BUILDING_TIERS: { url: string; w: number; h: number }[] = [
  { url: houseConstructionUrl, w: 128, h: 192 },
  { url: houseBlueUrl, w: 128, h: 192 },
  { url: towerUrl, w: 128, h: 256 },
  { url: blueCastleUrl, w: 320, h: 256 },
];

/**
 * 手写零散装饰,按档位累加显现(cumulative,达档后之前的档位装饰仍在)。
 * 避开城堡占地(x30-350, y44-300)、摆放网格(x380-800, y224-558)、已有的
 * BASE_STATIC_DECOS(x100/y650、x220/y690)、以及小客人 NPC 预留的海岸位(见 BASE_ORDER_GUEST_ANCHOR)。
 * frameW/frameH 标注时代表该图需要按原生帧尺寸裁切显示(此处沿用 BASE_STATIC_DECOS
 * 的两态渲染约定:无 frameW/frameH = 整图直接当静态 <img>;有则裁 0,0 起点一帧)。
 */
export interface TierDeco {
  url: string;
  w: number;
  h: number;
  x: number;
  y: number;
  frameW?: number;
  frameH?: number;
  /** 篝火需要 steps() 循环动画,标记后由 BaseIslandScene 加 animation。 */
  animatedFrames?: number;
}

/** 档位 1(生机,builds>=3)新增:城堡左下空地两只小蘑菇 + 右侧窄海岸一丛灌木。 */
export const TIER1_DECOS: TierDeco[] = [
  { url: deco01Url, w: 64, h: 64, x: 90, y: 380 },
  { url: deco01Url, w: 64, h: 64, x: 270, y: 340 },
  { url: deco07Url, w: 64, h: 64, x: 850, y: 300 },
];

/** 档位 2(开花,builds>=6)新增:中蘑菇、南瓜、右侧海岸再添一丛灌木。 */
export const TIER2_DECOS: TierDeco[] = [
  { url: deco02Url, w: 64, h: 64, x: 180, y: 420 },
  { url: deco12Url, w: 64, h: 64, x: 60, y: 480 },
  { url: deco09Url, w: 64, h: 64, x: 850, y: 440 },
  { url: deco04Url, w: 64, h: 64, x: 320, y: 480 },
];

/**
 * 档位 3(热闹,builds>=10)新增:大蘑菇、警示牌、稻草人、动画篝火(全岛最热闹的角落)。
 * 篝火原来放在 (400,610)——锚点(底边)看着在网格(y224-558)下方,但没算上它自己
 * 128 高的图身向上占的空间,顶边其实伸到 y482,正好撞进网格最后一行,把空格子的
 * 虚线框和篝火叠在一起(用户实机截图截到)。挪去左侧空地区(城堡下方、网格左侧,
 * x40-360/y310-556 是安全区),彻底不共享网格的 x 范围,不会再犯"锚点在网格外但
 * 图身伸进网格"这类只查锚点不查整个包围盒的错。
 */
export const TIER3_DECOS: TierDeco[] = [
  { url: deco03Url, w: 64, h: 64, x: 500, y: 150 },
  { url: deco16Url, w: 64, h: 128, x: 650, y: 170 },
  { url: deco18Url, w: 96, h: 96, x: 780, y: 150 },
  { url: fireUrl, w: 128, h: 128, x: 140, y: 540, frameW: 128, frameH: 128, animatedFrames: 7 },
];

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
