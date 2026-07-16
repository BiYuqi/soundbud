// S4 驯服仪式 —— 首捕后必走一次(之后可从图鉴自愿复看):
// 1) 它的叫声(音频常速/慢速)→ 2) 学它叫(口型+要领)→ 3) 跟它叫(真录音+自动送评)。
// 完成 → POST /api/catch/tame(+2 音块)→ 庆祝动效 → 跳图鉴详情。
// S12:第 3 步从「假倒计时」改为真录音(MediaRecorder)→ 停止后自动送评 →
// available:true 时逐颗弹星+评语,available:false 或无麦克风权限时降级为「录音自比」。
// 评级只作当次反馈,不入库,不影响 submitTame 调用本身。
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Mic, Square, Star, Loader2, Play, Pause, Volume2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { useT } from "../i18n/I18nContext";
import { getPhoneme, getPhonemes } from "../api/phonemes";
import { submitTame } from "../api/catch";
import type { PhonemeDetail, PhonemeListItem } from "../types/api";
import { MonsterSprite } from "../components/game/MonsterSprite";
import { AudioPlayer } from "../components/phoneme/AudioPlayer";
import { MouthShapeViewer } from "../components/phoneme/MouthShapeViewer";
import { PixelCard } from "../components/ui/PixelCard";
import { useAudioPlayer } from "../hooks/useAudioPlayer";
import { useSpeechRecording } from "../hooks/useSpeechRecording";
import { useFloatingText, PopIn } from "../pixel/motion";
import { useFtue } from "../context/FtueContext";
import { sfx } from "../audio/sfx";
import { regionTheme } from "../game/regions";

import waterUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Background color.png";
import ribbonBlueUrl from "../assets/pixel/Tiny Swords/UI/Ribbons/Ribbon_Blue_3Slides.png";
import coinUrl from "../assets/pixel/Tiny Swords (Free Pack)/UI Elements/UI Elements/Icons/Icon_03.png";

type Step = 1 | 2 | 3;
const STAR_REVEAL_STAGGER_MS = 180;

// S12 二稿:一排小“波形条”,仅在对应音轨播放时错峰做 scaleY 律动;暂停时收缩为静止细线。
const WAVE_BAR_HEIGHTS = [10, 18, 24, 16, 12];

function Waveform({ active }: { active: boolean }) {
  return (
    <div className="flex h-6 items-end gap-1" aria-hidden="true">
      {WAVE_BAR_HEIGHTS.map((h, i) => (
        <motion.span
          key={i}
          className="w-1 rounded-full bg-primary-400"
          style={{ height: h }}
          animate={
            active ? { scaleY: [0.3, 1, 0.5, 0.9, 0.3] } : { scaleY: 0.3 }
          }
          transition={
            active
              ? {
                  duration: 0.9,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.1,
                }
              : { duration: 0.2 }
          }
        />
      ))}
    </div>
  );
}

// 左右 VS 对比卡 —— 每张卡独立持有一个 useAudioPlayer(接受任意 URL,含 blob: URL),
// 播放状态互不影响,波形条只在自己这张卡处于播放中时律动。
function CompareCard({
  audioUrl,
  label,
  icon: Icon,
}: {
  audioUrl: string | null;
  label: string;
  icon: LucideIcon;
}) {
  const player = useAudioPlayer(audioUrl);
  return (
    <div className="flex flex-1 flex-col items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 px-3 py-4">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-land-700">
        <Icon className="h-3.5 w-3.5" />
        <span>{label}</span>
      </div>
      <button
        type="button"
        onClick={player.isPlaying ? player.pause : player.play}
        disabled={!player.hasAudio}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-500 text-white
                   shadow-md transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40"
        aria-label={label}
      >
        {player.isLoading ? (
          <Loader2 className="h-6 w-6 animate-spin" />
        ) : player.isPlaying ? (
          <Pause className="h-6 w-6" fill="currentColor" />
        ) : (
          <Play className="ml-0.5 h-6 w-6" fill="currentColor" />
        )}
      </button>
      <Waveform active={player.isPlaying} />
    </div>
  );
}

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
  const [completing, setCompleting] = useState(false);
  const [done, setDone] = useState(false);
  const [starsShown, setStarsShown] = useState(0);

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
        const [detailRes, listRes] = await Promise.all([
          getPhoneme(id),
          getPhonemes(),
        ]);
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
  const recording = useSpeechRecording(id);

  const accent = listItem ? regionTheme(listItem.region).accent : undefined;

  useEffect(() => {
    if (step === 1 && audio.hasAudio) audio.play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, audio.hasAudio, audioUrl]);

  // 第 3 步:播放一次原音作为示范。
  useEffect(() => {
    if (step !== 3) return;
    if (audio.hasAudio) audio.play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // 评分到手(available:true)后,星星按间隔逐颗弹出,每颗一次 coin 音效。
  useEffect(() => {
    const total =
      recording.phase === "result" ? (recording.result?.stars ?? 0) : 0;
    if (total <= 0) {
      setStarsShown(0);
      return;
    }
    setStarsShown(0);
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 0; i < total; i++) {
      timers.push(
        setTimeout(
          () => {
            setStarsShown((s) => s + 1);
            sfx.coin();
          },
          STAR_REVEAL_STAGGER_MS * (i + 1),
        ),
      );
    }
    return () => timers.forEach(clearTimeout);
  }, [recording.phase, recording.result]);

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
      // FTUE step3 激活时:驯服完成后覆盖跳转到 /base(而不是图鉴详情),并推进到 step4
      // (S18 起合成台已删,step4 直接是结束庆祝 FtueCelebration,回岛就能看到)。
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
        <span className="text-sm text-red-500">
          {error ?? t("error.loadFailed")}
        </span>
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

  const stepTitleKey =
    step === 1
      ? "tame.step1Title"
      : step === 2
        ? "tame.step2Title"
        : "tame.step3Title";

  const stars = recording.result?.stars ?? 0;
  const revealDone = recording.phase !== "result" || starsShown >= stars;
  const hasPlayback = recording.recordedUrl !== null;

  return (
    <div
      className="relative flex h-full w-full flex-col items-center overflow-auto"
      style={{
        backgroundImage: `url("${waterUrl}")`,
        backgroundRepeat: "repeat",
      }}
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

      <div className="relative flex w-full flex-1 flex-col items-center gap-4 px-4 py-6">
        {/* 步骤标题横幅 —— 固定贴在顶部(紧跟粘性返回栏),不参与下方的垂直居中。 */}
        <PopIn key={step}>
          <div className="relative" style={{ width: 260, height: 76 }}>
            <img
              src={ribbonBlueUrl}
              alt=""
              width={260}
              height={76}
              className="pixelated absolute inset-0"
            />
            <div
              className="absolute inset-x-0 flex items-center justify-center"
              style={{ top: 22 }}
            >
              <span
                className="text-lg font-bold text-white"
                style={{ textShadow: "0 2px 0 rgba(24,52,60,0.6)" }}
              >
                {t("tame.stepPrefix")}
                {step}
                {t("tame.stepSuffix")} · {t(stepTitleKey)}
              </span>
            </div>
          </div>
        </PopIn>

        {/* 卡片(+下一步按钮/完成提示)在标题横幅下方的剩余空间内垂直居中。 */}
        <div className="relative flex w-full flex-1 flex-col items-center justify-center gap-8">
          <PixelCard
            accent={accent}
            className={
              step === 2
                ? "w-[600px] max-w-[92vw] p-5"
                : "w-[520px] max-w-[90vw] p-5"
            }
          >
            {step === 1 && (
              <div className="flex items-center justify-center gap-5">
                <MonsterSprite spriteKey={listItem?.monsterSprite} size={140} />
                <div className="flex flex-col items-center gap-3">
                  <span className="font-mono text-5xl font-bold text-primary-600">
                    {detail.symbol}
                  </span>
                  <AudioPlayer audioUrl={audioUrl} />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="flex flex-col gap-3">
                <MouthShapeViewer mouthShapes={detail.mouthShapes} />
                {detail.pronunciationTips.length > 0 && (
                  <p
                    className="truncate text-center text-xs text-gray-400"
                    title={detail.pronunciationTips.join(" · ")}
                  >
                    {detail.pronunciationTips.join(" · ")}
                  </p>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="flex flex-col items-center gap-3">
                {recording.phase === "mic-denied" && (
                  <>
                    <p className="text-center text-sm font-semibold text-land-700">
                      {t("tame.micDenied")}
                    </p>
                    <button
                      type="button"
                      onClick={handleRepeatDone}
                      disabled={completing || done}
                      className="w-full rounded-xl bg-primary-500 py-3 font-bold text-white transition-colors
                               hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {t("tame.repeatDone")}
                    </button>
                  </>
                )}

                {(recording.phase === "idle" ||
                  recording.phase === "requesting") && (
                  <>
                    <p className="text-sm font-semibold text-land-700">
                      {t("tame.countdownPrompt")}
                    </p>
                    <button
                      type="button"
                      onClick={recording.start}
                      disabled={recording.phase === "requesting"}
                      className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-400 text-white
                               shadow-md transition-transform hover:scale-105 disabled:opacity-60"
                      aria-label={t("tame.recording")}
                    >
                      {recording.phase === "requesting" ? (
                        <Loader2 className="h-7 w-7 animate-spin" />
                      ) : (
                        <Mic className="h-7 w-7" />
                      )}
                    </button>
                  </>
                )}

                {recording.phase === "recording" && (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" />
                      <span className="text-sm font-semibold text-land-700">
                        {t("tame.recording")}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={recording.stop}
                      className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500 text-white
                               shadow-md transition-transform hover:scale-105"
                      aria-label={t("tame.stopRecording")}
                    >
                      <Square className="h-6 w-6" fill="currentColor" />
                    </button>
                  </>
                )}

                {(recording.phase === "evaluating" ||
                  recording.phase === "result" ||
                  recording.phase === "degraded") && (
                  <>
                    {hasPlayback && (
                      <div className="flex w-full items-center justify-center gap-2">
                        <CompareCard
                          audioUrl={audioUrl}
                          label={t("tame.originalAudio")}
                          icon={Volume2}
                        />
                        <span className="rounded-full bg-land-700 px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">
                          {t("tame.vs")}
                        </span>
                        <CompareCard
                          audioUrl={recording.recordedUrl}
                          label={t("tame.yourRecording")}
                          icon={Mic}
                        />
                      </div>
                    )}

                    {recording.phase === "evaluating" && (
                      <div className="flex items-center gap-2 text-sm font-semibold text-land-700">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {t("tame.evaluating")}
                      </div>
                    )}

                    {recording.phase === "result" && (
                      <>
                        <div className="flex items-center gap-1">
                          {[0, 1, 2].map((i) => (
                            <span key={i}>
                              {i < starsShown ? (
                                <PopIn>
                                  <Star
                                    className="h-8 w-8 text-amber-400"
                                    fill="currentColor"
                                  />
                                </PopIn>
                              ) : (
                                <Star className="h-8 w-8 text-gray-200" />
                              )}
                            </span>
                          ))}
                        </div>

                        {revealDone && (
                          <PopIn className="w-full">
                            <div className="flex flex-col items-center gap-3">
                              {recording.result?.comment && (
                                <p className="rounded-2xl bg-amber-50 px-4 py-2 text-center text-sm font-semibold text-amber-700">
                                  {recording.result.comment}
                                </p>
                              )}
                              {stars <= 1 ? (
                                <div className="flex w-full gap-2">
                                  <button
                                    type="button"
                                    onClick={recording.retry}
                                    className="flex-1 rounded-xl bg-gray-100 py-3 font-bold text-land-700 transition-colors hover:bg-gray-200"
                                  >
                                    {t("tame.retry")}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={handleRepeatDone}
                                    disabled={completing || done}
                                    className="flex-1 rounded-xl bg-primary-500 py-3 font-bold text-white transition-colors
                                             hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-40"
                                  >
                                    {t("tame.skipRating")}
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={handleRepeatDone}
                                  disabled={completing || done}
                                  className="w-full rounded-xl bg-primary-500 py-3 font-bold text-white transition-colors
                                           hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  {t("tame.finish")}
                                </button>
                              )}
                            </div>
                          </PopIn>
                        )}
                      </>
                    )}

                    {recording.phase === "degraded" && (
                      <button
                        type="button"
                        onClick={handleRepeatDone}
                        disabled={completing || done}
                        className="w-full rounded-xl bg-primary-500 py-3 font-bold text-white transition-colors
                                 hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {t("tame.repeatDone")}
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </PixelCard>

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
              <img
                src={coinUrl}
                alt=""
                width={20}
                height={20}
                className="pixelated"
              />
              <span className="text-sm font-semibold text-land-700">
                {t("tame.completeTitle")} {t("tame.completeHint")}
              </span>
            </PopIn>
          )}

          <Layer />
        </div>
      </div>
    </div>
  );
}
