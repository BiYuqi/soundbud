// 单词实体贴图渲染(S5)—— 静态整图直接 <img>;精灵表用 MonsterSprite 同款
// "transform: scale() + overflow hidden 裁一帧"手法,多帧的再叠一层 steps() 位移动画。
// S13.2:传 entityId 时额外启用「活起来」——确定性游走摇摆(CSS,按 id 错相位)+
// 偶尔冒泡(CSS,按 id 错开周期,不自动播音频)+ 点击跳一下冒心(framer-motion)。
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { resolveWordSprite, type WordSpriteSheet, type WordSpriteStatic } from "../../game/wordSpriteAssets";

/** 页面级只需注入一次(base.tsx 顶部 <style> 标签)。位移 = 帧数 × 帧宽,和 IslandScene 的
 * ts-slide-* 同名规则不冲突(不同 CSS class 作用域各自定义即可,数值刚好也有重合)。 */
export const WORD_SPRITE_KEYFRAMES = `
@keyframes ws-slide-1536 { to { background-position: -1536px 0; } }
@keyframes ws-slide-1024 { to { background-position: -1024px 0; } }
@keyframes ws-slide-768 { to { background-position: -768px 0; } }
@keyframes we-wander-move {
  0%   { transform: translateX(-9px); }
  50%  { transform: translateX(9px); }
  100% { transform: translateX(-9px); }
}
@keyframes we-wander-flip {
  0%   { transform: scaleX(1); }
  50%  { transform: scaleX(-1); }
  100% { transform: scaleX(1); }
}
@keyframes we-bubble {
  0%, 80% { opacity: 0; transform: translateY(0) scale(0.8); }
  84% { opacity: 1; transform: translateY(-6px) scale(1); }
  93% { opacity: 1; transform: translateY(-10px) scale(1); }
  100% { opacity: 0; transform: translateY(-16px) scale(0.9); }
}
`;

const BUBBLE_EMOJIS = ["🎵", "💤", "😊"];

function StaticWordSprite({ asset }: { asset: WordSpriteStatic }) {
  return (
    <img
      src={asset.url}
      alt=""
      width={asset.displayW}
      height={asset.displayH}
      className="pixelated block"
      draggable={false}
    />
  );
}

function SheetWordSprite({ asset }: { asset: WordSpriteSheet }) {
  const scale = asset.displayW / asset.frameW;
  const totalShift = asset.frames * asset.frameW;
  const animName = asset.frames > 1 ? `ws-slide-${totalShift}` : null;
  return (
    <div
      className="pixelated relative overflow-hidden"
      style={{ width: asset.displayW, height: asset.displayH }}
    >
      <div
        className="absolute left-0 top-0"
        style={{
          width: asset.frameW,
          height: asset.frameH,
          backgroundImage: `url("${asset.url}")`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          animation: animName ? `${animName} ${asset.dur}s steps(${asset.frames}) infinite` : undefined,
        }}
      />
    </div>
  );
}

export interface WordEntitySpriteProps {
  word: string;
  grayscale?: boolean;
  className?: string;
  /** 传 build.id 时启用「活起来」(S13.2):游走摇摆 + 偶尔冒泡 + 点击跳一下冒心。
   * 配方册/合成台预览图不传,保持静止。 */
  entityId?: number;
  onClick?: () => void;
  ariaLabel?: string;
  /** 整体缩放倍数,默认 1(素材自带 displayW/H 原尺寸)。S14 战斗页军团站位区一屏预算紧张,
   * 传更小值压缩体型(原生尺寸 48~112px 不等,站满几只很容易把卡片撑高)。 */
  scale?: number;
}

export function WordEntitySprite({ word, grayscale, className, entityId, onClick, ariaLabel, scale = 1 }: WordEntitySpriteProps) {
  const baseAsset = resolveWordSprite(word);
  const asset = baseAsset && scale !== 1 ? { ...baseAsset, displayW: baseAsset.displayW * scale, displayH: baseAsset.displayH * scale } : baseAsset;
  const [clickTick, setClickTick] = useState(0);
  const [showHeart, setShowHeart] = useState(false);

  useEffect(() => {
    if (!showHeart) return;
    const timer = setTimeout(() => setShowHeart(false), 700);
    return () => clearTimeout(timer);
  }, [showHeart]);

  if (!asset) {
    return <span className={`text-2xl ${className ?? ""}`}>❓</span>;
  }

  const sprite = asset.kind === "static" ? <StaticWordSprite asset={asset} /> : <SheetWordSprite asset={asset} />;

  if (entityId === undefined) {
    return (
      <div className={className} style={{ filter: grayscale ? "grayscale(1) brightness(0.9)" : undefined }}>
        {sprite}
      </div>
    );
  }

  const wanderDuration = 4.2;
  const wanderDelay = -((entityId % 7) * (wanderDuration / 7));
  const bubbleCycle = 8 + (entityId % 13);
  const bubbleDelay = -(entityId % bubbleCycle);
  const bubbleEmoji = BUBBLE_EMOJIS[entityId % BUBBLE_EMOJIS.length];

  function handleClick() {
    setClickTick((n) => n + 1);
    setShowHeart(true);
    onClick?.();
  }

  const content = (
    <div className="relative" style={{ filter: grayscale ? "grayscale(1) brightness(0.9)" : undefined }}>
      <div style={{ animation: `we-wander-move ${wanderDuration}s ease-in-out ${wanderDelay}s infinite` }}>
        {/* scaleX 翻转单独用 steps(1) 在两个 keyframe 之间瞬间跳变(不插值),
            避免和上层 translateX 的连续缓动叠在同一属性上时经过 scaleX≈0 被拍成一条线。 */}
        <div style={{ animation: `we-wander-flip ${wanderDuration}s steps(1) ${wanderDelay}s infinite` }}>
          <motion.div key={clickTick} animate={{ y: [0, -12, 0] }} transition={{ duration: 0.4, ease: "easeOut" }}>
            {sprite}
          </motion.div>
        </div>
      </div>
      <span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 text-sm"
        style={{ animation: `we-bubble ${bubbleCycle}s ease-in-out ${bubbleDelay}s infinite` }}
      >
        {bubbleEmoji}
      </span>
      <AnimatePresence>
        {showHeart && (
          <motion.span
            className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 text-base"
            initial={{ opacity: 0, y: 0, scale: 0.6 }}
            animate={{ opacity: 1, y: -18, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            ❤️
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );

  if (!onClick) {
    return content;
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel ?? word}
      className={`block cursor-pointer border-0 bg-transparent p-0 w-full h-full${className ? ` ${className}` : ""}`}
    >
      {content}
    </button>
  );
}

/** 供网格摆放渲染时取实体尺寸(锚点=底边中点,和 IslandScene 建筑/装饰锚点约定一致)。 */
export function wordSpriteDisplaySize(word: string): { w: number; h: number } {
  const asset = resolveWordSprite(word);
  if (!asset) return { w: 48, h: 48 };
  return { w: asset.displayW, h: asset.displayH };
}
