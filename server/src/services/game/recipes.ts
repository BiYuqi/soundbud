// =====================================================================
// MVP 配方（S2 定案，S5 改版）——家园岛合成台可造的词。
// S2 原定 20 词（cat/cup/bus/dog/bed/sit/read/bee/we/book/cool/bird/board/
// top/put/mud/card/lab/sip/panda）是纯后端任务时随手定的，完全没考虑 Tiny
// Swords 素材库（战争题材，无猫/狗/杯子/书/卡片实物贴图）能不能配出实体贴图。
// S5 改成素材库里真实有实物贴图、且 Word 表里已有对应单词的 8 个词（原候选
// bridge 因贴图实为地形拼接图（多块桥面拼接，非独立摆件）不可用，换成 grass，
// 用 Bushe1.png 代表草丛）。判定逻辑不变：仍是「登记哪些词是 MVP 配方」，供
// GET /api/words / GET /api/base 标记 isMvpRecipe，配方的完整音标序列仍是查
// WordPhoneme（S5 backfill 补全）。
// =====================================================================

export const MVP_RECIPE_WORDS: string[] = [
  "tree",
  "cloud",
  "home",
  "hut",
  "wood",
  "lamb",
  "red",
  "grass",
];

export function isMvpRecipe(word: string): boolean {
  return MVP_RECIPE_WORDS.includes(word);
}
