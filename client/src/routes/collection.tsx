// S17 图鉴首页 —— 不规则草地岛(autotile 地形 tile 拼接),音标入口直接放在岛上。
// 不画海、不搞建筑、不要装饰。7 个家族各一块草皮,PC 端一屏容纳。
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useT } from "../i18n/I18nContext";
import { getPhonemes } from "../api/phonemes";
import { getForest } from "../api/forest";
import type { PhonemeListItem, ConqueredMonster } from "../types/api";
import { REGION_THEMES } from "../game/regions";
import { withTwinsAdjacent } from "../game/codexOrder";
import { CollectionIsland } from "../components/game/CollectionIsland";
import { BackToIslandButton } from "../components/layout/BackToIslandButton";
import { COLLECTION_ISLANDS } from "../game/collection-islands";

import waterUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Background color.png";

const COMPACT_BREAKPOINT_PX = 768;

function useIsCompactViewport(): boolean {
  const [isCompact, setIsCompact] = useState(
    () => typeof window !== "undefined" && window.innerWidth < COMPACT_BREAKPOINT_PX,
  );
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${COMPACT_BREAKPOINT_PX - 1}px)`);
    const handler = () => setIsCompact(mq.matches);
    handler();
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isCompact;
}

const bgStyle = { backgroundImage: `url("${waterUrl}")`, backgroundRepeat: "repeat" } as const;

export function CollectionPage() {
  const t = useT();
  const navigate = useNavigate();
  const isMobile = useIsCompactViewport();
  const [phonemes, setPhonemes] = useState<PhonemeListItem[]>([]);
  const [monsters, setMonsters] = useState<ConqueredMonster[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const [phonemesRes, forestRes] = await Promise.all([getPhonemes(), getForest()]);
        if (cancelled) return;
        setPhonemes(phonemesRes.phonemes);
        setMonsters(forestRes.monsters);
      } catch {
        if (!cancelled) setError(t("error.loadFailed"));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [t]);

  const monsterMap = useMemo(() => new Map(monsters.map((m) => [m.phonemeId, m])), [monsters]);

  const grouped = useMemo(
    () =>
      REGION_THEMES.map((theme) => ({
        theme,
        island: COLLECTION_ISLANDS.find((i) => i.key === theme.key)!,
        items: withTwinsAdjacent(phonemes.filter((p) => p.region === theme.key)),
      })),
    [phonemes],
  );

  const totalTamed = monsters.filter((m) => m.tamed).length;

  if (isLoading) {
    return (
      <div className="relative flex h-full w-full items-center justify-center" style={bgStyle}>
        <BackToIslandButton />
        <span className="animate-bounce text-4xl">📖</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="relative flex h-full w-full items-center justify-center" style={bgStyle}>
        <BackToIslandButton />
        <p className="rounded-full bg-white/85 px-4 py-2 text-sm font-semibold text-red-500 shadow-sm backdrop-blur-sm">
          {error}
        </p>
      </div>
    );
  }

  return (
    <div
      className="relative flex h-full w-full flex-col items-center gap-4 overflow-y-auto p-4 md:overflow-hidden md:p-6"
      style={bgStyle}
    >
      <BackToIslandButton />
      {/* 右上角迷你统计 */}
      <div className="absolute right-4 top-4 z-10 flex items-center gap-2 rounded-full bg-white/85 px-3 py-1.5 text-xs font-semibold text-land-600 shadow-sm backdrop-blur-sm md:right-6 md:top-6">
        <span>📖 {monsters.length}/{phonemes.length}</span>
        <span className="text-land-300">·</span>
        <span>🏆 {totalTamed}</span>
      </div>

      {/* 7 块草地岛 */}
      <div
        className={
          isMobile
            ? "flex w-full flex-col items-center gap-6 pt-8"
            : "flex w-full max-w-[1400px] flex-wrap items-start justify-center gap-x-6 gap-y-4 pt-6"
        }
      >
        {grouped.map(({ theme, island, items }) => (
          <CollectionIsland
            key={theme.key}
            island={island}
            theme={theme}
            items={items}
            monsterMap={monsterMap}
            onPick={(id) => navigate(`/collection/${id}`)}
          />
        ))}
      </div>
    </div>
  );
}
