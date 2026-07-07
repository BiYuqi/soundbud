import type { PhonemeListItem } from "../../types/api";

interface CategoryProgressProps {
  phonemes: PhonemeListItem[];
}

interface SubtypeProgress {
  id: string;
  label: string;
  total: number;
  completed: number;
  learning: number;
}

interface CategoryGroup {
  id: string;
  label: string;
  subtypes: SubtypeProgress[];
  total: number;
  completed: number;
}

const subtypeLabels: Record<string, Record<string, string>> = {
  vowel: {
    long: "长元音",
    short: "短元音",
    diphthong: "双元音",
  },
  consonant: {
    plosive: "爆破音",
    fricative: "摩擦音",
    affricate: "破擦音",
    nasal: "鼻音",
    liquid: "流音",
    glide: "滑音",
  },
};

const typeLabels: Record<string, string> = {
  vowel: "元音",
  consonant: "辅音",
};

function computeProgress(phonemes: PhonemeListItem[]): CategoryGroup[] {
  const byType = new Map<string, Map<string, { total: number; completed: number; learning: number }>>();

  for (const p of phonemes) {
    if (!byType.has(p.type)) {
      byType.set(p.type, new Map());
    }
    const subtypeMap = byType.get(p.type)!;
    if (!subtypeMap.has(p.subtype)) {
      subtypeMap.set(p.subtype, { total: 0, completed: 0, learning: 0 });
    }
    const stats = subtypeMap.get(p.subtype)!;
    stats.total++;

    if (p.progress?.status === "completed") {
      stats.completed++;
    } else if (p.progress?.status === "learning") {
      stats.learning++;
    }
  }

  const groups: CategoryGroup[] = [];
  for (const [type, subtypeMap] of byType) {
    const subtypes: SubtypeProgress[] = [];
    let groupTotal = 0;
    let groupCompleted = 0;

    for (const [subtype, stats] of subtypeMap) {
      subtypes.push({
        id: subtype,
        label: subtypeLabels[type]?.[subtype] ?? subtype,
        total: stats.total,
        completed: stats.completed,
        learning: stats.learning,
      });
      groupTotal += stats.total;
      groupCompleted += stats.completed;
    }

    groups.push({
      id: type,
      label: typeLabels[type] ?? type,
      subtypes,
      total: groupTotal,
      completed: groupCompleted,
    });
  }

  return groups;
}

function ProgressBar({ value, total, color }: { value: number; total: number; color: string }) {
  const percent = total > 0 ? Math.round((value / total) * 100) : 0;
  const barColor =
    color === "vowel"
      ? "bg-fun-pink"
      : color === "consonant"
        ? "bg-fun-sky"
        : "bg-primary-500";

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="text-xs font-bold text-gray-500 w-16 text-right tabular-nums">
        {value}/{total} ({percent}%)
      </span>
    </div>
  );
}

export function CategoryProgress({ phonemes }: CategoryProgressProps) {
  if (phonemes.length === 0) return null;

  const groups = computeProgress(phonemes);

  return (
    <div className="space-y-4">
      {groups.map((group) => (
        <div key={group.id} className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-700">{group.label}</h3>
            <span className="text-xs text-gray-400 font-medium">
              已掌握 {group.completed}/{group.total}
            </span>
          </div>
          <ProgressBar value={group.completed} total={group.total} color={group.id} />
          {/* Subtype breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1">
            {group.subtypes.map((sub) => (
              <div key={sub.id} className="flex items-center gap-1.5 text-xs text-gray-500">
                <span className="w-2 h-2 rounded-full bg-primary-300" />
                <span className="font-medium">{sub.label}</span>
                <span className="tabular-nums">{sub.completed}/{sub.total}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
