import { Link } from "react-router-dom";
import { useT } from "../i18n/I18nContext";

export function CollectionPage() {
  const t = useT();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold text-primary-600">{t("nav.collection")}</h1>
        <p className="text-gray-500 text-lg mt-1">收集精灵伙伴，一起成长！</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
        <span className="text-6xl">🎒</span>
        <p className="text-lg font-bold text-gray-500 mt-4">精灵图鉴即将开放</p>
        <p className="text-sm text-gray-400 mt-1">前往探索森林，解锁你的第一个精灵伙伴吧！</p>
        <Link
          to="/learn"
          className="mt-4 inline-flex items-center gap-2 bg-primary-500 text-white px-6 py-3 rounded-xl text-lg font-semibold hover:bg-primary-600 transition-colors"
        >
          🗺️ {t("nav.explore")}
        </Link>
      </div>
    </div>
  );
}
