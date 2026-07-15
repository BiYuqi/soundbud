// 群岛长卷轴 —— 7 座岛的手写构图数据(S1,S8 remap 教学顺序 + 删除装饰性家园岛)。
// 照 /map-sample 已验收的手法:ASCII 掩码('G'=陆地,'.'=海)+ 手写坐标装饰,禁止随机撒 tile。
// 各区栖息点数按 server/prisma/seed.ts 实查(S8 音标 remap 后):
// 单元音草原12/双元音山谷8/爆破音火山6/摩擦音沙漠10/破擦音峡谷6/鼻音沼泽3/半元音·舌侧音森林3。
import tilemap1Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color1.png";
import tilemap2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color2.png";
import tilemap3Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color3.png";
import tilemap4Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color4.png";
import tilemap5Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color5.png";

import blueTowerUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Blue Buildings/Tower.png";
import purpleTowerUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Purple Buildings/Tower.png";
import purpleBarracksUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Purple Buildings/Barracks.png";
import redBarracksUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Red Buildings/Barracks.png";
import redArcheryUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Red Buildings/Archery.png";
import yellowTowerUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Yellow Buildings/Tower.png";
import blackTowerUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Black Buildings/Tower.png";

import tree1Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Wood/Trees/Tree1.png";
import tree2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Wood/Trees/Tree2.png";
import tree3Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Wood/Trees/Tree3.png";
import bush1Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Bushes/Bushe1.png";
import bush3Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Bushes/Bushe3.png";
import bush4Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Bushes/Bushe4.png";
import rock1Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks/Rock1.png";
import rock2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks/Rock2.png";
import rock3Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks/Rock3.png";
import sheepUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Meat/Sheep/Sheep_Grass.png";
import goldStoneUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Gold/Gold Stones/Gold Stone 1.png";
import waterRock1Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks in the Water/Water Rocks_01.png";
import waterRock2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks in the Water/Water Rocks_02.png";

export interface SheetDecoDef {
  url: string;
  fw: number;
  fh: number;
  frames: number;
  x: number;
  y: number;
  dur: number;
}
export interface StaticDecoDef {
  url: string;
  w: number;
  h: number;
  x: number;
  y: number;
}
export interface BuildingDef {
  url: string;
  w: number;
  h: number;
  x: number;
  y: number;
}
export interface HabitatSlot {
  /** 灌木锚点(底边中心)。 */
  x: number;
  y: number;
  /** 音标标签锚点(标签中心),与灌木完全独立,互不牵动。 */
  labelX: number;
  labelY: number;
}
export interface IslandDef {
  key: string;
  mask: readonly string[];
  tilemapUrl: string;
  building: BuildingDef;
  sheetDecos: SheetDecoDef[];
  staticDecos: StaticDecoDef[];
  habitatSlots: HabitatSlot[];
  connectorX: number;
}

// ── 单元音草原岛(12 栖息点,长条椭圆) ──
const VOWEL_MASK: readonly string[] = [
  "..............",
  "...GGGGGGGG...",
  "..GGGGGGGGGG..",
  ".GGGGGGGGGGGG.",
  ".GGGGGGGGGGGG.",
  "..GGGGGGGGGG..",
  "...GGGGGGGG...",
  "..............",
];
export const VOWEL_PLAINS_ISLAND: IslandDef = {
  key: "vowel_plains",
  mask: VOWEL_MASK,
  tilemapUrl: tilemap1Url,
  building: { url: blueTowerUrl, w: 128, h: 256, x: 448, y: 340 },
  sheetDecos: [
    { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 100, y: 460, dur: 1.9 },
    { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 820, y: 220, dur: 1.7 },
    { url: bush1Url, fw: 128, fh: 128, frames: 8, x: 500, y: 480, dur: 1.6 },
  ],
  staticDecos: [
    { url: rock1Url, w: 64, h: 64, x: 850, y: 420 },
    { url: goldStoneUrl, w: 128, h: 128, x: 70, y: 350 },
  ],
  // S8 收尾:12 点脚本化重排,两两成对——数组下标按 seed.ts 的长短音顺序排列
  // (/iː//ɪ/、/e//æ/、/ʌ//ɑː/、/ɒ//ɔː/、/ʊ//uː/、/ɜː//ə/),每对就近摆放方便对比读音;
  // 全部点位收在陆地范围内(不再溢出海面),像素级校验无 bush-bush/bush-label 重叠、不压城堡。
  habitatSlots: [
    { x: 608, y: 248, labelX: 608, labelY: 230 }, // /iː/
    { x: 709, y: 175, labelX: 709, labelY: 196 }, // /ɪ/
    { x: 440, y: 104, labelX: 440, labelY: 105 }, // /e/
    { x: 579, y: 104, labelX: 579, labelY: 115 }, // /æ/
    { x: 315, y: 237, labelX: 315, labelY: 228 }, // /ʌ/
    { x: 185, y: 208, labelX: 185, labelY: 209 }, // /ɑː/
    { x: 656, y: 468, labelX: 656, labelY: 290 }, // /ɒ/
    { x: 767, y: 339, labelX: 650, labelY: 340 }, // /ɔː/
    { x: 265, y: 484, labelX: 265, labelY: 315 }, // /ʊ/
    { x: 187, y: 347, labelX: 257, labelY: 368 }, // /uː/
    { x: 527, y: 468, labelX: 527, labelY: 319 }, // /ɜː/
    { x: 397, y: 468, labelX: 397, labelY: 319 }, // /ə/
  ],
  connectorX: 448,
};

// ── 双元音山谷岛(8 栖息点,环形山谷 + 中央堰塞湖) ──
const DIPHTHONG_MASK: readonly string[] = [
  "............",
  "...GGGGGG...",
  "..GGGGGGGG..",
  ".GGGGG.GGGG.",
  ".GGGG...GGG.",
  ".GGGG...GGG.",
  ".GGGGG.GGGG.",
  "..GGGGGGGG..",
  "...GGGGGG...",
];
export const DIPHTHONG_VALLEY_ISLAND: IslandDef = {
  key: "diphthong_valley",
  mask: DIPHTHONG_MASK,
  tilemapUrl: tilemap3Url,
  building: { url: purpleTowerUrl, w: 128, h: 256, x: 150, y: 300 },
  sheetDecos: [
    { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 620, y: 240, dur: 1.8 },
    { url: bush3Url, fw: 128, fh: 128, frames: 8, x: 384, y: 500, dur: 1.5 },
  ],
  staticDecos: [{ url: rock3Url, w: 64, h: 64, x: 660, y: 400 }],
  // S8 收尾:8 点脚本化重排(像素级校验无 bush-bush/bush-label 重叠,离紫塔贴图无重叠)。
  habitatSlots: [
    { x: 430, y: 186, labelX: 430, labelY: 157 },
    { x: 289, y: 221, labelX: 289, labelY: 212 },
    { x: 562, y: 255, labelX: 562, labelY: 236 },
    { x: 646, y: 423, labelX: 570, labelY: 484 }, // 
    { x: 144, y: 436, labelX: 590, labelY: 405 },
    { x: 518, y: 524, labelX: 200, labelY: 325 },
    { x: 258, y: 567, labelX: 220, labelY: 390 },
    { x: 386, y: 578, labelX: 255, labelY: 445 },
  ],
  connectorX: 384,
};

// ── 爆破音火山岛(6 栖息点,圆形火山口) ──
const VOLCANO_MASK: readonly string[] = [
  ".........",
  "..GGGGG..",
  ".GGGGGGG.",
  "GGGGGGGGG",
  "GGGG.GGGG",
  "GGGGGGGGG",
  ".GGGGGGG.",
  "..GGGGG..",
  ".........",
];
export const PLOSIVE_VOLCANO_ISLAND: IslandDef = {
  key: "plosive_volcano",
  mask: VOLCANO_MASK,
  tilemapUrl: tilemap1Url,
  building: { url: redBarracksUrl, w: 192, h: 256, x: 288, y: 200 },
  sheetDecos: [{ url: tree2Url, fw: 192, fh: 256, frames: 8, x: 480, y: 500, dur: 1.7 }],
  staticDecos: [
    { url: rock1Url, w: 64, h: 64, x: 80, y: 380 },
    { url: goldStoneUrl, w: 128, h: 128, x: 460, y: 470 },
  ],
  // S8 收尾:6 点脚本化重排(像素级校验无 bush-bush/bush-label 重叠)。
  habitatSlots: [
    { x: 126, y: 249, labelX: 126, labelY: 230 },
    { x: 450, y: 250, labelX: 140, labelY: 281 },
    { x: 105, y: 418, labelX: 225, labelY: 389 },
    { x: 552, y: 422, labelX: 352, labelY: 389 },
    { x: 234, y: 527, labelX: 344, labelY: 218 },
    { x: 371, y: 518, labelX: 431, labelY: 249 },
  ],
  connectorX: 288,
};

// ── 摩擦音沙漠岛(10 栖息点,长条沙丘;S8 音标 remap 后 /r/ 并入该区,9→10,
//    底部加一条沙丘带腾出第 10 个点位) ──
const DESERT_MASK: readonly string[] = [
  "...............",
  "..GGGGGGGGGGG..",
  ".GGGGGGGGGGGGG.",
  ".GGGGGGGGGGGGG.",
  "..GGGGGGGGGGG..",
  "...GGGGGGGGG...",
  "...............",
];
export const FRICATIVE_DESERT_ISLAND: IslandDef = {
  key: "fricative_desert",
  mask: DESERT_MASK,
  tilemapUrl: tilemap4Url,
  building: { url: yellowTowerUrl, w: 128, h: 256, x: 480, y: 280 },
  sheetDecos: [
    { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 520, y: 350, dur: 2.0 },
    { url: bush4Url, fw: 128, fh: 128, frames: 8, x: 850, y: 250, dur: 1.4 },
  ],
  staticDecos: [
    { url: goldStoneUrl, w: 128, h: 128, x: 50, y: 250 },
    { url: rock2Url, w: 64, h: 64, x: 910, y: 260 },
  ],
  // S8 收尾:10 点脚本化重排(像素级校验无 bush-bush/bush-label 重叠)。
  habitatSlots: [
    { x: 220, y: 184, labelX: 220, labelY: 175 }, // f
    { x: 741, y: 186, labelX: 221, labelY: 247 }, // v
    { x: 612, y: 187, labelX: 612, labelY: 175 }, // θ
    { x: 348, y: 191, labelX: 348, labelY: 175 }, // ð
    { x: 91, y: 262, labelX: 441, labelY: 305 }, // s
    { x: 869, y: 263, labelX: 475, labelY: 350 }, // z
    { x: 232, y: 388, labelX: 742, labelY: 175 }, // ʃ
    { x: 612, y: 388, labelX: 612, labelY: 239 },
    { x: 740, y: 388, labelX: 740, labelY: 239 },
    { x: 360, y: 391, labelX: 360, labelY: 242 },
  ],
  connectorX: 480,
};

// ── 破擦音峡谷岛(6 栖息点,双瓣孤峰 + 窄桥相连;S8 施工期间发现 habitatSlots 只有 4 个但
//    该区实际 6 个塞擦音音标(seed.ts affricate 6 个),2 只怪物长期无栖息点;S8 验收后补齐,
//    左瓣 3 个 + 右瓣 3 个,新增两点沿用原有掩码,未改 mask) ──
const CANYON_MASK: readonly string[] = [
  ".............",
  "..GGG...GGG..",
  ".GGGGG.GGGGG.",
  ".GGGG.G.GGGG.",
  ".GGGGG.GGGGG.",
  "..GGG...GGG..",
  ".............",
];
export const AFFRICATE_CANYON_ISLAND: IslandDef = {
  key: "affricate_canyon",
  mask: CANYON_MASK,
  tilemapUrl: tilemap5Url,
  building: { url: blackTowerUrl, w: 128, h: 256, x: 150, y: 250 },
  sheetDecos: [
    { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 790, y: 260, dur: 1.8 },
    { url: bush1Url, fw: 128, fh: 128, frames: 8, x: 90, y: 270, dur: 1.5 },
  ],
  staticDecos: [
    { url: rock1Url, w: 64, h: 64, x: 416, y: 210 },
    { url: rock3Url, w: 64, h: 64, x: 700, y: 350 },
  ],
  // S8 收尾:6 点脚本化重排(像素级校验无 bush-bush/bush-label 重叠,离黑塔贴图无重叠)。
  habitatSlots: [
    { x: 601, y: 187, labelX: 331, labelY: 286 },
    { x: 472, y: 248, labelX: 504, labelY: 286 },
    { x: 711, y: 321, labelX: 630, labelY: 222 }, // dr
    { x: 583, y: 387, labelX: 633, labelY: 168 }, //tr 
    { x: 279, y: 185, labelX: 259, labelY: 166 },
    { x: 262, y: 386, labelX: 212, labelY: 235 },
  ],
  connectorX: 416,
};

// ── 鼻音沼泽岛(3 栖息点,小型不规则沼泽 + 中央水塘) ──
const SWAMP_MASK: readonly string[] = [
  ".........",
  "..GGGGG..",
  ".GGG.GGG.",
  ".GGG.GGG.",
  ".GGGGGGG.",
  "..GGGGG..",
  ".........",
];
export const NASAL_SWAMP_ISLAND: IslandDef = {
  key: "nasal_swamp",
  mask: SWAMP_MASK,
  tilemapUrl: tilemap2Url,
  building: { url: purpleBarracksUrl, w: 192, h: 256, x: 150, y: 260 },
  sheetDecos: [{ url: bush3Url, fw: 128, fh: 128, frames: 8, x: 460, y: 350, dur: 1.5 }],
  staticDecos: [{ url: rock2Url, w: 64, h: 64, x: 480, y: 200 }],
  // S8 收尾:3 点脚本化重排(像素级校验无重叠)。
  habitatSlots: [
    { x: 345, y: 188, labelX: 145, labelY: 285 },
    { x: 455, y: 325, labelX: 200, labelY: 326 },
    { x: 323, y: 389, labelX: 363, labelY: 270 },
  ],
  connectorX: 288,
};

// ── 半元音·舌侧音森林岛(3 栖息点,竖直双瓣沙漏;S8 音标 remap 后 /r/ 移出该区,6→3) ──
const FOREST_MASK: readonly string[] = [
  ".........",
  "..GGGGG..",
  ".GGGGGGG.",
  ".GGGGGGG.",
  "...GGG...",
  "....G....",
  "...GGG...",
  ".GGGGGGG.",
  ".GGGGGGG.",
  "..GGGGG..",
  ".........",
];
export const APPROXIMANT_FOREST_ISLAND: IslandDef = {
  key: "approximant_forest",
  mask: FOREST_MASK,
  tilemapUrl: tilemap3Url,
  building: { url: redArcheryUrl, w: 192, h: 256, x: 288, y: 230 },
  sheetDecos: [
    { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 480, y: 650, dur: 1.7 },
    { url: bush4Url, fw: 128, fh: 128, frames: 8, x: 90, y: 600, dur: 1.4 },
  ],
  staticDecos: [{ url: rock1Url, w: 64, h: 64, x: 80, y: 250 }],
  // S8 收尾:3 点脚本化重排(像素级校验无重叠)。
  habitatSlots: [
    { x: 454, y: 257, labelX: 288, labelY: 268 },
    { x: 210, y: 636, labelX: 210, labelY: 487 },
    { x: 372, y: 642, labelX: 372, labelY: 487 },
  ],
  connectorX: 288,
};

/** 卷轴渲染顺序(页面自上而下,S8 改为教学顺序):单元音草原(顶)→ … → 半元音·舌侧音森林(底)。 */
export const ALL_ISLANDS: readonly IslandDef[] = [
  VOWEL_PLAINS_ISLAND,
  DIPHTHONG_VALLEY_ISLAND,
  PLOSIVE_VOLCANO_ISLAND,
  FRICATIVE_DESERT_ISLAND,
  AFFRICATE_CANYON_ISLAND,
  NASAL_SWAMP_ISLAND,
  APPROXIMANT_FOREST_ISLAND,
];

export {
  tree1Url,
  tree2Url,
  tree3Url,
  bush1Url,
  bush3Url,
  bush4Url,
  rock1Url,
  rock2Url,
  rock3Url,
  sheepUrl,
  goldStoneUrl,
  waterRock1Url,
  waterRock2Url,
};
