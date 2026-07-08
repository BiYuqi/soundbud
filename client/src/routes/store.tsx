import { Link } from "react-router-dom";
import { useT } from "../i18n/I18nContext";

export function StorePage() {
  const t = useT();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold text-primary-600">{t("nav.store")}</h1>
        <p className="text-gray-500 text-lg mt-1">用星星能量兑换森林装饰和宝箱！</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
        <span className="text-6xl">🏪</span>
        <p className="text-lg font-bold text-gray-500 mt-4">星星商店即将开业</p>
        <p className="text-sm text-gray-400 mt-1">完成学习和练习赚取星星能量，来这里兑换奖励！</p>
        <Link
          to="/practice"
          className="mt-4 inline-flex items-center gap-2 bg-primary-500 text-white px-6 py-3 rounded-xl text-lg font-semibold hover:bg-primary-600 transition-colors"
        >
          ⚔️ {t("nav.challenge")}
        </Link>
      </div>
    </div>
  );
}
