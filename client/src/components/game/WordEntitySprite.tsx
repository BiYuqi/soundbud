// 单词实体贴图渲染(S5)—— 静态整图直接 <img>;精灵表用 MonsterSprite 同款
// "transform: scale() + overflow hidden 裁一帧"手法,多帧的再叠一层 steps() 位移动画。
import { resolveWordSprite, type WordSpriteSheet, type WordSpriteStatic } from "../../game/wordSpriteAssets";

/** 页面级只需注入一次(base.tsx 顶部 <style> 标签)。位移 = 帧数 × 帧宽,和 IslandScene 的
 * ts-slide-* 同名规则不冲突(不同 CSS class 作用域各自定义即可,数值刚好也有重合)。 */
export const WORD_SPRITE_KEYFRAMES = `
@keyframes ws-slide-1536 { to { background-position: -1536px 0; } }
@keyframes ws-slide-1024 { to { background-position: -1024px 0; } }
@keyframes ws-slide-768 { to { background-position: -768px 0; } }
`;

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
}

export function WordEntitySprite({ word, grayscale, className }: WordEntitySpriteProps) {
  const asset = resolveWordSprite(word);
  if (!asset) {
    return <span className={`text-2xl ${className ?? ""}`}>❓</span>;
  }
  return (
    <div className={className} style={{ filter: grayscale ? "grayscale(1) brightness(0.9)" : undefined }}>
      {asset.kind === "static" ? <StaticWordSprite asset={asset} /> : <SheetWordSprite asset={asset} />}
    </div>
  );
}

/** 供网格摆放渲染时取实体尺寸(锚点=底边中点,和 IslandScene 建筑/装饰锚点约定一致)。 */
export function wordSpriteDisplaySize(word: string): { w: number; h: number } {
  const asset = resolveWordSprite(word);
  if (!asset) return { w: 48, h: 48 };
  return { w: asset.displayW, h: asset.displayH };
}
