import { Sprite, TINY_DUNGEON, TD, DEFAULT_SCALE } from "../../pixel";
import { useT } from "../../i18n/I18nContext";
import type { MapNode } from "../../hooks/useContinentMap";

export interface ShrineNodeProps {
  node: MapNode;
  accent: string;
  cell: number;
  x: number;
  y: number;
  onEnter: (phonemeId: number) => void;
}

/** 单个神庙节点 —— 未解锁(雾灰+锁)/ 可进入(高亮描边)/ 已攻克(插旗+掌握度条)。 */
export function ShrineNode({ node, accent, cell, x, y, onEnter }: ShrineNodeProps) {
  const t = useT();
  const { phoneme, state, mastery } = node;

  const emblemIndex =
    state === "conquered" ? TD.shrineGem : state === "locked" ? TD.shrineGuardian : TD.shrineRune;

  return (
    <div
      className="absolute"
      style={{
        left: x,
        top: y,
        width: cell,
        height: cell,
      }}
    >
      {state === "enterable" && (
        <div
          className="absolute inset-0 animate-pulse"
          style={{ boxShadow: `0 0 0 3px ${accent}`, pointerEvents: "none" }}
        />
      )}
      <button
        type="button"
        disabled={state === "locked"}
        onClick={() => onEnter(phoneme.id)}
        aria-label={`${phoneme.symbol}${state === "conquered" ? ` (${t("map.conquered")})` : ""}`}
        title={state === "locked" ? t("map.regionLocked") : phoneme.symbol}
        className="relative flex h-full w-full items-center justify-center disabled:cursor-not-allowed"
        style={{ filter: state === "locked" ? "grayscale(1) brightness(0.55)" : undefined }}
      >
        <Sprite sheet={TINY_DUNGEON} index={TD.shrineAltar} scale={DEFAULT_SCALE} className="absolute inset-0" />
        <Sprite sheet={TINY_DUNGEON} index={emblemIndex} scale={DEFAULT_SCALE} className="absolute inset-0" />
        <span
          className="font-pixel relative text-[11px] text-white"
          style={{ textShadow: "1px 1px 0 #000" }}
        >
          {phoneme.symbol}
        </span>
        {state === "locked" && (
          <span className="absolute top-0.5 right-0.5 text-[10px] leading-none">🔒</span>
        )}
      </button>
      {state === "conquered" && (
        <>
          <span className="absolute top-0.5 right-0.5 text-[10px] leading-none">🚩</span>
          <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-black/40">
            <div className="h-full" style={{ width: `${mastery ?? 0}%`, background: "#35c9a3" }} />
          </div>
        </>
      )}
    </div>
  );
}
