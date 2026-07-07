import { useNavigate } from "react-router-dom";
import type { PhonemeListItem } from "../../types/api";

interface PhonemeCardProps {
  phoneme: PhonemeListItem;
}

const statusConfig: Record<string, { icon: string; label: string; className: string }> = {
  completed: {
    icon: "●",
    label: "已掌握",
    className: "bg-success-100 text-success-500 border-success-200",
  },
  learning: {
    icon: "◐",
    label: "学习中",
    className: "bg-secondary-100 text-secondary-500 border-secondary-200",
  },
  not_started: {
    icon: "○",
    label: "未学习",
    className: "bg-gray-50 text-gray-400 border-gray-200",
  },
};

export function PhonemeCard({ phoneme }: PhonemeCardProps) {
  const navigate = useNavigate();
  const progressStatus = phoneme.progress?.status ?? "not_started";
  const config = statusConfig[progressStatus] ?? statusConfig.not_started;

  return (
    <button
      type="button"
      onClick={() => navigate(`/phoneme/${phoneme.id}`)}
      className="relative flex flex-col items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-white p-4 transition-all duration-200 hover:shadow-md hover:border-primary-300 hover:-translate-y-0.5 active:scale-95 cursor-pointer min-h-[120px] focus:outline-none focus-visible:ring-4 focus-visible:ring-primary-200"
      aria-label={`Learn phoneme ${phoneme.symbol}`}
    >
      {/* Status badge */}
      <span
        className={`absolute top-2 right-2 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${config.className}`}
      >
        <span aria-hidden="true">{config.icon}</span>
        <span>{config.label}</span>
      </span>

      {/* Phoneme symbol */}
      <span className="text-3xl font-bold text-gray-800 tracking-wide tabular-nums">
        {phoneme.symbol}
      </span>

      {/* Subtype label */}
      <span className="text-xs text-gray-400 font-medium">
        {phoneme.description.slice(0, 15)}…
      </span>
    </button>
  );
}
