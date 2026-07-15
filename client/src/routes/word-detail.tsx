// S17 单词页重写 —— 全屏水面背景 + PixelCard(同 collection-detail 手法),路由迁到
// /collection/word/:id(旧 /learn/word/:id 保留 Navigate 重定向,见 App.tsx)。
// 上:返回(history back,退化到 /collection);中上:单词主卡一行排开;
// 中:拼音块分解(点音标块跳图鉴详情);下:相关词(最小对立对)横排卡片。
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getWord } from "../api/words";
import type { WordDetail as WordDetailType } from "../types/api";
import { useT } from "../i18n/I18nContext";
import { PhonemeBreakdown } from "../components/phoneme/PhonemeBreakdown";
import { AudioPlayer } from "../components/phoneme/AudioPlayer";
import { PixelCard } from "../components/ui/PixelCard";

import waterUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Background color.png";

const bgStyle = { backgroundImage: `url("${waterUrl}")`, backgroundRepeat: "repeat" } as const;

export function WordDetailPage() {
  const { id } = useParams<{ id: string }>();
  const t = useT();
  const navigate = useNavigate();
  const wordId = Number(id);

  const [word, setWord] = useState<WordDetailType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [is404, setIs404] = useState(false);

  useEffect(() => {
    if (Number.isNaN(wordId)) {
      setIs404(true);
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);
      setIs404(false);
      try {
        const result = await getWord(wordId);
        if (!cancelled) {
          setWord(result.word);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          if (
            err &&
            typeof err === "object" &&
            "error" in err &&
            (err as { error: { code: string } }).error.code === "NOT_FOUND"
          ) {
            setIs404(true);
          } else {
            const message =
              err && typeof err === "object" && "error" in err
                ? (err as { error: { message: string } }).error.message
                : t("error.loadFailed");
            setError(message);
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [wordId, t]);

  function goBack() {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/collection");
    }
  }

  // ─── Loading ──────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="relative flex h-full w-full items-center justify-center" style={bgStyle}>
        <span className="animate-bounce text-4xl">📖</span>
      </div>
    );
  }

  // ─── 404 ──────────────────────────────────────────────
  if (is404) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center gap-3" style={bgStyle}>
        <span className="text-5xl">📖</span>
        <p className="text-lg font-bold text-white" style={{ textShadow: "0 2px 0 rgba(24,52,60,0.6)" }}>
          {t("word.notFound")}
        </p>
        <p className="text-sm text-white/80">{t("word.notFoundMessage")}</p>
        <button
          type="button"
          onClick={() => navigate("/collection")}
          className="rounded-full bg-white/85 px-4 py-1.5 text-sm font-semibold text-land-700 shadow-sm backdrop-blur-sm"
        >
          ← {t("collection.backToCodex")}
        </button>
      </div>
    );
  }

  // ─── Error ────────────────────────────────────────────
  if (error || !word) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center gap-3" style={bgStyle}>
        <span className="text-5xl">⚠️</span>
        <p className="text-lg font-bold text-white" style={{ textShadow: "0 2px 0 rgba(24,52,60,0.6)" }}>
          {t("error.oops")}
        </p>
        <p className="text-sm text-white/80">{error ?? t("error.loadFailed")}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-full bg-white/85 px-4 py-1.5 text-sm font-semibold text-land-700 shadow-sm backdrop-blur-sm"
        >
          {t("error.tryAgain")}
        </button>
      </div>
    );
  }

  // ─── Success ──────────────────────────────────────────
  return (
    <div className="relative flex h-full w-full flex-col items-center overflow-hidden" style={bgStyle}>
      <div className="sticky top-3 z-50 flex w-full items-center px-4">
        <button
          type="button"
          onClick={goBack}
          className="rounded-full bg-white/85 px-4 py-1.5 text-sm font-semibold text-land-700 shadow-sm backdrop-blur-sm"
        >
          ← {t("word.back")}
        </button>
      </div>

      <div className="flex min-h-0 w-full flex-1 items-center justify-center px-6 py-3">
        <PixelCard className="flex max-h-full w-[900px] max-w-[95vw] flex-col gap-4 overflow-hidden p-6">
          {/* 单词主卡:emoji + 单词 + 音标 + 释义 + 播放,一行排开 */}
          <div className="flex shrink-0 flex-wrap items-center gap-4 border-b border-gray-100 pb-4">
            <span className="text-6xl" aria-hidden="true">
              {word.image ?? "📖"}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <h1 className="truncate text-3xl font-extrabold text-land-700">{word.word}</h1>
              <div className="flex flex-wrap items-center gap-2">
                {word.phonetic && (
                  <span className="font-mono text-base text-primary-500">{word.phonetic}</span>
                )}
                <span className="text-sm text-gray-500">{word.meaning}</span>
              </div>
            </div>
            {word.audioUrl && <AudioPlayer audioUrl={word.audioUrl} />}
          </div>

          {/* 拼音块分解 */}
          {word.phonemeBreakdown.length > 0 && (
            <div className="shrink-0">
              <PhonemeBreakdown word={word.word} breakdown={word.phonemeBreakdown} />
            </div>
          )}

          {/* 相关词(最小对立对) */}
          {word.minimalPairs.length > 0 && (
            <div className="min-h-0 flex-1 overflow-y-auto border-t border-gray-100 pt-4">
              <h2 className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-land-700">
                <span>🔗</span>
                <span>{t("word.relatedWords")}</span>
              </h2>
              <p className="mb-3 text-xs text-gray-400">{t("word.relatedHint")}</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {word.minimalPairs.map((pair, idx) => (
                  <div
                    key={`${pair.word}-${idx}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => navigate(`/collection/word/${pair.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        navigate(`/collection/word/${pair.id}`);
                      }
                    }}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-100 bg-white/70
                               p-3 transition-all duration-200 hover:border-primary-300 hover:-translate-y-0.5
                               hover:shadow-sm active:scale-[0.98]
                               focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="text-lg font-bold text-gray-700">{pair.word}</span>
                      {pair.phonetic && (
                        <span className="ml-1.5 font-mono text-sm text-primary-500">{pair.phonetic}</span>
                      )}
                      <span className="ml-2 text-xs text-gray-400">{pair.meaning}</span>
                    </div>
                    {pair.phoneme && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const breakdownItem = word.phonemeBreakdown.find((b) => b.phoneme === pair.phoneme);
                          if (breakdownItem) {
                            navigate(`/collection/${breakdownItem.phonemeId}`);
                          }
                        }}
                        className="inline-flex shrink-0 items-center rounded-full border border-primary-200
                                   bg-primary-50 px-2 py-0.5 text-[11px] font-semibold text-primary-500
                                   hover:bg-primary-100 transition-colors
                                   focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-300"
                      >
                        {pair.phoneme}
                      </button>
                    )}
                    {pair.audioUrl && (
                      <div className="shrink-0">
                        <AudioPlayer audioUrl={pair.audioUrl} size="sm" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </PixelCard>
      </div>
    </div>
  );
}
