import { useT } from "../i18n/I18nContext";

export function PracticePage() {
  const t = useT();

  const modes: { key: string; icon: string }[] = [
    { key: "practice.listenMatch", icon: "🎯" },
    { key: "practice.spellIt", icon: "🔤" },
    { key: "practice.minimalPairs", icon: "👯" },
    { key: "practice.recordCompare", icon: "🎙️" },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-primary-600">{t("practice.title")}</h1>
      <p className="text-gray-500 text-lg">{t("practice.subtitle")}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {modes.map((mode) => (
          <button
            key={mode.key}
            className="bg-white rounded-2xl border border-gray-200 p-6 text-left hover:border-primary-300 hover:shadow-md transition-all"
          >
            <span className="text-2xl">{mode.icon}</span>
            <h3 className="text-lg font-bold mt-2">{t(mode.key)}</h3>
            <p className="text-sm text-gray-400 mt-1">{t("practice.comingSoon")}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
