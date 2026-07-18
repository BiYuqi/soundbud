// 家园岛页(S5)—— 全屏路由,不套 PageContainer,和 /learn(ContinentMapPage)一样。
// S18:合成台/小客人订单/单词实体渲染整体退役(见 docs/tasks/s18-forge-sunset.md)。
// S19 19.1b 第一轮:群岛地形+树木复刻(docs/tasks/s19-living-world-shell.md),
// 四建筑/导航外壳(19.1/19.2/19.3)待用户圈定位置后再接入。
// S20 在此基础上接入「驯服一个音标→长出一个代表物」的世界成长。
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useT } from "../i18n/I18nContext";
import { getBase } from "../api/base";
import type { BaseResponse } from "../types/api";
import { FitStage } from "../components/game/FitStage";
import { LivingWorldArchipelago, LIVING_WORLD_KEYFRAMES } from "../components/game/LivingWorldScene";
import { SCENE_H, SCENE_W } from "../game/living-world-archipelago";
import { FtueCelebration } from "../components/ftue/FtueCelebration";

// 场景内海水本身是平涂纯色(参考图同款),页面留边取同一海色即视觉无缝。
const SEA_COLOR = "#47aba9";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; data: BaseResponse };

export function BasePage() {
  const t = useT();
  const navigate = useNavigate();
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });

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

  return (
    <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: SEA_COLOR }}>
      <style>{LIVING_WORLD_KEYFRAMES}</style>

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
          <div className="absolute right-3 top-3 z-40">
            <button
              type="button"
              onClick={() => navigate("/learn")}
              className="shrink-0 rounded-full bg-primary-50 px-4 py-2 text-sm font-bold text-primary-600 shadow-sm
                         hover:bg-primary-100 active:scale-95 transition-all cursor-pointer"
            >
              🗺️ {t("base.continueAdventure")}
            </button>
          </div>

          <FitStage width={SCENE_W} height={SCENE_H} seaColor={SEA_COLOR}>
            <LivingWorldArchipelago />
          </FitStage>
        </>
      )}

      <FtueCelebration />
    </div>
  );
}
