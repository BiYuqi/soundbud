// S8 8.4 —— 左侧岛屿索引:竖排航线步进器,7 座岛按教学顺序(与地图从上到下一致)
// 用竖虚线串起,每节点 = 岛 emoji 圆徽 + 岛名 + 进度,三态(已通关/已解锁/锁定)。
// 悬浮在地图滚动容器左缘垂直居中,直接浮在地图背景上——不套卷轴/羊皮纸容器背景
// (S8 二轮改版:用户拍板"悬空挺好",去掉了之前 Banner_Vertical/Carved_9Slides 两版
// 卷轴贴图方案)。每个节点自带半透明文字底垫(见下方 bg-[#fdf3d7]/50)保证可读性。
import { useT } from "../../i18n/I18nContext";
import { regionTheme } from "../../game/regions";

import lockUrl from "../../assets/pixel/Tiny Swords/UI/Icons/Regular_10.png";

export interface IslandIndexItem {
  key: string;
  captured: number;
  total: number;
  unlocked: boolean;
}

export interface IslandIndexProps {
  items: readonly IslandIndexItem[];
  currentKey: string | null;
  frontierKey: string | null;
  onJump: (key: string) => void;
}

function IndexNode({
  item,
  isCurrent,
  onJump,
}: {
  item: IslandIndexItem;
  isCurrent: boolean;
  onJump: (key: string) => void;
}) {
  const t = useT();
  const theme = regionTheme(item.key);
  const locked = !item.unlocked;
  const done = item.unlocked && item.total > 0 && item.captured >= item.total;
  const label = t(`region.${item.key}`);

  return (
    <button
      type="button"
      onClick={() => onJump(item.key)}
      className="group relative z-10 flex w-full cursor-pointer items-center gap-2 border-0 bg-transparent py-1 pl-2 text-left"
      aria-label={label}
    >
      <span className="flex w-9 shrink-0 items-center justify-center">
        <span
          className="pixelated relative flex items-center justify-center rounded-full border-2 transition-transform"
          style={{
            width: isCurrent ? 40 : 32,
            height: isCurrent ? 40 : 32,
            fontSize: isCurrent ? 20 : 16,
            backgroundColor: done ? theme.accent : `${theme.accent}22`,
            borderColor: isCurrent ? "#ffd76a" : theme.accent,
            boxShadow: isCurrent ? "0 0 0 3px rgba(255,215,106,0.55)" : undefined,
            filter: locked ? "grayscale(1) opacity(0.55)" : undefined,
          }}
        >
          {theme.emoji}
          {locked && (
            <img
              src={lockUrl}
              alt=""
              width={16}
              height={16}
              className="pixelated absolute"
              style={{ right: -4, bottom: -4 }}
            />
          )}
          {done && <span className="absolute -right-1 -top-1 text-[11px] leading-none">🚩</span>}
        </span>
      </span>
      <span className="hidden flex-col gap-0.5 rounded bg-[#fdf3d7]/50 px-1.5 py-0.5 md:flex">
        <span
          className="whitespace-nowrap text-[11px] font-bold leading-[13px]"
          style={{
            color: locked ? "#6f6046" : "#2e1f10",
            textShadow: "1px 0 0 #fdf3d7, -1px 0 0 #fdf3d7, 0 1px 0 #fdf3d7, 0 -1px 0 #fdf3d7",
          }}
        >
          {label}
        </span>
        {!locked && !done && (
          <span className="text-[11px] font-semibold" style={{ color: "#4a3410" }}>
            {item.captured}/{item.total}
          </span>
        )}
      </span>
    </button>
  );
}

export function IslandIndex({ items, currentKey, frontierKey, onJump }: IslandIndexProps) {
  const t = useT();
  return (
    <div className="absolute left-2 top-1/2 z-40 flex -translate-y-1/2 flex-col items-center gap-2">
      {frontierKey && (
        <button
          type="button"
          onClick={() => onJump(frontierKey)}
          className="cursor-pointer rounded-full bg-amber-400 px-2.5 py-1.5 text-xs font-bold text-white shadow-md hover:bg-amber-500 md:px-3"
        >
          📍 <span className="hidden md:inline">{t("map.continueCta")}</span>
        </button>
      )}
      {/* S8 二轮改版:去掉卷轴/羊皮纸背景容器,节点直接悬浮在地图上,靠每个节点自带的
          半透明文字底垫保证可读性(见 IndexNode 里的 bg-[#fdf3d7]/50)。不再受"塞进
          192×192 拉伸卷轴"的宽度限制,px-2 统一两端留白;虚线 left 值 = 统一 px-2(8) +
          button 的 pl-2(8) + 图标列 w-9 一半(18) = 34px,桌面/移动端共用同一个值。 */}
      <div className="relative flex flex-col items-center gap-3 px-2 py-2">
        <div className="pointer-events-none absolute top-2 bottom-2 left-[34px] -z-0 w-0 border-l-2 border-dashed border-[#6f6046]/60" />
        {items.map((item) => (
          <IndexNode key={item.key} item={item} isCurrent={item.key === currentKey} onJump={onJump} />
        ))}
      </div>
    </div>
  );
}
