// 家园岛页(S5)—— 家园岛场景(城堡地标 + 20 格摆放网格)+ 合成台面板。
// 全屏路由,不套 PageContainer,和 /learn(ContinentMapPage)一样。
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useT } from "../i18n/I18nContext";
import { getBase, moveBuild as moveBuildApi, recallBuild as recallBuildApi, deliverOrder as deliverOrderApi } from "../api/base";
import type { BaseResponse, BaseBuildItem } from "../types/api";
import { BaseIslandScene } from "../components/game/BaseIslandScene";
import { ForgePanel } from "../components/game/ForgePanel";
import { OrderSheet } from "../components/game/OrderSheet";
import { WORD_SPRITE_KEYFRAMES } from "../components/game/WordEntitySprite";
import { ISLAND_KEYFRAMES } from "../components/game/IslandScene";
import { computeGridSlots } from "../game/base-island";
import { sfx } from "../audio/sfx";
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
  const [forgeInitialWordId, setForgeInitialWordId] = useState<number | undefined>(undefined);
  const [activeEntity, setActiveEntity] = useState<BaseBuildItem | null>(null);
  const [justForgedBuildId, setJustForgedBuildId] = useState<number | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [recalling, setRecalling] = useState(false);
  const [orderSheetOpen, setOrderSheetOpen] = useState(false);
  const [delivering, setDelivering] = useState(false);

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

  const handleGuestClick = useCallback(() => {
    setOrderSheetOpen(true);
  }, []);

  const handleOrderGotoForge = useCallback(() => {
    if (loadState.status !== "success" || !loadState.data.order) return;
    const occupied = new Set(loadState.data.builds.map((b) => `${b.gridX},${b.gridY}`));
    const firstEmpty = computeGridSlots().find((s) => !occupied.has(`${s.gridX},${s.gridY}`));
    if (!firstEmpty) {
      showActionMessage(t("base.islandFull"));
      return;
    }
    setForgeInitialWordId(loadState.data.order.wordId);
    setForgeTarget({ gridX: firstEmpty.gridX, gridY: firstEmpty.gridY });
    setOrderSheetOpen(false);
  }, [loadState, showActionMessage, t]);

  const handleDeliverOrder = useCallback(async () => {
    if (delivering) return;
    setDelivering(true);
    try {
      const result = await deliverOrderApi();
      if (result.ok) {
        sfx.coin();
        setTimeout(() => sfx.coin(), 140);
        setTimeout(() => sfx.coin(), 280);
        showActionMessage(`${t("base.orderRewardPrefix")}${result.rewardBlocks}${t("base.orderRewardSuffix")}`);
        setOrderSheetOpen(false);
        await fetchData();
      } else {
        showActionMessage(t("error.tryAgain"));
      }
    } catch {
      showActionMessage(t("error.tryAgain"));
    } finally {
      setDelivering(false);
    }
  }, [delivering, showActionMessage, t, fetchData]);

  return (
    <div
      className="relative h-full w-full overflow-auto pt-6"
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
          onGuestClick={handleGuestClick}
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
          initialWordId={forgeInitialWordId}
          onClose={() => {
            setForgeTarget(null);
            setForgeInitialWordId(undefined);
          }}
          onForgeSuccess={(build) => {
            setForgeTarget(null);
            setForgeInitialWordId(undefined);
            flashNewBuild(build.id);
            fetchData();
          }}
        />
      )}

      {orderSheetOpen && loadState.status === "success" && loadState.data.order && (
        <OrderSheet
          order={loadState.data.order}
          built={loadState.data.builds.some((b) => b.wordId === loadState.data.order!.wordId)}
          delivering={delivering}
          onClose={() => setOrderSheetOpen(false)}
          onDeliver={handleDeliverOrder}
          onGotoForge={handleOrderGotoForge}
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
  onGuestClick: () => void;
}

function BaseContent({
  data,
  moveBuildId,
  justForgedBuildId,
  onEmptySlotClick,
  onEntityClick,
  onForgeButtonClick,
  onGuestClick,
}: BaseContentProps) {
  const t = useT();
  const navigate = useNavigate();
  const ftue = useFtue();
  const forgeHighlighted = ftue.status === "active" && ftue.step === 4;
  return (
    <>
      <div className="sticky top-3 z-40 mx-auto flex w-full max-w-3xl flex-col gap-2 px-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate("/learn")}
            className="shrink-0 rounded-full bg-primary-50 px-4 py-2 text-sm font-bold text-primary-600 shadow-sm
                       hover:bg-primary-100 active:scale-95 transition-all cursor-pointer ml-auto"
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
          order={data.order}
          onGuestClick={onGuestClick}
        />
      </div>
    </>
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
  // 收回原来是 window.confirm() 弹原生浏览器对话框(用户反馈"好low"),改成同一张卡片内
  // 切一个确认子视图,和整站其它二次确认/错误反馈(ForgePanel 的内联错误提示等)风格一致。
  const [confirmingRecall, setConfirmingRecall] = useState(false);
  return (
    <div className="fixed inset-0 z-[900] flex items-end justify-center bg-black/20 sm:items-center" onClick={onClose}>
      <div
        className="mb-4 w-full max-w-xs rounded-2xl bg-white p-5 text-center shadow-xl sm:mb-0"
        onClick={(e) => e.stopPropagation()}
      >
        {confirmingRecall ? (
          <>
            <span className="text-3xl">🤔</span>
            <p className="mt-2 text-sm font-semibold text-gray-700">{t("base.recallConfirm")}</p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmingRecall(false)}
                disabled={recalling}
                className="flex-1 rounded-xl border border-gray-200 py-2.5 text-sm font-semibold text-gray-500
                           hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
              >
                {t("base.recallCancelButton")}
              </button>
              <button
                type="button"
                onClick={onRecall}
                disabled={recalling}
                className="flex-1 rounded-xl bg-red-500 py-2.5 text-sm font-bold text-white
                           hover:bg-red-600 disabled:opacity-50 cursor-pointer"
              >
                {recalling ? "…" : t("base.recallConfirmButton")}
              </button>
            </div>
          </>
        ) : (
          <>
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
                onClick={() => setConfirmingRecall(true)}
                className="flex-1 rounded-xl bg-red-50 py-2.5 text-sm font-bold text-red-500
                           hover:bg-red-100 cursor-pointer"
              >
                {t("base.recallButton")}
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
          </>
        )}
      </div>
    </div>
  );
}
