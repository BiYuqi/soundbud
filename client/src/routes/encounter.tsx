// S3 捕声循环:栖息点点击后的遭遇页 —— 听叫声 → 选怪 → 捕获/逃走。
// 候选牌显示 IPA 符号(与练习引擎 options 展示方式一致),孩子靠「听音 + 认符号/外形」判定,
// 而非死记文字——双胞胎怪(tier3)外形/符号都摆在眼前,仍需听音分辨谁在叫。
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { useT } from "../i18n/I18nContext";
import { useEncounter } from "../hooks/useEncounter";
import { useAudioPlayer } from "../hooks/useAudioPlayer";
import { useFtue } from "../context/FtueContext";
import { useFloatingText, PopIn } from "../pixel/motion";
import { sfx } from "../audio/sfx";
import { CandidateButton } from "../components/game/CandidateButton";
import { CountdownRing } from "../components/game/CountdownRing";
import { ISLAND_KEYFRAMES } from "../components/game/IslandScene";
import { ALL_ISLANDS } from "../game/island-layouts";
import { computeLandCells, TILE } from "../game/island-terrain";
import { regionTheme } from "../game/regions";
import { computeCountdownSeconds } from "../game/config";

import waterUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Background color.png";
import ribbonBlueUrl from "../assets/pixel/Tiny Swords/UI/Ribbons/Ribbon_Blue_3Slides.png";
import coinUrl from "../assets/pixel/Tiny Swords (Free Pack)/UI Elements/UI Elements/Icons/Icon_03.png";

const PATCH_MASK: readonly string[] = [
  "GGGGGGGGGGGGG",
  "GGGGGGGGGGGGG",
  "GGGGGGGGGGGGG",
  "GGGGGGGGGGGGG",
  "GGGGGGGGGGGGG",
  "GGGGGGGGGGGGG",
];

export function EncounterPage() {
  const { phonemeId: phonemeIdParam } = useParams();
  const phonemeId = Number(phonemeIdParam);
  const navigate = useNavigate();
  const t = useT();
  const {
    isLoading,
    error,
    target,
    candidates,
    tier,
    audioUrl,
    isCollected,
    result,
    lastResponse,
    submit,
    resetResult,
    reload,
  } = useEncounter(phonemeId);
  const ftue = useFtue();

  // S11: FTUE 进行中不启用倒计时(countdownSeconds=null → 不渲染环、不启动计时器)。
  const countdownSeconds = useMemo(
    () => (ftue.status === "active" ? null : computeCountdownSeconds(tier)),
    [ftue.status, tier],
  );
  const [countdownRunning, setCountdownRunning] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  // 叫声「第一次播完」边缘检测:onEnded 每次播放结束都触发,只在首次触发时排 0.3s 后启动倒计时。
  const hasStartedCountdownRef = useRef(false);
  const countdownStartedAtRef = useRef<number | null>(null);
  const countdownDelayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleAudioEnded = useCallback(() => {
    if (hasStartedCountdownRef.current || countdownSeconds === null) return;
    hasStartedCountdownRef.current = true;
    countdownDelayTimerRef.current = setTimeout(() => {
      countdownStartedAtRef.current = performance.now();
      setCountdownRunning(true);
    }, 300);
  }, [countdownSeconds]);

  const audio = useAudioPlayer(audioUrl, handleAudioEnded);
  const { push, Layer } = useFloatingText();
  const [submitting, setSubmitting] = useState(false);
  const [wrongId, setWrongId] = useState<number | null>(null);
  const [shakeSeq, setShakeSeq] = useState(0);

  useEffect(() => {
    if (audio.hasAudio) audio.play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audio.hasAudio, audioUrl]);

  useEffect(() => {
    return () => {
      if (countdownDelayTimerRef.current) clearTimeout(countdownDelayTimerRef.current);
    };
  }, []);

  const land = useMemo(() => computeLandCells(PATCH_MASK), []);
  const tilemapUrl = target
    ? (ALL_ISLANDS.find((i) => i.key === target.region)?.tilemapUrl ?? ALL_ISLANDS[0].tilemapUrl)
    : ALL_ISLANDS[0].tilemapUrl;
  const theme = regionTheme(target?.region ?? "");

  // S11: 超时 = 怪逃走 = 失败,与答错同一后端判定路径(correct=false),但多了 1.2s 后回 /learn。
  const handleTimeout = useCallback(() => {
    setTimedOut(true);
    sfx.timeout();
    submit(null);
    setTimeout(() => navigate("/learn"), 1200);
  }, [submit, navigate]);

  const handlePick = useCallback(
    async (candidatePhonemeId: number) => {
      if (!target || submitting || result === "correct" || timedOut) return;
      setSubmitting(true);
      setWrongId(null);
      // S11: 剩余倒计时 >50% 时答对 = 快答,独立于 CountdownRing 内部渲染态计算。
      const fastAnswer =
        countdownStartedAtRef.current !== null &&
        countdownSeconds !== null &&
        (performance.now() - countdownStartedAtRef.current) / 1000 < countdownSeconds / 2;
      const res = await submit(candidatePhonemeId, fastAnswer);
      setSubmitting(false);
      if (!res) return;

      if (res.correct) {
        sfx.correct();
        if (res.firstCatch) sfx.catchSuccess();
        if (res.soundBlocksEarned > 0) {
          sfx.coin();
          push(`+${res.soundBlocksEarned}`, { color: "#f2c14e" });
        }
        if (fastAnswer && !res.rewardCapped) {
          setTimeout(() => push(t("encounter.fastAnswerBadge"), { color: "#22c55e" }), 150);
        }
        if (res.firstCatch && ftue.status === "active" && ftue.step === 2) ftue.advance();
        setTimeout(() => {
          navigate(res.firstCatch ? `/learn/tame/${target.id}` : "/learn");
        }, 1200);
      } else {
        sfx.wrong();
        setWrongId(candidatePhonemeId);
        setShakeSeq((s) => s + 1);
        setTimeout(() => {
          setWrongId(null);
          resetResult();
        }, 700);
      }
    },
    [target, submitting, result, timedOut, countdownSeconds, submit, navigate, push, resetResult, ftue, t],
  );

  const soundButton = (
    <button
      type="button"
      onClick={() => audio.play()}
      disabled={!audio.hasAudio}
      className="flex h-24 w-24 items-center justify-center rounded-full bg-amber-400 text-5xl shadow-md transition-transform hover:scale-105 disabled:opacity-50"
      aria-label={t("encounter.replay")}
    >
      🔊
    </button>
  );

  return (
    <div
      className="relative flex h-full w-full flex-col items-center overflow-auto"
      style={{ backgroundImage: `url("${waterUrl}")`, backgroundRepeat: "repeat" }}
    >
      <style>{ISLAND_KEYFRAMES}</style>
      <div className="sticky top-3 z-50 flex w-full items-center justify-between px-4">
        <button
          type="button"
          onClick={() => navigate("/learn")}
          className="rounded-full bg-white/85 px-4 py-1.5 text-sm font-semibold text-land-700 shadow-sm backdrop-blur-sm"
        >
          ← {t("encounter.back")}
        </button>
        {target && (
          <div className="flex items-center gap-1.5">
            <span style={{ fontSize: 18 }}>{theme.emoji}</span>
            <span
              className="text-xs font-semibold text-white"
              style={{ textShadow: "0 1px 2px rgba(0,0,0,0.5)" }}
            >
              {isCollected ? t("encounter.reencounterBadge") : t("encounter.firstBadge")}
            </span>
          </div>
        )}
      </div>

      {isLoading && (
        <div className="flex h-[70vh] items-center justify-center">
          <span className="animate-bounce text-5xl">👂</span>
        </div>
      )}

      {error && (
        <div className="mt-20 flex flex-col items-center gap-3">
          <span className="text-sm text-red-600">{error}</span>
          <button
            type="button"
            onClick={reload}
            className="rounded-full bg-red-500 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-600"
          >
            {t("error.tryAgain")}
          </button>
        </div>
      )}

      {!isLoading && !error && target && (
        <div className="relative mt-6 flex flex-1 flex-col items-center justify-center gap-6 pb-16">
          <PopIn>
            <div className="relative" style={{ width: 300, height: 92 }}>
              <img src={ribbonBlueUrl} alt="" width={300} height={92} className="pixelated absolute inset-0" />
              <div className="absolute inset-x-0 flex items-center justify-center" style={{ top: 28 }}>
                <span className="text-xl font-bold text-white" style={{ textShadow: "0 2px 0 rgba(24,52,60,0.6)" }}>
                  {t("encounter.whoIsCalling")}
                </span>
              </div>
            </div>
          </PopIn>

          {countdownSeconds !== null ? (
            <CountdownRing
              seconds={countdownSeconds}
              running={countdownRunning && result !== "correct" && !timedOut}
              onTimeout={handleTimeout}
              resetKey={target.id}
            >
              {soundButton}
            </CountdownRing>
          ) : (
            soundButton
          )}

          <motion.div
            className="relative"
            style={{ width: PATCH_MASK[0].length * TILE, height: PATCH_MASK.length * TILE }}
            animate={timedOut ? { scale: 0.35, opacity: 0.15, y: 24 } : { scale: 1, opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeIn" }}
          >
            {land.map((c) => (
              <div
                key={`land-${c.x}-${c.y}`}
                className="pixelated absolute"
                style={{
                  left: c.x * TILE,
                  top: c.y * TILE,
                  width: TILE,
                  height: TILE,
                  backgroundImage: `url("${tilemapUrl}")`,
                  backgroundPosition: `${-(c.tile % 9) * TILE}px ${-Math.floor(c.tile / 9) * TILE}px`,
                }}
              />
            ))}
            <div className="absolute inset-0 flex items-center justify-center gap-10">
              {candidates.map((c) => (
                <CandidateButton
                  key={c.phonemeId}
                  candidate={c}
                  disabled={submitting || result === "correct" || timedOut}
                  shakeToken={wrongId === c.phonemeId ? shakeSeq : null}
                  onPick={handlePick}
                />
              ))}
            </div>
            <Layer />
          </motion.div>

          {wrongId !== null && (
            <PopIn className="rounded-full bg-white/90 px-4 py-1.5 text-sm font-semibold text-red-500 shadow-sm">
              {t("encounter.wrongHint")}
            </PopIn>
          )}

          {timedOut && (
            <PopIn className="rounded-full bg-white/90 px-4 py-1.5 text-sm font-semibold text-red-500 shadow-sm">
              {t("encounter.timeoutEscaped")}
            </PopIn>
          )}

          {result === "correct" && (
            <PopIn className="flex items-center gap-2 rounded-full bg-white/90 px-4 py-1.5 shadow-sm">
              {!lastResponse?.rewardCapped && <img src={coinUrl} alt="" width={20} height={20} className="pixelated" />}
              <span className="text-sm font-semibold text-land-700">
                {tier === 3 ? t("encounter.correctTwin") : t("encounter.correctCatch")}
              </span>
              {lastResponse?.rewardCapped && (
                <span className="text-xs font-semibold text-gray-400">{t("encounter.rewardCapped")}</span>
              )}
            </PopIn>
          )}
        </div>
      )}
    </div>
  );
}
