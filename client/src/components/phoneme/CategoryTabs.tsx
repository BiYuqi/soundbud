const categoryGroups = [
  {
    id: "vowel",
    label: "元音",
    count: 20,
    subtypes: [
      { id: "long", label: "长元音", count: 5 },
      { id: "short", label: "短元音", count: 7 },
      { id: "diphthong", label: "双元音", count: 8 },
    ],
  },
  {
    id: "consonant",
    label: "辅音",
    count: 24,
    subtypes: [
      { id: "plosive", label: "爆破音", count: 6 },
      { id: "fricative", label: "摩擦音", count: 9 },
      { id: "affricate", label: "破擦音", count: 2 },
      { id: "nasal", label: "鼻音", count: 3 },
      { id: "liquid", label: "流音", count: 2 },
      { id: "glide", label: "滑音", count: 2 },
    ],
  },
];

interface CategoryTabsProps {
  activeType: string;
  activeSubtype: string | null;
  onTypeChange: (type: string) => void;
  onSubtypeChange: (subtype: string | null) => void;
}

export function CategoryTabs({
  activeType,
  activeSubtype,
  onTypeChange,
  onSubtypeChange,
}: CategoryTabsProps) {
  const selectedGroup = categoryGroups.find((g) => g.id === activeType);

  return (
    <div className="space-y-3">
      {/* Main type tabs */}
      <div className="flex gap-2" role="tablist" aria-label="Phoneme type">
        {categoryGroups.map((group) => (
          <button
            key={group.id}
            type="button"
            role="tab"
            aria-selected={activeType === group.id}
            onClick={() => {
              onTypeChange(group.id);
              onSubtypeChange(null);
            }}
            className={`px-5 py-2.5 rounded-xl text-base font-bold transition-all duration-200
              ${
                activeType === group.id
                  ? "bg-primary-500 text-white shadow-md shadow-primary-200"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-primary-50"
              }
            `}
          >
            {group.label}
            <span className="ml-1.5 text-xs font-normal opacity-70">
              ({group.count})
            </span>
          </button>
        ))}

        {/* "All" button to show all phonemes */}
        <button
          type="button"
          role="tab"
          aria-selected={activeType === "all"}
          onClick={() => {
            onTypeChange("all");
            onSubtypeChange(null);
          }}
          className={`px-5 py-2.5 rounded-xl text-base font-bold transition-all duration-200
            ${
              activeType === "all"
                ? "bg-primary-500 text-white shadow-md shadow-primary-200"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-primary-50"
            }
          `}
        >
          全部
          <span className="ml-1.5 text-xs font-normal opacity-70">(44)</span>
        </button>
      </div>

      {/* Subtype pills */}
      {selectedGroup && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Phoneme subtype">
          <button
            key="all-sub"
            type="button"
            role="tab"
            aria-selected={activeSubtype === null}
            onClick={() => onSubtypeChange(null)}
            className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all duration-200
              ${
                activeSubtype === null
                  ? "bg-primary-100 text-primary-700 border border-primary-300"
                  : "bg-white text-gray-500 border border-gray-200 hover:bg-gray-50"
              }
            `}
          >
            全部 ({selectedGroup.count})
          </button>
          {selectedGroup.subtypes.map((sub) => (
            <button
              key={sub.id}
              type="button"
              role="tab"
              aria-selected={activeSubtype === sub.id}
              onClick={() => onSubtypeChange(sub.id)}
              className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all duration-200
                ${
                  activeSubtype === sub.id
                    ? "bg-primary-100 text-primary-700 border border-primary-300"
                    : "bg-white text-gray-500 border border-gray-200 hover:bg-gray-50"
                }
              `}
            >
              {sub.label}
              <span className="ml-1 text-xs font-normal opacity-60">
                ({sub.count})
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
