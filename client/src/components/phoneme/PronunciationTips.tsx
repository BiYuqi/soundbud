import { useT } from "../../i18n/I18nContext";

interface PronunciationTipsProps {
  tips: string[];
}

export function PronunciationTips({ tips }: PronunciationTipsProps) {
  const t = useT();

  if (tips.length === 0) {
    return null;
  }

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
        <span>📖</span>
        <span>{t("detail.tips")}</span>
      </h2>
      <div className="space-y-2">
        {tips.map((tip, idx) => (
          <div
            key={idx}
            className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3"
          >
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-400 text-white text-xs
                             font-bold flex items-center justify-center mt-0.5">
              {idx + 1}
            </span>
            <span className="text-sm text-gray-700 leading-relaxed">{tip}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
