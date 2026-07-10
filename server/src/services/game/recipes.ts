// =====================================================================
// MVP 配方（S2 定案）——元音草原岛可造的 ~20 词，全部为 seed 里已有单词，
// 只是原本每个单词大多只挂了 1 条 WordPhoneme 链接（因为它是「某音标的例词」，
// 不是完整音标序列）。seed.ts 里的 MVP_RECIPE_LINKS 按各词 phonetic 字段
// 补全成完整有序序列，这里只登记「这 20 个词是 MVP 配方」，供 GET /api/words
// 标记 isMvpRecipe（选常量表方案，零 schema 迁移）。
// =====================================================================

export const MVP_RECIPE_WORDS: string[] = [
  "cat",
  "cup",
  "bus",
  "dog",
  "bed",
  "sit",
  "read",
  "bee",
  "we",
  "book",
  "cool",
  "bird",
  "board",
  "top",
  "put",
  "mud",
  "card",
  "lab",
  "sip",
  "panda",
];

export function isMvpRecipe(word: string): boolean {
  return MVP_RECIPE_WORDS.includes(word);
}
