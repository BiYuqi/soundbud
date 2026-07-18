// S19 19.2 —— /base 四座固定功能建筑(整岛即导航,取代旧侧栏)。
// 依赖 FtueProvider/Router,只能在受保护区域内渲染;不进 LivingWorldScene.tsx
// (那个文件同时供 /living-world-preview 免登录预览页使用,不能带 useFtue/useNavigate)。
import { useNavigate } from "react-router-dom";
import { useT } from "../../i18n/I18nContext";
import { useFtue } from "../../context/FtueContext";
import { sfx } from "../../audio/sfx";
import { BUILDINGS, type BuildingDef } from "../../game/living-world-buildings";

import shadowUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Shadow.png";
import ribbonUrl from "../../assets/pixel/Tiny Swords/UI/Ribbons/Ribbon_Blue_3Slides.png";

const RIBBON_W = 260;
const RIBBON_H = 68;

function BuildingNamePlate({ label, locked }: { label: string; locked: boolean }) {
  return (
    <div className="pointer-events-none relative shrink-0" style={{ width: RIBBON_W, height: RIBBON_H }}>
      <img
        src={ribbonUrl}
        alt=""
        width={RIBBON_W}
        height={RIBBON_H}
        className="pixelated absolute inset-0"
        style={{ opacity: locked ? 0.65 : 1 }}
      />
      <div className="absolute inset-x-0 flex items-center justify-center gap-1.5" style={{ top: 18 }}>
        {locked && <span style={{ fontSize: 16 }}>🔒</span>}
        <span
          className="text-sm font-bold tracking-wide text-white"
          style={{ textShadow: "0 2px 0 rgba(24,52,60,0.6)" }}
        >
          {label}
        </span>
      </div>
    </div>
  );
}

function LivingWorldBuildingItem({ def }: { def: BuildingDef }) {
  const t = useT();
  const navigate = useNavigate();
  const ftue = useFtue();
  const locked = def.id === "battle" && ftue.status !== "done";
  const label = t(def.labelKey);

  const handleClick = () => {
    if (locked) return;
    sfx.click();
    navigate(def.route);
  };

  return (
    <div className="pointer-events-none absolute" style={{ left: def.x, top: def.y, zIndex: 1000 + Math.round(def.y) }}>
      {def.url && (
        <img
          src={shadowUrl}
          alt=""
          width={def.w * 0.7}
          height={def.w * 0.35}
          className="pixelated pointer-events-none absolute"
          style={{ left: -(def.w * 0.35), top: -(def.w * 0.16), opacity: 0.3 }}
        />
      )}

      <button
        type="button"
        onClick={handleClick}
        disabled={locked}
        title={locked ? t("battle.lockedTooltip") : label}
        className={`pointer-events-auto absolute block border-0 bg-transparent p-0 transition-transform duration-150 ${
          locked ? "cursor-not-allowed" : "cursor-pointer hover:-translate-y-1.5 active:scale-95"
        }`}
        style={{ left: -def.w / 2, top: -def.h, width: def.w, height: def.h }}
      >
        {def.url && (
          <img
            src={def.url}
            alt={label}
            width={def.w}
            height={def.h}
            className={`pixelated ${locked ? "grayscale opacity-70" : ""}`}
          />
        )}
      </button>

      <div className="pointer-events-none absolute" style={{ left: -RIBBON_W / 2, top: 6 }}>
        <BuildingNamePlate label={label} locked={locked} />
      </div>
    </div>
  );
}

export function LivingWorldBuildings() {
  return (
    <>
      {BUILDINGS.map((def) => (
        <LivingWorldBuildingItem key={def.id} def={def} />
      ))}
    </>
  );
}
