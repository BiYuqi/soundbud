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
  onClick,
}: CodexEntryProps) {
  const isUncaught = state === "uncaught";

  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex flex-col items-center gap-1 rounded-xl border border-black/10 bg-white/70 py-3
                 shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md active:scale-95"
    >
      {state === "tamed" && (
        <img
          src={shieldBadgeUrl}
          alt={tamedLabel}
          title={tamedLabel}
          width={22}
          height={22}
          className="pixelated absolute -right-1.5 -top-1.5 z-10 drop-shadow"
        />
      )}
      {showTwinBadge && (
        <img
          src={twinBadgeUrl}
          alt={twinLabel ?? ""}
          title={twinLabel}
          width={18}
          height={18}
          className="pixelated absolute -bottom-1 -left-1 z-10 drop-shadow"
        />
      )}

      <div
        style={isUncaught ? { filter: "brightness(0) opacity(0.55)" } : undefined}
        className="flex h-14 w-14 items-center justify-center"
      >
        <MonsterSprite spriteKey={monsterSprite} size={56} bob={false} />
      </div>

      <span className="font-mono text-sm font-bold text-land-700">{isUncaught ? "?" : symbol}</span>
      {!isUncaught && name && <span className="max-w-[80px] truncate text-[11px] text-land-500">{name}</span>}
    </button>
  );
}
