// S19 19.2 —— /base 四座固定功能建筑,坐标由用户在 19.1b 地形截图上圈定后换算成场景像素坐标
// (screen → scene: scene = (screen - offsetX) / scale,FitStage 1920×1080 视口下 offsetX≈265.6、scale≈0.6027)。
// 坐标原则上不变,建筑可换皮升级但位置是孩子的空间记忆锚点,不随数值调整而漂移。
// 2026-07-18 用户改版(id 沿用旧值,语义已变,勿按 id 望文生义):
// - 探险入口(id=forest)从「东北密林空地」搬到「西侧陆地」(原小屋位置),挂蓝色城堡贴图。
// - 图鉴入口(id=library)从「西南陆地小屋边」搬到「东北密林预留区」(原探险森林位置),
//   挪用原图书馆的黄房子贴图,不再是空地。
// - 海盗湾(id=battle)位置不变,城楼旁加一名紫色武将站岗代表「海盗」(素材包无专属海盗贴图)。
// - 成就(id=home,原「小屋/个人页」)从西侧陆地搬到西南角的碎岛小岛,贴图不变仍用蓝房子。
// 2026-07-19 追加(用户反馈建筑太小、图鉴入口没挪到位、海盗"挂"在塔身上不像站着):
// - 探险入口城堡放大 3 倍(240×192 → 720×576),挡路的树在 living-world-archipelago.ts 里挪走。
// - 图鉴入口黄房子放大 2 倍(128×192 → 256×384),坐标再往东北角推,贴着密林预留区右上边界。
// - 海盗湾守卫从塔身正中心挪到塔基前沿(y 加大,不再和塔的图像重叠),视觉缩小到 0.6 倍站稳脚跟。
// 2026-07-19 再追加(用户给了箭头截图,守卫要站到塔顶雉堞环上,不是塔基前;
// 文字太小要贴到"门头"上,不再悬在建筑外;探险入口/图鉴入口两个名字精简)。
// - 海盗湾守卫挪到塔身雉堞环(dome 屋顶正下方那一圈),固定高 zIndex 常驻塔的贴图之上。
// - labelYFrac = 门头/招牌在贴图内的竖直位置(从顶部算的比例,0~1),labelFontPx = 名牌字号,
//   两者都按各建筑贴图的实际门洞位置手工核对。
// 2026-07-19 三度追加(海盗湾塔身贴图底部 ~256×0.898 处才是真正的贴图边界,中间 150-227
// 那段收窄的其实是台阶,不是门口,门拱在 ~76% 高度;成就小屋放大一倍、海盗湾塔楼放大 60%,
// 字号整体再调大,加上黑色描边保证在各种材质门头上都清楚):
// - battle.labelYFrac 从 0.85 改到 0.76(落在门拱而不是台阶上)。
// - home 贴图 128×192 → 256×384(放大一倍),整座岛只放得下这一栋建筑,岛上原有的树挪走。
// - battle 贴图 128×256 → 205×410(放大 60%),守卫坐标按同一雉堞环相对位置(0.488 高度处)
//   等比重算,GUARD_SCALE 也按 1.6 倍放大保持贴合塔身粗细。
// 2026-07-19 四度追加(用户截图确认雉堞环上那位守卫方向对了但太小;要求城楼门前再派
// 几个海盗巡逻;塔身变大后底部空白边距被放大导致视觉悬空;成就小屋放大一倍太夸张,收回):
// - GUARD_SCALE 再乘 3(雉堞环上那位守卫至少放大 3 倍)。
// - battle.y 从 1493 下移到 1535(补偿贴图放大后底部 ~10% 空白边距被同比例放大的视觉悬空)。
// - 新增 PATROL_GUARDS:塔基门前来回巡逻的守卫,用 Warrior_Run/Archer_Run 跑步循环帧
//   (steps 动画)叠加一个左右平移+转向的 patrol 动画(transform,与 steps 动画分属不同 CSS
//   属性,可以在同一元素上共存),两名守卫用 animationDelay 错开相位,不会同步走。
// - home 放大幅度从 2 倍收回到 1.15 倍(128×192 → 147×221),x 回到贴近岛屿右侧的 440。
// 2026-07-19 六度追加(用户反馈"海盗湾"门匾还是偏低,继续往上提):
// - battle.labelYFrac 从 0.60 收到 0.52(约再上移 33px)。
// - 塔基巡逻守卫先试过"JS 随机目标点 + CSS transition"的随机游走方案,被反馈"斜着走、
//   看起来像一张纸在滑",而且用户原意只是"左右已经有了,再加一个上下",不是要随机化——
//   改回纯 CSS keyframes:在原有 X 轴来回(含到头转身)基础上叠加一条独立周期的 Y 轴来回,
//   两根轴分属两层元素的 transform,靠 CSS 复合,不会互相覆盖(见 PatrolGuardSprite)。
import towerPurpleUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Purple Buildings/Tower.png";
import houseYellowUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Yellow Buildings/House1.png";
import houseBlueUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Blue Buildings/House2.png";
import castleBlueUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Blue Buildings/Castle.png";
import warriorPurpleIdleUrl from "../assets/pixel/Tiny Swords (Free Pack)/Units/Purple Units/Warrior/Warrior_Idle.png";
import warriorPurpleRunUrl from "../assets/pixel/Tiny Swords (Free Pack)/Units/Purple Units/Warrior/Warrior_Run.png";
import archerPurpleRunUrl from "../assets/pixel/Tiny Swords (Free Pack)/Units/Purple Units/Archer/Archer_Run.png";
import type { SheetDecoDef } from "./living-world-archipelago";

export type BuildingId = "forest" | "battle" | "library" | "home";

export interface BuildingDef {
  id: BuildingId;
  url?: string;
  w: number;
  h: number;
  /** 锚点(底部中点),对齐地面。 */
  x: number;
  y: number;
  route: string;
  labelKey: string;
  /** 门头/招牌在贴图内的竖直位置,从顶部算的比例(0~1),按门洞实际位置核对。 */
  labelYFrac: number;
  /** 名牌字号(px),贴图放大后字号也跟着放大,不然大城堡配小字看着不协调。 */
  labelFontPx: number;
}

// 2026-07-19 五度追加(用户点名"门匾"——牌子要挂在门洞上方的墙面上,不是贴在门洞本身,
// 更不是"在地上"。之前 labelYFrac 是按门洞本身估的,落点等于盖在门口甚至门槛上。
// 改用 PIL 逐像素采样每张贴图竖直中线的颜色,量出门洞(深色门洞色块)的起始位置 doorTopFrac,
// labelYFrac = doorTopFrac - 0.12,把牌子上移到门洞正上方那圈墙面/门框装饰上):
// - forest 城堡门洞深蓝色块起于 0.762 → labelYFrac 0.64
// - battle 塔身门洞深色块起于 0.715 → labelYFrac 0.60
// - library 黄房子门洞深色块起于 0.781 → labelYFrac 0.66
// - home 蓝房子门洞深色块起于 0.609(比其他几栋矮,窗台占比更大)→ labelYFrac 0.49
export const BUILDINGS: readonly BuildingDef[] = [
  // 探险入口:蓝色城堡,原始贴图 320×256,放大 3 倍到 720×576。
  { id: "forest", url: castleBlueUrl, w: 720, h: 576, x: 421, y: 649, route: "/learn", labelKey: "base.building.explore", labelYFrac: 0.58, labelFontPx: 46 },
  // 海盗湾:塔身贴图放大 60% 到 205×410;y 比原来下移 42px,补偿放大后贴图底部空白边距
  // 同比例放大导致的悬空感。
  { id: "battle", url: towerPurpleUrl, w: 205, h: 410, x: 1032, y: 1535, route: "/battle", labelKey: "base.building.battle", labelYFrac: 0.52, labelFontPx: 30 },
  // 图鉴入口:黄房子放大 2 倍到 256×384,推到密林预留区的东北角(scene 右边界 2304,留够贴图边距)。
  { id: "library", url: houseYellowUrl, w: 256, h: 384, x: 2150, y: 420, route: "/collection", labelKey: "base.building.collection", labelYFrac: 0.50, labelFontPx: 30 },
  // 西南角碎岛(ARCHIPELAGO_MASK 第 25 行 col4-7,一座 4 格宽的独立小岛):放大幅度收回到 1.15
  // 倍(用户反馈翻倍太夸张),128×192 → 147×221,x=440 让房子贴岛屿右侧,岛左侧留给树。
  { id: "home", url: houseBlueUrl, w: 147, h: 221, x: 440, y: 1684, route: "/profile", labelKey: "base.building.achievement", labelYFrac: 0.39, labelFontPx: 30 },
];

/** 塔顶雉堞环上那位守卫的缩放:用户反馈太小,在原 0.67 的基础上再乘 3。 */
export const GUARD_SCALE = 2.0;

/**
 * 海盗湾城楼上的守卫(紫色武将 Idle,借用通用武将代表「海盗」,素材包无专属海盗贴图)。
 * 站在塔身雉堞环上(屋顶圆顶正下方那一圈,用户截图箭头指的位置),不是塔基地面。
 * 坐标按塔身放大 60% 后的雉堞环相对位置(塔顶往下 0.488 倍塔高处)重算,x 同比例收窄;
 * y 随 battle.y 下移同步调整(塔顶位置 = battle.y - battle.h,雉堞环 = 塔顶 + 0.488×塔高)。
 * zIndex 在渲染时固定给一个高于塔身的常数,不跟着这里的 y 走,否则会被塔身盖住。
 */
export const BATTLE_GUARD: SheetDecoDef = {
  url: warriorPurpleIdleUrl,
  fw: 192,
  fh: 192,
  frames: 8,
  x: 1027,
  y: 1420,
  dur: 1.6,
};

/** 塔基门前巡逻守卫的贴图缩放(比雉堞环上那位小一号,站在地面上不会显得比城楼还高)。 */
export const PATROL_GUARD_SCALE = 0.6;

export interface PatrolGuardDef {
  url: string;
  frames: number;
  fw: number;
  fh: number;
  /** 跑步循环帧动画时长(秒)。 */
  runDur: number;
  /** 左右来回一整趟(左→右→左)的时长(秒)。 */
  patrolXDur: number;
  /** 上下来回一整趟(上→下→上)的时长(秒),故意跟 patrolXDur 不同周期,不然每一圈都沿同一条对角线走。 */
  patrolYDur: number;
  /** 负值 animation-delay,错开左右巡逻的起始相位。 */
  delayX: number;
  /** 负值 animation-delay,错开上下巡逻的起始相位。 */
  delayY: number;
  /** 巡逻路径中点(地面锚点,门前的地面)。 */
  x: number;
  y: number;
  /** 从中点往左右各走多远(px)。 */
  rangeX: number;
  /** 从中点往上下各走多远(px)。 */
  rangeY: number;
}

/**
 * 海盗湾门前巡逻的守卫(用户要求"派几个海盗来回走路";左右巡逻已有之后又追加"再加一个上下"——
 * 是在原有左右巡逻基础上叠加一条独立的上下巡逻轴,不是换成随机游走,试过的随机目标点+transition
 * 方案因为轨迹是斜线、缺少像素风格该有的"到头才转身"逻辑,被反馈"看起来像一张纸在滑",已废弃)。
 * 两名守卫一个用长枪武将、一个用弓箭手贴图,巡逻半径和周期都不同,看起来不是同一个人的克隆。
 * 2026-07-19 七度追加(用户反馈"走的太快、换方向太生硬"):patrolXDur/patrolYDur 整体拉长、
 * runDur 同步放慢(具体的"边界停留+瞬时转身"逻辑在 LivingWorldBuildings.tsx 的 keyframes 里)。
 */
export const PATROL_GUARDS: readonly PatrolGuardDef[] = [
  { url: warriorPurpleRunUrl, frames: 6, fw: 192, fh: 192, runDur: 1.0, patrolXDur: 12, patrolYDur: 9, delayX: 0, delayY: -2, x: 1052, y: 1560, rangeX: 55, rangeY: 30 },
  { url: archerPurpleRunUrl, frames: 4, fw: 192, fh: 192, runDur: 0.85, patrolXDur: 10, patrolYDur: 7.5, delayX: -3, delayY: -1, x: 1052, y: 1600, rangeX: 40, rangeY: 22 },
];
