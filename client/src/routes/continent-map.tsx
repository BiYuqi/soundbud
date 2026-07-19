// 群岛长卷轴地图(S1,S8 改版)—— 一片大海纵向滚动:单元音草原(顶,默认视口)→ … →
// 半元音·舌侧音森林(底)。视觉照 /map-sample 手法:Tiny Swords 素材 + 手写构图,
// 禁随机撒 tile、禁 Kenney UI。S8:删除装饰性「我的岛」、教学顺序置顶不自动滚动、
// 左侧岛屿索引、HUD 移右上角重做。
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useT } from "../i18n/I18nContext";
import { useContinentMap } from "../hooks/useContinentMap";
import { IslandScene, ISLAND_KEYFRAMES } from "../components/game/IslandScene";
import { IslandIndex, type IslandIndexItem } from "../components/game/IslandIndex";
import { BackToIslandButton } from "../components/layout/BackToIslandButton";
import { ALL_ISLANDS, type IslandDef } from "../game/island-layouts";
import { useFtue } from "../context/FtueContext";
import { useAuth } from "../context/AuthContext";
import { getProfileSummary } from "../api/profile";

import waterUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Background color.png";
import carvedUrl from "../assets/pixel/Tiny Swords/UI/Banners/Carved_3Slides.png";
import coinUrl from "../assets/pixel/Tiny Swords (Free Pack)/UI Elements/UI Elements/Icons/Icon_03.png";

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

// 2026-07-14 用户反馈原两层 Ribbon+Carved 堆叠"上下摆弄很丑"，改成单块木牌，
// 内容收进一个面板：昵称 + 🪙金币余额 + 🚩已捕获 x/48。
// 同日：奖励物命名/图标在探险页 HUD(🔷 emoji)、战斗胜利结算(金币像素图标)、图鉴详情页(文案
// "音块")三处不一致，用户确认统一叫"金币"、图标统一用现有的像素金币图(Icon_03.png)。
// 原 Lv.x/经验条已按用户要求移除——等级系统目前不解锁任何东西(技能表是死代码、
// 海盗湾胜利也不发经验)，展示这个数字纯属误导，参见 profile 页 autoJump 需求讨论。
// 星星能量（原 💎 那个数字）背后是 starEnergy 森林商店，但前端从未做过商店页面，
// 全仓库找不到第二个消费点，是个孤儿数据，这次一并从 HUD 里去掉（后端逻辑不动）。
interface HudProps {
  nickname: string | null;
  soundBlocks: number;
  conqueredCount: number;
  totalMonsters: number;
}

function Hud({ nickname, soundBlocks, conqueredCount, totalMonsters }: HudProps) {
  const panelW = 180;
  const panelH = 64;
  return (
    <div className="relative" style={{ width: panelW, height: panelH }}>
      <img src={carvedUrl} alt="" width={panelW} height={panelH} className="pixelated absolute inset-0" />
      <div className="absolute inset-0 flex flex-col justify-center gap-1 px-4">
        {nickname && (
          <span className="truncate text-xs font-bold" style={{ color: "#6f6046" }}>
            {nickname}
          </span>
        )}
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-xs font-bold" style={{ color: "#6f6046" }}>
            <img src={coinUrl} alt="" width={14} height={14} className="pixelated" />
            {soundBlocks}
          </span>
          <span className="text-xs font-bold" style={{ color: "#6f6046" }}>
            🚩{conqueredCount}/{totalMonsters}
          </span>
        </div>
      </div>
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
  const { user } = useAuth();
  const { isLoading, error, regions, hero, conqueredCount, totalMonsters, reload } = useContinentMap();
  const { metas } = useMemo(computeLayout, []);
  const sceneRefs = useRef(new Map<string, HTMLDivElement>());
  const scrollRef = useRef<HTMLDivElement>(null);
  const [currentKey, setCurrentKey] = useState<string | null>(null);
  const hasAutoJumpedRef = useRef(false);
  const [soundBlocks, setSoundBlocks] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getProfileSummary()
      .then((summary) => {
        if (!cancelled) setSoundBlocks(summary.soundBlocks);
      })
      .catch(() => {
        // HUD 展示用,拿不到就维持 0,不影响主流程
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const regionsByKey = useMemo(() => new Map(regions.map((r) => [r.key, r])), [regions]);

  // FTUE step1:引导到 vowel_plains 里 order 最靠前(phoneme.id 最小)的一个未捕获栖息点。
  const ftueHighlightId = useMemo(() => {
    if (ftue.status !== "active" || ftue.step !== 1) return null;
    const vowelPlains = regionsByKey.get("vowel_plains");
    const node = vowelPlains?.nodes.find((n) => n.state === "notCaptured");
    return node?.phoneme.id ?? null;
  }, [ftue.status, ftue.step, regionsByKey]);

  // S8 8.4 —— 玩家进度前沿:第一座「已解锁且还有未捕获怪」的岛(regions 已按 order 升序,与卷轴顶到底一致)。
  const frontierKey = useMemo(() => {
    const frontier = regions.find((r) => r.unlocked && r.nodes.some((n) => n.state === "notCaptured"));
    return frontier?.key ?? null;
  }, [regions]);

  const indexItems: IslandIndexItem[] = useMemo(
    () =>
      regions.map((r) => ({
        key: r.key,
        captured: r.nodes.filter((n) => n.state === "captured").length,
        total: r.nodes.length,
        unlocked: r.unlocked,
      })),
    [regions],
  );

  // S8 8.4 —— IntersectionObserver 跟踪滚动容器内当前视口所在岛,驱动左侧索引高亮。
  useEffect(() => {
    if (isLoading || error || regions.length === 0) return;
    const root = scrollRef.current;
    if (!root) return;
    const ratios = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const key = (entry.target as HTMLElement).dataset.islandKey;
          if (key) ratios.set(key, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        let bestKey: string | null = null;
        let bestRatio = 0;
        for (const [key, ratio] of ratios) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestKey = key;
          }
        }
        if (bestKey) setCurrentKey(bestKey);
      },
      { root, threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    for (const el of sceneRefs.current.values()) observer.observe(el);
    return () => observer.disconnect();
  }, [isLoading, error, regions]);

  const jumpToIsland = (key: string) => {
    sceneRefs.current.get(key)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // S16 追加:profile 页「自动跳转」开关开启时,进入探险页自动触发一次「继续」按钮的跳转,
  // 免得手动点;每次挂载只跳一次,避免 reload() 之类的数据刷新反复打断用户滚动位置。
  useEffect(() => {
    if (hasAutoJumpedRef.current) return;
    if (isLoading || error || !frontierKey) return;
    if (!(user?.autoJumpToNext ?? true)) return;
    hasAutoJumpedRef.current = true;
    jumpToIsland(frontierKey);
  }, [isLoading, error, frontierKey, user?.autoJumpToNext]);

  const handleEnter = (phonemeId: number) => {
    if (ftue.status === "active" && ftue.step === 1 && phonemeId === ftueHighlightId) {
      ftue.advance();
    }
    navigate(`/learn/encounter/${phonemeId}`);
  };

  return (
    <div className="relative h-full w-full">
      <BackToIslandButton />
      <div
        ref={scrollRef}
        className="h-full w-full overflow-auto"
        style={{ backgroundImage: `url("${waterUrl}")`, backgroundRepeat: "repeat" }}
      >
        <style>{ISLAND_KEYFRAMES}</style>

        {!isLoading && !error && hero && (
          <div className="pointer-events-none sticky top-3 z-50 flex w-full justify-end pr-3">
            <Hud
              nickname={user?.nickname ?? null}
              soundBlocks={soundBlocks}
              conqueredCount={conqueredCount}
              totalMonsters={totalMonsters}
            />
          </div>
        )}
        {error && (
          <div className="pointer-events-none sticky top-3 z-50 flex w-full justify-center">
            <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-white/90 px-4 py-1.5 shadow-sm">
              <span className="max-w-[220px] truncate text-xs text-red-600">{error}</span>
              <button type="button" onClick={reload} className="shrink-0 rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white hover:bg-red-600">
                {t("error.tryAgain")}
              </button>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="flex h-[70vh] items-center justify-center">
            <span className="animate-bounce text-5xl">🗺️</span>
          </div>
        )}

        {!isLoading && !error && regions.length > 0 && (
          <div className="relative mx-auto flex flex-col items-center" style={{ width: CONTAINER_W, paddingTop: TOP_PAD, paddingBottom: 48, gap: SEA_GAP }}>
            <SeaPath metas={metas} />
            {ALL_ISLANDS.map((island) => (
              <IslandScene
                key={island.key}
                island={island}
                region={regionsByKey.get(island.key)}
                conqueredCount={conqueredCount}
                onEnter={handleEnter}
                ftueHighlightPhonemeId={island.key === "vowel_plains" ? ftueHighlightId : null}
                sceneRef={(el) => {
                  if (el) {
                    sceneRefs.current.set(island.key, el);
                    el.dataset.islandKey = island.key;
                  }
                }}
              />
            ))}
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

      {!isLoading && !error && regions.length > 0 && (
        <IslandIndex items={indexItems} currentKey={currentKey} frontierKey={frontierKey} onJump={jumpToIsland} />
      )}
    </div>
  );
}
