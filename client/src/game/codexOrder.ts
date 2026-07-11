// 图鉴网格排序 —— 按区域分组后,把最小对立对(孪生怪)相邻摆放。
// 手写规则,不做随机排序:遍历原始顺序,遇到未放置的怪先放它,
// 若它有孪生对象且对象也在同一分组内未放置,立刻紧跟着放,否则按原顺序继续。
import { partnerSymbol } from "./minimalPairs";

export interface CodexOrderable {
  id: number;
  symbol: string;
}

/** 组内重排,使孪生对相邻;不改变跨组分组结果,只调整组内先后顺序。 */
export function withTwinsAdjacent<T extends CodexOrderable>(items: T[]): T[] {
  const bySymbol = new Map(items.map((p) => [p.symbol, p]));
  const placed = new Set<number>();
  const result: T[] = [];

  for (const item of items) {
    if (placed.has(item.id)) continue;
    result.push(item);
    placed.add(item.id);

    const partnerSym = partnerSymbol(item.symbol);
    const partner = partnerSym ? bySymbol.get(partnerSym) : undefined;
    if (partner && !placed.has(partner.id)) {
      result.push(partner);
      placed.add(partner.id);
    }
  }

  return result;
}

/** 判断某个怪在给定分组内是否有孪生对象(用于渲染孪生徽章/相邻分组容器)。 */
export function twinOf<T extends CodexOrderable>(item: T, group: T[]): T | null {
  const sym = partnerSymbol(item.symbol);
  if (!sym) return null;
  return group.find((p) => p.symbol === sym) ?? null;
}
