// S6 再遇训练场 —— 取代 v1「最近错题」页(玩法已改版,不再有"错题"概念)。
// 列出已捕获的声音怪,点一张卡直接进 EncounterPage 做一次再遇听辨,复用 S3 遭遇页,不重建 /practice 四模式。
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useT } from "../i18n/I18nContext";
import { getForest } from "../api/forest";
import { regionTheme } from "../game/regions";
import type { ConqueredMonster } from "../types/api";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; monsters: ConqueredMonster[] };

export function ReviewPage() {
  const t = useT();
  const navigate = useNavigate();
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });

  const fetchData = useCallback(async () => {
    setLoadState({ status: "loading" });
    try {
      const forest = await getForest();
      setLoadState({ status: "success", monsters: forest.monsters });
    } catch (err) {
      const message = err instanceof Error ? err.message : t("error.loadFailed");
      setLoadState({ status: "error", message });
    }
  }, [t]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ─── Loading ──────────────────────────────────────────
  if (loadState.status === "loading") {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-10 w-48 bg-gray-200 rounded-xl" />
        <div className="h-6 w-72 bg-gray-100 rounded-lg" />
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  // ─── Error ────────────────────────────────────────────
  if (loadState.status === "error") {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4 text-center">
        <span className="text-5xl">😵</span>
        <h2 className="text-xl font-bold text-gray-700">{t("error.oops")}</h2>
        <p className="text-gray-400">{loadState.message}</p>
        <button
          type="button"
          onClick={fetchData}
          className="px-6 py-3 rounded-2xl bg-primary-500 text-white text-lg font-bold
                     hover:bg-primary-600 active:scale-95 transition-all cursor-pointer"
        >
          {t("error.tryAgain")}
        </button>
      </div>
    );
  }

  // ─── Success ──────────────────────────────────────────
  const { monsters } = loadState;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold text-primary-600">{t("review.title")}</h1>
        <p className="text-gray-500 text-lg mt-1">{t("review.subtitle")}</p>
      </div>

      {monsters.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
          <span className="text-6xl">👂</span>
          <p className="text-lg font-bold text-gray-500 mt-4">{t("review.empty")}</p>
          <p className="text-sm text-gray-400 mt-1">{t("review.emptyHint")}</p>
          <button
            type="button"
            onClick={() => navigate("/learn")}
            className="mt-4 inline-flex items-center gap-2 bg-primary-500 text-white px-6 py-3 rounded-xl
                       text-lg font-semibold hover:bg-primary-600 transition-colors cursor-pointer"
          >
            🗺️ {t("review.emptyCta")}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
          {monsters.map((m) => {
            const theme = regionTheme(m.region);
            return (
              <button
                key={m.phonemeId}
                type="button"
                onClick={() => navigate(`/learn/encounter/${m.phonemeId}`)}
                className="relative flex flex-col items-center gap-1.5 rounded-2xl border border-gray-200 bg-white p-3
                           hover:border-primary-300 hover:shadow-md active:scale-95 transition-all cursor-pointer"
              >
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-full text-lg font-mono font-bold text-white"
                  style={{ backgroundColor: theme.accent }}
                >
                  {m.symbol}
                </span>
                <span className="text-xs text-gray-400">
                  {theme.emoji} {t(`region.${m.region}`)}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    m.tamed ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-400"
                  }`}
                >
                  {m.tamed ? t("collection.tamedBadge") : t("collection.notTamedLabel")}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
