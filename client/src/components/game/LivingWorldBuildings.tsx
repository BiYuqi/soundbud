// S19 19.2 —— /base 四座固定功能建筑(整岛即导航,取代旧侧栏)。
// 依赖 FtueProvider/Router,只能在受保护区域内渲染;不进 LivingWorldScene.tsx
// (那个文件同时供 /living-world-preview 免登录预览页使用,不能带 useFtue/useNavigate)。
import { useNavigate } from "react-router-dom";
import { useT } from "../../i18n/I18nContext";
import { useFtue } from "../../context/FtueContext";
import { usePirateDockState } from "../../hooks/usePirateDockState";
import { sfx } from "../../audio/sfx";
import {
  BUILDINGS,
  BATTLE_GUARD,
  GUARD_SCALE,
  PATROL_GUARDS,
  PATROL_GUARD_SCALE,
  type BuildingDef,
  type PatrolGuardDef,
} from "../../game/living-world-buildings";

import shadowUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Shadow.png";

// 2026-07-19 改版:丝带底图去掉(用户反馈"太丑"),名字直接贴在门头上(labelYFrac 定位到
// 贴图内门洞的竖直位置),字号跟着建筑缩放(labelFontPx)。文字本身描边(多方向 text-shadow
// 叠一圈黑色描边 + -webkit-text-stroke 兜底),不再靠底衬撑可读性,门头材质再深再花都看得清。
function BuildingNamePlate({
  label,
  locked,
  top,
  fontPx,
}: {
  label: string;
  locked: boolean;
  top: number;
  fontPx: number;
}) {
  const outline = [-2, 4].flatMap((dx) => [-2, 4].map((dy) => `${dx}px ${dy}px 0 #000`)).concat(["0 -2px 0 #000", "0 2px 0 #000", "-2px 0 0 #000", "2px 0 0 #000"]).join(", ");
  return (
    <div className="pointer-events-none absolute whitespace-nowrap text-center" style={{ left: 0, top, transform: "translateX(-50%)" }}>
      <span
        className="inline-flex items-center gap-1 font-extrabold tracking-wide text-white"
        style={{
          fontSize: fontPx,
          textShadow: outline,
          WebkitTextStroke: "1px rgba(0,0,0,0.85)",
        }}
      >
        {locked && <span style={{ fontSize: fontPx * 0.85 }}>🔒</span>}
        {label}
      </span>
    </div>
  );
}

/**
 * 精灵表逐帧动画(帧数×帧宽需匹配 base.tsx 注入的 LIVING_WORLD_KEYFRAMES)。
 * GUARD_SCALE 用 transform 缩放(不改 fw/fh 本身),这样帧动画的像素位移数学不受影响。
 * zIndex 固定给一个高于海盗湾塔身(id=battle 的 zIndex = 1000+1493=2493)的常数,
 * 不跟着守卫自己的 y 走——站在雉堞环上 y 比塔的锚点小,若按 y 算 zIndex 会被塔身盖住。
 */
const GUARD_Z_INDEX = 2600;

function GuardSprite() {
  const { url, fw, fh, frames, x, y, dur } = BATTLE_GUARD;
  return (
    <div
      className="pixelated pointer-events-none absolute"
      style={{
        left: x - fw / 2,
        top: y - fh,
        width: fw,
        height: fh,
        zIndex: GUARD_Z_INDEX,
        backgroundImage: `url("${url}")`,
        animation: `lw-slide-${frames * fw} ${dur}s steps(${frames}) infinite`,
        transform: `scale(${GUARD_SCALE})`,
        transformOrigin: "bottom center",
      }}
    />
  );
}

/**
 * 城楼门前巡逻守卫的两根轴独立摆动,叠在两层元素上,分属不同 CSS 属性,互不干扰:
 * - 跑步循环帧(background-position,steps 逐帧)—— 内层
 * - 左右平移(transform:translateX,ease-in-out 来回,不翻转朝向,见下方八度追加)—— 内层
 * - 上下平移(transform:translateY,ease-in-out 来回,独立周期)—— 外层包一层 wrapper
 * 内外两层各自的 transform 会按 CSS 规则复合(父 translateY 之上叠加子的 translateX),
 * X/Y 用不同的巡逻时长(patrolXDur ≠ patrolYDur)避免每一圈都沿同一条对角线来回,
 * 但不是随机瞬移到某个点——用户要求"左右已有,再加一个上下",不是把已有的直线巡逻换成
 * 随机游走(之前试过 JS 随机目标点 + transition,平移轨迹是斜线且没有独立转身逻辑,
 * 视觉上像"一张纸在滑",被否决)。
 * 2026-07-19 七度追加(用户反馈"走的太快、换方向时太生硬"):每条腿的边界前后各加一小段
 * 停留(dwell),不再是一到边界立刻反向;patrolXDur/patrolYDur 整体拉长、runDur(跑步循环帧
 * 时长)同步放慢,移动速度和腿部动画频率一起降下来。
 * 2026-07-19 八度追加(用户反馈"人物为啥会旋转,旋转就会变成一张纸,不能只平移吗"):
 * X 轴原来用 scaleX(-1) 让贴图在到头时翻面朝向反方向,用户体感上这就是"旋转",不管有没有
 * 加 steps(1) 卡瞬时跳变,只要贴图会经历翻转就有"纸片感"。改成纯平移:去掉 scaleX,人物
 * 始终保持同一朝向,只在 X/Y 两根轴上来回移动位置,不再有任何翻转/旋转类 transform。
 */
const PATROL_KEYFRAMES = `
@keyframes lw-slide-1152 { to { background-position: -1152px 0; } }
@keyframes lw-slide-768 { to { background-position: -768px 0; } }
@keyframes lw-patrol-x {
  0%, 8% { transform: translateX(calc(var(--lw-rangex) * -1px)) scale(var(--lw-pg-scale)); }
  42%, 58% { transform: translateX(calc(var(--lw-rangex) * 1px)) scale(var(--lw-pg-scale)); }
  92%, 100% { transform: translateX(calc(var(--lw-rangex) * -1px)) scale(var(--lw-pg-scale)); }
}
@keyframes lw-patrol-y {
  0%, 8% { transform: translateY(calc(var(--lw-rangey) * -1px)); }
  42%, 58% { transform: translateY(calc(var(--lw-rangey) * 1px)); }
  92%, 100% { transform: translateY(calc(var(--lw-rangey) * -1px)); }
}
`;

function PatrolGuardSprite({ def }: { def: PatrolGuardDef }) {
  const { url, fw, fh, frames, runDur, patrolXDur, patrolYDur, delayX, delayY, x, y, rangeX, rangeY } = def;
  return (
    <div
      className="pointer-events-none absolute"
      style={{
        left: x - fw / 2,
        top: y - fh,
        width: fw,
        height: fh,
        zIndex: 1000 + Math.round(y),
        // @ts-expect-error CSS 自定义属性,lw-patrol-y 关键帧里用 calc(var(--lw-rangey) * 1px) 读取
        "--lw-rangey": rangeY,
        animation: `lw-patrol-y ${patrolYDur}s ease-in-out infinite`,
        animationDelay: `${delayY}s`,
      }}
    >
      <div
        className="pixelated pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `url("${url}")`,
          transformOrigin: "bottom center",
          // @ts-expect-error CSS 自定义属性,lw-patrol-x 关键帧里用 calc(var(--lw-rangex) * 1px) 读取
          "--lw-rangex": rangeX,
          "--lw-pg-scale": PATROL_GUARD_SCALE,
          animation: `lw-slide-${frames * fw} ${runDur}s steps(${frames}) infinite, lw-patrol-x ${patrolXDur}s ease-in-out infinite`,
          animationDelay: `0s, ${delayX}s`,
        }}
      />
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

      <BuildingNamePlate
        label={label}
        locked={locked}
        top={-def.h + def.h * def.labelYFrac}
        fontPx={def.labelFontPx}
      />
    </div>
  );
}

export function LivingWorldBuildings() {
  // S21:氛围船靠岸/出海的±1 联动——船出海时其中一名巡逻守卫算"跟船去了",岸上少一个;
  // 船靠岸时他下船归队,两个都在。见 usePirateDockState 顶部注释(时间轴要和
  // AmbientLayer.tsx 的 s21-boat-patrol keyframes 手动保持同步)。
  const docked = usePirateDockState();
  return (
    <>
      <style>{PATROL_KEYFRAMES}</style>
      {BUILDINGS.map((def) => (
        <LivingWorldBuildingItem key={def.id} def={def} />
      ))}
      {/* 海盗湾城楼旁的守卫,坐标是场景绝对坐标,独立于建筑的相对定位容器渲染。 */}
      <GuardSprite />
      {PATROL_GUARDS.map((def, i) => {
        if (i === 0 && !docked) return null;
        return <PatrolGuardSprite key={i} def={def} />;
      })}
    </>
  );
}
