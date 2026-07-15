// S17 图鉴详情页重排 —— 核心目标:口型视频最大化(用户亲自指定,勿自行发挥)。
// 不再套整页大卡片(同 /base /battle 的直铺手法):左侧是一张小尺寸信息面板(立绘/名字/
// 家族chip、音标+播放、发音要点、例词、音块+行动按钮),右侧口型视频直接铺在水面背景上、
// 不加卡片边框,靠宽度撑成全页视觉最大元素,正下方跟一条悬浮胶囊状掌握度条。
// 信息内容不增不删,只是重排+换皮;未捕获态逻辑不动。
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

const bgStyle = { backgroundImage: `url("${waterUrl}")`, backgroundRepeat: "repeat" } as const;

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
  const theme = listItem ? regionTheme(listItem.region) : undefined;
  const accent = theme?.accent;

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

      {!isCaught ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <div style={{ filter: "brightness(0) opacity(0.55)" }}>
            <MonsterSprite spriteKey={listItem?.monsterSprite} size={96} />
          </div>
          <p className="rounded-full bg-white/85 px-4 py-2 text-sm font-semibold text-gray-600 shadow-sm backdrop-blur-sm">
            {t("collection.lockedHint")}
          </p>
          <button
            type="button"
            onClick={() => navigate(`/learn/encounter/${id}`)}
            className="rounded-xl bg-primary-500 px-6 py-2.5 font-semibold text-white shadow-md hover:bg-primary-600"
          >
            {t("collection.goEncounter")}
          </button>
        </div>
      ) : (
        <div className="flex min-h-0 w-full flex-1 items-center justify-center gap-8 px-8 py-4">
          {/* 左:小尺寸信息面板(立绘/名字/家族chip、音标+播放、发音要点、例词、音块+行动按钮) */}
          <PixelCard
            accent={accent}
            className="flex max-h-full w-[380px] shrink-0 flex-col gap-3 overflow-hidden p-5"
          >
            <div className="flex shrink-0 items-center gap-3">
              <MonsterSprite spriteKey={listItem?.monsterSprite} size={56} bob />
              <div className="flex min-w-0 flex-col gap-1">
                {monster?.spriteName && (
                  <span className="truncate font-bold text-land-700">{monster.spriteName}</span>
                )}
                {theme && listItem && (
                  <span
                    className="inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold"
                    style={{ backgroundColor: `${theme.accent}1a`, color: theme.accent }}
                  >
                    <span>{theme.emoji}</span>
                    <span>{t(`region.${listItem.region}`)}</span>
                  </span>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span className="font-mono text-2xl font-bold text-primary-600">{detail.symbol}</span>
              <AudioPlayer audioUrl={audioUrl} size="md" />
            </div>

            {detail.pronunciationTips[0] && (
              <p className="shrink-0 text-sm leading-snug text-gray-500">💡 {detail.pronunciationTips[0]}</p>
            )}

            <div className="min-h-0 flex-1 border-t border-gray-100 pt-3">
              <RelatedWords words={detail.words} />
            </div>

            {monster && (
              <div className="flex shrink-0 flex-col gap-2 border-t border-gray-100 pt-3">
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
                    className="flex-1 whitespace-nowrap rounded-xl bg-primary-500 px-3 py-2 text-sm font-bold text-white hover:bg-primary-600"
                  >
                    {t("collection.reencounter")}
                  </button>
                  {!isTamed && (
                    <button
                      type="button"
                      onClick={() => navigate(`/learn/tame/${id}`)}
                      className="flex-1 whitespace-nowrap rounded-xl bg-amber-400 px-3 py-2 text-sm font-bold text-white hover:bg-amber-500"
                    >
                      {t("collection.goTame")}
                    </button>
                  )}
                </div>
              </div>
            )}
          </PixelCard>

          {/* 右:口型视频直接铺在水面背景上(不加卡片边框),靠宽度撑成全页视觉最大元素 */}
          <div className="flex min-h-0 max-w-[52vw] flex-1 flex-col items-center gap-3">
            <div className="w-full max-w-[860px]" style={{ filter: "drop-shadow(0 6px 0 rgba(24,52,60,0.25))" }}>
              <MouthShapeViewer mouthShapes={detail.mouthShapes} />
            </div>
            {monster && (
              <div className="flex w-full max-w-[860px] items-center gap-2 rounded-full bg-white/85 px-4 py-2 text-xs shadow-sm backdrop-blur-sm">
                <span className="whitespace-nowrap font-semibold text-gray-600">{t("map.mastery")}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-200">
                  <div
                    className="h-full rounded-full bg-primary-400 transition-all"
                    style={{ width: `${Math.min(100, monster.mastery)}%` }}
                  />
                </div>
                <span className="whitespace-nowrap font-bold text-primary-600">{monster.mastery}%</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
