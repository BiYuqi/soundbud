import { useT } from "../../i18n/I18nContext";
import type { StatsResponse } from "../../types/api";

interface RecentActivityProps {
  records: StatsResponse["recentRecords"];
}

const TYPE_CONFIG: Record<string, { icon: string; labelKey: string }> = {
  listen: { icon: "👂", labelKey: "practice.listenMatch" },
  match: { icon: "🔍", labelKey: "practice.matchMode" },
  spell: { icon: "✍️", labelKey: "practice.spellIt" },
  minimal: { icon: "🔊", labelKey: "practice.minimalPairs" },
};

function formatRelativeTime(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMs / 3600000);
  const diffDay = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return "刚刚";
  if (diffMin < 60) return `${diffMin} 分钟前`;
  if (diffHr < 24) return `${diffHr} 小时前`;
  if (diffDay < 7) return `${diffDay} 天前`;
  return new Date(dateStr).toLocaleDateString("zh-CN");
}

export function RecentActivity({ records }: RecentActivityProps) {
  const t = useT();

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <h3 className="text-sm font-bold text-gray-700 mb-4">
        {t("dashboard.recentActivity")}
      </h3>

      {records.length === 0 ? (
        <div className="flex flex-col items-center py-6 text-center">
          <span className="text-3xl mb-2">📝</span>
          <p className="text-sm text-gray-400">{t("dashboard.noRecentActivity")}</p>
        </div>
      ) : (
        <ul className="space-y-0">
          {records.map((record, idx) => {
            const config = TYPE_CONFIG[record.type] ?? { icon: "📝", labelKey: record.type };
            const isLast = idx === records.length - 1;

            return (
              <li key={record.id}>
                <div className="flex items-center gap-3 py-3">
                  {/* Icon */}
                  <span className="text-xl flex-shrink-0">{config.icon}</span>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-700">
                      {t(config.labelKey)}
                    </p>
                    <p className="text-xs text-gray-400">
                      {formatRelativeTime(record.createdAt)}
                    </p>
                  </div>

                  {/* Score badge */}
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold
                      ${record.score >= 80
                        ? "bg-green-100 text-green-700"
                        : record.score >= 50
                          ? "bg-amber-100 text-amber-700"
                          : "bg-red-100 text-red-600"
                      }`}
                  >
                    {record.score} 分
                  </span>
                </div>

                {!isLast && <hr className="border-gray-100" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
