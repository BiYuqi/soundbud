import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getPhoneme, getPhonemes } from "../api/phonemes";
import { updateProgress } from "../api/progress";
import type { PhonemeDetail, PhonemeListItem } from "../types/api";
import { useT } from "../i18n/I18nContext";
import { AudioPlayer } from "../components/phoneme/AudioPlayer";
import { MouthShapeViewer } from "../components/phoneme/MouthShapeViewer";
import { PronunciationTips } from "../components/phoneme/PronunciationTips";
import { RelatedWords } from "../components/phoneme/RelatedWords";

export function PhonemeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const t = useT();
  const navigate = useNavigate();
  const phonemeId = Number(id);

  const [phoneme, setPhoneme] = useState<PhonemeDetail | null>(null);
  const [allPhonemes, setAllPhonemes] = useState<PhonemeListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [is404, setIs404] = useState(false);

  // Fetch phoneme detail + all phonemes for navigation
  useEffect(() => {
    if (Number.isNaN(phonemeId)) {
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
        const [detailResult, listResult] = await Promise.all([
          getPhoneme(phonemeId),
          getPhonemes(),
        ]);
        if (!cancelled) {
          setPhoneme(detailResult.phoneme);
          setAllPhonemes(listResult.phonemes);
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
  }, [phonemeId, t]);

  // Mark progress as "learning" when viewing the page
  useEffect(() => {
    if (phoneme && !Number.isNaN(phonemeId)) {
      updateProgress(phonemeId, { status: "learning" }).catch(() => {
        // Silently ignore — progress update is best-effort
      });
    }
  }, [phonemeId, phoneme]);

  // Compute prev / next phoneme IDs
  const { prevId, nextId } = useMemo(() => {
    const sorted = [...allPhonemes].sort((a, b) => a.id - b.id);
    const idx = sorted.findIndex((p) => p.id === phonemeId);
    if (idx === -1) return { prevId: null, nextId: null };
    return {
      prevId: idx > 0 ? sorted[idx - 1].id : null,
      nextId: idx < sorted.length - 1 ? sorted[idx + 1].id : null,
    };
  }, [allPhonemes, phonemeId]);

  // Determine first audio URL (prefer normal speed)
  const audioUrl = useMemo(() => {
    if (!phoneme || phoneme.audio.length === 0) return null;
    const normal = phoneme.audio.find((a) => a.speed === "normal");
    return normal?.audioUrl ?? phoneme.audio[0].audioUrl;
  }, [phoneme]);

  // Preload adjacent phoneme audio
  useEffect(() => {
    if (allPhonemes.length === 0) return;
    const adjacent = allPhonemes.filter(
      (p) => p.id === prevId || p.id === nextId,
    );
    for (const p of adjacent) {
      if (p.audioUrl) {
        fetch(p.audioUrl).catch(() => {
          // Preload best-effort — silent failure
        });
      }
    }
  }, [allPhonemes, prevId, nextId]);

  // ─── Loading ──────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded-xl w-48" />
        <div className="h-32 bg-gray-200 rounded-2xl" />
        <div className="h-48 bg-gray-200 rounded-2xl" />
        <div className="h-40 bg-gray-200 rounded-2xl" />
      </div>
    );
  }

  // ─── 404 ──────────────────────────────────────────────
  if (is404) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <span className="text-6xl mb-4">🔍</span>
        <h1 className="text-2xl font-bold text-gray-700 mb-2">{t("detail.notFound")}</h1>
        <p className="text-gray-400 mb-6">{t("detail.notFoundMessage")}</p>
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
  if (error || !phoneme) {
    return (
      <div className="rounded-2xl bg-red-50 border border-red-200 p-6 text-center">
        <span className="text-4xl mb-2 block">⚠️</span>
        <p className="text-lg font-bold text-red-600 mb-1">{t("error.oops")}</p>
        <p className="text-sm text-red-400 mb-4">{error ?? t("error.loadFailed")}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-5 py-2 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600
                     transition-colors cursor-pointer"
        >
          {t("error.tryAgain")}
        </button>
      </div>
    );
  }

  // ─── Success ──────────────────────────────────────────
  return (
    <div className="space-y-8">
      {/* ── Top navigation bar ── */}
      <nav className="flex items-center justify-between flex-wrap gap-2">
        <Link
          to="/learn"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-500
                     hover:text-primary-600 transition-colors"
        >
          <span aria-hidden="true">←</span>
          <span>{t("detail.backToMap")}</span>
        </Link>

        <div className="flex items-center gap-2">
          {prevId && (
            <button
              type="button"
              onClick={() => navigate(`/learn/phoneme/${prevId}`)}
              className="px-3 py-1.5 rounded-xl text-sm font-semibold text-gray-500
                         bg-gray-100 hover:bg-gray-200 transition-colors cursor-pointer
                         focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200"
            >
              ← {t("detail.prev")}
            </button>
          )}
          <span className="text-sm font-bold text-gray-400 px-1">{phoneme.symbol}</span>
          {nextId && (
            <button
              type="button"
              onClick={() => navigate(`/learn/phoneme/${nextId}`)}
              className="px-3 py-1.5 rounded-xl text-sm font-semibold text-gray-500
                         bg-gray-100 hover:bg-gray-200 transition-colors cursor-pointer
                         focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200"
            >
              {t("detail.next")} →
            </button>
          )}
        </div>
      </nav>

      {/* ── Hero: symbol + description + audio ── */}
      <section className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <div className="flex-1">
            <h1 className="text-5xl font-bold text-primary-600 tracking-wide mb-2">
              {phoneme.symbol}
            </h1>
            <p className="text-gray-500 text-lg">{phoneme.description}</p>

            {/* Progress badge */}
            {phoneme.progress && (
              <span className="inline-flex items-center gap-1 mt-2 rounded-full border px-2.5 py-0.5
                               text-xs font-semibold bg-secondary-100 text-secondary-500
                               border-secondary-200">
                <span aria-hidden="true">◐</span>
                <span>
                  {t(`status.${phoneme.progress.status}`)} — {phoneme.progress.mastery}%
                </span>
              </span>
            )}
          </div>
        </div>

        <div className="mt-5">
          <AudioPlayer audioUrl={audioUrl} />
        </div>
      </section>

      {/* ── Pronunciation tips ── */}
      <section className="bg-white rounded-2xl border border-gray-200 p-6">
        <PronunciationTips tips={phoneme.pronunciationTips} />
      </section>

      {/* ── Mouth shape ── */}
      <section className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
          <span>👄</span>
          <span>{t("detail.mouthShape")}</span>
        </h2>
        <MouthShapeViewer mouthShapes={phoneme.mouthShapes} />
      </section>

      {/* ── Related words ── */}
      <section className="bg-white rounded-2xl border border-gray-200 p-6">
        <RelatedWords words={phoneme.words} />
      </section>

      {/* ── Start practice CTA ── */}
      <div className="pb-4 md:pb-0">
        <button
          type="button"
          onClick={() => navigate(`/practice?phoneme=${phoneme.id}`)}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-primary-500 to-primary-600
                     text-white text-lg font-bold shadow-lg shadow-primary-200 cursor-pointer
                     hover:shadow-xl hover:shadow-primary-300 hover:-translate-y-0.5
                     active:scale-[0.98] transition-all duration-200
                     focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200"
        >
          🎯 {t("detail.startPractice")}
        </button>
      </div>
    </div>
  );
}
