// 合成台面板(S5)—— 配方册(1)+ 拼合操作(2~5)。前端即时判一次(顺序敏感),
// 通过了再调 POST /api/base/forge 做后端复核+扣款(省一次不必要的网络往返)。
import { useMemo, useState } from "react";
import { useT } from "../../i18n/I18nContext";
import { regionTheme } from "../../game/regions";
import { WordEntitySprite } from "./WordEntitySprite";
import { PopIn, ShakeBox } from "../../pixel/motion";
import { forge as forgeApi } from "../../api/base";
import { sfx } from "../../audio/sfx";
import type { BaseRecipe, BaseSoundBlock, BaseBuildItem } from "../../types/api";

export interface ForgePanelProps {
  recipes: BaseRecipe[];
  soundBlocks: BaseSoundBlock[];
  gridX: number;
  gridY: number;
  onClose: () => void;
  onForgeSuccess: (build: BaseBuildItem, soundBlocks: BaseSoundBlock[]) => void;
  /** S13.3:小客人订单卡「去合成」直通——预选该配方,跳过配方册直接进拼合视图。 */
  initialWordId?: number;
}

type AttemptError = { wrongIndex: number } | { insufficient: true } | { generic: true } | null;

export function ForgePanel({ recipes, soundBlocks, gridX, gridY, onClose, onForgeSuccess, initialWordId }: ForgePanelProps) {
  const t = useT();
  const [selected, setSelected] = useState<BaseRecipe | null>(
    () => recipes.find((r) => r.wordId === initialWordId) ?? null,
  );
  const [filled, setFilled] = useState<number[]>([]);
  const [error, setError] = useState<AttemptError>(null);
  const [errorTick, setErrorTick] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const balanceMap = useMemo(() => new Map(soundBlocks.map((b) => [b.phonemeId, b.soundBlocks])), [soundBlocks]);

  const trayPhonemes = useMemo(() => {
    if (!selected) return [];
    const seen = new Set<number>();
    const list: { phonemeId: number; symbol: string }[] = [];
    for (const p of selected.phonemes) {
      if (!seen.has(p.phonemeId)) {
        seen.add(p.phonemeId);
        list.push({ phonemeId: p.phonemeId, symbol: p.symbol });
      }
    }
    return list;
  }, [selected]);

  function usedCount(phonemeId: number): number {
    return filled.filter((id) => id === phonemeId).length;
  }

  function handlePickRecipe(recipe: BaseRecipe) {
    if (!recipe.canAttempt) return;
    setSelected(recipe);
    setFilled([]);
    setError(null);
    setSuccess(false);
  }

  function handleTapTray(phonemeId: number) {
    if (!selected || submitting || success) return;
    if (filled.length >= selected.phonemes.length) return;
    const remaining = (balanceMap.get(phonemeId) ?? 0) - usedCount(phonemeId);
    if (remaining <= 0) return;
    setFilled((prev) => [...prev, phonemeId]);
  }

  function handleClear() {
    setFilled([]);
    setError(null);
  }

  async function handleConfirm() {
    if (!selected || submitting) return;
    const trueSeq = selected.phonemes.map((p) => p.phonemeId);

    // 前端即时判(顺序敏感),不通过就不调后端。
    let wrongIndex = -1;
    for (let i = 0; i < trueSeq.length; i++) {
      if (trueSeq[i] !== filled[i]) {
        wrongIndex = i;
        break;
      }
    }
    if (wrongIndex !== -1) {
      sfx.forgeFail();
      setError({ wrongIndex });
      setErrorTick((n) => n + 1);
      setTimeout(() => {
        setFilled([]);
        setError(null);
      }, 1400);
      return;
    }

    setSubmitting(true);
    try {
      const result = await forgeApi({ wordId: selected.wordId, attemptedPhonemeIds: filled, gridX, gridY });
      if (result.ok) {
        sfx.forgeSuccess();
        setSuccess(true);
        if (selected.audioUrl) new Audio(selected.audioUrl).play().catch(() => {});
        setTimeout(() => onForgeSuccess(result.build, result.soundBlocks), 650);
        return;
      }
      if (result.reason === "wrong_order") {
        sfx.forgeFail();
        setError({ wrongIndex: result.wrongIndex ?? 0 });
        setErrorTick((n) => n + 1);
        setTimeout(() => {
          setFilled([]);
          setError(null);
        }, 1400);
        return;
      }
      if (result.reason === "insufficient_blocks") {
        sfx.forgeFail();
        setError({ insufficient: true });
        setTimeout(onClose, 1400);
        return;
      }
      sfx.forgeFail();
      setError({ generic: true });
      setTimeout(onClose, 1400);
    } catch {
      sfx.forgeFail();
      setError({ generic: true });
      setTimeout(onClose, 1400);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/30 px-4">
      <div
        className={`relative w-full rounded-2xl bg-white/95 p-5 shadow-xl backdrop-blur-sm max-h-[85vh] overflow-y-auto ${
          selected ? "max-w-md" : "max-w-3xl"
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 h-8 w-8 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 cursor-pointer"
          aria-label={t("forge.close")}
        >
          ✕
        </button>

        {!selected ? (
          <RecipeList recipes={recipes} onPick={handlePickRecipe} />
        ) : (
          <AttemptView
            recipe={selected}
            trayPhonemes={trayPhonemes}
            filled={filled}
            balanceMap={balanceMap}
            usedCount={usedCount}
            error={error}
            errorTick={errorTick}
            submitting={submitting}
            success={success}
            onBack={() => setSelected(null)}
            onTapTray={handleTapTray}
            onClear={handleClear}
            onConfirm={handleConfirm}
          />
        )}
      </div>
    </div>
  );
}

function RecipeList({ recipes, onPick }: { recipes: BaseRecipe[]; onPick: (r: BaseRecipe) => void }) {
  const t = useT();
  return (
    <div>
      <h2 className="text-lg font-bold text-primary-600 mb-4">{t("forge.title")}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {recipes.map((r) => (
          <button
            key={r.wordId}
            type="button"
            onClick={() => onPick(r)}
            disabled={!r.canAttempt}
            className={`relative flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-all ${
              r.canAttempt
                ? "border-primary-200 bg-primary-50 hover:bg-primary-100 cursor-pointer active:scale-95"
                : "border-gray-200 bg-gray-50 cursor-not-allowed"
            }`}
          >
            {r.built && (
              <span className="absolute left-1.5 top-1.5 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {t("base.builtBadge")}
              </span>
            )}
            <div style={{ filter: r.canAttempt ? undefined : "grayscale(1)" }}>
              <WordEntitySprite word={r.word} />
            </div>
            <span className="text-sm font-bold text-gray-700">{r.word}</span>
            <span className="text-xs text-gray-400">{r.meaning}</span>
            <div className="flex flex-wrap justify-center gap-1 mt-1">
              {r.phonemes.map((p, i) => (
                <SlotChip key={i} known={p.known} symbol={p.symbol} region={p.region} />
              ))}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function SlotChip({ known, symbol, region }: { known: boolean; symbol: string; region: string }) {
  const t = useT();
  const theme = regionTheme(region);
  if (known) {
    return (
      <span className="rounded-md bg-white px-1.5 py-0.5 text-[11px] font-mono font-bold text-gray-600 border border-gray-200">
        {symbol}
      </span>
    );
  }
  return (
    <span
      className="rounded-md px-1.5 py-0.5 text-[11px] font-bold text-white"
      style={{ background: theme.accent }}
      title={`${t("forge.gotoPrefix")}${t(`region.${region}`)}${t("forge.gotoSuffix")}`}
    >
      ?
    </span>
  );
}

interface AttemptViewProps {
  recipe: BaseRecipe;
  trayPhonemes: { phonemeId: number; symbol: string }[];
  filled: number[];
  balanceMap: Map<number, number>;
  usedCount: (phonemeId: number) => number;
  error: AttemptError;
  errorTick: number;
  submitting: boolean;
  success: boolean;
  onBack: () => void;
  onTapTray: (phonemeId: number) => void;
  onClear: () => void;
  onConfirm: () => void;
}

function AttemptView({
  recipe,
  trayPhonemes,
  filled,
  balanceMap,
  usedCount,
  error,
  errorTick,
  submitting,
  success,
  onBack,
  onTapTray,
  onClear,
  onConfirm,
}: AttemptViewProps) {
  const t = useT();
  const wrongIndex = error && "wrongIndex" in error ? error.wrongIndex : null;

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <button type="button" onClick={onBack} className="text-gray-400 hover:text-gray-600 cursor-pointer">
          ← {t("forge.backToList")}
        </button>
      </div>

      <div className="flex flex-col items-center gap-2 mb-4">
        <WordEntitySprite word={recipe.word} />
        <span className="text-lg font-bold text-gray-800">{recipe.word}</span>
        <span className="text-xs text-gray-400">{recipe.meaning}</span>
      </div>

      {success ? (
        <PopIn className="flex flex-col items-center gap-2 py-6">
          <span className="text-4xl">✨</span>
          <span className="text-sm font-bold text-primary-600">{t("forge.successText")}</span>
        </PopIn>
      ) : (
        <>
          <ShakeBox shakeKey={errorTick}>
            <div className="flex justify-center gap-2 mb-3">
              {recipe.phonemes.map((p, i) => (
                <div
                  key={i}
                  className={`flex h-11 w-11 items-center justify-center rounded-lg border-2 font-mono text-sm font-bold ${
                    wrongIndex === i
                      ? "border-red-400 bg-red-50 text-red-500"
                      : filled[i] !== undefined
                        ? "border-primary-300 bg-primary-50 text-primary-600"
                        : "border-dashed border-gray-300 bg-gray-50 text-gray-300"
                  }`}
                >
                  {filled[i] !== undefined ? p.symbol : "_"}
                </div>
              ))}
            </div>
          </ShakeBox>

          {error && "wrongIndex" in error && (
            <p className="text-center text-xs font-semibold text-red-500 mb-2">
              {t("forge.wrongSlotPrefix")}
              {wrongIndex! + 1}
              {t("forge.wrongSlotSuffix")}
            </p>
          )}
          {error && "insufficient" in error && (
            <p className="text-center text-xs font-semibold text-red-500 mb-2">{t("forge.insufficientBlocks")}</p>
          )}
          {error && "generic" in error && (
            <p className="text-center text-xs font-semibold text-red-500 mb-2">{t("error.tryAgain")}</p>
          )}

          <div className="flex flex-wrap justify-center gap-2 mb-4">
            {trayPhonemes.map((p) => {
              const remaining = (balanceMap.get(p.phonemeId) ?? 0) - usedCount(p.phonemeId);
              return (
                <button
                  key={p.phonemeId}
                  type="button"
                  onClick={() => onTapTray(p.phonemeId)}
                  disabled={remaining <= 0 || submitting}
                  className="flex flex-col items-center gap-0.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2
                             hover:bg-amber-100 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span className="font-mono text-base font-bold text-amber-700">{p.symbol}</span>
                  <span className="text-[10px] text-amber-500">×{remaining}</span>
                </button>
              );
            })}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClear}
              disabled={submitting || filled.length === 0}
              className="flex-1 rounded-xl border border-gray-200 py-2.5 text-sm font-bold text-gray-500
                         hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
            >
              {t("forge.clear")}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={submitting || filled.length !== recipe.phonemes.length}
              className="flex-1 rounded-xl bg-primary-500 py-2.5 text-sm font-bold text-white
                         hover:bg-primary-600 disabled:opacity-40 cursor-pointer"
            >
              {submitting ? "…" : t("forge.confirmButton")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
