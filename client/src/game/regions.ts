// 大陆区域前端展示元数据 —— key/order/解锁阈值以后端 `GET /api/forest` 为准；
// 这里只镜像展示用的 emoji + 主题色（后端无需关心视觉）。
// key 必须与 server/src/services/game/regions.ts 的 REGIONS 保持一致。

export interface RegionTheme {
  key: string;
  emoji: string;
  accent: string; // 区域主题色（tab 高亮/节点描边/连线）
}

export const REGION_THEMES: RegionTheme[] = [
  { key: "vowel_plains", emoji: "🌾", accent: "#7cb342" },
  { key: "diphthong_valley", emoji: "⛰️", accent: "#8d6e63" },
  { key: "plosive_volcano", emoji: "🌋", accent: "#e64a19" },
  { key: "fricative_desert", emoji: "🏜️", accent: "#dba514" },
  { key: "affricate_canyon", emoji: "🏞️", accent: "#c2622d" },
  { key: "nasal_swamp", emoji: "🐊", accent: "#2e8b74" },
  { key: "approximant_forest", emoji: "🌲", accent: "#2f6b3a" },
];

export function regionTheme(key: string): RegionTheme {
  return (
    REGION_THEMES.find((r) => r.key === key) ?? {
      key,
      emoji: "🗺️",
      accent: "#8a5a30",
    }
  );
}
