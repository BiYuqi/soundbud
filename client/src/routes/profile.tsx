import { useT } from "../i18n/I18nContext";

export function ProfilePage() {
  const t = useT();
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-primary-600">{t("nav.profile")}</h1>
      <p className="text-gray-500 text-lg">{t("profile.comingSoon")}</p>
      <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
        <span className="text-6xl">👤</span>
        <p className="text-gray-400 mt-2">{t("profile.comingSoon")}</p>
      </div>
    </div>
  );
}
