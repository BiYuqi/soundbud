// FTUE step 4(结束庆祝,S18 起驯服完成后直接进这一步)—— 2 秒后自动消失并把 FTUE 状态设为 done。
import { useEffect } from "react";
import { PopIn } from "../../pixel/motion";
import { useT } from "../../i18n/I18nContext";
import { useFtue } from "../../context/FtueContext";
import { sfx } from "../../audio/sfx";

const AUTO_DISMISS_MS = 2000;

export function FtueCelebration() {
  const t = useT();
  const ftue = useFtue();
  const active = ftue.status === "active" && ftue.step === 4;

  useEffect(() => {
    if (!active) return;
    sfx.celebration();
    const timer = setTimeout(() => ftue.skip(), AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[1200] flex items-center justify-center bg-black/20 px-4">
      <PopIn className="rounded-2xl bg-white/95 px-6 py-5 text-center shadow-xl">
        <span className="text-4xl">🎉</span>
        <p className="mt-2 text-base font-bold text-primary-600">{t("ftue.celebrationText")}</p>
      </PopIn>
    </div>
  );
}
