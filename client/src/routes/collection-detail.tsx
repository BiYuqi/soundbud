// S4 图鉴详情 —— 怪卡:sprite/叫声/口型/要领/例词/掌握度/音块/再遇/驯服。
// 未捕获时只显示剪影 + 锁定提示(「抓到了才解锁秘密」是本次改版的核心叙事),
// 不提前泄露音频/口型/要领内容。旧 phoneme-detail.tsx 的内容由本页吸收。
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useT } from "../i18n/I18nContext";
import { getPhoneme, getPhonemes } from "../api/phonemes";
import { getForest } from "../api/forest";
import type { PhonemeDetail, PhonemeListItem, ConqueredMonster } from "../types/api";
import { MonsterSprite } from "../components/game/MonsterSprite";
import { AudioPlayer } from "../components/phoneme/AudioPlayer";
import { MouthShapeViewer } from "../components/phoneme/MouthShapeViewer";
import { PronunciationTips } from "../components/phoneme/PronunciationTips";
import { RelatedWords } from "../components/phoneme/RelatedWords";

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

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 rounded-xl bg-gray-200" />
        <div className="h-32 rounded-2xl bg-gray-200" />
        <div className="h-48 rounded-2xl bg-gray-200" />
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <span className="text-5xl">🔍</span>
        <p className="text-lg font-bold text-gray-500">{t("detail.notFound")}</p>
        <Link to="/collection" className="text-primary-500 font-semibold hover:text-primary-600">
          {t("collection.backToCodex")}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-4">
      <Link
        to="/collection"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-500 hover:text-primary-600"
      >
        <span aria-hidden="true">←</span>
        <span>{t("collection.backToCodex")}</span>
      </Link>

      <section className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-6">
        <div style={isCaught ? undefined : { filter: "brightness(0) opacity(0.55)" }}>
          <MonsterSprite spriteKey={listItem?.monsterSprite} size={88} bob={isCaught} />
        </div>
        <div>
          <h1 className="text-4xl font-bold tracking-wide text-primary-600">{detail.symbol}</h1>
          {isCaught ? (
            <span
              className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                isTamed ? "bg-amber-100 text-amber-600" : "bg-gray-100 text-gray-500"
              }`}
            >
              {isTamed ? t("collection.tamedLabel") : t("collection.notTamedLabel")}
            </span>
          ) : (
            <p className="mt-1 text-gray-400">{t("collection.locked")}</p>
          )}
        </div>
      </section>

      {!isCaught && (
        <section className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <span className="text-4xl">🌫️</span>
          <p className="mt-3 text-gray-500">{t("collection.lockedHint")}</p>
          <button
            type="button"
            onClick={() => navigate(`/learn/encounter/${id}`)}
            className="mt-4 rounded-xl bg-primary-500 px-6 py-2.5 font-semibold text-white hover:bg-primary-600"
          >
            {t("collection.goEncounter")}
          </button>
        </section>
      )}

      {isCaught && (
        <>
          <section className="rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-gray-700">
              <span>🔊</span>
              <span>{t("collection.detailCry")}</span>
            </h2>
            <AudioPlayer audioUrl={audioUrl} />
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-gray-700">
              <span>👄</span>
              <span>{t("collection.detailMouth")}</span>
            </h2>
            <MouthShapeViewer mouthShapes={detail.mouthShapes} />
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6">
            <PronunciationTips tips={detail.pronunciationTips} />
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6">
            <RelatedWords words={detail.words} />
          </section>

          {monster && (
            <section className="rounded-2xl border border-gray-200 bg-white p-6 space-y-3">
              <div>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-semibold text-gray-600">{t("map.mastery")}</span>
                  <span className="font-bold text-primary-600">{monster.mastery}%</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-primary-400 transition-all"
                    style={{ width: `${Math.min(100, monster.mastery)}%` }}
                  />
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-gray-500">
                <span>💠</span>
                <span>
                  {t("collection.blocksLabel")}: {monster.soundBlocks}
                </span>
              </div>
            </section>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate(`/learn/encounter/${id}`)}
              className="flex-1 rounded-xl bg-primary-500 py-3 font-bold text-white hover:bg-primary-600"
            >
              {t("collection.reencounter")}
            </button>
            {!isTamed && (
              <button
                type="button"
                onClick={() => navigate(`/learn/tame/${id}`)}
                className="flex-1 rounded-xl bg-amber-400 py-3 font-bold text-white hover:bg-amber-500"
              >
                {t("collection.goTame")}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
