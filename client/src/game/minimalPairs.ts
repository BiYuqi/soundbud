// 前端镜像:双胞胎(最小对立对)符号表,须与
// server/src/services/game/monsterSprites.ts 的 MINIMAL_PAIRS 保持一致。
// S3 遭遇页用它判断某个音标是否有孪生怪、以及孪生对象是谁(按 symbol 查 phonemeId)。
export const MINIMAL_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["/p/", "/b/"],
  ["/t/", "/d/"],
  ["/k/", "/g/"],
  ["/f/", "/v/"],
  ["/s/", "/z/"],
  ["/θ/", "/ð/"],
  ["/ʃ/", "/ʒ/"],
  ["/tʃ/", "/dʒ/"],
  ["/e/", "/æ/"],
  ["/ɒ/", "/ʌ/"],
];

/** 给定音标 symbol,返回孪生对象 symbol(没有则 null)。 */
export function partnerSymbol(symbol: string): string | null {
  for (const [a, b] of MINIMAL_PAIRS) {
    if (a === symbol) return b;
    if (b === symbol) return a;
  }
  return null;
}
