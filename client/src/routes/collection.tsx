// S4 图鉴 remap —— 全部 48 只发音怪按 7 家族分组展示:
// 未捕获=剪影、已捕获=彩色+名字、已驯服=加徽章;孪生对相邻摆放,双双捕获再加孪生徽章。
// 文案全部走「捕获/驯服/叫声」框架,不用「学习/练习」。
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useT } from "../i18n/I18nContext";
import { getPhonemes } from "../api/phonemes";
import { getForest } from "../api/forest";
import type { PhonemeListItem, ConqueredMonster } from "../types/api";
import { REGION_THEMES } from "../game/regions";
import { withTwinsAdjacent, twinOf } from "../game/codexOrder";
import { CodexEntry, type CodexEntryState } from "../components/game/CodexEntry";

export function CollectionPage() {
  const t = useT();
  const navigate = useNavigate();
  const [phonemes, setPhonemes] = useState<PhonemeListItem[]>([]);
  const [monsters, setMonsters] = useState<ConqueredMonster[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const [phonemesRes, forestRes] = await Promise.all([getPhonemes(), getForest()]);
        if (cancelled) return;
        setPhonemes(phonemesRes.phonemes);
        setMonsters(forestRes.monsters);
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
  }, [t]);

  const monsterMap = useMemo(() => new Map(monsters.map((m) => [m.phonemeId, m])), [monsters]);

  const grouped = useMemo(
    () =>
      REGION_THEMES.map((theme) => ({
        theme,
        items: withTwinsAdjacent(phonemes.filter((p) => p.region === theme.key)),
      })),
    [phonemes],
  );

  function stateOf(phonemeId: number): CodexEntryState {
    const m = monsterMap.get(phonemeId);
    if (!m) return "uncaught";
    return m.tamed ? "tamed" : "caught";
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-primary-600">{t("nav.collection")}</h1>
        <p className="mt-1 text-lg text-gray-500">{t("collection.subtitle")}</p>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <span className="animate-bounce text-4xl">📖</span>
          <span className="ml-2 text-gray-400">{t("collection.loading")}</span>
        </div>
      )}

      {error && !isLoading && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm text-red-500">{error}</p>
        </div>
      )}

      {!isLoading && !error && (
        <div className="space-y-6">
          {grouped.map(({ theme, items }) => (
            <section key={theme.key} className="space-y-2">
              <div
                className="inline-flex items-center gap-2 rounded-full px-3 py-1.5"
                style={{ backgroundColor: `${theme.accent}1a` }}
              >
                <span style={{ fontSize: 18 }}>{theme.emoji}</span>
                <span className="text-sm font-bold" style={{ color: theme.accent }}>
                  {t(`region.${theme.key}`)}
                </span>
                <span className="text-xs text-gray-400">
                  {items.filter((p) => monsterMap.has(p.id)).length}/{items.length}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                {items.map((p) => {
                  const partner = twinOf(p, items);
                  const showTwinBadge = !!partner && monsterMap.has(p.id) && monsterMap.has(partner.id);
                  return (
                    <CodexEntry
                      key={p.id}
                      symbol={p.symbol}
                      monsterSprite={p.monsterSprite}
                      state={stateOf(p.id)}
                      name={monsterMap.get(p.id)?.spriteName ?? undefined}
                      tamedLabel={t("collection.tamedBadge")}
                      twinLabel={t("collection.twinBadge")}
                      showTwinBadge={showTwinBadge}
                      onClick={() => navigate(`/collection/${p.id}`)} />
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
