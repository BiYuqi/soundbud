// 发音怪静态立绘(S3)—— 裁精灵表首帧渲染,配轻微浮动动效。
// 不做逐帧播放(素材含方向/持物变体,首帧已足够辨认外形;避免猜错动画行列)。
import { motion } from "framer-motion";
import { resolveMonsterSprite } from "../../game/monsterSpriteAssets";

export interface MonsterSpriteProps {
  spriteKey: string | null | undefined;
  size?: number;
  bob?: boolean;
  className?: string;
}

export function MonsterSprite({ spriteKey, size = 96, bob = true, className }: MonsterSpriteProps) {
  const asset = resolveMonsterSprite(spriteKey);
  const scale = size / asset.frame;

  // 精灵表左上角即帧 0;用固定尺寸容器 + overflow hidden 裁出一帧,
  // 图片本身按 scale 放大/缩小,不需要知道整张表的总尺寸。
  const inner = (
    <div
      className={`relative shrink-0 overflow-hidden${className ? ` ${className}` : ""}`}
      style={{ width: size, height: size }}
    >
      <img
        src={asset.url}
        alt=""
        className="pixelated absolute left-0 top-0"
        style={{
          // Tailwind preflight 给 img 加了 max-width:100%/height:auto,
          // 会先把图片压缩到父容器宽度,再叠加 scale 导致双重缩小、几乎不可见;这里显式覆盖。
          maxWidth: "none",
          width: "auto",
          height: "auto",
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      />
    </div>
  );

  if (!bob) return inner;

  return (
    <motion.div
      animate={{ y: [0, -5, 0] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
    >
      {inner}
    </motion.div>
  );
}
