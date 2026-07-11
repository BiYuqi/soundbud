// 群岛长卷轴地图(S1)—— 一片大海纵向滚动:半元音森林…元音草原 → 家园岛(最下方/入口)。
// 视觉照 /map-sample 手法:Tiny Swords 素材 + 手写构图,禁随机撒 tile、禁 Kenney UI。
import { useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useT } from "../i18n/I18nContext";
import { useContinentMap } from "../hooks/useContinentMap";
import { IslandScene, ISLAND_KEYFRAMES } from "../components/game/IslandScene";
import { ALL_ISLANDS, type IslandDef } from "../game/island-layouts";
import { useFtue } from "../context/FtueContext";

import waterUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Background color.png";

const TITLE_H = 68;
const TITLE_GAP = 8;
const SEA_GAP = 56;
const TOP_PAD = 24;
const CONTAINER_W = Math.max(...ALL_ISLANDS.map((i) => maskW(i)));

function maskW(island: IslandDef): number {
  return island.mask[0].length * 64;
}

interface IslandLayoutMeta {
  key: string;
  absConnectorX: number;
  sceneTopY: number;
  sceneBottomY: number;
}

function computeLayout(): { metas: IslandLayoutMeta[]; totalH: number } {
  const metas: IslandLayoutMeta[] = [];
  let cumY = TOP_PAD;
  for (const island of ALL_ISLANDS) {
    const w = maskW(island);
    const h = island.mask.length * 64;
    const offsetX = (CONTAINER_W - w) / 2;
    const sceneTopY = cumY + TITLE_H + TITLE_GAP;
    const sceneBottomY = sceneTopY + h;
    metas.push({ key: island.key, absConnectorX: offsetX + island.connectorX, sceneTopY, sceneBottomY });
    cumY = sceneBottomY + SEA_GAP;
  }
  return { metas, totalH: cumY };
}

interface HudProps {
  level: number;
  xpIntoLevel: number;
  xpToNextLevel: number | null;
  materials: number;
  conqueredCount: number;
  totalMonsters: number;
}

function Hud({ level, xpIntoLevel, xpToNextLevel, materials, conqueredCount, totalMonsters }: HudProps) {
  const t = useT();
  const xpMax = xpToNextLevel != null ? xpIntoLevel + xpToNextLevel : xpIntoLevel;
  const xpPct = xpMax > 0 ? Math.min(100, Math.round((xpIntoLevel / xpMax) * 100)) : 100;
  return (
    <div className="flex items-center gap-3 rounded-full bg-white/85 px-4 py-1.5 shadow-sm backdrop-blur-sm">
      <span className="text-sm font-bold text-land-700">Lv.{level}</span>
      <div className="h-2 w-24 overflow-hidden rounded-full bg-black/10">
        <div className="h-full rounded-full bg-amber-400" style={{ width: `${xpPct}%` }} />
      </div>
      <span className="text-xs text-land-600">
        💎{materials} 🚩{conqueredCount}/{totalMonsters} · {t("map.captured")}
      </span>
    </div>
  );
}

function SeaPath({ metas }: { metas: IslandLayoutMeta[] }) {
  const segments: string[] = [];
  for (let i = 0; i < metas.length - 1; i++) {
    const a = metas[i];
    const b = metas[i + 1];
    const midY = (a.sceneBottomY + b.sceneTopY) / 2;
    segments.push(
      `M ${a.absConnectorX} ${a.sceneBottomY} C ${a.absConnectorX} ${midY}, ${b.absConnectorX} ${midY}, ${b.absConnectorX} ${b.sceneTopY}`,
    );
  }
  const d = segments.join(" ");
  return (
    <svg className="pointer-events-none absolute left-0 top-0" width={CONTAINER_W} height={metas.at(-1)?.sceneBottomY ?? 0} aria-hidden="true">
      <path d={d} fill="none" stroke="rgba(24,52,60,0.25)" strokeWidth={9} strokeLinecap="round" strokeDasharray="0.1 18" transform="translate(0 3)" />
      <path d={d} fill="none" stroke="#fdf3d7" strokeWidth={8} strokeLinecap="round" strokeDasharray="0.1 18" />
    </svg>
  );
}

export function ContinentMapPage() {
  const t = useT();
  const navigate = useNavigate();
  const ftue = useFtue();
  const { isLoading, error, regions, hero, materials, conqueredCount, totalMonsters, reload } = useContinentMap();
  const { metas } = useMemo(computeLayout, []);
  const sceneRefs = useRef(new Map<string, HTMLDivElement>());
  const hasScrolled = useRef(false);

  const regionsByKey = useMemo(() => new Map(regions.map((r) => [r.key, r])), [regions]);

  // FTUE step1:引导到 vowel_plains 里 order 最靠前(phoneme.id 最小)的一个未捕获栖息点。
  const ftueHighlightId = useMemo(() => {
    if (ftue.status !== "active" || ftue.step !== 1) return null;
    const vowelPlains = regionsByKey.get("vowel_plains");
    const node = vowelPlains?.nodes.find((n) => n.state === "notCaptured");
    return node?.phoneme.id ?? null;
  }, [ftue.status, ftue.step, regionsByKey]);

  // 进入页面先落在家园岛(「从家出发」),再由玩家自己往上划去探索,而不是直接跳到进度前沿。
  useEffect(() => {
    if (isLoading || error || hasScrolled.current || regions.length === 0) return;
    hasScrolled.current = true;
    const el = sceneRefs.current.get("home");
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [isLoading, error, regions]);

  const handleEnter = (phonemeId: number) => {
    if (ftue.status === "active" && ftue.step === 1 && phonemeId === ftueHighlightId) {
      ftue.advance();
    }
    navigate(`/learn/encounter/${phonemeId}`);
  };

  return (
    <div className="relative h-full w-full overflow-auto" style={{ backgroundImage: `url("${waterUrl}")`, backgroundRepeat: "repeat" }}>
      <style>{ISLAND_KEYFRAMES}</style>

      <div className="sticky top-3 z-50 flex justify-center">
        {!isLoading && !error && hero && (
          <Hud
            level={hero.level}
            xpIntoLevel={hero.xpIntoLevel}
            xpToNextLevel={hero.xpToNextLevel}
            materials={materials}
            conqueredCount={conqueredCount}
            totalMonsters={totalMonsters}
          />
        )}
        {error && (
          <div className="flex items-center gap-2 rounded-full bg-white/90 px-4 py-1.5 shadow-sm">
            <span className="max-w-[220px] truncate text-xs text-red-600">{error}</span>
            <button type="button" onClick={reload} className="shrink-0 rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white hover:bg-red-600">
              {t("error.tryAgain")}
            </button>
          </div>
        )}
      </div>

      {isLoading && (
        <div className="flex h-[70vh] items-center justify-center">
          <span className="animate-bounce text-5xl">🗺️</span>
        </div>
      )}

      {!isLoading && !error && regions.length > 0 && (
        <div className="relative mx-auto flex flex-col items-center" style={{ width: CONTAINER_W, paddingTop: TOP_PAD, paddingBottom: 48, gap: SEA_GAP }}>
          <SeaPath metas={metas} />
          {ALL_ISLANDS.map((island) =>
            island.key === "home" ? (
              <IslandScene
                key="home"
                island={island}
                isHome
                conqueredCount={conqueredCount}
                onEnter={handleEnter}
                sceneRef={(el) => {
                  if (el) sceneRefs.current.set("home", el);
                }}
              />
            ) : (
              <IslandScene
                key={island.key}
                island={island}
                region={regionsByKey.get(island.key)}
                conqueredCount={conqueredCount}
                onEnter={handleEnter}
                ftueHighlightPhonemeId={island.key === "vowel_plains" ? ftueHighlightId : null}
                sceneRef={(el) => {
                  if (el) sceneRefs.current.set(island.key, el);
                }}
              />
            ),
          )}
        </div>
      )}

      {ftue.status === "active" && ftue.step === 1 && (
        <button
          type="button"
          onClick={() => ftue.skip()}
          className="fixed bottom-24 right-4 z-[1200] rounded-full bg-white/90 px-4 py-2 text-xs font-bold
                     text-gray-500 shadow-md hover:bg-white md:bottom-6 cursor-pointer"
        >
          {t("ftue.skip")}
        </button>
      )}
    </div>
  );
}
