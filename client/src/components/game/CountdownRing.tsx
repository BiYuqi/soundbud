// S11 通用环形倒计时组件 —— SVG stroke-dashoffset 手写进度圈,不引第三方倒计时库。
// 设计为可复用:S14 海盗湾回合制也会挂同一个组件,props 不写死遭遇页语义。
// 剩余 <=3 秒:圈变红 + 数字气泡跳出 + 每秒 tick 音效(仅整数秒边界触发一次)。
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { sfx } from "../../audio/sfx";

export interface CountdownRingProps {
  /** 倒计时总时长(秒)。 */
  seconds: number;
  /** true 时计时推进,false 时暂停(冻结在当前剩余值,不重置)。 */
  running: boolean;
  /** 倒数到 0 时触发一次(内部去重,不会重复调用)。 */
  onTimeout: () => void;
  /** 变化即视为新一轮:重置到 seconds 满值,清掉「已超时」状态。 */
  resetKey: string | number;
  /** 环形直径(px)。默认包住一个 96px 大按钮,留出细圈间隙。 */
  size?: number;
  strokeWidth?: number;
  /** 环中心内容,通常是一个可点的大按钮。 */
  children?: ReactNode;
}

const LOW_TIME_THRESHOLD = 3;

export function CountdownRing({
  seconds,
  running,
  onTimeout,
  resetKey,
  size = 112,
  strokeWidth = 6,
  children,
}: CountdownRingProps) {
  const [remaining, setRemaining] = useState(seconds);
  const remainingRef = useRef(seconds);
  const pausedRemainingRef = useRef(seconds);
  const firedRef = useRef(false);
  const lastTickSecondRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const prevResetKeyRef = useRef(resetKey);
  const onTimeoutRef = useRef(onTimeout);
  onTimeoutRef.current = onTimeout;

  useEffect(() => {
    const isNewCycle = prevResetKeyRef.current !== resetKey;
    prevResetKeyRef.current = resetKey;

    if (isNewCycle) {
      pausedRemainingRef.current = seconds;
      remainingRef.current = seconds;
      setRemaining(seconds);
      firedRef.current = false;
      lastTickSecondRef.current = null;
    }

    if (!running || firedRef.current) {
      pausedRemainingRef.current = remainingRef.current;
      return;
    }

    const base = pausedRemainingRef.current;
    const start = performance.now();

    const tick = () => {
      const elapsed = (performance.now() - start) / 1000;
      const next = Math.max(0, base - elapsed);
      remainingRef.current = next;
      setRemaining(next);

      const wholeSecond = Math.ceil(next);
      if (next > 0 && wholeSecond <= LOW_TIME_THRESHOLD && lastTickSecondRef.current !== wholeSecond) {
        lastTickSecondRef.current = wholeSecond;
        sfx.tick();
      }

      if (next <= 0) {
        if (!firedRef.current) {
          firedRef.current = true;
          onTimeoutRef.current();
        }
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [running, resetKey, seconds]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const fraction = seconds > 0 ? Math.max(0, Math.min(1, remaining / seconds)) : 0;
  const dashoffset = circumference * (1 - fraction);
  const secondsLeft = Math.ceil(remaining);
  const isLow = secondsLeft <= LOW_TIME_THRESHOLD && secondsLeft > 0;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute inset-0 -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e5e7eb" strokeWidth={strokeWidth} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={isLow ? "#ef4444" : "#f2c14e"}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashoffset}
          style={{ transition: "stroke-dashoffset 0.1s linear, stroke 0.2s" }}
        />
      </svg>
      {children}
      {isLow && (
        <AnimatePresence mode="popLayout">
          <motion.span
            key={secondsLeft}
            className="pointer-events-none absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white shadow"
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
          >
            {secondsLeft}
          </motion.span>
        </AnimatePresence>
      )}
    </div>
  );
}
