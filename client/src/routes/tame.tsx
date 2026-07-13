// S4 驯服仪式 —— 首捕后必走一次(之后可从图鉴自愿复看):
// 1) 它的叫声(音频常速/慢速)→ 2) 学它叫(口型+要领)→ 3) 跟它叫(倒计时占位,无录音)。
// 完成 → POST /api/catch/tame(+2 音块)→ 庆祝动效 → 跳图鉴详情。
// 2026-07-11 范围调整:项目没有现成录音组件,第 3 步不采集音频、不做比对,
// 仅重播原音 + 倒计时「跟读」提示 + 一个「跟读完成」按钮即可推进。
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useT } from "../i18n/I18nContext";
import { getPhoneme, getPhonemes } from "../api/phonemes";
import { submitTame } from "../api/catch";
import type { PhonemeDetail, PhonemeListItem } from "../types/api";
import { MonsterSprite } from "../components/game/MonsterSprite";
import { AudioPlayer } from "../components/phoneme/AudioPlayer";
import { MouthShapeViewer } from "../components/phoneme/MouthShapeViewer";
import { PronunciationTips } from "../components/phoneme/PronunciationTips";
import { useAudioPlayer } from "../hooks/useAudioPlayer";
import { useFloatingText, PopIn } from "../pixel/motion";
import { useFtue } from "../context/FtueContext";
import { sfx } from "../audio/sfx";

import waterUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Background color.png";
import ribbonBlueUrl from "../assets/pixel/Tiny Swords/UI/Ribbons/Ribbon_Blue_3Slides.png";
import coinUrl from "../assets/pixel/Tiny Swords (Free Pack)/UI Elements/UI Elements/Icons/Icon_03.png";

type Step = 1 | 2 | 3;
const COUNTDOWN_START = 3;

export function TamePage() {
  const { phonemeId: idParam } = useParams();
  const id = Number(idParam);
  const navigate = useNavigate();
  const t = useT();
  const ftue = useFtue();
  const { push, Layer } = useFloatingText();

  const [detail, setDetail] = useState<PhonemeDetail | null>(null);
  const [listItem, setListItem] = useState<PhonemeListItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<Step>(1);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [completing, setCompleting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (Number.isNaN(id)) {
      setError(t("detail.notFound"));
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const [detailRes, listRes] = await Promise.all([getPhoneme(id), getPhonemes()]);
        if (cancelled) return;
        setDetail(detailRes.phoneme);
        setListItem(listRes.phonemes.find((p) => p.id === id) ?? null);
      } catch {
        if (!cancelled) setError(t("error.loadFailed"));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [id, t]);

  const audioUrl = useMemo(() => {
    if (!detail || detail.audio.length === 0) return null;
    const normal = detail.audio.find((a) => a.speed === "normal");
    return normal?.audioUrl ?? detail.audio[0].audioUrl;
  }, [detail]);

  const audio = useAudioPlayer(audioUrl);

  useEffect(() => {
    if (step === 1 && audio.hasAudio) audio.play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, audio.hasAudio, audioUrl]);

  // 第 3 步进入时自动跑一次 3-2-1 倒计时,倒计时结束才亮起「跟读完成」按钮。
  useEffect(() => {
    if (step !== 3) return;
    setCountdown(COUNTDOWN_START);
    if (audio.hasAudio) audio.play();
    const iv = setInterval(() => {
      setCountdown((c) => {
        if (c === null || c <= 1) {
          clearInterval(iv);
          return 0;
        }
        return c - 1;
      });
    }, 800);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const handleNext = useCallback(() => {
    sfx.click();
    setStep((s) => (s < 3 ? ((s + 1) as Step) : s));
  }, []);

  const handleRepeatDone = useCallback(async () => {
    if (completing || done) return;
    setCompleting(true);
    try {
      const res = await submitTame({ phonemeId: id });
      setDone(true);
      sfx.tameDone();
      if (res.soundBlocksEarned > 0) {
        sfx.coin();
        push(`+${res.soundBlocksEarned}`, { color: "#f2c14e" });
      }
      // FTUE step3 激活时:驯服完成后覆盖跳转到 /base(而不是图鉴详情),并推进到 step4(合成台)。
      const inFtueTame = ftue.status === "active" && ftue.step === 3;
      setTimeout(() => {
        if (inFtueTame) {
          ftue.advance();
          navigate("/base");
        } else {
          navigate(`/collection/${id}`);
        }
      }, 1400);
    } catch {
      setError(t("tame.notTameable"));
    } finally {
      setCompleting(false);
    }
  }, [completing, done, id, navigate, push, t, ftue]);

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <span className="animate-bounce text-4xl">🎧</span>
        <span className="ml-2 text-gray-500">{t("tame.loading")}</span>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3">
        <span className="text-sm text-red-500">{error ?? t("error.loadFailed")}</span>
        <button
          type="button"
          onClick={() => navigate("/learn")}
          className="rounded-full bg-red-500 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-600"
        >
          {t("encounter.back")}
        </button>
      </div>
    );
  }

  const stepTitleKey = step === 1 ? "tame.step1Title" : step === 2 ? "tame.step2Title" : "tame.step3Title";

  return (
    <div
      className="relative flex h-full w-full flex-col items-center overflow-auto"
      style={{ backgroundImage: `url("${waterUrl}")`, backgroundRepeat: "repeat" }}
    >
      <div className="sticky top-3 z-50 flex w-full items-center justify-between px-4">
        <button
          type="button"
          onClick={() => navigate("/learn")}
          className="rounded-full bg-white/85 px-4 py-1.5 text-sm font-semibold text-land-700 shadow-sm backdrop-blur-sm"
        >
          ← {t("encounter.back")}
        </button>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3].map((s) => (
            <span
              key={s}
              className={`h-2.5 w-2.5 rounded-full ${s <= step ? "bg-amber-400" : "bg-white/60"}`}
            />
          ))}
        </div>
      </div>

      {ftue.status === "active" && ftue.step === 3 && (
        <div className="mt-2 rounded-full bg-amber-100 px-4 py-1.5 text-xs font-bold text-amber-700 shadow-sm">
          {t("ftue.tameBanner")}
        </div>
      )}

      <div className="relative mt-4 flex flex-1 flex-col items-center gap-5 pb-16">
        <PopIn key={step}>
          <div className="relative" style={{ width: 260, height: 76 }}>
            <img src={ribbonBlueUrl} alt="" width={260} height={76} className="pixelated absolute inset-0" />
            <div className="absolute inset-x-0 flex items-center justify-center" style={{ top: 22 }}>
              <span className="text-lg font-bold text-white" style={{ textShadow: "0 2px 0 rgba(24,52,60,0.6)" }}>
                {t("tame.stepPrefix")}
                {step}
                {t("tame.stepSuffix")} · {t(stepTitleKey)}
              </span>
            </div>
          </div>
        </PopIn>

        <MonsterSprite spriteKey={listItem?.monsterSprite} size={120} />

        <div className="w-[320px] max-w-[90vw] rounded-2xl bg-white/90 p-5 shadow-md backdrop-blur-sm">
          {step === 1 && (
            <div className="flex flex-col items-center gap-3">
              <span className="font-mono text-3xl font-bold text-primary-600">{detail.symbol}</span>
              <AudioPlayer audioUrl={audioUrl} />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <MouthShapeViewer mouthShapes={detail.mouthShapes} />
              <PronunciationTips tips={detail.pronunciationTips} />
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-col items-center gap-3">
              <p className="text-sm font-semibold text-land-700">{t("tame.countdownPrompt")}</p>
              {countdown !== null && countdown > 0 ? (
                <span className="text-5xl font-bold text-amber-500">{countdown}</span>
              ) : (
                <span className="text-3xl">👄🔊</span>
              )}
              <button
                type="button"
                onClick={() => audio.play()}
                disabled={!audio.hasAudio}
                className="h-16 w-16 rounded-full bg-amber-400 text-3xl shadow-md transition-transform hover:scale-105 disabled:opacity-50"
                aria-label={t("encounter.replay")}
              >
                🔊
              </button>
              <button
                type="button"
                onClick={handleRepeatDone}
                disabled={countdown !== 0 || completing || done}
                className="w-full rounded-xl bg-primary-500 py-3 font-bold text-white transition-colors
                           hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t("tame.repeatDone")}
              </button>
            </div>
          )}
        </div>

        {step < 3 && (
          <button
            type="button"
            onClick={handleNext}
            className="rounded-full bg-primary-500 px-8 py-2.5 font-bold text-white shadow-md hover:bg-primary-600"
          >
            {t("tame.next")} →
          </button>
        )}

        {done && (
          <PopIn className="flex items-center gap-2 rounded-full bg-white/90 px-4 py-1.5 shadow-sm">
            <img src={coinUrl} alt="" width={20} height={20} className="pixelated" />
            <span className="text-sm font-semibold text-land-700">
              {t("tame.completeTitle")} {t("tame.completeHint")}
            </span>
          </PopIn>
        )}

        <Layer />
      </div>
    </div>
  );
}
