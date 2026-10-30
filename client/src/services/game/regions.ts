// 移植自 server/src/services/game/regions.ts。(client/src/game/regions.ts 是展示元数据镜像,本文件是判定用的权威表。)

export interface RegionDef {
  key: string;
  name: string;
  order: number;
  subtypes: string[];
  unlockAtConquered: number;
}

export const REGIONS: RegionDef[] = [
  { key: "vowel_plains", name: "单元音草原", order: 1, subtypes: ["long", "short"], unlockAtConquered: 0 },
  { key: "diphthong_valley", name: "双元音山谷", order: 2, subtypes: ["diphthong"], unlockAtConquered: 6 },
  { key: "plosive_volcano", name: "爆破音火山", order: 3, subtypes: ["plosive"], unlockAtConquered: 12 },
  { key: "fricative_desert", name: "摩擦音沙漠", order: 4, subtypes: ["fricative"], unlockAtConquered: 18 },
  { key: "affricate_canyon", name: "破擦音峡谷", order: 5, subtypes: ["affricate"], unlockAtConquered: 26 },
  { key: "nasal_swamp", name: "鼻音沼泽", order: 6, subtypes: ["nasal"], unlockAtConquered: 34 },
  { key: "approximant_forest", name: "半元音·舌侧音森林", order: 7, subtypes: ["glide", "liquid"], unlockAtConquered: 40 },
];
