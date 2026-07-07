import { useNavigate } from "react-router-dom";
import type { PhonemeListItem } from "../../types/api";
import { useT } from "../../i18n/I18nContext";

interface PhonemeCardProps {
  phoneme: PhonemeListItem;
}

export function PhonemeCard({ phoneme }: PhonemeCardProps) {
  const t = useT();
  const navigate = useNavigate();
  const progressStatus = phoneme.progress?.status ?? "not_started";

  const hasProgress = progressStatus !== "not_started";

  const statusBadge: Record<string, { icon: string; className: string }> = {
    completed: {
      icon: "●",
      className: "bg-success-100 text-success-500 border-success-200",
    },
    learning: {
      icon: "◐",
      className: "bg-secondary-100 text-secondary-500 border-secondary-200",
    },
  };

  const badge = hasProgress ? statusBadge[progressStatus] : null;
  const statusLabel = hasProgress ? t(`status.${progressStatus}`) : null;

  return (
    <button
      type="button"
      onClick={() => navigate(`/learn/phoneme/${phoneme.id}`)}
      className="relative flex flex-col items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-white p-4 transition-all duration-200 hover:shadow-md hover:border-primary-300 hover:-translate-y-0.5 active:scale-95 cursor-pointer min-h-[120px] focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200"
      aria-label={`${t("nav.learn")} ${phoneme.symbol}`}
    >
      {/* Status badge — only for non-default states */}
      {badge && (
        <span
          className={`absolute top-2 right-2 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${badge.className}`}
        >
          <span aria-hidden="true">{badge.icon}</span>
          <span>{statusLabel}</span>
        </span>
      )}

      {/* Phoneme symbol */}
      <span className="text-3xl font-bold text-gray-800 tracking-wide leading-none flex items-center justify-center h-10">
        {phoneme.symbol}
      </span>

      {/* Description preview */}
      <span className="text-xs text-gray-400 font-medium">
        {phoneme.description.slice(0, 15)}…
      </span>
    </button>
  );
}
