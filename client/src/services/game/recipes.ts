// 移植自 server/src/services/game/recipes.ts —— 仅标记 isMvpRecipe 用。

export const MVP_RECIPE_WORDS: string[] = ["tree", "cloud", "home", "hut", "wood", "lamb", "red", "grass"];

export function isMvpRecipe(word: string): boolean {
  return MVP_RECIPE_WORDS.includes(word);
}
