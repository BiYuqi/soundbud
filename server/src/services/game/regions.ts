// =====================================================================
// 大陆区域 —— 发音大陆按音标 subtype 划分的 7 个区域。
// Phoneme.region 存 region key；G3 地图据此揭雾 + 摆放神庙节点。
// 解锁阈值为首版参考（G3 可调）：攻克前置区域一定数量后揭开下一区。
// =====================================================================

export interface RegionDef {
  key: string;
  name: string;       // 区域名（冒险风）
  order: number;      // 大陆推进顺序
  subtypes: string[]; // 归属该区的 phoneme.subtype
  /** 解锁本区所需的「已攻克音标总数」（order=1 为起始区，阈值 0）。 */
  unlockAtConquered: number;
}

export const REGIONS: RegionDef[] = [
  { key: "vowel_plains",      name: "单元音草原", order: 1, subtypes: ["long", "short"], unlockAtConquered: 0 },
  { key: "diphthong_valley",  name: "双元音山谷", order: 2, subtypes: ["diphthong"],   unlockAtConquered: 6 },
  { key: "plosive_volcano",   name: "爆破音火山", order: 3, subtypes: ["plosive"],       unlockAtConquered: 12 },
  { key: "fricative_desert",  name: "摩擦音沙漠", order: 4, subtypes: ["fricative"],      unlockAtConquered: 18 },
  { key: "affricate_canyon",  name: "破擦音峡谷", order: 5, subtypes: ["affricate"],      unlockAtConquered: 26 },
  { key: "nasal_swamp",       name: "鼻音沼泽", order: 6, subtypes: ["nasal"],          unlockAtConquered: 34 },
  { key: "approximant_forest",name: "半元音·舌侧音森林", order: 7, subtypes: ["glide", "liquid"], unlockAtConquered: 40 },
];

const SUBTYPE_TO_REGION: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  for (const r of REGIONS) {
    for (const st of r.subtypes) map[st] = r.key;
  }
  return map;
})();

/** subtype → region key（未知 subtype 归入元音草原兜底）。 */
export function regionForSubtype(subtype: string): string {
  return SUBTYPE_TO_REGION[subtype] ?? "vowel_plains";
}

/** region key → 定义。 */
export function getRegion(key: string): RegionDef | undefined {
  return REGIONS.find((r) => r.key === key);
}
