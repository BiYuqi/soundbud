import { useCallback, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";

// ── 通用动效基建 ── 供 G5 战斗 / G6 结算复用。全部基于 framer-motion。

/** 飘字(伤害/暴击/加成)。 */
export interface FloatingText {
  id: number;
  text: string;
  crit?: boolean;
  color?: string;
  /** 起始垂直偏移(px,相对居中点)——同一次连击里会心提示("会心一击!")和伤害数字("-12")
   * 前后相隔仅 120ms 冒出,若都从同一个中心点起飘,动画中途会在同一位置交叠、文字糊在一起
   * 变得不可读(实测复现:暴击时看到"会心-11击!"这种交叉重叠)。靠 offsetY 把两条飘字错开到
   * 不同的行,而不是同一行前后排队。 */
  offsetY?: number;
}

/**
 * 飘字层 hook —— 调 push() 冒一条飘字,自动上浮淡出。
 * 用法:const { items, push, Layer } = useFloatingText(); 战斗命中时 push("-12", {crit:true})。
 */
export function useFloatingText() {
  const [items, setItems] = useState<FloatingText[]>([]);

  const push = useCallback((text: string, opts?: { crit?: boolean; color?: string; offsetY?: number }) => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev, { id, text, ...opts }]);
    setTimeout(() => setItems((prev) => prev.filter((i) => i.id !== id)), 900);
  }, []);

  const Layer = useCallback(
    () => (
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
        <AnimatePresence>
          {items.map((it) => {
            const startY = it.offsetY ?? 0;
            return (
              <motion.span
                key={it.id}
                className="font-pixel absolute whitespace-nowrap font-bold"
                style={{
                  color: it.color ?? (it.crit ? "#f2c14e" : "#fff"),
                  fontSize: it.crit ? 32 : 22,
                  textShadow: "2px 2px 0 #000",
                }}
                initial={{ y: startY, opacity: 0, scale: it.crit ? 0.5 : 0.8 }}
                animate={{ y: startY - 60, opacity: 1, scale: it.crit ? 1.4 : 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              >
                {it.text}
              </motion.span>
            );
          })}
        </AnimatePresence>
      </div>
    ),
    [items],
  );

  return { items, push, Layer };
}

/** 屏幕/元素震动(受击反馈)。key 变化触发一次震动。 */
export function ShakeBox({
  shakeKey,
  children,
  intensity = 8,
  className,
}: {
  shakeKey: number | string;
  children: ReactNode;
  intensity?: number;
  /** 透传给外层 motion.div,默认不设(不影响现有调用方)。海盗湾战斗页整屏震动那次调用需要
      这层是 flex 容器,否则里面的 flex-1 布局(Boss 舞台吃满剩余高度)不会生效——motion.div
      本身不带任何 display 属性,子元素的 flex-1 要靠父级真的是 flex 容器才有意义。 */
  className?: string;
}) {
  return (
    <motion.div
      key={shakeKey}
      className={className}
      animate={{ x: [0, -intensity, intensity, -intensity * 0.6, intensity * 0.6, 0] }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

/** 弹入(角色/怪物/奖励登场)。 */
export function PopIn({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 18, delay }}
    >
      {children}
    </motion.div>
  );
}

/**
 * 揭雾遮罩 —— revealed=false 时盖一层迷雾;true 时淡出散开(地图区域解锁)。
 * 包在要被雾遮住的内容外层。
 */
export function FogReveal({ revealed, children, className }: { revealed: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={`relative${className ? ` ${className}` : ""}`}>
      {children}
      <AnimatePresence>
        {!revealed && (
          <motion.div
            className="pixelated pointer-events-none absolute inset-0"
            style={{ background: "#202430", imageRendering: "pixelated" }}
            initial={{ opacity: 0.92 }}
            animate={{ opacity: 0.92 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.6 }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
