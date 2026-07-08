import { useCallback, useEffect, useState } from "react";
import { getPhonemes } from "../api/phonemes";
import { getForest } from "../api/forest";
import { useT } from "../i18n/I18nContext";
import type { ForestResponse, PhonemeListItem } from "../types/api";

export type ShrineState = "locked" | "enterable" | "conquered";

export interface MapNode {
  phoneme: PhonemeListItem;
  state: ShrineState;
  mastery: number | null;
  col: number;
  row: number;
}

export interface MapRegion {
  key: string;
  order: number;
  unlocked: boolean;
  unlockAtConquered: number;
  cols: number;
  rows: number;
  nodes: MapNode[];
}

const GRID_COLS = 4;

/** 蛇形排布:偶数行从左到右,奇数行从右到左,形成折返路径感。 */
function layoutNodes(phonemes: PhonemeListItem[]): { col: number; row: number }[] {
  return phonemes.map((_, i) => {
    const row = Math.floor(i / GRID_COLS);
    const posInRow = i % GRID_COLS;
    const col = row % 2 === 0 ? posInRow : GRID_COLS - 1 - posInRow;
    return { col, row };
  });
}

function buildRegions(
  phonemes: PhonemeListItem[],
  forest: ForestResponse,
): MapRegion[] {
  const conquered = new Map(forest.monsters.map((m) => [m.phonemeId, m]));

  return forest.regions
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((r) => {
      const regionPhonemes = phonemes.filter((p) => p.region === r.key);
      const positions = layoutNodes(regionPhonemes);
      const nodes: MapNode[] = regionPhonemes.map((phoneme, i) => {
        const conqueredEntry = conquered.get(phoneme.id);
        const state: ShrineState = conqueredEntry
          ? "conquered"
          : r.unlocked
            ? "enterable"
            : "locked";
        return {
          phoneme,
          state,
          mastery: conqueredEntry?.mastery ?? null,
          col: positions[i].col,
          row: positions[i].row,
        };
      });
      const rows = nodes.length === 0 ? 0 : Math.max(...nodes.map((n) => n.row)) + 1;
      return {
        key: r.key,
        order: r.order,
        unlocked: r.unlocked,
        unlockAtConquered: r.unlockAtConquered,
        cols: GRID_COLS,
        rows,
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
