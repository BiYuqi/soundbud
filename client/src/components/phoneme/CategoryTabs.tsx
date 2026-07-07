import { useT } from "../../i18n/I18nContext";

const subtypeKeys: Record<string, Record<string, string>> = {
  vowel: { long: "cat.long", short: "cat.short", diphthong: "cat.diphthong" },
  consonant: {
    plosive: "cat.plosive",
    fricative: "cat.fricative",
    affricate: "cat.affricate",
    nasal: "cat.nasal",
    liquid: "cat.liquid",
    glide: "cat.glide",
  },
};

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
  const t = useT();

  const groups = [
    {
      id: "vowel",
      label: t("cat.vowel"),
      subtypes: [
        { id: "long", count: 5 },
        { id: "short", count: 7 },
        { id: "diphthong", count: 8 },
      ],
    },
    {
      id: "consonant",
      label: t("cat.consonant"),
      subtypes: [
        { id: "plosive", count: 6 },
        { id: "fricative", count: 9 },
        { id: "affricate", count: 2 },
        { id: "nasal", count: 3 },
        { id: "liquid", count: 2 },
        { id: "glide", count: 2 },
      ],
    },
  ];

  const selectedGroup = groups.find((g) => g.id === activeType);

  return (
    <div className="space-y-3">
      {/* Main type tabs */}
      <div className="flex gap-2" role="tablist" aria-label="音标分类">
        <button
          type="button"
          role="tab"
          aria-selected={activeType === "all"}
          onClick={() => {
            onTypeChange("all");
            onSubtypeChange(null);
          }}
          className={`px-5 py-2.5 rounded-xl text-base font-bold transition-all duration-200 cursor-pointer
            ${
              activeType === "all"
                ? "bg-primary-500 text-white shadow-md shadow-primary-200"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-primary-50"
            }
          `}
        >
          {t("learn.all")} (44)
        </button>

        {groups.map((group) => (
          <button
            key={group.id}
            type="button"
            role="tab"
            aria-selected={activeType === group.id}
            onClick={() => {
              onTypeChange(group.id);
              onSubtypeChange(null);
            }}
            className={`px-5 py-2.5 rounded-xl text-base font-bold transition-all duration-200 cursor-pointer
              ${
                activeType === group.id
                  ? "bg-primary-500 text-white shadow-md shadow-primary-200"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-primary-50"
              }
            `}
          >
            {group.label}
          </button>
        ))}
      </div>

      {/* Subtype pills */}
      {selectedGroup && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="子分类">
          <button
            key="all-sub"
            type="button"
            role="tab"
            aria-selected={activeSubtype === null}
            onClick={() => onSubtypeChange(null)}
            className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 cursor-pointer
              ${
                activeSubtype === null
                  ? "bg-primary-100 text-primary-700 border border-primary-300"
                  : "bg-white text-gray-500 border border-gray-200 hover:bg-gray-50"
              }
            `}
          >
            {t("learn.all")}
          </button>
          {selectedGroup.subtypes.map((sub) => (
            <button
              key={sub.id}
              type="button"
              role="tab"
              aria-selected={activeSubtype === sub.id}
              onClick={() => onSubtypeChange(sub.id)}
              className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 cursor-pointer
                ${
                  activeSubtype === sub.id
                    ? "bg-primary-100 text-primary-700 border border-primary-300"
                    : "bg-white text-gray-500 border border-gray-200 hover:bg-gray-50"
                }
              `}
            >
              {t(subtypeKeys[activeType]?.[sub.id] ?? sub.id)}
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
