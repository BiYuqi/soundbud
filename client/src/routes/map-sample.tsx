// 地图视觉样张(dev 预览页,throwaway):「元音草原」单区域,Tiny Swords 素材 + 纯手工构图。
// 不接后端、免登录。所有地形/装饰/节点坐标均为手写常量,无随机生成。
import { motion } from "framer-motion";

// ── Tiny Swords (Free Pack) 素材 ──
import tilemapUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color1.png";
import waterUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Background color.png";
import foamUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Foam.png";
import shadowUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Shadow.png";
import towerUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Blue Buildings/Tower.png";
import tree1Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Wood/Trees/Tree1.png";
import tree2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Wood/Trees/Tree2.png";
import tree3Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Wood/Trees/Tree3.png";
import bush1Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Bushes/Bushe1.png";
import bush3Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Bushes/Bushe3.png";
import bush4Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Bushes/Bushe4.png";
import rock1Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks/Rock1.png";
import rock2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks/Rock2.png";
import rock3Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks/Rock3.png";
import waterRock1Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks in the Water/Water Rocks_01.png";
import waterRock2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks in the Water/Water Rocks_02.png";
import sheepUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Meat/Sheep/Sheep_Grass.png";
import coinUrl from "../assets/pixel/Tiny Swords (Free Pack)/UI Elements/UI Elements/Icons/Icon_03.png";
// ── Tiny Swords(老版 CC0 包)UI 素材 ──
import lockUrl from "../assets/pixel/Tiny Swords/UI/Icons/Regular_10.png";
import ribbonBlueUrl from "../assets/pixel/Tiny Swords/UI/Ribbons/Ribbon_Blue_3Slides.png";
import ribbonYellowUrl from "../assets/pixel/Tiny Swords/UI/Ribbons/Ribbon_Yellow_3Slides.png";
import carvedUrl from "../assets/pixel/Tiny Swords/UI/Banners/Carved_3Slides.png";

// ════════════════════════════════════════════════════════════════
// 地形:14×11 手写岛屿掩码('G'=草地,'.'=海)。
// Tilemap_color1.png = 576×384,9 列 × 6 行,64px 网格。
// 左上 3×3 九宫格:0/1/2、9/10/11、18/19/20;竖窄条 3/12/21;
// 横窄条 27/28/29;孤块 30(左下角 (0,7) 的离岸小岛即孤块)。
// ════════════════════════════════════════════════════════════════
const TILE = 64;
const MASK: readonly string[] = [
  "..............",
  "..............",
  "..GGGGGGG.....",
  ".GGGGGGGGG..G.",
  ".GGGGGGGGGGGG.",
  ".GGGGGGGGGGGG.",
  ".GGGGGGGGGGG..",
  "G.GGGG.GGGGG..",
  "..GGGG..GGGG..",
  "...GGG...GGG..",
  "..............",
];
const GRID_H = MASK.length;
const GRID_W = MASK[0].length;
const SCENE_W = GRID_W * TILE; // 896
const SCENE_H = GRID_H * TILE; // 704

function isLand(x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= GRID_W || y >= GRID_H) return false;
  return MASK[y].charAt(x) === "G";
}

/** 依据四邻(N/E/S/W 是否为陆地)查 autotile 索引。凹角处用中心 tile,边缘线在邻格对接。 */
function autotile(x: number, y: number): number {
  const bits =
    (isLand(x, y - 1) ? 1 : 0) |
    (isLand(x + 1, y) ? 2 : 0) |
    (isLand(x, y + 1) ? 4 : 0) |
    (isLand(x - 1, y) ? 8 : 0);
  //            N          E          S          W
  const table: Record<number, number> = {
    0b1111: 10, // 四邻皆草 → 中心填充
    0b1110: 1, //  缺 N → 上边
    0b1011: 19, // 缺 S → 下边
    0b1101: 9, //  缺 W → 左边
    0b0111: 11, // 缺 E → 右边
    0b0110: 0, //  缺 N+W → 左上角
    0b1100: 2, //  缺 N+E → 右上角
    0b0011: 18, // 缺 S+W → 左下角
    0b1001: 20, // 缺 S+E → 右下角
    0b0101: 12, // 缺 E+W → 竖条中段
    0b0100: 3, //  只余 S → 竖条上端
    0b0001: 21, // 只余 N → 竖条下端
    0b1010: 28, // 缺 N+S → 横条中段
    0b0010: 27, // 只余 E → 横条左端
    0b1000: 29, // 只余 W → 横条右端
    0b0000: 30, // 四面环水 → 孤块小岛
  };
  return table[bits];
}

interface LandCell {
  x: number;
  y: number;
  tile: number;
}
const LAND_CELLS: LandCell[] = [];
for (let y = 0; y < GRID_H; y++) {
  for (let x = 0; x < GRID_W; x++) {
    if (isLand(x, y)) LAND_CELLS.push({ x, y, tile: autotile(x, y) });
  }
}
/** 海岸格(非中心填充)→ 下方垫 192×192 泡沫。 */
const COAST_CELLS = LAND_CELLS.filter((c) => c.tile !== 10);

// ════════════════════════════════════════════════════════════════
// 节点(6 座蓝塔神庙)与装饰,坐标一律为「底部中点」像素坐标。
// ════════════════════════════════════════════════════════════════
type ShrineState = "done" | "current" | "locked";
interface ShrineDef {
  ipa: string;
  x: number;
  y: number;
  state: ShrineState;
}
const SHRINES: readonly ShrineDef[] = [
  { ipa: "/iː/", x: 275, y: 580, state: "done" },
  { ipa: "/ɪ/", x: 145, y: 340, state: "done" },
  { ipa: "/e/", x: 330, y: 250, state: "current" },
  { ipa: "/æ/", x: 560, y: 294, state: "locked" },
  { ipa: "/ʌ/", x: 715, y: 430, state: "locked" },
  { ipa: "/ɑː/", x: 590, y: 615, state: "locked" },
];

/** 蜿蜒虚线路径,途经 6 座塔基(手写贝塞尔,不是折线)。 */
const PATH_D = [
  "M 275 560",
  "C 220 520, 143 400, 145 322",
  "C 147 268, 245 235, 330 230",
  "C 430 225, 472 255, 560 275",
  "C 655 296, 707 340, 715 412",
  "C 722 480, 650 560, 590 595",
].join(" ");

/** 精灵表装饰(横向多帧,frames>1 时用 CSS steps 逐帧动画)。 */
interface DecoDef {
  url: string;
  fw: number;
  fh: number;
  frames: number;
  x: number;
  y: number;
  dur: number;
}
const SHEET_DECOS: readonly DecoDef[] = [
  // 树:Tree1/2 = 1536×256(8 帧 192×256);Tree3 = 1536×192(8 帧 192×192)
  { url: tree1Url, fw: 192, fh: 256, frames: 8, x: 80, y: 319, dur: 1.9 },
  { url: tree2Url, fw: 192, fh: 256, frames: 8, x: 450, y: 199, dur: 1.7 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 640, y: 240, dur: 2.1 },
  { url: tree3Url, fw: 192, fh: 192, frames: 8, x: 790, y: 379, dur: 1.8 },
  // 灌木:1024×128(8 帧 128×128)
  { url: bush1Url, fw: 128, fh: 128, frames: 8, x: 390, y: 404, dur: 1.6 },
  { url: bush3Url, fw: 128, fh: 128, frames: 8, x: 660, y: 534, dur: 1.4 },
  { url: bush4Url, fw: 128, fh: 128, frames: 8, x: 210, y: 620, dur: 1.8 },
  // 羊:Sheep_Grass = 1536×128(12 帧 128×128)
  { url: sheepUrl, fw: 128, fh: 128, frames: 12, x: 480, y: 464, dur: 1.5 },
  // 水中礁石:1024×64(16 帧 64×64)
  { url: waterRock1Url, fw: 64, fh: 64, frames: 16, x: 840, y: 180, dur: 2.0 },
  { url: waterRock2Url, fw: 64, fh: 64, frames: 16, x: 845, y: 554, dur: 2.4 },
];

/** 单张静态装饰(岸上岩石,64×64 单帧)。 */
interface StaticDecoDef {
  url: string;
  w: number;
  h: number;
  x: number;
  y: number;
}
const STATIC_DECOS: readonly StaticDecoDef[] = [
  { url: rock1Url, w: 64, h: 64, x: 690, y: 290 },
  { url: rock2Url, w: 64, h: 64, x: 180, y: 484 },
  { url: rock3Url, w: 64, h: 64, x: 350, y: 490 },
];

// 逐帧动画 keyframes:总位移 = 帧数 × 帧宽,去重后仅三档。
const KEYFRAMES = `
@keyframes ts-slide-3072 { to { background-position: -3072px 0; } }
@keyframes ts-slide-1536 { to { background-position: -1536px 0; } }
@keyframes ts-slide-1024 { to { background-position: -1024px 0; } }
`;

// ════════════════════════════════════════════════════════════════
// 小组件
// ════════════════════════════════════════════════════════════════

function SheetSprite({ deco }: { deco: DecoDef }) {
  const { url, fw, fh, frames, x, y, dur } = deco;
  return (
    <div
      className="pixelated absolute"
      style={{
        left: x - fw / 2,
        top: y - fh,
        width: fw,
        height: fh,
        zIndex: Math.round(y),
        backgroundImage: `url("${url}")`,
        animation: `ts-slide-${frames * fw} ${dur}s steps(${frames}) infinite`,
      }}
    />
  );
}

function StaticSprite({ deco }: { deco: StaticDecoDef }) {
  const { url, w, h, x, y } = deco;
  return (
    <img
      src={url}
      alt=""
      width={w}
      height={h}
      className="pixelated absolute"
      style={{ left: x - w / 2, top: y - h, zIndex: Math.round(y) }}
    />
  );
}

const TOWER_W = 128;
const TOWER_H = 256;

function Shrine({ def }: { def: ShrineDef }) {
  const locked = def.state === "locked";
  const towerImg = (
    <img
      src={towerUrl}
      alt={`神庙 ${def.ipa}`}
      width={TOWER_W}
      height={TOWER_H}
      className="pixelated"
      style={
        locked
          ? { filter: "grayscale(1) brightness(0.62)" }
          : def.state === "current"
            ? { filter: "drop-shadow(0 0 8px rgba(255,224,110,0.9))" }
            : undefined
      }
    />
  );
  return (
    <>
      {/* 通用投影,垫在塔底 */}
      <img
        src={shadowUrl}
        alt=""
        width={128}
        height={128}
        className="pixelated absolute"
        style={{ left: def.x - 64, top: def.y - 76, opacity: 0.35, zIndex: def.y - 2 }}
      />
      {/* 当前可挑战:塔基光圈 */}
      {def.state === "current" && (
        <div
          className="absolute rounded-full"
          style={{
            left: def.x - 96,
            top: def.y - 46,
            width: 192,
            height: 76,
            zIndex: def.y - 1,
            background:
              "radial-gradient(ellipse at center, rgba(255,224,110,0.8) 0%, rgba(255,224,110,0) 70%)",
          }}
        />
      )}
      <div
        className="absolute"
        style={{ left: def.x - TOWER_W / 2, top: def.y - TOWER_H, width: TOWER_W, height: TOWER_H, zIndex: def.y }}
      >
        {def.state === "current" ? (
          <motion.div
            animate={{ y: [0, -7, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          >
            {towerImg}
          </motion.div>
        ) : (
          towerImg
        )}
        {/* 已攻克:金币徽章 */}
        {def.state === "done" && (
          <img
            src={coinUrl}
            alt="已攻克"
            width={40}
            height={40}
            className="pixelated absolute"
            style={{ right: -8, top: 24 }}
          />
        )}
        {/* 未解锁:锁 */}
        {locked && (
          <img
            src={lockUrl}
            alt="未解锁"
            width={40}
            height={40}
            className="pixelated absolute"
            style={{ left: "50%", top: 116, transform: "translateX(-50%)" }}
          />
        )}
      </div>
    </>
  );
}

const LABEL_STYLE: Record<ShrineState, { url: string; color: string; textTop: number }> = {
  done: { url: ribbonBlueUrl, color: "#f2fbfa", textTop: 3 },
  current: { url: ribbonYellowUrl, color: "#4a3410", textTop: 3 },
  locked: { url: carvedUrl, color: "#6f6046", textTop: 7 },
};

function ShrineLabel({ def }: { def: ShrineDef }) {
  const { url, color, textTop } = LABEL_STYLE[def.state];
  const w = 120;
  const h = 40; // 192×64 → 120×40,等比
  return (
    <div className="absolute" style={{ left: def.x - w / 2, top: def.y + 10, width: w, height: h, zIndex: 900 }}>
      <img src={url} alt="" width={w} height={h} className="pixelated absolute inset-0" />
      <span
        className="absolute inset-x-0 text-center font-mono font-bold"
        style={{ top: textTop, fontSize: 16, lineHeight: "24px", color }}
      >
        {def.ipa}
      </span>
    </div>
  );
}

function TitleBanner() {
  return (
    <div className="relative" style={{ width: 384, height: 128 }}>
      <img src={ribbonBlueUrl} alt="" width={384} height={128} className="pixelated absolute inset-0" />
      <div className="absolute inset-x-0 flex flex-col items-center" style={{ top: 18 }}>
        <span className="text-2xl font-bold tracking-[0.4em] text-white" style={{ textShadow: "0 2px 0 rgba(24,52,60,0.6)" }}>
          元音草原
        </span>
        <span className="font-mono text-xs text-cyan-100/90">Vowel Grassland</span>
      </div>
    </div>
  );
}

function LegendItem({ state, label }: { state: ShrineState; label: string }) {
  const { url, color } = LABEL_STYLE[state];
  return (
    <div className="flex items-center gap-2">
      <div className="relative" style={{ width: 90, height: 30 }}>
        <img src={url} alt="" width={90} height={30} className="pixelated absolute inset-0" />
        <span className="absolute inset-x-0 text-center font-mono font-bold" style={{ top: 2, fontSize: 12, color }}>
          {state === "done" ? "/iː/" : state === "current" ? "/e/" : "/æ/"}
        </span>
      </div>
      <span className="text-sm font-semibold text-white" style={{ textShadow: "0 1px 0 rgba(24,52,60,0.6)" }}>
        {label}
      </span>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// 页面
// ════════════════════════════════════════════════════════════════
export function MapSamplePage() {
  return (
    <div
      className="min-h-screen w-full overflow-x-auto"
      style={{ backgroundImage: `url("${waterUrl}")`, backgroundRepeat: "repeat" }}
    >
      <style>{KEYFRAMES}</style>
      <div className="flex min-w-fit flex-col items-center gap-4 px-8 py-8">
        <TitleBanner />

        {/* 场景本体 896×704,四周由页面水面留海 */}
        <div className="relative shrink-0" style={{ width: SCENE_W, height: SCENE_H }}>
          {/* 1. 泡沫层(垫在岸边 tile 下,16 帧循环,错峰起播) */}
          {COAST_CELLS.map((c) => (
            <div
              key={`foam-${c.x}-${c.y}`}
              className="pixelated absolute"
              style={{
                left: c.x * TILE - TILE,
                top: c.y * TILE - TILE,
                width: 192,
                height: 192,
                backgroundImage: `url("${foamUrl}")`,
                animation: "ts-slide-3072 1.8s steps(16) infinite",
                animationDelay: `${((c.x + c.y) % 5) * -0.36}s`,
              }}
            />
          ))}

          {/* 2. 岛屿 tile 层(手写掩码 + 四邻 autotile) */}
          {LAND_CELLS.map((c) => (
            <div
              key={`land-${c.x}-${c.y}`}
              className="pixelated absolute"
              style={{
                left: c.x * TILE,
                top: c.y * TILE,
                width: TILE,
                height: TILE,
                backgroundImage: `url("${tilemapUrl}")`,
                backgroundPosition: `${-(c.tile % 9) * TILE}px ${-Math.floor(c.tile / 9) * TILE}px`,
              }}
            />
          ))}

          {/* 3. 路径层(奶油白圆点虚线,蜿蜒串起 6 座神庙) */}
          <svg
            className="absolute inset-0"
            width={SCENE_W}
            height={SCENE_H}
            viewBox={`0 0 ${SCENE_W} ${SCENE_H}`}
            style={{ zIndex: 5 }}
            aria-hidden="true"
          >
            <path
              d={PATH_D}
              fill="none"
              stroke="rgba(24,52,60,0.28)"
              strokeWidth={9}
              strokeLinecap="round"
              strokeDasharray="0.1 18"
              transform="translate(0 3)"
            />
            <path
              d={PATH_D}
              fill="none"
              stroke="#fdf3d7"
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray="0.1 18"
            />
          </svg>

          {/* 4. 装饰层(树/灌木/岩石/羊/礁石,zIndex = 底部 y 保证前后遮挡正确) */}
          {SHEET_DECOS.map((d, i) => (
            <SheetSprite key={`deco-${i}`} deco={d} />
          ))}
          {STATIC_DECOS.map((d, i) => (
            <StaticSprite key={`rock-${i}`} deco={d} />
          ))}

          {/* 5. 神庙节点层(三态:已攻克/当前/未解锁) */}
          {SHRINES.map((s) => (
            <Shrine key={s.ipa} def={s} />
          ))}

          {/* 6. 音标标签层(最上) */}
          {SHRINES.map((s) => (
            <ShrineLabel key={`label-${s.ipa}`} def={s} />
          ))}
        </div>

        {/* 图例 */}
        <div className="flex flex-wrap items-center justify-center gap-6">
          <LegendItem state="done" label="已攻克" />
          <LegendItem state="current" label="当前可挑战" />
          <LegendItem state="locked" label="未解锁" />
        </div>
        <p className="text-xs text-cyan-100/70">dev 样张 · /map-sample · Tiny Swords 素材 · 手工构图</p>
      </div>
    </div>
  );
}
