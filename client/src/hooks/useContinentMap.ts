import { useCallback, useEffect, useState } from "react";
import { getPhonemes } from "../api/phonemes";
import { getForest } from "../api/forest";
import { useT } from "../i18n/I18nContext";
import type { ForestResponse, PhonemeListItem } from "../types/api";

export type HabitatState = "locked" | "notCaptured" | "captured";

export interface MapNode {
  phoneme: PhonemeListItem;
  state: HabitatState;
  mastery: number | null;
  slotIndex: number;
}

export interface MapRegion {
  key: string;
  order: number;
  unlocked: boolean;
  unlockAtConquered: number;
  nodes: MapNode[];
}

function buildRegions(phonemes: PhonemeListItem[], forest: ForestResponse): MapRegion[] {
  const conquered = new Map(forest.monsters.map((m) => [m.phonemeId, m]));

  return forest.regions
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((r) => {
      const regionPhonemes = phonemes.filter((p) => p.region === r.key).sort((a, b) => a.id - b.id);
      const nodes: MapNode[] = regionPhonemes.map((phoneme, i) => {
        const conqueredEntry = conquered.get(phoneme.id);
        const state: HabitatState = !r.unlocked ? "locked" : conqueredEntry ? "captured" : "notCaptured";
        return {
          phoneme,
          state,
          mastery: conqueredEntry?.mastery ?? null,
          slotIndex: i,
        };
      });
      return {
        key: r.key,
        order: r.order,
        unlocked: r.unlocked,
        unlockAtConquered: r.unlockAtConquered,
        nodes,
      };
    });
}

export interface ContinentMapState {
  isLoading: boolean;
  error: string | null;
  regions: MapRegion[];
  hero: ForestResponse["hero"] | null;
  materials: number;
  conqueredCount: number;
  totalMonsters: number;
  reload: () => void;
}

export function useContinentMap(): ContinentMapState {
  const t = useT();
  const [regions, setRegions] = useState<MapRegion[]>([]);
  const [hero, setHero] = useState<ForestResponse["hero"] | null>(null);
  const [materials, setMaterials] = useState(0);
  const [conqueredCount, setConqueredCount] = useState(0);
  const [totalMonsters, setTotalMonsters] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const [phonemesRes, forestRes] = await Promise.all([getPhonemes(), getForest()]);
        if (cancelled) return;
        setRegions(buildRegions(phonemesRes.phonemes, forestRes));
        setHero(forestRes.hero);
        setMaterials(forestRes.materials);
        setConqueredCount(forestRes.conqueredCount);
        setTotalMonsters(forestRes.totalMonsters);
      } catch (err: unknown) {
        if (cancelled) return;
        const message =
          err && typeof err === "object" && "error" in err
            ? (err as { error: { message: string } }).error.message
            : t("error.loadFailed");
        setError(message);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, t]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  return { isLoading, error, regions, hero, materials, conqueredCount, totalMonsters, reload };
}
