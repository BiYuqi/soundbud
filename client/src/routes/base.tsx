// 家园岛页(S5)—— 音块背包条 + 家园岛场景(城堡地标 + 20 格摆放网格)+ 合成台面板。
// 全屏路由,不套 PageContainer,和 /learn(ContinentMapPage)一样。
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useT } from "../i18n/I18nContext";
import { getBase, moveBuild as moveBuildApi, recallBuild as recallBuildApi } from "../api/base";
import type { BaseResponse, BaseBuildItem } from "../types/api";
import { BaseIslandScene } from "../components/game/BaseIslandScene";
import { ForgePanel } from "../components/game/ForgePanel";
import { WORD_SPRITE_KEYFRAMES } from "../components/game/WordEntitySprite";
import { ISLAND_KEYFRAMES } from "../components/game/IslandScene";
import { computeGridSlots } from "../game/base-island";
import { useFtue } from "../context/FtueContext";
import { FtueCelebration } from "../components/ftue/FtueCelebration";

import waterUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Background color.png";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; data: BaseResponse };

export function BasePage() {
  const t = useT();
  const ftue = useFtue();
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });
  const [moveBuildId, setMoveBuildId] = useState<number | null>(null);
  const [forgeTarget, setForgeTarget] = useState<{ gridX: number; gridY: number } | null>(null);
  const [activeEntity, setActiveEntity] = useState<BaseBuildItem | null>(null);
  const [justForgedBuildId, setJustForgedBuildId] = useState<number | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [recalling, setRecalling] = useState(false);

  const fetchData = useCallback(async () => {
    setLoadState({ status: "loading" });
    try {
      const data = await getBase();
      setLoadState({ status: "success", data });
    } catch (err) {
      const message = err instanceof Error ? err.message : t("error.loadFailed");
      setLoadState({ status: "error", message });
    }
  }, [t]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const wordAudioMap = useMemo(() => {
    const map = new Map<number, string | null>();
    if (loadState.status === "success") {
      for (const r of loadState.data.recipes) map.set(r.wordId, r.audioUrl);
    }
    return map;
  }, [loadState]);

  const flashNewBuild = useCallback((buildId: number) => {
    setJustForgedBuildId(buildId);
    setTimeout(() => setJustForgedBuildId((cur) => (cur === buildId ? null : cur)), 1600);
  }, []);

  const showActionMessage = useCallback((msg: string) => {
    setActionMessage(msg);
    setTimeout(() => setActionMessage((cur) => (cur === msg ? null : cur)), 2200);
  }, []);

  const handleEmptySlotClick = useCallback(
    async (gridX: number, gridY: number) => {
      if (moveBuildId !== null) {
        const buildId = moveBuildId;
        setMoveBuildId(null);
        try {
          const result = await moveBuildApi(buildId, { gridX, gridY });
          if (result.ok) {
            await fetchData();
          } else {
            showActionMessage(t("base.gridOccupied"));
          }
        } catch {
          showActionMessage(t("error.tryAgain"));
        }
        return;
      }
      setForgeTarget({ gridX, gridY });
    },
    [moveBuildId, fetchData, showActionMessage, t],
  );

  const handleEntityClick = useCallback(
    (build: BaseBuildItem) => {
      setActiveEntity(build);
      const audioUrl = wordAudioMap.get(build.wordId);
      if (audioUrl) new Audio(audioUrl).play().catch(() => {});
    },
    [wordAudioMap],
  );

  const handleForgeButtonClick = useCallback(() => {
    if (loadState.status !== "success") return;
    const occupied = new Set(loadState.data.builds.map((b) => `${b.gridX},${b.gridY}`));
    const firstEmpty = computeGridSlots().find((s) => !occupied.has(`${s.gridX},${s.gridY}`));
    if (!firstEmpty) {
      showActionMessage(t("base.islandFull"));
      return;
    }
    setForgeTarget({ gridX: firstEmpty.gridX, gridY: firstEmpty.gridY });
    // 合成台这步只是提示,不强制真的合成成功——新号此时往往连一个配方的材料都凑不齐
    // (最少需要 2 个音标),点开面板看一眼就算完成引导,避免卡死在 step 4。
    if (ftue.status === "active" && ftue.step === 4) ftue.advance();
  }, [loadState, showActionMessage, t, ftue]);

  return (
    <div
      className="relative h-full w-full overflow-auto"
      style={{ backgroundImage: `url("${waterUrl}")`, backgroundRepeat: "repeat" }}
    >
      <style>{ISLAND_KEYFRAMES}</style>
      <style>{WORD_SPRITE_KEYFRAMES}</style>

      {loadState.status === "loading" && (
        <div className="flex h-[70vh] items-center justify-center">
          <span className="animate-bounce text-5xl">🔨</span>
        </div>
      )}

      {loadState.status === "error" && (
        <div className="flex h-[70vh] flex-col items-center justify-center gap-3">
          <span className="text-sm text-red-500">{loadState.message}</span>
          <button
            type="button"
            onClick={fetchData}
            className="rounded-full bg-red-500 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-600 cursor-pointer"
          >
            {t("error.tryAgain")}
          </button>
        </div>
      )}

      {loadState.status === "success" && (
        <BaseContent
          data={loadState.data}
          moveBuildId={moveBuildId}
          justForgedBuildId={justForgedBuildId}
          onEmptySlotClick={handleEmptySlotClick}
          onEntityClick={handleEntityClick}
          onForgeButtonClick={handleForgeButtonClick}
        />
      )}

      {actionMessage && (
        <div className="fixed bottom-6 left-1/2 z-[1100] -translate-x-1/2 rounded-full bg-black/80 px-4 py-2 text-sm font-semibold text-white shadow-lg">
          {actionMessage}
        </div>
      )}

      {forgeTarget && loadState.status === "success" && (
        <ForgePanel
          recipes={loadState.data.recipes}
          soundBlocks={loadState.data.soundBlocks}
          gridX={forgeTarget.gridX}
          gridY={forgeTarget.gridY}
          onClose={() => setForgeTarget(null)}
          onForgeSuccess={(build) => {
            setForgeTarget(null);
            flashNewBuild(build.id);
            fetchData();
          }}
        />
      )}

      <FtueCelebration />

      {activeEntity && (
        <EntityActionSheet
          build={activeEntity}
          recalling={recalling}
          onClose={() => setActiveEntity(null)}
          onMove={() => {
            setMoveBuildId(activeEntity.id);
            setActiveEntity(null);
          }}
          onRecall={async () => {
            if (!window.confirm(t("base.recallConfirm"))) return;
            setRecalling(true);
            try {
              await recallBuildApi(activeEntity.id);
              setActiveEntity(null);
              await fetchData();
            } catch {
              showActionMessage(t("error.tryAgain"));
            } finally {
              setRecalling(false);
            }
          }}
        />
      )}
    </div>
  );
}

interface BaseContentProps {
  data: BaseResponse;
  moveBuildId: number | null;
  justForgedBuildId: number | null;
  onEmptySlotClick: (gridX: number, gridY: number) => void;
  onEntityClick: (build: BaseBuildItem) => void;
  onForgeButtonClick: () => void;
}

function BaseContent({
  data,
  moveBuildId,
  justForgedBuildId,
  onEmptySlotClick,
  onEntityClick,
  onForgeButtonClick,
}: BaseContentProps) {
  const t = useT();
  const navigate = useNavigate();
  const ftue = useFtue();
  const forgeHighlighted = ftue.status === "active" && ftue.step === 4;
  return (
    <>
      <div className="sticky top-3 z-40 mx-auto flex w-full max-w-3xl flex-col gap-2 px-3">
        <div className="flex items-center gap-2">
          <SoundBlockBar soundBlocks={data.soundBlocks} />
          <button
            type="button"
            onClick={() => navigate("/learn")}
            className="shrink-0 rounded-full bg-primary-50 px-4 py-2 text-sm font-bold text-primary-600 shadow-sm
                       hover:bg-primary-100 active:scale-95 transition-all cursor-pointer"
          >
            🗺️ {t("base.continueAdventure")}
          </button>
          <div className="relative shrink-0">
            {forgeHighlighted && (
              <>
                <span className="pointer-events-none absolute -inset-1.5 rounded-full border-4 border-amber-300 animate-ping" />
                <div className="pointer-events-none absolute left-1/2 top-full mt-2 w-max max-w-[160px] -translate-x-1/2 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold text-white shadow-md">
                  {t("ftue.forgeHint")}
                </div>
              </>
            )}
            <button
              type="button"
              onClick={onForgeButtonClick}
              className="shrink-0 rounded-full bg-primary-500 px-4 py-2 text-sm font-bold text-white shadow-md
                         hover:bg-primary-600 active:scale-95 transition-all cursor-pointer"
            >
              🔨 {t("base.forgeButton")}
            </button>
          </div>
        </div>
        {moveBuildId !== null && (
          <div className="self-center rounded-full bg-amber-100 px-4 py-1 text-xs font-semibold text-amber-700 shadow-sm">
            {t("base.moveHint")}
          </div>
        )}
      </div>

      <div className="relative mx-auto flex flex-col items-center" style={{ paddingTop: 24, paddingBottom: 48 }}>
        <BaseIslandScene
          builds={data.builds}
          moveModeBuildId={moveBuildId}
          justForgedBuildId={justForgedBuildId}
          onEmptySlotClick={onEmptySlotClick}
          onEntityClick={onEntityClick}
        />
      </div>
    </>
  );
}

function SoundBlockBar({ soundBlocks }: { soundBlocks: BaseResponse["soundBlocks"] }) {
  const t = useT();
  if (soundBlocks.length === 0) {
    return (
      <div className="flex-1 rounded-full bg-white/85 px-4 py-2 text-xs text-gray-400 shadow-sm backdrop-blur-sm">
        {t("base.noSoundBlocksYet")}
      </div>
    );
  }
  return (
    <div className="flex flex-1 gap-2 overflow-x-auto rounded-full bg-white/85 px-3 py-2 shadow-sm backdrop-blur-sm">
      {soundBlocks.map((b) => (
        <button
          key={b.phonemeId}
          type="button"
          onClick={() => b.audioUrl && new Audio(b.audioUrl).play().catch(() => {})}
          className="flex shrink-0 items-center gap-1 rounded-full bg-primary-50 px-2.5 py-1 text-primary-700
                     hover:bg-primary-100 active:scale-95 transition-all cursor-pointer"
        >
          <span className="font-mono text-xs font-bold">{b.symbol}</span>
          <span className="rounded-full bg-primary-500 px-1.5 text-[10px] font-bold text-white">{b.soundBlocks}</span>
        </button>
      ))}
    </div>
  );
}

interface EntityActionSheetProps {
  build: BaseBuildItem;
  recalling: boolean;
  onClose: () => void;
  onMove: () => void;
  onRecall: () => void;
}

function EntityActionSheet({ build, recalling, onClose, onMove, onRecall }: EntityActionSheetProps) {
  const t = useT();
  return (
    <div className="fixed inset-0 z-[900] flex items-end justify-center bg-black/20 sm:items-center" onClick={onClose}>
      <div
        className="mb-4 w-full max-w-xs rounded-2xl bg-white p-5 text-center shadow-xl sm:mb-0"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold text-gray-800">{build.word}</h3>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onMove}
            className="flex-1 rounded-xl bg-primary-50 py-2.5 text-sm font-bold text-primary-600
                       hover:bg-primary-100 cursor-pointer"
          >
            {t("base.moveButton")}
          </button>
          <button
            type="button"
            onClick={onRecall}
            disabled={recalling}
            className="flex-1 rounded-xl bg-red-50 py-2.5 text-sm font-bold text-red-500
                       hover:bg-red-100 disabled:opacity-50 cursor-pointer"
          >
            {recalling ? "…" : t("base.recallButton")}
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mt-3 w-full rounded-xl border border-gray-200 py-2 text-sm font-semibold text-gray-500
                     hover:bg-gray-50 cursor-pointer"
        >
          {t("base.closeButton")}
        </button>
      </div>
    </div>
  );
}
