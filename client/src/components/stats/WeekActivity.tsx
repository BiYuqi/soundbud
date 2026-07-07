import { useT } from "../../i18n/I18nContext";
import type { StatsResponse } from "../../types/api";

interface WeekActivityProps {
  weekActivity: StatsResponse["weekActivity"];
}

const DAY_KEYS = ["stats.sun", "stats.mon", "stats.tue", "stats.wed", "stats.thu", "stats.fri", "stats.sat"];

export function WeekActivity({ weekActivity }: WeekActivityProps) {
  const t = useT();

  const maxMinutes = Math.max(...weekActivity.map((d) => d.minutes), 1);

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <h3 className="text-sm font-bold text-gray-700 mb-4">
        {t("stats.weekActivity")}
      </h3>

      {weekActivity.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-4">
          {t("stats.noActivity")}
        </p>
      ) : (
        <div className="flex items-end justify-between gap-1 h-28">
          {weekActivity.map((day) => {
            const date = new Date(day.date);
            const dayOfWeek = date.getDay();
            const heightPct = Math.max(
              8,
              Math.round((day.minutes / maxMinutes) * 100),
            );

            return (
              <div
                key={day.date}
                className="flex-1 flex flex-col items-center gap-1.5"
              >
                {/* Minutes label */}
                <span className="text-[10px] font-semibold text-gray-400 tabular-nums">
                  {day.minutes > 0 ? `${day.minutes}m` : ""}
                </span>

                {/* Bar */}
                <div className="w-full relative flex-1 flex items-end">
                  <div
                    className={`w-full rounded-t-lg transition-all duration-500 ${
                      day.minutes > 0
                        ? "bg-primary-400"
                        : "bg-gray-100"
                    }`}
                    style={{ height: `${heightPct}%`, minHeight: day.minutes > 0 ? "12px" : "4px" }}
                  />
                </div>

                {/* Day label */}
                <span className="text-[11px] font-medium text-gray-400">
                  {t(DAY_KEYS[dayOfWeek])}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
        <span className="text-xs text-gray-400">
          {weekActivity.reduce((sum, d) => sum + d.practices, 0)} {t("dashboard.practiceCount")}
        </span>
        <span className="text-xs text-gray-400">
          {weekActivity.reduce((sum, d) => sum + d.minutes, 0)} {t("stats.minutes")}
        </span>
      </div>
    </div>
  );
}
