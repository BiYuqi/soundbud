import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sprite, TINY_DUNGEON, TD, DEFAULT_SCALE, PixelPanel, PixelBar } from "../pixel";
import { RegionTabs } from "../components/game/RegionTabs";
import { ContinentRegionMap } from "../components/game/ContinentRegionMap";
import { regionTheme } from "../game/regions";
import { useContinentMap } from "../hooks/useContinentMap";
import { useT } from "../i18n/I18nContext";

export function ContinentMapPage() {
  const t = useT();
  const navigate = useNavigate();
  const { isLoading, error, regions, hero, materials, conqueredCount, reload } = useContinentMap();
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const activeRegion = useMemo(() => {
    if (regions.length === 0) return null;
    return regions.find((r) => r.key === activeKey) ?? regions[0];
  }, [regions, activeKey]);

  const handleEnter = (phonemeId: number) => {
    navigate(`/learn/phoneme/${phonemeId}`);
  };

  return (
    <div className="min-h-full bg-land-50 p-4 md:p-6">
      <div className="mb-4">
        <h1 className="font-pixel text-2xl text-land-700">{t("map.title")}</h1>
        <p className="mt-1 text-sm text-stone-400">{t("map.subtitle")}</p>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <span className="mb-2 block text-4xl">⚠️</span>
          <p className="mb-1 text-lg font-bold text-red-600">{t("error.oops")}</p>
          <p className="mb-4 text-sm text-red-400">{error}</p>
          <button
            type="button"
            onClick={reload}
            className="rounded-xl bg-red-500 px-5 py-2 font-semibold text-white transition-colors hover:bg-red-600"
          >
            {t("error.tryAgain")}
          </button>
        </div>
      )}

      {!error && isLoading && (
        <div className="flex flex-col items-center justify-center gap-3 py-20">
          <span className="animate-bounce text-4xl">🗺️</span>
          <p className="text-stone-400">{t("map.loading")}</p>
        </div>
      )}

      {!error && !isLoading && hero && (
        <>
          <PixelPanel tone="stone" className="mb-4 flex flex-wrap items-center gap-4">
            <Sprite sheet={TINY_DUNGEON} index={TD.heroAvatar} scale={DEFAULT_SCALE} alt="" />
            <div className="min-w-[160px] flex-1">
              <div className="mb-1 flex items-center justify-between text-xs text-white">
                <span>Lv.{hero.level}</span>
                {hero.xpToNextLevel != null && <span>{hero.xpToNextLevel} → Lv.{hero.level + 1}</span>}
              </div>
              <PixelBar
                value={hero.xpIntoLevel}
                max={hero.xpIntoLevel + (hero.xpToNextLevel ?? 0)}
                kind="xp"
                height={12}
              />
            </div>
            <div className="flex items-center gap-1 text-white">
              <span>💎</span>
              <span className="font-pixel text-sm">{materials}</span>
              <span className="text-xs opacity-70">{t("map.materials")}</span>
            </div>
            <div className="flex items-center gap-1 text-white">
              <span>🚩</span>
              <span className="font-pixel text-sm">{conqueredCount}</span>
              <span className="text-xs opacity-70">{t("map.conquered")}</span>
            </div>
          </PixelPanel>

          <RegionTabs regions={regions} activeKey={activeRegion?.key ?? ""} onSelect={setActiveKey} />

          {activeRegion && !activeRegion.unlocked && (
            <p className="font-pixel mb-2 text-sm text-stone-500">
              {t("map.lockedPrefix")}
              {Math.max(0, activeRegion.unlockAtConquered - conqueredCount)}
              {t("map.lockedSuffix")}
            </p>
          )}

          {activeRegion && (
            <ContinentRegionMap
              region={activeRegion}
              accent={regionTheme(activeRegion.key).accent}
              onEnter={handleEnter}
            />
          )}
        </>
      )}
    </div>
  );
}
