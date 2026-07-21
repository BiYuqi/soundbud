// S21 —— 氛围活层:下雨(视口级,盖满整个页面含海水留边)+ 小船/小鸟/夜间灯光
// (场景像素坐标级,随 FitStage 一起缩放)。全部纯装饰:pointer-events:none,不挡建筑热区、
// 不阻塞交互、不依赖服务端。`prefers-reduced-motion` 时全部动画静止(见 usePrefersReducedMotion)。
// 原来还有一层全屏日夜色调蒙层,按用户反馈("整个 /base 页发灰")去掉了——用户截图实测
// dusk 档的橙红蒙层叠在青绿色海水上会互相中和显得发闷,不要这层色调、只保留下雨。
// 2026-07-20:彩虹效果按用户反馈整体移除(RainbowArc 组件 + isRainbowAt 判定一并删除,
// 见 game/ambient-hash.ts、hooks/useAmbientClock.ts)。
import { useAmbientClock } from "../../hooks/useAmbientClock";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { usePirateDockState } from "../../hooks/usePirateDockState";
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
  0% { transform: translate(0px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.north)}; }
  9.3462% { transform: translate(0px, -1664px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.north)}; }
  9.3472% { transform: translate(0px, -1664px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.east)}; }
  21.5682% { transform: translate(2176px, -1664px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.east)}; }
  21.5692% { transform: translate(2176px, -1664px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.west)}; }
  33.7902% { transform: translate(0px, -1664px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.west)}; }
  33.7912% { transform: translate(0px, -1664px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.south)}; }
  43.1364% { transform: translate(0px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.south)}; }
  43.1374% { transform: translate(0px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.east)}; }
  49.5170% { transform: translate(1136px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.east)}; }
  49.5180% { transform: translate(1136px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.north)}; }
  49.9551% { transform: translate(1136px, -78px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.north)}; }
  65.2887% { transform: translate(1136px, -78px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.north)}; }
  65.2897% { transform: translate(1136px, -78px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.south)}; }
  65.7268% { transform: translate(1136px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.south)}; }
  65.7278% { transform: translate(1136px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.east)}; }
  71.5682% { transform: translate(2176px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.east)}; }
  71.5692% { transform: translate(2176px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.west)}; }
  77.4096% { transform: translate(1136px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.west)}; }
  77.4106% { transform: translate(1136px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.north)}; }
  77.8477% { transform: translate(1136px, -78px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.north)}; }
  93.1813% { transform: translate(1136px, -78px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.north)}; }
  93.1823% { transform: translate(1136px, -78px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.south)}; }
  93.6194% { transform: translate(1136px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.south)}; }
  93.6204% { transform: translate(1136px, 0px); background-position: ${boatFrameBgPosition(BOAT_HEADING_FRAME.west)}; }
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
@keyframes s21-glow-pulse {
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
}
`;

const RAIN_DROPS = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 37) % 100,
  duration: 0.9 + (i % 5) * 0.12,
  delay: -((i * 0.53) % 3),
}));

/**
 * 视口级氛围(下雨),盖满整个页面(含 FitStage letterbox 海水留边),
 * 挂在 base.tsx 顶层、FitStage 外面。z-index 压在 FtueCelebration/WorldGrowthCelebration(1200)
 * 之下、设置齿轮按钮(z-40)之上,但全程 pointer-events:none,不影响任何点击。
 */
export function AmbientSky() {
  const { raining } = useAmbientClock();
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div className="pointer-events-none fixed inset-0 z-[900] overflow-hidden">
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

  return (
    <>
      {/* 小船:2026-07-21 用户反馈"只在南边缘一条线上走,两侧的广阔海域一点都不去"——原路线
          确实只是南部一条 y=1728 定值线拉宽了东西两端,从没往北/往西的开阔海域走过。改成
          环岛大巡航(约 228.3s 一圈):西南角(64,1728)→沿西侧整条海岸北上到西北角(64,64)→
          沿最北一整条海域东进到东北角(2240,64)→原路折返回西南角→东进到海盗湾码头停靠 35s→
          东进到东南角(2240,1728)→折返回码头再停靠 35s→西行回到西南角,循环。
          地图东侧中段被陆地(森林预留区)挡住、没有连通全高的海道,所以走不出一个真正首尾相接
          的闭环,只能在东侧改为来回摆动——已用 mask 逐列/逐行程序扫描(而非目测)验证 x=64
          (西侧)、y=64(北侧)、y=1728(南侧)三条线在各自的全长范围内都是空地形,不擦陆地/
          建筑边缘(见 s19 mask 校验教训,程序扫描仍需配实际渲染截图核对,已核对)。
          航线锚点是 left/top 已按 boatBox 居中(不是左上角贴边,否则船体会露出到陆地上)。
          朝向按航向取最近旋转帧,不用 scaleX 翻转。128px 是本地图开阔海域实测放得下
          的最大船体尺寸(见 ambient-assets.ts 注释)。码头位置(1200,1728 一带,塔楼与东区栅栏
          之间的水湾)沿用原坐标未变。
          船上常驻 1 名"海盗"(不会消失);出海时额外多 1 名(岸上巡逻守卫少显示一个,算他跟船
          去了),靠岸时那名多出来的下船归队,船上收回到只剩常驻的 1 名——±1 联动见
          usePirateDockState + LivingWorldBuildings.tsx 的 PATROL_GUARDS 过滤(该 hook 的
          TOTAL_SEC/DOCK_WINDOWS_SEC 要和下面这份 keyframes 的时间轴保持同步)。 */}
      <div
        className="pixelated pointer-events-none absolute"
        style={{
          left: 64 - boatBox / 2,
          top: 1728 - boatBox / 2,
          width: boatBox,
          height: boatBox,
          zIndex: 600,
          backgroundImage: `url("${BOAT_URL}")`,
          backgroundPosition: "0px 0px",
          backgroundSize: `${BOAT_SHEET_SIZE * BOAT_SCALE}px ${BOAT_SHEET_SIZE * BOAT_SCALE}px`,
          animation: "s21-boat-patrol 228.2564s linear infinite",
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
