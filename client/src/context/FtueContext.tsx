// S6 FTUE(新手引导)状态机 —— 纯前端判断 + localStorage 记忆,不加数据库字段。
// 首次挂载(仅老账号/新账号未定时)调一次 GET /api/forest:
// monsters 是空数组 → 全新账号,进 active 从 step 0 开始;否则直接判定 done,永不再问。
// S18:合成台退役,新号判定不再看 base.builds(该字段已从 GET /api/base 摘除),只看 monsters。
// 一旦 localStorage 里已经写过记录(active 或 done),后续挂载不再打任何请求(纯 no-op)。
import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { getForest } from "../api/forest";

const STORAGE_KEY = "phonokids_ftue_v1";
// step 0=欢迎 1=引导到栖息点 2=首捕 3=驯服 4=结束庆祝(回岛看世界;原 step5,S18 删掉了中间的
// 合成台步骤,驯服完成直接推进到这一步)
const MAX_STEP = 4;

type FtueStatus = "idle" | "active" | "done";

interface FtueStored {
  status: FtueStatus;
  step: number;
}

interface FtueContextValue {
  status: FtueStatus;
  step: number;
  /** 推进到下一步;在 status !== "active" 时是 no-op。走到 MAX_STEP 之后再 advance 会直接判定 done。 */
  advance: () => void;
  /** 立即结束引导,写 done,关闭所有 FTUE UI,不可再触发。 */
  skip: () => void;
}

const FtueContext = createContext<FtueContextValue | null>(null);

function readStored(): FtueStored | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FtueStored>;
    if (parsed.status === "active" || parsed.status === "done") {
      const step = typeof parsed.step === "number" ? parsed.step : 0;
      // S18 把 MAX_STEP 从 5 砍到 4(删掉了合成台那一步)。存量账号若停留在旧版编号里
      // 已经越界的步数(如旧 step5 结束庆祝),按 done 处理,不强行套用新编号语义。
      if (parsed.status === "active" && step > MAX_STEP) {
        return { status: "done", step: MAX_STEP };
      }
      return { status: parsed.status, step };
    }
    return null;
  } catch {
    return null;
  }
}

function writeStored(data: FtueStored) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // localStorage 不可用(隐私模式等)—— 静默忽略,FTUE 本轮就不记忆,不影响正常使用。
  }
}

export function FtueProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<FtueStored>(() => readStored() ?? { status: "idle", step: 0 });

  useEffect(() => {
    // 已有记录(老账号 done,或中途刷新的 active)—— 不再打任何请求。
    if (readStored()) return;
    let cancelled = false;
    (async () => {
      try {
        const forest = await getForest();
        if (cancelled) return;
        const isNewAccount = forest.monsters.length === 0;
        const next: FtueStored = isNewAccount ? { status: "active", step: 0 } : { status: "done", step: 0 };
        writeStored(next);
        setState(next);
      } catch {
        // 请求失败(如尚未真正登录成功的边缘时机)—— 按老账号静默处理,不阻塞正常加载,不重试。
        if (!cancelled) {
          const fallback: FtueStored = { status: "done", step: 0 };
          writeStored(fallback);
          setState(fallback);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const advance = useCallback(() => {
    setState((prev) => {
      if (prev.status !== "active") return prev;
      const nextStep = prev.step + 1;
      const next: FtueStored =
        nextStep > MAX_STEP ? { status: "done", step: MAX_STEP } : { status: "active", step: nextStep };
      writeStored(next);
      return next;
    });
  }, []);

  const skip = useCallback(() => {
    const next: FtueStored = { status: "done", step: 0 };
    writeStored(next);
    setState(next);
  }, []);

  return <FtueContext.Provider value={{ ...state, advance, skip }}>{children}</FtueContext.Provider>;
}

export function useFtue(): FtueContextValue {
  const ctx = useContext(FtueContext);
  if (!ctx) {
    throw new Error("useFtue must be used within an <FtueProvider>");
  }
  return ctx;
}
