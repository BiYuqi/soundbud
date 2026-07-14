// S4 图鉴详情(全屏改版)—— 与 /base /learn /battle 同族的全屏页,不套 PageContainer。
// 上下结构:上排左音标+发音播放、右例词;下排口型视频,视频下方只留一句发音要点(不再单列发音要领模块)。
// 底部一行放掌握度条 + 操作按钮。目标是 PC 端一屏内容纳完毕,不出现整页滚动条。
// 未捕获时只显示剪影 + 锁定提示(「抓到了才解锁秘密」是本次改版的核心叙事),
// 不提前泄露音频/口型/要领内容。旧 phoneme-detail.tsx 的内容由本页吸收。
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useT } from "../i18n/I18nContext";
import { getPhoneme, getPhonemes } from "../api/phonemes";
import { getForest } from "../api/forest";
import type { PhonemeDetail, PhonemeListItem, ConqueredMonster } from "../types/api";
import { MonsterSprite } from "../components/game/MonsterSprite";
import { AudioPlayer } from "../components/phoneme/AudioPlayer";
import { MouthShapeViewer } from "../components/phoneme/MouthShapeViewer";
import { RelatedWords } from "../components/phoneme/RelatedWords";
import { PixelCard } from "../components/ui/PixelCard";
import { regionTheme } from "../game/regions";

import waterUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Background color.png";

export function CollectionDetailPage() {
  const { phonemeId: idParam } = useParams();
  const id = Number(idParam);
  const navigate = useNavigate();
  const t = useT();

  const [detail, setDetail] = useState<PhonemeDetail | null>(null);
  const [listItem, setListItem] = useState<PhonemeListItem | null>(null);
  const [monster, setMonster] = useState<ConqueredMonster | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
        const [detailRes, listRes, forestRes] = await Promise.all([getPhoneme(id), getPhonemes(), getForest()]);
        if (cancelled) return;
        setDetail(detailRes.phoneme);
        setListItem(listRes.phonemes.find((p) => p.id === id) ?? null);
        setMonster(forestRes.monsters.find((m) => m.phonemeId === id) ?? null);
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

  const isCaught = !!monster;
  const isTamed = monster?.tamed ?? false;
  const accent = listItem ? regionTheme(listItem.region).accent : undefined;

  const bgStyle = { backgroundImage: `url("${waterUrl}")`, backgroundRepeat: "repeat" } as const;

  if (isLoading) {
    return (
      <div className="relative flex h-full w-full items-center justify-center" style={bgStyle}>
        <span className="animate-bounce text-4xl">🔍</span>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center gap-3" style={bgStyle}>
        <span className="text-5xl">🔍</span>
        <p className="text-lg font-bold text-white" style={{ textShadow: "0 2px 0 rgba(24,52,60,0.6)" }}>
          {t("detail.notFound")}
        </p>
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

  return (
    <div className="relative flex h-full w-full flex-col items-center overflow-hidden" style={bgStyle}>
      <div className="sticky top-3 z-50 flex w-full items-center justify-between px-4">
        <button
          type="button"
          onClick={() => navigate("/collection")}
          className="rounded-full bg-white/85 px-4 py-1.5 text-sm font-semibold text-land-700 shadow-sm backdrop-blur-sm"
        >
          ← {t("collection.backToCodex")}
        </button>
        {isCaught && (
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur-sm ${
              isTamed ? "bg-amber-100/90 text-amber-600" : "bg-white/85 text-gray-500"
            }`}
          >
            {isTamed ? t("collection.tamedLabel") : t("collection.notTamedLabel")}
          </span>
        )}
      </div>

      <div className="flex min-h-0 w-full flex-1 items-center justify-center px-6 py-3">
        <PixelCard
          accent={accent}
          className="flex max-h-full w-[1080px] max-w-[95vw] flex-col gap-4 overflow-hidden p-6"
        >
          {!isCaught ? (
            <div className="flex flex-col items-center gap-4 py-6 text-center">
              <div style={{ filter: "brightness(0) opacity(0.55)" }}>
                <MonsterSprite spriteKey={listItem?.monsterSprite} size={96} />
              </div>
              <p className="text-gray-500">{t("collection.lockedHint")}</p>
              <button
                type="button"
                onClick={() => navigate(`/learn/encounter/${id}`)}
                className="rounded-xl bg-primary-500 px-6 py-2.5 font-semibold text-white hover:bg-primary-600"
              >
                {t("collection.goEncounter")}
              </button>
            </div>
          ) : (
            <>
              {/* 上:左音标 + 发音播放,右口型视频(最大化) */}
              <div className="grid min-h-0 flex-[3] grid-cols-2 gap-8">
                <div className="flex flex-col items-center justify-center gap-3">
                  <MonsterSprite spriteKey={listItem?.monsterSprite} size={88} bob />
                  <span className="font-mono text-5xl font-bold text-primary-600">{detail.symbol}</span>
                  <AudioPlayer audioUrl={audioUrl} />
                </div>
                <div className="flex min-h-0 flex-col items-center justify-center gap-1.5 border-l border-gray-100 pl-8">
                  <div className="w-full">
                    <MouthShapeViewer mouthShapes={detail.mouthShapes} />
                  </div>
                  {detail.pronunciationTips[0] && (
                    <p className="text-center text-xs leading-snug text-gray-500">💡 {detail.pronunciationTips[0]}</p>
                  )}
                </div>
              </div>

              {/* 下:例词 */}
              <div className="min-h-0 flex-1 border-t border-gray-100 pt-3">
                <RelatedWords words={detail.words} />
              </div>

              {monster && (
                <div className="flex items-center gap-4 border-t border-gray-100 pt-3">
                  <div className="flex-1">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-semibold text-gray-600">{t("map.mastery")}</span>
                      <span className="font-bold text-primary-600">{monster.mastery}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-primary-400 transition-all"
                        style={{ width: `${Math.min(100, monster.mastery)}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 whitespace-nowrap text-xs text-gray-500">
                    <span>💠</span>
                    <span>
                      {t("collection.blocksLabel")}: {monster.soundBlocks}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/learn/encounter/${id}`)}
                      className="whitespace-nowrap rounded-xl bg-primary-500 px-4 py-2 text-sm font-bold text-white hover:bg-primary-600"
                    >
                      {t("collection.reencounter")}
                    </button>
                    {!isTamed && (
                      <button
                        type="button"
                        onClick={() => navigate(`/learn/tame/${id}`)}
                        className="whitespace-nowrap rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-white hover:bg-amber-500"
                      >
                        {t("collection.goTame")}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </PixelCard>
      </div>
    </div>
  );
}
