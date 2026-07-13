// 小客人 NPC(S13.3)—— 立于岛屿海岸,头顶气泡(词条剪影+名称),点击打开订单卡。
// 素材说明:Tiny Swords 两包核对过 Decorations/Units 目录均无「小船」实物贴图,
// 用「刚抵达海岸」的定点立绘代替「乘小船停在岛边」,不臆造不存在的素材。
// NPC 立绘用黄色 Lancer(Units/Yellow Units/Lancer/Lancer_Idle.png,3840×320=12 帧
// 320×320,PIL 核对过)——检查过 monsterSpriteAssets.ts,pawn/monk/warrior/archer
// 全部 5 色都已被拿去做发音怪贴图,只有 lancer 的黄/红两色还没人用,选黄色避免和
// 岛上任何一只已捕获的怪撞脸。
import { motion } from "framer-motion";
import { WordEntitySprite, wordSpriteDisplaySize } from "./WordEntitySprite";
import { useT } from "../../i18n/I18nContext";
import type { BaseOrderItem } from "../../types/api";

import lancerYellowIdleUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Units/Yellow Units/Lancer/Lancer_Idle.png";

const FRAME = 320;
const DISPLAY = 72;
const BUBBLE_ICON = 28;

export interface OrderGuestProps {
  order: BaseOrderItem;
  anchor: { x: number; y: number };
  onClick: () => void;
}

export function OrderGuest({ order, anchor, onClick }: OrderGuestProps) {
  const t = useT();
  const scale = DISPLAY / FRAME;
  const { w: nativeW, h: nativeH } = wordSpriteDisplaySize(order.word);
  const bubbleScale = Math.min(BUBBLE_ICON / nativeW, BUBBLE_ICON / nativeH);

  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, scale: 0.6, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      className="absolute cursor-pointer border-0 bg-transparent p-0"
      style={{
        left: anchor.x - DISPLAY / 2,
        top: anchor.y - DISPLAY,
        width: DISPLAY,
        height: DISPLAY,
        zIndex: Math.round(anchor.y) + 1,
      }}
      aria-label={t("base.orderGuestLabel")}
    >
      <div
        className="absolute left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-amber-200 bg-white/95 px-2 py-1 shadow-md"
        style={{ bottom: DISPLAY - 4, whiteSpace: "nowrap" }}
      >
        <div className="overflow-hidden" style={{ width: BUBBLE_ICON, height: BUBBLE_ICON }}>
          <div style={{ width: nativeW, height: nativeH, transform: `scale(${bubbleScale})`, transformOrigin: "top left" }}>
            <WordEntitySprite word={order.word} grayscale />
          </div>
        </div>
        <span className="text-[11px] font-bold text-amber-700">{order.word}</span>
      </div>

      <motion.div animate={{ y: [0, -4, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}>
        <div className="relative overflow-hidden" style={{ width: DISPLAY, height: DISPLAY }}>
          <img
            src={lancerYellowIdleUrl}
            alt=""
            className="pixelated absolute left-0 top-0"
            style={{
              maxWidth: "none",
              width: "auto",
              height: "auto",
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          />
        </div>
      </motion.div>
    </motion.button>
  );
}
