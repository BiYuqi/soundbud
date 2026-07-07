import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getWord } from "../api/words";
import type { WordDetail as WordDetailType } from "../types/api";
import { useT } from "../i18n/I18nContext";
import { PhonemeBreakdown } from "../components/phoneme/PhonemeBreakdown";
import { AudioPlayer } from "../components/phoneme/AudioPlayer";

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

  // ─── Loading ──────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded-xl w-32" />
        <div className="h-40 bg-gray-200 rounded-2xl" />
        <div className="h-32 bg-gray-200 rounded-2xl" />
        <div className="h-48 bg-gray-200 rounded-2xl" />
      </div>
    );
  }

  // ─── 404 ──────────────────────────────────────────────
  if (is404) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <span className="text-6xl mb-4">📖</span>
        <h1 className="text-2xl font-bold text-gray-700 mb-2">
          {t("word.notFound")}
        </h1>
        <p className="text-gray-400 mb-6">{t("word.notFoundMessage")}</p>
        <Link
          to="/learn"
          className="px-6 py-3 rounded-xl bg-primary-500 text-white font-semibold
                     hover:bg-primary-600 transition-colors"
        >
          {t("detail.backToMap")}
        </Link>
      </div>
    );
  }

  // ─── Error ────────────────────────────────────────────
  if (error || !word) {
    return (
      <div className="rounded-2xl bg-red-50 border border-red-200 p-6 text-center">
        <span className="text-4xl mb-2 block">⚠️</span>
        <p className="text-lg font-bold text-red-600 mb-1">{t("error.oops")}</p>
        <p className="text-sm text-red-400 mb-4">{error ?? t("error.loadFailed")}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-5 py-2 rounded-xl bg-red-500 text-white font-semibold
                     hover:bg-red-600 transition-colors cursor-pointer"
        >
          {t("error.tryAgain")}
        </button>
      </div>
    );
  }

  // ─── Success ──────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* ── Top navigation ── */}
      <nav className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (window.history.length > 1) {
              navigate(-1);
            } else {
              navigate("/learn");
            }
          }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-500
                     hover:text-primary-600 transition-colors cursor-pointer"
        >
          <span aria-hidden="true">←</span>
          <span>{t("word.back")}</span>
        </button>
      </nav>

      {/* ── Word hero card ── */}
      <section className="bg-white rounded-2xl border-2 border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          {/* Word image / emoji */}
          <span className="text-7xl select-none" aria-hidden="true">
            {word.image ?? "📖"}
          </span>

          {/* Word text + meaning */}
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-4xl font-extrabold text-gray-800 tracking-wide mb-1">
              {word.word}
            </h1>
            {word.phonetic && (
              <p className="text-lg text-primary-400 font-mono mb-1">{word.phonetic}</p>
            )}
            <p className="text-lg text-gray-400">{word.meaning}</p>
          </div>
        </div>

        {/* Audio player */}
        {word.audioUrl && (
          <div className="mt-4 border-t border-gray-100 pt-4">
            <AudioPlayer audioUrl={word.audioUrl} />
          </div>
        )}
      </section>

      {/* ── Phoneme breakdown ── */}
      {word.phonemeBreakdown.length > 0 && (
        <section className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span>🔤</span>
            <span>{t("word.breakdown")}</span>
          </h2>
          <PhonemeBreakdown word={word.word} breakdown={word.phonemeBreakdown} />
        </section>
      )}

      {/* ── Minimal pairs / Related words ── */}
      {word.minimalPairs.length > 0 && (
        <section className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
            <span>🔗</span>
            <span>{t("word.relatedWords")}</span>
          </h2>
          <p className="text-sm text-gray-400 mb-4">{t("word.relatedHint")}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {word.minimalPairs.map((pair, idx) => (
              <div
                key={`${pair.word}-${idx}`}
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/learn/word/${pair.id}`)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigate(`/learn/word/${pair.id}`);
                  }
                }}
                className="flex items-center gap-3 bg-gray-50 rounded-xl p-3
                           border border-gray-100 transition-all duration-200
                           hover:bg-gray-100 hover:border-primary-300 hover:shadow-sm
                           hover:-translate-y-0.5 active:scale-[0.98]
                           cursor-pointer
                           focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200"
              >
                {/* Word + meaning */}
                <div className="flex-1 min-w-0">
                  <span className="text-lg font-bold text-gray-700">{pair.word}</span>
                  <span className="text-xs text-gray-400 ml-2">{pair.meaning}</span>
                </div>
                {/* Shared phoneme tag */}
                {pair.phoneme && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const breakdownItem = word.phonemeBreakdown.find(
                        (b) => b.phoneme === pair.phoneme,
                      );
                      if (breakdownItem) {
                        navigate(`/learn/phoneme/${breakdownItem.phonemeId}`);
                      }
                    }}
                    className="inline-flex items-center px-2.5 py-1 rounded-full
                               bg-primary-50 text-primary-600 text-xs font-semibold
                               border border-primary-200
                               hover:bg-primary-100 transition-colors cursor-pointer
                               focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-300
                               shrink-0"
                  >
                    {pair.phoneme}
                  </button>
                )}
                {/* Play audio */}
                {pair.audioUrl && (
                  <div className="shrink-0">
                    <AudioPlayer audioUrl={pair.audioUrl} compact />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
