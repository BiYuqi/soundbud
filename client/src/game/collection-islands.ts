// 图鉴页 7 块不规则草地岛 —— 手写 ASCII 掩码('G'=草地,'.'=透出水面背景)。
// 音标坐标按草地实际范围居中计算(每行槽位数 ∝ 该行草地宽度)。
import tilemap1Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color1.png";
import tilemap2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color2.png";
import tilemap3Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color3.png";
import tilemap4Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color4.png";
import tilemap5Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color5.png";

export interface SlotDef { x: number; y: number; }

export interface CollectionIslandDef {
  key: string;
  mask: readonly string[];
  tilemapUrl: string;
  slots: SlotDef[];
}

// ═══ 单元音草原(12)  13×7 = 520×280 ═══
// row1(col3-9,7w) row2(col2-10,9w) row3(col1-11,11w) row4(col2-10,9w) row5(col3-9,7w)
const VOWEL_MASK = [
  ".............",
  "...GGGGGGG....",
  "..GGGGGGGGG...",
  ".GGGGGGGGGGG..",
  "..GGGGGGGGG...",
  "...GGGGGGG....",
  ".............",
] as const;
const VOWEL_SLOTS: SlotDef[] = [
  { x: 180, y: 60 }, { x: 340, y: 60 },
  { x: 140, y: 100 }, { x: 260, y: 100 }, { x: 380, y: 100 },
  { x: 100, y: 140 }, { x: 260, y: 140 }, { x: 420, y: 140 },
  { x: 180, y: 180 }, { x: 340, y: 180 },
  { x: 180, y: 220 }, { x: 340, y: 220 },
];

// ═══ 双元音山谷(8)  11×7 = 440×280 ═══
// row1(col3-7,5w) row2(col2-8,7w) row3(col1-8,8w) row4(col2-8,7w) row5(col3-6,4w)
const DIPHTHONG_MASK = [
  "...........",
  "...GGGGG....",
  "..GGGGGGG...",
  ".GGGGGGGG...",
  "..GGGGGGG...",
  "...GGGG.....",
  "...........",
] as const;
const DIPHTHONG_SLOTS: SlotDef[] = [
  { x: 220, y: 60 },
  { x: 140, y: 100 }, { x: 300, y: 100 },
  { x: 100, y: 140 }, { x: 260, y: 140 },
  { x: 140, y: 180 }, { x: 300, y: 180 },
  { x: 200, y: 220 },
];

// ═══ 爆破音火山(6)  10×6 = 400×240 ═══
// row1(col4-7,4w) row2(col3-8,6w) row3(col2-8,7w) row4(col3-7,5w) row5(col4-6,3w)
const PLOSIVE_MASK = [
  "..........",
  "....GGGG...",
  "...GGGGGG..",
  "..GGGGGGG..",
  "...GGGGG...",
  "....GGG....",
] as const;
const PLOSIVE_SLOTS: SlotDef[] = [
  { x: 240, y: 60 },
  { x: 240, y: 100 },
  { x: 140, y: 140 }, { x: 300, y: 140 },
  { x: 220, y: 180 },
  { x: 220, y: 220 },
];

// ═══ 摩擦音沙漠(10)  12×6 = 480×240 ═══
// row1(col3-9,7w) row2(col1-10,10w) row3(col1-10,10w) row4(col3-9,7w)
const FRICATIVE_MASK = [
  "............",
  "...GGGGGGG...",
  ".GGGGGGGGGG..",
  ".GGGGGGGGGG..",
  "...GGGGGGG...",
  "............",
] as const;
const FRICATIVE_SLOTS: SlotDef[] = [
  { x: 220, y: 60 }, { x: 300, y: 60 },
  { x: 140, y: 100 }, { x: 260, y: 100 }, { x: 380, y: 100 },
  { x: 140, y: 140 }, { x: 260, y: 140 }, { x: 380, y: 140 },
  { x: 220, y: 180 }, { x: 300, y: 180 },
];

// ═══ 破擦音峡谷(6)  10×6 = 400×240 ═══
// row1(col4-7,4w) row2(col3-9,7w) row3(col2-9,8w) row4(col3-8,6w)
const AFFRICATE_MASK = [
  "..........",
  "....GGGG...",
  "...GGGGGGG..",
  "..GGGGGGGG..",
  "...GGGGGG...",
  "..........",
] as const;
const AFFRICATE_SLOTS: SlotDef[] = [
  { x: 240, y: 60 },
  { x: 180, y: 100 }, { x: 320, y: 100 },
  { x: 160, y: 140 }, { x: 300, y: 140 },
  { x: 240, y: 180 },
];

// ═══ 鼻音沼泽(3)  8×5 = 320×200 ═══
// row1(col3-5,3w) row2(col2-6,5w) row3(col3-5,3w) → 均在 col4 中线
const NASAL_MASK = [
  "........",
  "...GGG...",
  "..GGGGG..",
  "...GGG...",
  "........",
] as const;
const NASAL_SLOTS: SlotDef[] = [
  { x: 180, y: 60 },
  { x: 140, y: 100 }, { x: 220, y: 100 },
];

// ═══ 半元音·舌侧音森林(3)  8×5 = 320×200 ═══
// row1(col3-6,4w) row2(col2-7,6w) row3(col3-6,4w) → 均在 col4.5 中线
const APPROXIMANT_MASK = [
  "........",
  "...GGGG..",
  "..GGGGGG.",
  "...GGGG..",
  "........",
] as const;
const APPROXIMANT_SLOTS: SlotDef[] = [
  { x: 200, y: 60 },
  { x: 140, y: 100 }, { x: 240, y: 100 },
];

export const COLLECTION_ISLANDS: readonly CollectionIslandDef[] = [
  { key: "vowel_plains", mask: VOWEL_MASK, tilemapUrl: tilemap1Url, slots: VOWEL_SLOTS },
  { key: "diphthong_valley", mask: DIPHTHONG_MASK, tilemapUrl: tilemap3Url, slots: DIPHTHONG_SLOTS },
  { key: "plosive_volcano", mask: PLOSIVE_MASK, tilemapUrl: tilemap1Url, slots: PLOSIVE_SLOTS },
  { key: "fricative_desert", mask: FRICATIVE_MASK, tilemapUrl: tilemap4Url, slots: FRICATIVE_SLOTS },
  { key: "affricate_canyon", mask: AFFRICATE_MASK, tilemapUrl: tilemap5Url, slots: AFFRICATE_SLOTS },
  { key: "nasal_swamp", mask: NASAL_MASK, tilemapUrl: tilemap2Url, slots: NASAL_SLOTS },
  { key: "approximant_forest", mask: APPROXIMANT_MASK, tilemapUrl: tilemap3Url, slots: APPROXIMANT_SLOTS },
];
