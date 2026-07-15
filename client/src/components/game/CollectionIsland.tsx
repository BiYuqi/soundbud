// 图鉴页草地岛 —— autotile 地形 tile 拼出不规则草皮。
import { computeLandCells, maskSize } from "../../game/island-terrain";
import type { CollectionIslandDef } from "../../game/collection-islands";
import { useT } from "../../i18n/I18nContext";
import type { RegionTheme } from "../../game/regions";
import type { PhonemeListItem, ConqueredMonster } from "../../types/api";

const TILE = 40;

interface CollectionIslandProps {
  island: CollectionIslandDef;
  theme: RegionTheme;
  items: PhonemeListItem[];
  monsterMap: Map<number, ConqueredMonster>;
  onPick: (id: number) => void;
}

function grassCenterX(mask: readonly string[]): number {
  let min = Infinity, max = -Infinity;
  for (const row of mask) {
    const first = row.indexOf("G");
    const last = row.lastIndexOf("G");
    if (first === -1) continue;
    min = Math.min(min, first);
    max = Math.max(max, last);
  }
  return (min + max + 1) / 2;
}

type ChipState = "uncaught" | "caught" | "tamed";

function chipColors(s: ChipState, accent: string) {
  if (s === "uncaught") return { bg: "transparent", text: "#b0b0b0", border: "#ccc" };
  if (s === "tamed")  return { bg: accent, text: "#fff", border: accent };
  return                 { bg: "#fff", text: "#334155", border: accent };
}

export function CollectionIsland({ island, theme, items, monsterMap, onPick }: CollectionIslandProps) {
  const t = useT();
  const size = maskSize(island.mask);
  const land = computeLandCells(island.mask);
  const caughtCount = items.filter((p) => monsterMap.has(p.id)).length;
  const allCaught = caughtCount === items.length && items.length > 0;
  const firstGrassRow = island.mask.findIndex((r) => r.includes("G"));
  const labelCenterX = grassCenterX(island.mask) * TILE;

  function stateOf(phonemeId: number): ChipState {
    const m = monsterMap.get(phonemeId);
    if (!m) return "uncaught";
    return m.tamed ? "tamed" : "caught";
  }

  return (
    <div className="group relative shrink-0" style={{ width: size.cols * TILE, height: size.rows * TILE }}>
      {land.map((c) => (
        <div
          key={`${c.x}-${c.y}`}
          className="absolute"
          style={{
            left: c.x * TILE, top: c.y * TILE, width: TILE, height: TILE,
            backgroundImage: `url("${island.tilemapUrl}")`,
            backgroundSize: `${9 * TILE}px ${6 * TILE}px`,
            backgroundPosition: `${-(c.tile % 9) * TILE}px ${-Math.floor(c.tile / 9) * TILE}px`,
            imageRendering: "pixelated",
          }}
        />
      ))}

      <div
        className="pointer-events-none absolute flex flex-col items-center"
        style={{ left: labelCenterX, top: firstGrassRow * TILE - 8, transform: "translate(-50%, -100%)" }}
      >
        <span style={{ fontSize: 24 }}>{theme.emoji}</span>
        <span
          className="whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-bold shadow-sm"
          style={{
            backgroundColor: allCaught ? `${theme.accent}cc` : "rgba(255,255,255,0.9)",
            color: allCaught ? "#fff" : theme.accent,
          }}
        >
          {t(`region.${theme.key}`)} {caughtCount}/{items.length}
        </span>
      </div>

      {items.map((p, i) => {
        const slot = island.slots[i];
        if (!slot) return null;
        const s = stateOf(p.id);
        const c = chipColors(s, theme.accent);
        const name = monsterMap.get(p.id)?.spriteName;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onPick(p.id)}
            title={name ?? p.symbol}
            className="absolute flex items-center justify-center rounded-sm text-[13px] font-mono font-bold leading-none transition-transform hover:scale-110 active:scale-90"
            style={{
              left: slot.x, top: slot.y, transform: "translate(-50%, -50%)",
              width: 50, height: 26,
              backgroundColor: c.bg, color: c.text,
              border: `1px solid ${c.border}`,
              fontWeight: s === "uncaught" ? 400 : 700,
              boxShadow: "0 2px 0 rgba(0,0,0,0.10)",
              padding: 0,
            }}
          >
            {p.symbol}
          </button>
        );
      })}
    </div>
  );
}
