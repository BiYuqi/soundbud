import { regionTheme } from "../../game/regions";
import { useT } from "../../i18n/I18nContext";
import type { MapRegion } from "../../hooks/useContinentMap";

export interface RegionTabsProps {
  regions: MapRegion[];
  activeKey: string;
  onSelect: (key: string) => void;
}

/** 顶部区域切换栏 —— 横向可滑动,未解锁区域灰显 + 锁标。 */
export function RegionTabs({ regions, activeKey, onSelect }: RegionTabsProps) {
  const t = useT();

  return (
    <div className="flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label={t("map.title")}>
      {regions.map((r) => {
        const theme = regionTheme(r.key);
        const active = r.key === activeKey;
        return (
          <button
            key={r.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(r.key)}
            className="font-pixel flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-2 text-xs font-bold transition-opacity"
            style={{
              background: active ? theme.accent : "#d7d9dd",
              color: active ? "#fff" : "#3d4451",
              boxShadow: active ? "0 3px 0 0 rgba(0,0,0,0.3)" : "none",
              opacity: r.unlocked ? 1 : 0.6,
            }}
          >
            <span>{theme.emoji}</span>
            <span>{t(`region.${r.key}`)}</span>
            {!r.unlocked && <span>🔒</span>}
          </button>
        );
      })}
    </div>
  );
}
