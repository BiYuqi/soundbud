// S20 20.1 —— 音标 → 代表物常量表(数据层,不含渲染逻辑)。
// 来源:docs/tasks/s20.1-mapping-draft.md(用户已过目拍板的 48 条映射草案)。
// phonemeId 取自线上 dev.db 真实音标 id(501-548),不是 1-48 顺序号。
//
// 分区历史(四次改版,详见任务文档 20.1/20.3 记录):
// ①20.1 草案:「东区(东半岛草地)」+「东北密林(图鉴入口西侧树丛)」两片,纯靠锚点(x,y)
//   核对,没考虑每个精灵实际渲染的宽高。
// ②2026-07-19:用户反馈"空降"参与感不够,拍板全部收进栅栏——结果发现只核对锚点漏了一个
//   严重 bug:比如 lamb 用的是 128×128 的 sheet 素材,锚点 y 虽然"合法",但整只羊往上量
//   128px 直接鼓出栅栏顶部横栏,用户截图抓到"动物漏出来了"。
// ③2026-07-20 修正:改用**每个代表物实际渲染宽高**(sheet 的 fw/fh、cropped 的
//   cropW/H×scale、plaque 固定 96×96)算真实包围盒核对,发现栅栏物理空间**装不下 48 个还
//   留像样间距**(不重叠的极限是邻居间距 ~4px)。问过用户,用户当时指了图鉴入口西侧密林
//   要求重新启用当第二片可放置区,一度改成 33(栅栏)+15(密林,野生动物)两片。
// ④2026-07-20 用户否决密林方案(反馈"森林里的会被遮挡"——树冠会挡住代表物,可点击互动
//   摸不到),拍板"还是都放到围栏里"。**最终定案回到全部 48 个收进栅栏**,`zone` 字段简化
//   回单一值 `"pen"`。48 个包围盒之间只能挤到间距 ~4px(彼此贴近但用脚本核对过绝对不
//   重叠、不压栅栏横栏/立柱/南界台阶),这是围栏物理空间上限,用户看过这个取舍后仍然拍板
//   接受,不是偷工减料。
//
// 数据形状说明:WorldCatalogEntry.x/y 是该代表物的"锚点"场景像素坐标(与 TREES/ROCKS
// 同一约定,anchor 语义见各 asset 内部的 anchor 字段或 SheetDecoDef 的底部中点约定)。asset 字段复用现有 SheetDecoDef/CroppedDecoDef 类型,但去掉了这两个
// 接口里的 x/y(改由 entry 顶层的 x/y 统一持有,避免同一份坐标写两遍、后续改坐标忘记
// 改另一处的风险)——未来 20.2/20.3 的渲染层消费本表时,自己用 `{ ...entry.asset, x: entry.x,
// y: entry.y }` 拼回完整的 SheetDecoDef/CroppedDecoDef 再喂给现有渲染组件即可。
import type { SheetDecoDef } from "./living-world-archipelago";
import type { CroppedDecoDef } from "./living-world-east-pen";

// ════════════════════════════════════════════════════════════════
// 素材导入(每个文件夹/文件都用 ls 核对过实际文件名与像素尺寸,见任务记录;
// 几处与任务简报里预设的路径/尺寸不同,已按实测结果导入,详细偏差见文件末尾注释汇总)。
// ════════════════════════════════════════════════════════════════

// Animals 包(全部单帧 32×32,取每种的第 1 帧,ls 确认过精确文件名/大小写)。
import beeUrl from "../assets/pixel/Animals/Bee/bee1.png";
import pigUrl from "../assets/pixel/Animals/Pig/Pig1.png";
import monkeyUrl from "../assets/pixel/Animals/Monkey/Monkey1.png";
import kangarooUrl from "../assets/pixel/Animals/Kangaroo/kangaroo1.png";
import owlUrl from "../assets/pixel/Animals/Owl/owl1.png";
import camelUrl from "../assets/pixel/Animals/Camel/Camel1.png";
import snakeUrl from "../assets/pixel/Animals/Snake/snake1.png";
import toadUrl from "../assets/pixel/Animals/Poisonous frog/Poisonous frog1.png";
import ratUrl from "../assets/pixel/Animals/Rat/Rat1.png";
import deerUrl from "../assets/pixel/Animals/Deer/deer1.png";
import bearUrl from "../assets/pixel/Animals/Bear/bear1.png";
import turtleUrl from "../assets/pixel/Animals/Turtle/turtle1.png";
import dogUrl from "../assets/pixel/Animals/Dog/dog1.png";
import catUrl from "../assets/pixel/Animals/Cat/Cat1.png";
import goatUrl from "../assets/pixel/Animals/Goat/goat1.png";
import frogUrl from "../assets/pixel/Animals/Frog/Frog1.png";
import squirrelUrl from "../assets/pixel/Animals/Squirrel/Squirrel1.png";
import horseUrl from "../assets/pixel/Animals/Horse/Horse1.png";
import chickUrl from "../assets/pixel/Animals/Chick/chick1.png";
import lizardUrl from "../assets/pixel/Animals/Lizard/lizard1.png";
import rabbitUrl from "../assets/pixel/Animals/Rabbit/rabbit1.png";

// PixelFarmRPG —— 注意:任务简报写的是 `PixelFarmRPG/Bull.png` 等根目录路径,ls 实测
// 这几个文件其实在 `Animals/`、`Environment/` 两个子目录下,已按实际路径导入(见文末
// "素材偏差"注释)。
import bullUrl from "../assets/pixel/PixelFarmRPG/Animals/Bull.png";
import badgerUrl from "../assets/pixel/PixelFarmRPG/Animals/Badger.png";
import duckUrl from "../assets/pixel/PixelFarmRPG/Animals/Duck.png";
import signUrl from "../assets/pixel/PixelFarmRPG/Environment/Sign.png";
import chestUrl from "../assets/pixel/PixelFarmRPG/Environment/Chest.png";

// FarmingCrops16x16(192×160,12×10 格 16×16;avocado/sunflower 的"成熟单体"格坐标
// 已按任务简报给定值核对通过:avocado cropX=96,cropY=128;sunflower cropX=96,cropY=144)。
import cropSheetUrl from "../assets/pixel/FarmingCrops16x16/Crop_Spritesheet.png";

// SproutLandsSprites —— Egg_And_Nest.png 实测在 Characters/ 目录下(64×16,4 帧 16×16,
// 取第 1 帧"立蛋"那格);friends 用 Basic Charakter Spritesheet.png(192×192,ls 确认
// 只有空格命名版本,没有下划线版本)左上角 48×48 idle 帧(4×4 网格核对过,每格 48×48)。
import eggNestUrl from "../assets/pixel/SproutLandsSprites/Characters/Egg_And_Nest.png";
import charSheetUrl from "../assets/pixel/SproutLandsSprites/Characters/Basic Charakter Spritesheet.png";

// Tiny Swords 原生(与 living-world-archipelago.ts / living-world-east-pen.ts 完全同源
// 的相对路径,不重新下载/不建新文件,复用同一份素材)。
import sheepIdleUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Meat/Sheep/Sheep_Idle.png";
import treeUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Wood/Trees/Tree1.png";
import woodResourceUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Wood/Wood Resource/Wood Resource.png";

/** 目前只有一个值:全部 48 个代表物都收进东区栅栏(见文件头四次改版说明,密林方案已否决)。 */
export type WorldCatalogZone = "pen";
export type WorldCatalogKind = "sheet" | "cropped" | "plaque";

/** SheetDecoDef 去掉 x/y(由 WorldCatalogEntry 顶层统一持有,见文件头注释)。 */
export type WorldSheetAsset = Omit<SheetDecoDef, "x" | "y">;
/** CroppedDecoDef 去掉 x/y(同上)。 */
export type WorldCroppedAsset = Omit<CroppedDecoDef, "x" | "y">;
/** 纯文字挂牌:复用 PixelFarmRPG/Sign.png 单帧木牌,文字由未来渲染层按 word 画在牌面上。 */
export interface WorldPlaqueAsset {
  url: string;
}

export interface WorldCatalogEntry {
  /** 真实音标 id(server/prisma/seed.ts,501-548)。 */
  phonemeId: number;
  /** 稳定英文 key(小写单词),用于本地存储"已看代表物集合"等场景。 */
  key: string;
  zone: WorldCatalogZone;
  /** 锚点场景像素坐标(与 asset 的渲染约定一致:sheet/cropped-bottomCenter 均为底部中点)。 */
  x: number;
  y: number;
  kind: WorldCatalogKind;
  asset: WorldSheetAsset | WorldCroppedAsset | WorldPlaqueAsset;
  /** 仅 kind==="plaque" 时有值:牌子上要画的英文单词。 */
  word?: string;
}

// ────────────────────────────────────────────────────────────────
// 小工具:Animals 包统一是 32×32 单帧整图,DRY 一下裁切参数。
// ────────────────────────────────────────────────────────────────
function animalCrop(url: string, scale = 2): WorldCroppedAsset {
  return { url, sheetW: 32, sheetH: 32, cropX: 0, cropY: 0, cropW: 32, cropH: 32, scale, anchor: "bottomCenter" };
}

/** PixelFarmRPG 动物图集(48×48 一帧,不同种类总帧数不同但都从第 1 帧裁),取第 1 帧。 */
function farmRpgCrop(url: string, sheetW: number, scale = 2): WorldCroppedAsset {
  return { url, sheetW, sheetH: 48, cropX: 0, cropY: 0, cropW: 48, cropH: 48, scale, anchor: "bottomCenter" };
}

/**
 * PixelFarmRPG/Sign.png 实测是 160×32 = 5 帧×32×32 的"不同角度木牌"图集,不是任务简报
 * 假设的单张整图——若整张 160×32 直接铺开会变成 5 个牌子挤成一排,视觉不对。改成裁第 1 帧
 * (32×32,最左边那个正面木牌),16 处挂牌(board 一个真实匹配 + 15 个纯文字挂牌)统一复用
 * 这一帧,保证牌子样式一致。
 */
function signAsset(): WorldCroppedAsset {
  return { url: signUrl, sheetW: 160, sheetH: 32, cropX: 0, cropY: 0, cropW: 32, cropH: 32, scale: 3, anchor: "bottomCenter" };
}

/** FarmingCrops16x16 单格 16×16 作物图标。 */
function cropIcon(cropX: number, cropY: number): WorldCroppedAsset {
  return { url: cropSheetUrl, sheetW: 192, sheetH: 160, cropX, cropY, cropW: 16, cropH: 16, scale: 5, anchor: "bottomCenter" };
}

/** Tiny Swords 原生羊(与 EAST_PEN_SHEEP_IDLE 同款,128×128×6 帧)。 */
const LAMB_ASSET: WorldSheetAsset = { url: sheepIdleUrl, fw: 128, fh: 128, frames: 6, dur: 1.5 };
/** Tiny Swords 原生树(与 TREES 数组同款 Tree1,192×256×8 帧)。 */
const TREE_ASSET: WorldSheetAsset = { url: treeUrl, fw: 192, fh: 256, frames: 8, dur: 1.8 };

export const WORLD_CATALOG: readonly WorldCatalogEntry[] = [
  // ── 真实/替代匹配(28,全部收进栅栏,见文件头四次改版说明) ──────────
  { phonemeId: 501, key: "bee", zone: "pen", x: 1428, y: 1256, kind: "cropped", asset: animalCrop(beeUrl) },
  { phonemeId: 502, key: "pig", zone: "pen", x: 1780, y: 1396, kind: "cropped", asset: animalCrop(pigUrl) },
  {
    phonemeId: 503,
    key: "egg",
    zone: "pen",
    x: 1536,
    y: 1344,
    kind: "cropped",
    asset: { url: eggNestUrl, sheetW: 64, sheetH: 16, cropX: 0, cropY: 0, cropW: 16, cropH: 16, scale: 5, anchor: "bottomCenter" },
  },
  // /æ/ lamb:羊统一用 Tiny Swords 原生(20.0a 铁律,栏内已用同款,风格统一)。
  { phonemeId: 504, key: "lamb", zone: "pen", x: 1556, y: 1060, kind: "sheet", asset: LAMB_ASSET },
  {
    phonemeId: 506,
    key: "avocado",
    zone: "pen",
    x: 1620,
    y: 1412,
    kind: "cropped",
    asset: cropIcon(96, 128),
  },
  // /ɒ/ box:用宝箱(Chest.png 实测在 Environment/ 目录,192×128,裁第 1 格 32×32 静态闭合箱)。
  {
    phonemeId: 507,
    key: "box",
    zone: "pen",
    x: 1672,
    y: 1028,
    kind: "cropped",
    asset: { url: chestUrl, sheetW: 192, sheetH: 128, cropX: 0, cropY: 0, cropW: 32, cropH: 32, scale: 3, anchor: "bottomCenter" },
  },
  // /ɔː/ board:字面就是"牌子",用 Sign.png 但不带 word 标签(真实匹配,不是挂牌兜底)。
  { phonemeId: 508, key: "board", zone: "pen", x: 1772, y: 1028, kind: "cropped", asset: signAsset() },
  { phonemeId: 509, key: "bull", zone: "pen", x: 1872, y: 1028, kind: "cropped", asset: farmRpgCrop(bullUrl, 240) },
  { phonemeId: 524, key: "dog", zone: "pen", x: 1848, y: 1396, kind: "cropped", asset: animalCrop(dogUrl) },
  { phonemeId: 525, key: "cat", zone: "pen", x: 1916, y: 1396, kind: "cropped", asset: animalCrop(catUrl) },
  { phonemeId: 526, key: "goat", zone: "pen", x: 1984, y: 1396, kind: "cropped", asset: animalCrop(goatUrl) },
  { phonemeId: 535, key: "horse", zone: "pen", x: 1528, y: 1412, kind: "cropped", asset: animalCrop(horseUrl) },
  { phonemeId: 536, key: "chick", zone: "pen", x: 1428, y: 1428, kind: "cropped", asset: animalCrop(chickUrl) },
  { phonemeId: 544, key: "wood", zone: "pen", x: 1780, y: 1464, kind: "cropped", asset: { url: woodResourceUrl, sheetW: 64, sheetH: 64, cropX: 0, cropY: 0, cropW: 64, cropH: 64, scale: 1, anchor: "bottomCenter" } },
  { phonemeId: 546, key: "tree", zone: "pen", x: 1392, y: 1188, kind: "sheet", asset: TREE_ASSET },

  // ── 同类替代(视觉不完全对应,备注差异) ──────────────────────────
  // /ɜː/ 选词 bird,seed 原词 bird 本身无实物(鸟类素材包留 S21),用猫头鹰顶替。
  { phonemeId: 511, key: "bird", zone: "pen", x: 1848, y: 1464, kind: "cropped", asset: animalCrop(owlUrl) },
  // /aʊ/ 选词 mouse,用外形相近的大老鼠(Rat)顶替,已知差异。
  { phonemeId: 517, key: "mouse", zone: "pen", x: 1916, y: 1464, kind: "cropped", asset: animalCrop(ratUrl) },
  // /v/ 选词 dove,用鸭子(Duck.png 实测在 Animals/ 目录,192×48×4 帧)顶替,都是禽类但不是鸽子。
  { phonemeId: 528, key: "dove", zone: "pen", x: 1972, y: 1028, kind: "cropped", asset: farmRpgCrop(duckUrl, 192) },
  // /ŋ/ 选词 spring(春天的联想),用向日葵代表"开花",用户拍板向日葵不用郁金香。
  { phonemeId: 540, key: "spring", zone: "pen", x: 1704, y: 1412, kind: "cropped", asset: cropIcon(96, 144) },
  // /dz/ 选词 friends(人不是动物/作物),用通用像素小人代表,风格需未来渲染时再核对协调度。
  {
    phonemeId: 548,
    key: "friends",
    zone: "pen",
    x: 1672,
    y: 1128,
    kind: "cropped",
    asset: { url: charSheetUrl, sheetW: 192, sheetH: 192, cropX: 0, cropY: 0, cropW: 48, cropH: 48, scale: 2, anchor: "bottomCenter" },
  },

  // ── 原「野生动物」分组(15,和其余小体积动物一起按包围盒挤进栅栏) ──────
  { phonemeId: 505, key: "monkey", zone: "pen", x: 1984, y: 1464, kind: "cropped", asset: animalCrop(monkeyUrl) },
  { phonemeId: 510, key: "kangaroo", zone: "pen", x: 1496, y: 1480, kind: "cropped", asset: animalCrop(kangarooUrl) },
  { phonemeId: 512, key: "camel", zone: "pen", x: 1564, y: 1480, kind: "cropped", asset: animalCrop(camelUrl) },
  { phonemeId: 513, key: "snake", zone: "pen", x: 1632, y: 1480, kind: "cropped", asset: animalCrop(snakeUrl) },
  { phonemeId: 516, key: "toad", zone: "pen", x: 1700, y: 1480, kind: "cropped", asset: animalCrop(toadUrl) },
  { phonemeId: 518, key: "deer", zone: "pen", x: 1768, y: 1532, kind: "cropped", asset: animalCrop(deerUrl) },
  { phonemeId: 519, key: "bear", zone: "pen", x: 1836, y: 1532, kind: "cropped", asset: animalCrop(bearUrl) },
  { phonemeId: 522, key: "badger", zone: "pen", x: 1772, y: 1128, kind: "cropped", asset: farmRpgCrop(badgerUrl, 240) },
  { phonemeId: 523, key: "turtle", zone: "pen", x: 1904, y: 1532, kind: "cropped", asset: animalCrop(turtleUrl) },
  { phonemeId: 527, key: "frog", zone: "pen", x: 1972, y: 1532, kind: "cropped", asset: animalCrop(frogUrl) },
  { phonemeId: 531, key: "squirrel", zone: "pen", x: 1440, y: 1548, kind: "cropped", asset: animalCrop(squirrelUrl) },
  { phonemeId: 541, key: "lizard", zone: "pen", x: 1508, y: 1548, kind: "cropped", asset: animalCrop(lizardUrl) },
  { phonemeId: 542, key: "rabbit", zone: "pen", x: 1576, y: 1548, kind: "cropped", asset: animalCrop(rabbitUrl) },

  // ── 纯文字挂牌(15,复用 Sign.png,word 字段给未来渲染层画字) ──────────
  { phonemeId: 514, key: "write", zone: "pen", x: 1872, y: 1128, kind: "plaque", asset: { url: signUrl }, word: "write" },
  { phonemeId: 515, key: "oil", zone: "pen", x: 1972, y: 1128, kind: "plaque", asset: { url: signUrl }, word: "oil" },
  { phonemeId: 520, key: "tour", zone: "pen", x: 1540, y: 1160, kind: "plaque", asset: { url: signUrl }, word: "tour" },
  { phonemeId: 521, key: "cup", zone: "pen", x: 1640, y: 1228, kind: "plaque", asset: { url: signUrl }, word: "cup" },
  { phonemeId: 529, key: "math", zone: "pen", x: 1740, y: 1228, kind: "plaque", asset: { url: signUrl }, word: "math" },
  { phonemeId: 530, key: "other", zone: "pen", x: 1840, y: 1228, kind: "plaque", asset: { url: signUrl }, word: "other" },
  { phonemeId: 532, key: "zero", zone: "pen", x: 1940, y: 1228, kind: "plaque", asset: { url: signUrl }, word: "zero" },
  { phonemeId: 533, key: "shirt", zone: "pen", x: 1540, y: 1260, kind: "plaque", asset: { url: signUrl }, word: "shirt" },
  { phonemeId: 534, key: "television", zone: "pen", x: 1344, y: 1288, kind: "plaque", asset: { url: signUrl }, word: "television" },
  { phonemeId: 537, key: "jam", zone: "pen", x: 1640, y: 1328, kind: "plaque", asset: { url: signUrl }, word: "jam" },
  { phonemeId: 538, key: "mud", zone: "pen", x: 1740, y: 1328, kind: "plaque", asset: { url: signUrl }, word: "mud" },
  { phonemeId: 539, key: "hunt", zone: "pen", x: 1840, y: 1328, kind: "plaque", asset: { url: signUrl }, word: "hunt" },
  { phonemeId: 543, key: "yak", zone: "pen", x: 1940, y: 1328, kind: "plaque", asset: { url: signUrl }, word: "yak" },
  { phonemeId: 545, key: "dream", zone: "pen", x: 1444, y: 1360, kind: "plaque", asset: { url: signUrl }, word: "dream" },
  { phonemeId: 547, key: "eats", zone: "pen", x: 1344, y: 1388, kind: "plaque", asset: { url: signUrl }, word: "eats" },
];

// ════════════════════════════════════════════════════════════════
// 素材偏差记录(与任务简报假设不同之处,供 review 时核对):
// - PixelFarmRPG/Bull.png、Badger.png、Duck.png、Sign.png、Chest.png 实测都不在包根目录,
//   而是分别在 `Animals/`(Bull/Badger/Duck)和 `Environment/`(Sign/Chest)子目录下。
// - Bull.png / Badger.png 实测是 240×48(5 帧×48×48),不是简报未明确说明的尺寸;Duck.png
//   实测 192×48(4 帧×48×48),与简报"192×48"一致。
// - PixelFarmRPG/Sign.png 实测 160×32 是 5 帧×32×32 的"多角度木牌"图集(5 种不同朝向/形状
//   的牌子),不是简报假设的单张整图——已改成裁第 1 帧(最左边正面牌)当统一挂牌素材,
//   16 处引用(1 个 board 真实匹配 + 15 个纯文字挂牌)全部复用同一帧,保证牌子样式一致;
//   如果直接拿 160×32 整图铺开会变成 5 个牌子挤在一排,视觉是错的。
// - PixelFarmRPG/Chest.png 实测 192×128,网格核对后发现是"两个独立静态箱子各占一列 32×64
//   两格高"(col0 上半 32×32 是浅色宝箱、下半 32×32 是深色箱子的另一姿势),不是简报猜测的
//   "多帧开箱动画"。裁 (0,0,32,32) 取浅色宝箱静态帧即可,干净可用。
// - SproutLandsSprites/Characters 下确认只有空格命名的 `Basic Charakter Spritesheet.png`,
//   没有下划线版本(简报里"或下划线版本,以 ls 为准"——ls 结果是只有空格版本是真的)。
//   该图 192×192 网格核对为 4×4、每格 48×48(不是按 32×32 猜测的 6×6),取 (0,0) 格
//   (无手持道具的正面 idle 姿势)当"friends"代表物。
// - SproutLandsSprites/Characters/Egg_And_Nest.png 实测在 Characters/ 目录(简报只写了
//   "SproutLandsSprites"未指定子目录),64×16 = 4 帧×16×16,取第 1 帧(立蛋+阴影)。
// - 其余素材(Animals 21 种、FarmingCrops16x16 的 avocado/sunflower、Tiny Swords 原生羊/树/
//   木材)均与任务简报路径、尺寸描述一致,ls + PIL 尺寸核对无异常。
// ════════════════════════════════════════════════════════════════
