// S21 —— 氛围活层:日夜/下雨/彩虹(视口级,盖满整个页面含海水留边)+ 小船/小鸟/蝴蝶/夜间灯光
// (场景像素坐标级,随 FitStage 一起缩放)。全部纯装饰:pointer-events:none,不挡建筑热区、
// 不阻塞交互、不依赖服务端。`prefers-reduced-motion` 时全部动画静止(见 usePrefersReducedMotion)。
import { useAmbientClock } from "../../hooks/useAmbientClock";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { usePirateDockState } from "../../hooks/usePirateDockState";
import type { DayPhase } from "../../game/ambient-hash";
import { BUILDINGS } from "../../game/living-world-buildings";
import {
  BIRD_CELL,
  BIRD_FLY_FRAMES,
  BIRD_FLY_ROW,
  BIRD_SCALE,
  BIRD_SHEET_H,
  BIRD_SHEET_W,
  BIRD_URL,
  BOAT_HEADING_FRAME,
  BOAT_SCALE,
  BOAT_CELL,
  BOAT_SHEET_SIZE,
  BOAT_URL,
  BUTTERFLY_CELL_H,
  BUTTERFLY_CELL_W,
  BUTTERFLY_FLAP_FRAMES,
  BUTTERFLY_SCALE,
  BUTTERFLY_SHEET_H,
  BUTTERFLY_SHEET_W,
  BUTTERFLY_URL,
  PIRATE_CELL,
  PIRATE_FRAMES,
  PIRATE_SCALE,
  PIRATE_URL,
  boatFrameBgPosition,
} from "../../game/ambient-assets";

/** 全部氛围动画 keyframes,页面级只需注入一次(与 LIVING_WORLD_KEYFRAMES 同一手法)。 */
export const AMBIENT_KEYFRAMES = `
@keyframes s21-rain-fall {
  0% { transform: translateY(-5vh); opacity: 0; }
  10% { opacity: 0.55; }
  85% { opacity: 0.55; }
  100% { transform: translateY(105vh); opacity: 0; }
}
@keyframes s21-boat-patrol {
  0% { transform: translate(0px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.east)}; }
  6.443% { transform: translate(560px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.east)}; }
  6.444% { transform: translate(560px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.north)}; }
  7.34% { transform: translate(560px, -78px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.north)}; }
  38.748% { transform: translate(560px, -78px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.north)}; }
  38.749% { transform: translate(560px, -78px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.south)}; }
  39.646% { transform: translate(560px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.south)}; }
  39.647% { transform: translate(560px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.east)}; }
  50% { transform: translate(1460px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.east)}; }
  50.001% { transform: translate(1460px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.west)}; }
  60.354% { transform: translate(560px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.west)}; }
  60.355% { transform: translate(560px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.north)}; }
  61.252% { transform: translate(560px, -78px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.north)}; }
  92.66% { transform: translate(560px, -78px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.north)}; }
  92.661% { transform: translate(560px, -78px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.south)}; }
  93.557% { transform: translate(560px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.south)}; }
  93.558% { transform: translate(560px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.west)}; }
  100% { transform: translate(0px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.west)}; }
}
@keyframes s21-pirate-idle { to { background-position: -${PIRATE_FRAMES * PIRATE_CELL * PIRATE_SCALE}px 0px; } }
@keyframes s21-bird-flap { to { background-position: -${BIRD_FLY_FRAMES * BIRD_CELL * BIRD_SCALE}px -${BIRD_FLY_ROW * BIRD_CELL * BIRD_SCALE}px; } }
@keyframes s21-bird-loop-1 {
  0% { transform: translate(0px, 0px); }
  12.5% { transform: translate(84.9px, 17.6px); }
  25% { transform: translate(120px, 60px); }
  37.5% { transform: translate(84.9px, 102.4px); }
  50% { transform: translate(0px, 120px); }
  62.5% { transform: translate(-84.9px, 102.4px); }
  75% { transform: translate(-120px, 60px); }
  87.5% { transform: translate(-84.9px, 17.6px); }
  100% { transform: translate(0px, 0px); }
}
@keyframes s21-bird-loop-2 {
  0% { transform: translate(0px, 0px); }
  12.5% { transform: translate(70.7px, 20.5px); }
  25% { transform: translate(100px, 70px); }
  37.5% { transform: translate(70.7px, 119.5px); }
  50% { transform: translate(0px, 140px); }
  62.5% { transform: translate(-70.7px, 119.5px); }
  75% { transform: translate(-100px, 70px); }
  87.5% { transform: translate(-70.7px, 20.5px); }
  100% { transform: translate(0px, 0px); }
}
@keyframes s21-butterfly-flap { to { background-position: -${BUTTERFLY_FLAP_FRAMES * BUTTERFLY_CELL_W * BUTTERFLY_SCALE}px 0px; } }
@keyframes s21-butterfly-loop-1 {
  0% { transform: translate(0px, 0px); }
  12.5% { transform: translate(18.4px, 5px); }
  25% { transform: translate(26px, 17px); }
  37.5% { transform: translate(18.4px, 29px); }
  50% { transform: translate(0px, 34px); }
  62.5% { transform: translate(-18.4px, 29px); }
  75% { transform: translate(-26px, 17px); }
  87.5% { transform: translate(-18.4px, 5px); }
  100% { transform: translate(0px, 0px); }
}
@keyframes s21-butterfly-loop-2 {
  0% { transform: translate(0px, 0px); }
  12.5% { transform: translate(26.9px, 7.6px); }
  25% { transform: translate(38px, 26px); }
  37.5% { transform: translate(26.9px, 44.4px); }
  50% { transform: translate(0px, 52px); }
  62.5% { transform: translate(-26.9px, 44.4px); }
  75% { transform: translate(-38px, 26px); }
  87.5% { transform: translate(-26.9px, 7.6px); }
  100% { transform: translate(0px, 0px); }
}
@keyframes s21-glow-pulse {
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
}
`;

const DAY_PHASE_TINT: Record<DayPhase, string> = {
  dawn: "rgba(255,176,120,0.16)",
  day: "rgba(0,0,0,0)",
  dusk: "rgba(255,120,90,0.22)",
  night: "rgba(15,25,75,0.45)",
};

const RAIN_DROPS = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 37) % 100,
  duration: 0.9 + (i % 5) * 0.12,
  delay: -((i * 0.53) % 3),
}));

/**
 * 视口级氛围(日夜色调 + 下雨 + 彩虹),盖满整个页面(含 FitStage letterbox 海水留边),
 * 挂在 base.tsx 顶层、FitStage 外面。z-index 压在 FtueCelebration/WorldGrowthCelebration(1200)
 * 之下、设置齿轮按钮(z-40)之上,但全程 pointer-events:none,不影响任何点击。
 */
export function AmbientSky() {
  const { phase, raining, rainbow } = useAmbientClock();
  const reducedMotion = usePrefersReducedMotion();
  const tintTransition = reducedMotion ? "none" : "background-color 3s ease";

  return (
    <div className="pointer-events-none fixed inset-0 z-[900] overflow-hidden">
      <div
        className="absolute inset-0"
        style={{ backgroundColor: DAY_PHASE_TINT[phase], transition: tintTransition }}
      />

      {raining && !reducedMotion && (
        <div className="absolute inset-0">
          {RAIN_DROPS.map((d, i) => (
            <div
              key={i}
              className="absolute top-0 rounded-full"
              style={{
                left: `${d.left}%`,
                width: 2,
                height: 16,
                background: "linear-gradient(to bottom, rgba(210,230,255,0), rgba(210,230,255,0.85))",
                animation: `s21-rain-fall ${d.duration}s linear infinite`,
                animationDelay: `${d.delay}s`,
              }}
            />
          ))}
        </div>
      )}

      <RainbowArc visible={rainbow} />
    </div>
  );
}

function RainbowArc({ visible }: { visible: boolean }) {
  const colors = ["#e64545", "#f0973d", "#f4d33f", "#4caf6a", "#3d8ff0", "#5a4ee0", "#a05ae0"];
  const band = 12;
  return (
    <div
      className="absolute left-1/2 top-[8vh] -translate-x-1/2"
      style={{ opacity: visible ? 0.85 : 0, transition: "opacity 1.8s ease" }}
    >
      {colors.map((color, i) => {
        const size = 560 - i * band * 2;
        return (
          <div
            key={color}
            className="absolute left-1/2 -translate-x-1/2"
            style={{
              top: i * band,
              width: size,
              height: size / 2,
              border: `${band}px solid ${color}`,
              borderBottom: "none",
              borderRadius: `${size / 2}px ${size / 2}px 0 0`,
              boxSizing: "border-box",
            }}
          />
        );
      })}
    </div>
  );
}

/**
 * 场景像素坐标级氛围(小船巡航 + 小鸟/蝴蝶绕圈 + 夜间窗户灯光),挂在 FitStage 内部、
 * LivingWorldBuildings 之后,坐标系与 TREES/BUILDINGS 一致(SCENE_W×SCENE_H 像素)。
 */
export function AmbientWildlife() {
  const { phase } = useAmbientClock();
  const reducedMotion = usePrefersReducedMotion();
  const docked = usePirateDockState();
  const motionStyle: React.CSSProperties = reducedMotion ? { animationPlayState: "paused" } : {};

  const boatBox = BOAT_CELL * BOAT_SCALE;
  const pirateBox = PIRATE_CELL * PIRATE_SCALE;
  const birdBox = BIRD_CELL * BIRD_SCALE;
  const butterflyW = BUTTERFLY_CELL_W * BUTTERFLY_SCALE;
  const butterflyH = BUTTERFLY_CELL_H * BUTTERFLY_SCALE;

  return (
    <>
      {/* 小船:南部开阔海域一个来回(约 111s 一圈),往返各在海盗湾码头(塔楼与东区栅栏之间的
          水湾,2026-07-20 用户截图画箭头圈出的确切位置,用已知建筑坐标 + 高分辨率截图逐像素
          反推校准,不再信手抄的地形 mask 字符串——第一版程序验证"通过"但实机是贴着草地/巡逻
          守卫的错误坐标)停靠 35s——航线锚点是 left/top 已按 boatBox 居中(不是左上角贴边,否则
          船体会露出到陆地上)。朝向按航向取最近旋转帧,不用 scaleX 翻转。128px 是本地图开阔
          海域实测放得下的最大船体尺寸(见 ambient-assets.ts 注释)。
          船上常驻 1 名"海盗"(不会消失);出海时额外多 1 名(岸上巡逻守卫少显示一个,算他跟船
          去了),靠岸时那名多出来的下船归队,船上收回到只剩常驻的 1 名——±1 联动见
          usePirateDockState + LivingWorldBuildings.tsx 的 PATROL_GUARDS 过滤。 */}
      <div
        className="pixelated pointer-events-none absolute"
        style={{
          left: 640 - boatBox / 2,
          top: 1728 - boatBox / 2,
          width: boatBox,
          height: boatBox,
          zIndex: 600,
          backgroundImage: `url("${BOAT_URL}")`,
          backgroundPosition: "0px 0px",
          backgroundSize: `${BOAT_SHEET_SIZE * BOAT_SCALE}px ${BOAT_SHEET_SIZE * BOAT_SCALE}px`,
          animation: "s21-boat-patrol 111.436s linear infinite",
          ...motionStyle,
        }}
      >
        {/* 常驻船员,靠岸/出海都在。 */}
        <div
          className="pixelated pointer-events-none absolute"
          style={{
            left: boatBox / 2 - pirateBox / 2 - 10,
            top: boatBox / 2 - pirateBox / 2 - 8,
            width: pirateBox,
            height: pirateBox,
            backgroundImage: `url("${PIRATE_URL}")`,
            backgroundPosition: "0px 0px",
            backgroundSize: `${PIRATE_FRAMES * PIRATE_CELL * PIRATE_SCALE}px ${PIRATE_CELL * PIRATE_SCALE}px`,
            animation: "s21-pirate-idle 1.6s steps(8) infinite",
            ...motionStyle,
          }}
        />
        {/* 出海时上船的第二名(靠岸时归队回岸上)。 */}
        {!docked && (
          <div
            className="pixelated pointer-events-none absolute"
            style={{
              left: boatBox / 2 - pirateBox / 2 + 10,
              top: boatBox / 2 - pirateBox / 2 - 4,
              width: pirateBox,
              height: pirateBox,
              backgroundImage: `url("${PIRATE_URL}")`,
              backgroundPosition: "0px 0px",
              backgroundSize: `${PIRATE_FRAMES * PIRATE_CELL * PIRATE_SCALE}px ${PIRATE_CELL * PIRATE_SCALE}px`,
              animation: "s21-pirate-idle 1.6s steps(8) infinite",
              animationDelay: "-0.8s",
              ...motionStyle,
            }}
          />
        )}
      </div>

      <BirdSprite x={750} y={350} loop="s21-bird-loop-1" loopDur={22} flapDur={0.55} delay={0} birdBox={birdBox} motionStyle={motionStyle} />
      <BirdSprite x={1850} y={260} loop="s21-bird-loop-2" loopDur={26} flapDur={0.5} delay={-6} birdBox={birdBox} motionStyle={motionStyle} />

      {/* 2026-07-20 用户反馈蝴蝶飘在空草地上没意思,挪到树丛里:一只贴探险城堡东侧的树簇,
          一只贴东北角密植的"森林预留区"。 */}
      <ButterflySprite x={800} y={650} loop="s21-butterfly-loop-1" loopDur={9} delay={0} w={butterflyW} h={butterflyH} motionStyle={motionStyle} />
      <ButterflySprite x={1750} y={300} loop="s21-butterfly-loop-2" loopDur={7.5} delay={-3} w={butterflyW} h={butterflyH} motionStyle={motionStyle} />

      {phase === "night" &&
        BUILDINGS.filter((b) => b.url).map((b) => (
          <div
            key={`window-glow-${b.id}`}
            className="pointer-events-none absolute rounded-full"
            style={{
              left: b.x - 5,
              top: b.y - b.h * 0.62,
              width: 10,
              height: 10,
              zIndex: 1000 + Math.round(b.y),
              backgroundColor: "#ffdf7a",
              boxShadow: "0 0 10px 4px rgba(255,223,122,0.75)",
              animation: "s21-glow-pulse 2.4s ease-in-out infinite",
              ...motionStyle,
            }}
          />
        ))}
    </>
  );
}

function BirdSprite({
  x,
  y,
  loop,
  loopDur,
  flapDur,
  delay,
  birdBox,
  motionStyle,
}: {
  x: number;
  y: number;
  loop: string;
  loopDur: number;
  flapDur: number;
  delay: number;
  birdBox: number;
  motionStyle: React.CSSProperties;
}) {
  return (
    <div
      className="pixelated pointer-events-none absolute"
      style={{
        left: x,
        top: y,
        width: birdBox,
        height: birdBox,
        zIndex: 5000,
        backgroundImage: `url("${BIRD_URL}")`,
        backgroundPosition: `0px -${BIRD_FLY_ROW * BIRD_CELL * BIRD_SCALE}px`,
        backgroundSize: `${BIRD_SHEET_W * BIRD_SCALE}px ${BIRD_SHEET_H * BIRD_SCALE}px`,
        animation: `${loop} ${loopDur}s ease-in-out infinite, s21-bird-flap ${flapDur}s steps(${BIRD_FLY_FRAMES}) infinite`,
        animationDelay: `${delay}s, 0s`,
        ...motionStyle,
      }}
    />
  );
}

function ButterflySprite({
  x,
  y,
  loop,
  loopDur,
  delay,
  w,
  h,
  motionStyle,
}: {
  x: number;
  y: number;
  loop: string;
  loopDur: number;
  delay: number;
  w: number;
  h: number;
  motionStyle: React.CSSProperties;
}) {
  return (
    <div
      className="pixelated pointer-events-none absolute"
      style={{
        left: x,
        top: y,
        width: w,
        height: h,
        zIndex: 5000,
        backgroundImage: `url("${BUTTERFLY_URL}")`,
        backgroundPosition: "0px 0px",
        backgroundSize: `${BUTTERFLY_SHEET_W * BUTTERFLY_SCALE}px ${BUTTERFLY_SHEET_H * BUTTERFLY_SCALE}px`,
        animation: `${loop} ${loopDur}s ease-in-out infinite, s21-butterfly-flap 0.42s steps(${BUTTERFLY_FLAP_FRAMES}) infinite`,
        animationDelay: `${delay}s, 0s`,
        ...motionStyle,
      }}
    />
  );
}
