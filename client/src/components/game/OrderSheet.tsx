// 小客人订单卡(S13.3)—— PixelCard 承载:所需单词剪影+名称、状态、交付/去合成按钮。
import { PixelCard } from "../ui/PixelCard";
import { WordEntitySprite } from "./WordEntitySprite";
import { useT } from "../../i18n/I18nContext";
import type { BaseOrderItem } from "../../types/api";

export interface OrderSheetProps {
  order: BaseOrderItem;
  built: boolean;
  delivering: boolean;
  onClose: () => void;
  onDeliver: () => void;
  onGotoForge: () => void;
}

export function OrderSheet({ order, built, delivering, onClose, onDeliver, onGotoForge }: OrderSheetProps) {
  const t = useT();
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/30 px-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-xs">
        <PixelCard accent="#f2c14e" className="text-center">
          <h3 className="mb-1 text-base font-bold text-gray-800">{t("base.orderTitle")}</h3>
          <div className="my-3 flex flex-col items-center gap-2">
            <WordEntitySprite word={order.word} grayscale={!built} />
            <span className="text-lg font-bold text-gray-800">{order.word}</span>
            <span className="text-xs text-gray-400">{order.meaning}</span>
          </div>

          {built ? (
            <button
              type="button"
              onClick={onDeliver}
              disabled={delivering}
              className="w-full rounded-xl bg-primary-500 py-2.5 text-sm font-bold text-white
                         hover:bg-primary-600 disabled:opacity-50 cursor-pointer"
            >
              {delivering ? "…" : t("base.orderDeliverButton")}
            </button>
          ) : (
            <>
              <p className="mb-2 text-xs font-semibold text-amber-600">{t("base.orderNotBuiltHint")}</p>
              <button
                type="button"
                onClick={onGotoForge}
                className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-white
                           hover:bg-amber-600 cursor-pointer"
              >
                🔨 {t("base.orderGotoForgeButton")}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onClose}
            className="mt-2 w-full rounded-xl border border-gray-200 py-2 text-sm font-semibold text-gray-500
                       hover:bg-gray-50 cursor-pointer"
          >
            {t("base.closeButton")}
          </button>
        </PixelCard>
      </div>
    </div>
  );
}
