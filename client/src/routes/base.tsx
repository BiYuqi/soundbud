// 家园岛页(S5)—— 全屏路由,不套 PageContainer,和 /learn(ContinentMapPage)一样。
// S18:合成台/小客人订单/单词实体渲染整体退役(见 docs/tasks/s18-forge-sunset.md)。
// 本页目前只是过渡态展示(城堡+地形),S19 会替换成铺满视口的 Living World 大场景,
// S20 在此基础上接入「驯服一个音标→长出一个代表物」的世界成长。
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useT } from "../i18n/I18nContext";
import { getBase } from "../api/base";
import type { BaseResponse } from "../types/api";
import { BaseIslandScene } from "../components/game/BaseIslandScene";
import { ISLAND_KEYFRAMES } from "../components/game/IslandScene";
import { FtueCelebration } from "../components/ftue/FtueCelebration";

import waterUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Background color.png";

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
    <div
      className="relative h-full w-full overflow-auto pt-6"
      style={{ backgroundImage: `url("${waterUrl}")`, backgroundRepeat: "repeat" }}
    >
      <style>{ISLAND_KEYFRAMES}</style>

      {loadState.status === "loading" && (
        <div className="flex h-[70vh] items-center justify-center">
          <span className="animate-bounce text-5xl">🏝️</span>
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
        <>
          <div className="sticky top-3 z-40 mx-auto flex w-full max-w-3xl justify-end px-3">
            <button
              type="button"
              onClick={() => navigate("/learn")}
              className="shrink-0 rounded-full bg-primary-50 px-4 py-2 text-sm font-bold text-primary-600 shadow-sm
                         hover:bg-primary-100 active:scale-95 transition-all cursor-pointer"
            >
              🗺️ {t("base.continueAdventure")}
            </button>
          </div>

          <div className="relative mx-auto flex flex-col items-center" style={{ paddingTop: 24, paddingBottom: 48 }}>
            <BaseIslandScene />
          </div>
        </>
      )}

      <FtueCelebration />
    </div>
  );
}
