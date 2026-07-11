// FTUE step 0 —— /base 页顶部欢迎弹层。「去探索吧！」推进到 step1 + 跳去地图;
// 「跳过引导」立即结束整个 FTUE。
import { useNavigate } from "react-router-dom";
import { PopIn } from "../../pixel/motion";
import { useT } from "../../i18n/I18nContext";
import { useFtue } from "../../context/FtueContext";

export function FtueWelcomeModal() {
  const t = useT();
  const navigate = useNavigate();
  const ftue = useFtue();

  if (ftue.status !== "active" || ftue.step !== 0) return null;

  return (
    <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/30 px-4">
      <PopIn className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
        <span className="text-5xl">🏝️</span>
        <h2 className="mt-3 text-xl font-bold text-primary-600">{t("ftue.welcomeTitle")}</h2>
        <p className="mt-2 text-sm text-gray-500">{t("ftue.welcomeBody")}</p>
        <button
          type="button"
          onClick={() => {
            ftue.advance();
            navigate("/learn");
          }}
          className="mt-5 w-full rounded-xl bg-primary-500 py-3 text-lg font-bold text-white shadow-md
                     hover:bg-primary-600 active:scale-95 transition-all cursor-pointer"
        >
          {t("ftue.welcomeCta")}
        </button>
        <button
          type="button"
          onClick={() => ftue.skip()}
          className="mt-3 text-xs font-semibold text-gray-400 underline hover:text-gray-600 cursor-pointer"
        >
          {t("ftue.skip")}
        </button>
      </PopIn>
    </div>
  );
}
