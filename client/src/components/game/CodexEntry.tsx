// 图鉴格子(S4)—— 未捕获=剪影、已捕获=彩色+符号、已驯服=加徽章。
// 复用 MonsterSprite(裁首帧),剪影靠 CSS filter,不新画素材、不用 canvas。
import { MonsterSprite } from "./MonsterSprite";
import shieldBadgeUrl from "../../assets/pixel/Tiny Swords (Free Pack)/UI Elements/UI Elements/Icons/Icon_06.png";
import twinBadgeUrl from "../../assets/pixel/Tiny Swords (Free Pack)/UI Elements/UI Elements/Icons/Icon_12.png";

export type CodexEntryState = "uncaught" | "caught" | "tamed";

export interface CodexEntryProps {
  symbol: string;
  monsterSprite: string | null;
  state: CodexEntryState;
  name?: string | null;
  tamedLabel: string;
  twinLabel?: string;
  showTwinBadge?: boolean;
  /** "sm" = 紧凑档(S17 图鉴首页单屏用):缩小 sprite/徽章、省略怪名(靠 title 悬浮提示)。默认 "md" 维持原样。 */
  size?: "sm" | "md";
  onClick: () => void;
}

export function CodexEntry({
  symbol,
  monsterSprite,
  state,
  name,
  tamedLabel,
  twinLabel,
  showTwinBadge,
  size = "md",
  onClick,
}: CodexEntryProps) {
  const isUncaught = state === "uncaught";
  const isCompact = size === "sm";
  const spritePx = isCompact ? 40 : 56;
  const badgeMainPx = isCompact ? 16 : 22;
  const badgeTwinPx = isCompact ? 13 : 18;

  return (
    <button
      type="button"
      onClick={onClick}
      title={isCompact && !isUncaught ? (name ?? undefined) : undefined}
      className={`relative flex flex-col items-center rounded-xl border border-black/10 bg-white/70
                 shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md active:scale-95
                 ${isCompact ? "gap-0.5 px-1 py-1.5" : "gap-1 py-3"}`}
    >
      {state === "tamed" && (
        <img
          src={shieldBadgeUrl}
          alt={tamedLabel}
          title={tamedLabel}
          width={badgeMainPx}
          height={badgeMainPx}
          className="pixelated absolute -right-1.5 -top-1.5 z-10 drop-shadow"
        />
      )}
      {showTwinBadge && (
        <img
          src={twinBadgeUrl}
          alt={twinLabel ?? ""}
          title={twinLabel}
          width={badgeTwinPx}
          height={badgeTwinPx}
          className="pixelated absolute -bottom-1 -left-1 z-10 drop-shadow"
        />
      )}

      <div
        style={{ width: spritePx, height: spritePx, ...(isUncaught ? { filter: "brightness(0) opacity(0.55)" } : {}) }}
        className="flex items-center justify-center"
      >
        <MonsterSprite spriteKey={monsterSprite} size={spritePx} bob={false} />
      </div>

      <span className={`font-mono font-bold text-land-700 ${isCompact ? "text-xs" : "text-sm"}`}>
        {isUncaught ? "?" : symbol}
      </span>
      {!isCompact && !isUncaught && name && (
        <span className="max-w-[80px] truncate text-[11px] text-land-500">{name}</span>
      )}
    </button>
  );
}
