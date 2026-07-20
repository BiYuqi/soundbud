// S20 20.3 —— "你的世界长出了 apple!" 庆祝弹层。
// 参照 FtueCelebration.tsx 同款结构(居中弹层 + 自动消失 + celebration 音效);
// 用 Dust_01.png(8 帧 64x64,尘土消散动画)配合缩放弹入做"长出来"视觉,
// 不在场景内按代表物真实锚点定位——世界坐标随 FitStage 整体缩放,文字在小 scale 下会
// 缩得太小难以辨认,居中弹层能保证任何缩放比例下都清晰可读(brief 里也明确允许这个取舍)。
import { useEffect } from "react";
import { PopIn } from "../../pixel/motion";
import { useT } from "../../i18n/I18nContext";
import { sfx } from "../../audio/sfx";
import type { WorldCatalogEntry } from "../../game/world-catalog";
import dust1Url from "../../assets/pixel/Tiny Swords (Free Pack)/Particle FX/Dust_01.png";

const AUTO_DISMISS_MS = 2400;
// Dust_01.png 实测 512×64 = 8 帧 64×64(PIL 逐帧 bbox 核对:尘土云从饱满到消散,帧7 已接近散尽)。
const DUST_FRAME = 64;
const DUST_FRAMES = 8;
const DUST_SCALE = 2;

interface WorldGrowthCelebrationProps {
  /** 当前待展示的新解锁代表物;null 时不渲染。 */
  entry: WorldCatalogEntry | null;
  /** 展示完毕(自动消失后)回调,由调用方弹出队列、推进到下一个待展示项。 */
  onDone: () => void;
}

export function WorldGrowthCelebration({ entry, onDone }: WorldGrowthCelebrationProps) {
  const t = useT();

  useEffect(() => {
    if (!entry) return;
    sfx.celebration();
    const timer = setTimeout(onDone, AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry]);

  if (!entry) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[1200] flex items-center justify-center bg-black/20 px-4">
      <style>{`
        @keyframes lw-grow-dust { to { background-position: -${DUST_FRAME * DUST_FRAMES * DUST_SCALE}px 0; } }
      `}</style>
      <PopIn className="flex flex-col items-center gap-1 rounded-2xl bg-white/95 px-6 py-5 text-center shadow-xl">
        <div
          className="pixelated"
          style={{
            width: DUST_FRAME * DUST_SCALE,
            height: DUST_FRAME * DUST_SCALE,
            backgroundImage: `url("${dust1Url}")`,
            backgroundSize: `${DUST_FRAME * DUST_FRAMES * DUST_SCALE}px ${DUST_FRAME * DUST_SCALE}px`,
            animation: `lw-grow-dust 0.6s steps(${DUST_FRAMES}) 1 forwards`,
          }}
        />
        <p className="mt-1 text-base font-bold text-primary-600">
          {t("base.worldGrewPrefix")}
          {entry.key}
          {t("base.worldGrewSuffix")}
        </p>
      </PopIn>
    </div>
  );
}
