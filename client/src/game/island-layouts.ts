// 群岛长卷轴 —— 8 座岛的手写构图数据(S1)。照 /map-sample 已验收的手法:
// ASCII 掩码('G'=陆地,'.'=海)+ 手写坐标装饰,禁止随机撒 tile。
// 各区栖息点数按 server/prisma/seed.ts 实查:元音12/双元音8/爆破6/摩擦9/塞擦4/鼻音3/半元音6。
import tilemap1Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color1.png";
import tilemap2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color2.png";
import tilemap3Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color3.png";
import tilemap4Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color4.png";
import tilemap5Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color5.png";

import blueCastleUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Blue Buildings/Castle.png";
import blueHouseUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Blue Buildings/House1.png";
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
  x: number;
  y: number;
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

// ── 家园岛(卷轴最下方,城堡+房子+羊,S1 阶段点击无跳转) ──
const HOME_MASK: readonly string[] = [
  "........",
  "..GGGG..",
  ".GGGGGG.",
  ".GGGGGG.",
  "..GGGG..",
  "........",
];
export const HOME_ISLAND: IslandDef = {
  key: "home",
  mask: HOME_MASK,
  tilemapUrl: tilemap2Url,
  building: { url: blueCastleUrl, w: 320, h: 256, x: 256, y: 300 },
  sheetDecos: [
    { url: sheepUrl, fw: 128, fh: 128, frames: 12, x: 150, y: 340, dur: 1.5 },
    { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 400, y: 360, dur: 2.0 },
  ],
  staticDecos: [
    { url: rock2Url, w: 64, h: 64, x: 90, y: 330 },
    { url: blueHouseUrl, w: 128, h: 192, x: 430, y: 340 },
  ],
  habitatSlots: [],
  connectorX: 256,
};

// ── 元音草原岛(12 栖息点,长条椭圆) ──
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
  habitatSlots: [
    { x: 150, y: 230 },
    { x: 280, y: 190 },
    { x: 420, y: 170 },
    { x: 560, y: 190 },
    { x: 700, y: 230 },
    { x: 800, y: 300 },
    { x: 150, y: 340 },
    { x: 260, y: 420 },
    { x: 400, y: 450 },
    { x: 540, y: 450 },
    { x: 680, y: 420 },
    { x: 790, y: 360 },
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
  habitatSlots: [
    { x: 384, y: 130 },
    { x: 560, y: 170 },
    { x: 650, y: 288 },
    { x: 560, y: 410 },
    { x: 384, y: 460 },
    { x: 220, y: 410 },
    { x: 220, y: 220 },
    { x: 260, y: 150 },
  ],
  connectorX: 384,
};

// ── 爆破火山岛(6 栖息点,圆形火山口) ──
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
  habitatSlots: [
    { x: 150, y: 220 },
    { x: 430, y: 220 },
    { x: 480, y: 320 },
    { x: 350, y: 470 },
    { x: 200, y: 470 },
    { x: 100, y: 320 },
  ],
  connectorX: 288,
};

// ── 摩擦沙漠岛(9 栖息点,长条沙丘) ──
const DESERT_MASK: readonly string[] = [
  "...............",
  "..GGGGGGGGGGG..",
  ".GGGGGGGGGGGGG.",
  ".GGGGGGGGGGGGG.",
  "..GGGGGGGGGGG..",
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
  habitatSlots: [
    { x: 90, y: 180 },
    { x: 230, y: 150 },
    { x: 370, y: 170 },
    { x: 620, y: 150 },
    { x: 760, y: 170 },
    { x: 900, y: 190 },
    { x: 150, y: 300 },
    { x: 650, y: 300 },
    { x: 820, y: 300 },
  ],
  connectorX: 480,
};

// ── 塞擦峡谷岛(4 栖息点,双瓣孤峰 + 窄桥相连) ──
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
  habitatSlots: [
    { x: 110, y: 180 },
    { x: 190, y: 300 },
    { x: 650, y: 180 },
    { x: 730, y: 300 },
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
  habitatSlots: [
    { x: 430, y: 220 },
    { x: 300, y: 390 },
    { x: 160, y: 390 },
  ],
  connectorX: 288,
};

// ── 半元音森林岛(6 栖息点,竖直双瓣沙漏) ──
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
  habitatSlots: [
    { x: 140, y: 180 },
    { x: 440, y: 180 },
    { x: 150, y: 520 },
    { x: 288, y: 600 },
    { x: 420, y: 520 },
    { x: 288, y: 470 },
  ],
  connectorX: 288,
};

/** 卷轴渲染顺序(页面自上而下):半元音森林 → … → 元音草原 → 家园岛(最下方/入口)。 */
export const ALL_ISLANDS: readonly IslandDef[] = [
  APPROXIMANT_FOREST_ISLAND,
  NASAL_SWAMP_ISLAND,
  AFFRICATE_CANYON_ISLAND,
  FRICATIVE_DESERT_ISLAND,
  PLOSIVE_VOLCANO_ISLAND,
  DIPHTHONG_VALLEY_ISLAND,
  VOWEL_PLAINS_ISLAND,
  HOME_ISLAND,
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
  blueHouseUrl,
};
