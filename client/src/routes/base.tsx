// 家园岛页(S5)—— 全屏路由,不套 PageContainer,和 /learn(ContinentMapPage)一样。
// S18:合成台/小客人订单/单词实体渲染整体退役(见 docs/tasks/s18-forge-sunset.md)。
// S19 19.1b 第一轮:群岛地形+树木复刻(docs/tasks/s19-living-world-shell.md),
// 四建筑/导航外壳(19.1/19.2/19.3)待用户圈定位置后再接入。
// S20 在此基础上接入「驯服一个音标→长出一个代表物」的世界成长。
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useT } from "../i18n/I18nContext";
import { getBase } from "../api/base";
import { getForest } from "../api/forest";
import { getProfileSummary } from "../api/profile";
import type { BaseResponse, ForestResponse } from "../types/api";
import { FitStage } from "../components/game/FitStage";
import { LivingWorldArchipelago, LIVING_WORLD_KEYFRAMES } from "../components/game/LivingWorldScene";
import { LivingWorldBuildings } from "../components/game/LivingWorldBuildings";
import { AmbientSky, AmbientWildlife, AMBIENT_KEYFRAMES } from "../components/game/AmbientLayer";
import { SCENE_H, SCENE_W } from "../game/living-world-archipelago";
import { FtueCelebration } from "../components/ftue/FtueCelebration";
import { WorldGrowthCelebration } from "../components/game/WorldGrowthCelebration";
import { useWorldCatalogUnlocks } from "../hooks/useWorldCatalogUnlocks";
import { GameHud } from "../components/game/GameHud";
import { useAuth } from "../context/AuthContext";

// 场景内海水本身是平涂纯色(参考图同款),页面留边取同一海色即视觉无缝。
const SEA_COLOR = "#47aba9";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; data: BaseResponse; forest: ForestResponse };

export function BasePage() {
  const t = useT();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });
  const [soundBlocks, setSoundBlocks] = useState(0);

  const fetchData = useCallback(async () => {
    setLoadState({ status: "loading" });
    try {
      const [data, forest] = await Promise.all([getBase(), getForest()]);
      setLoadState({ status: "success", data, forest });
    } catch (err) {
      const message = err instanceof Error ? err.message : t("error.loadFailed");
      setLoadState({ status: "error", message });
    }
  }, [t]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // S22:右上角 HUD 用的金币余额,和 /learn 页 Hud 一样单独拿 profile summary
  // (BaseResponse.soundBlocks 是按音标记的历史记录数组,不是余额,见 types/api.ts)。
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

  // S20 20.3:已驯服的音标 phonemeId → symbol。点击代表物大多读单词真人录音,但 48 个里有
  // 16 个(方案二临时换的配图词,没有 Word 表录音)读不了单词,退回读音标本身发音,
  // 所以 symbol 仍然需要保留传给 LivingWorldScene(见 NO_WORD_AUDIO_KEYS)。
  // 只有 status === "success" 时才有真实数据,其余状态传 null 让解锁 hook 等数据到达再判定。
  const unlockedPhonemes = useMemo(() => {
    if (loadState.status !== "success") return null;
    const map = new Map<number, string>();
    for (const monster of loadState.forest.monsters) {
      if (monster.tamed) map.set(monster.phonemeId, monster.symbol);
    }
    return map;
  }, [loadState]);

  const unlockedPhonemeIds = useMemo(
    () => (unlockedPhonemes ? new Set(unlockedPhonemes.keys()) : null),
    [unlockedPhonemes],
  );

  const { current: growingEntry, dismissCurrent } = useWorldCatalogUnlocks(unlockedPhonemeIds);

  return (
    <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: SEA_COLOR }}>
      <style>{LIVING_WORLD_KEYFRAMES}</style>
      <style>{AMBIENT_KEYFRAMES}</style>
      <AmbientSky />

      {loadState.status === "loading" && (
        <div className="flex h-full items-center justify-center">
          <span className="animate-bounce text-5xl">🏝️</span>
        </div>
      )}

      {loadState.status === "error" && (
        <div className="flex h-full flex-col items-center justify-center gap-3">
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
        <>
          <div className="absolute right-4 top-4 z-40 flex items-center gap-2">
            <GameHud
              nickname={user?.nickname ?? null}
              coins={soundBlocks}
              progressCurrent={unlockedPhonemes?.size ?? 0}
              progressTotal={loadState.forest.totalMonsters}
            />
            <button
              type="button"
              onClick={() => navigate("/settings")}
              title={t("base.settings")}
              aria-label={t("base.settings")}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full
                         bg-white/70 text-xl shadow-sm backdrop-blur-sm transition-all
                         hover:bg-white/90 active:scale-95 cursor-pointer"
            >
              ⚙️
            </button>
          </div>

          <FitStage width={SCENE_W} height={SCENE_H} seaColor={SEA_COLOR}>
            <LivingWorldArchipelago unlockedPhonemes={unlockedPhonemes ?? undefined} />
            <LivingWorldBuildings />
            <AmbientWildlife />
          </FitStage>
        </>
      )}

      <FtueCelebration />
      <WorldGrowthCelebration entry={growingEntry} onDone={dismissCurrent} />
    </div>
  );
}
