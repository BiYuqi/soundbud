import { Link } from "react-router-dom";
import { useT } from "../i18n/I18nContext";

export function AchievementsPage() {
  const t = useT();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold text-primary-600">🏆 成就</h1>
        <p className="text-gray-500 text-lg mt-1">解锁成就，成为音标冒险大师！</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
        <span className="text-6xl">🏆</span>
        <p className="text-lg font-bold text-gray-500 mt-4">成就系统即将上线</p>
        <p className="text-sm text-gray-400 mt-1">学习音标、收集精灵、坚持打卡，就能解锁各种成就！</p>
        <Link
          to="/dashboard"
          className="mt-4 inline-flex items-center gap-2 bg-primary-500 text-white px-6 py-3 rounded-xl text-lg font-semibold hover:bg-primary-600 transition-colors"
        >
          🏠 {t("nav.forest")}
        </Link>
      </div>
    </div>
  );
}
