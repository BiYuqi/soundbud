// S20 20.3 —— "长出来"解锁体验:对比 localStorage 记录的「已看过的代表物集合」与本次
// /base 加载时算出的驯服解锁集,找出新增项,排队逐个播放"长出来"庆祝(见
// WorldGrowthCelebration.tsx)。播完(或本来就没有新增)后把当前完整解锁集写回
// localStorage。写法照抄 FtueContext.tsx 的 localStorage try/catch 惯例(隐私模式下
// localStorage 可能抛错,静默忽略即可,不影响正常使用)。
//
// 时机:只在 /base 首次拿到解锁集时跑一次(用 processedRef 挡住同一解锁集的重复触发,
// 而不是每次 unlockedPhonemeIds 引用变化都重新判定——驯服页(tame.tsx)完成后跳转行为
// 不受影响,规则就是"这个 phonemeId 相对上次 /base 加载是不是新出现的"。
import { useCallback, useEffect, useRef, useState } from "react";
import { WORLD_CATALOG, type WorldCatalogEntry } from "../game/world-catalog";

const STORAGE_KEY = "phonokids_world_seen_v1";

function readSeen(): Set<number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((n): n is number => typeof n === "number"));
    }
    return new Set();
  } catch {
    return new Set();
  }
}

function writeSeen(ids: ReadonlySet<number>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    // 存储不可用(隐私模式等)—— 静默忽略,本轮就不记忆,不影响正常使用。
  }
}

export interface UseWorldCatalogUnlocksResult {
  /** 当前排在队首、待播放"长出来"庆祝的代表物;没有待播放项时为 null。 */
  current: WorldCatalogEntry | null;
  /** 播完当前这个后调用,弹出队列,推进到下一个(若有)。 */
  dismissCurrent: () => void;
}

/**
 * @param unlockedPhonemeIds 本次 /base 加载时算出的"已驯服"phonemeId 集合;数据到达前传 null,
 * hook 会等到非 null 时才开始判定(避免拿到空集合误判"全部消失"）。
 */
export function useWorldCatalogUnlocks(
  unlockedPhonemeIds: ReadonlySet<number> | null,
): UseWorldCatalogUnlocksResult {
  const [queue, setQueue] = useState<WorldCatalogEntry[]>([]);
  const processedRef = useRef(false);

  useEffect(() => {
    if (!unlockedPhonemeIds || processedRef.current) return;
    processedRef.current = true;

    const seen = readSeen();
    const newlyUnlocked = WORLD_CATALOG.filter(
      (entry) => unlockedPhonemeIds.has(entry.phonemeId) && !seen.has(entry.phonemeId),
    );

    if (newlyUnlocked.length > 0) {
      setQueue(newlyUnlocked);
    } else {
      // 没有新增(全新账号首次加载,或本轮没有新驯服)—— 直接把当前解锁集记为基线。
      writeSeen(unlockedPhonemeIds);
    }
  }, [unlockedPhonemeIds]);

  const dismissCurrent = useCallback(() => {
    setQueue((prev) => {
      const next = prev.slice(1);
      // 队列播完(全部新增都已展示过)才写回完整解锁集,避免中途刷新页面丢失剩余队列。
      if (next.length === 0 && unlockedPhonemeIds) {
        writeSeen(unlockedPhonemeIds);
      }
      return next;
    });
  }, [unlockedPhonemeIds]);

  return { current: queue[0] ?? null, dismissCurrent };
}
