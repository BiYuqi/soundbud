// 2026-07-19 S20 开工前用户拍板的范围受限静态原型:东区(海盗湾右侧、图鉴入口下方)摆一个
// 栅栏围起来的动物角。只做静态摆放,不接驯服数据/解锁逻辑/游戏功能,坐标全部手写核对。
//
// 风格例外说明(读代码的人不要以为是失误):这个动物角的 7 只动物故意跨 4 个素材包混搭
// (Tiny Swords 原生 + Animals + CuteFantasyFree + PixelFarmRPG),打破了项目"同类素材禁混搭"
// 的铁律(见 CLAUDE.md/docs/tasks/s20-world-growth.md 20.0a)。这是用户在本次任务里明确点名
// 要求的一次性例外,只在东区这个动物角生效,不代表全站规则改了,不要照抄这个混搭模式到别处。
//
// 围栏素材核对方式:用 PIL 逐像素读 CuteFantasyFree/Outdoordecoration/Fences.png(64×64)的
// alpha 通道,发现里面其实是 3 类独立子图案(不是单一整图):
//   - 左列(x5-10,y3-45,3 段等高堆叠):独立竖直柱,每 16px 一个可无缝重复的单元
//     (cropX=5,cropY=3,cropW=6,cropH=16,取其中一个单元循环平铺)。
//   - 右上(x22-37,y3-13):一段横向栏杆(1 柱 + 延伸到下一柱位置的栏杆,16px 宽单元,
//     水平方向按同样的柱间距 16px 无缝平铺)。
//   - 右下(x22-58,y19-61,2 行格子):格子栏(本次围栏没用到,只用了柱+横栏两种,
//     跟用户"横向栏杆段+竖直柱拼一圈矩形围栏边框"的指示一致)。
// 具体核对脚本见任务记录,此处只保留核对后的最终裁切矩形常量。
import fencesUrl from "../assets/pixel/CuteFantasyFree/Outdoordecoration/Fences.png";

import sheepIdleUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Meat/Sheep/Sheep_Idle.png";
import sheep1Url from "../assets/pixel/Animals/Sheep/Sheep1.png";
import sheepCffUrl from "../assets/pixel/CuteFantasyFree/Animals/Sheep/Sheep.png";
import sheepPfrpgUrl from "../assets/pixel/PixelFarmRPG/Animals/Sheep.png";
import chickenPfrpgUrl from "../assets/pixel/PixelFarmRPG/Animals/Chicken.png";
import chickenCffUrl from "../assets/pixel/CuteFantasyFree/Animals/Chicken/Chicken.png";
import chickenSproutUrl from "../assets/pixel/SproutLandsSprites/Characters/Free Chicken Sprites.png";

import { TILE, type SheetDecoDef } from "./living-world-archipelago";

/**
 * 精灵表裁一帧后当静态贴图用(围栏局部 / 动物图集里的一帧)。
 * anchor="topLeft":(x,y) 是贴图左上角场景像素坐标(围栏拼接用,方便按网格步进手算)。
 * anchor="bottomCenter":(x,y) 是贴图底部中点场景像素坐标(与 TREES/ROCKS 同一约定,动物摆放用)。
 * scale 是最近邻整数倍放大倍数(2 或 4),渲染时 backgroundSize = 原图尺寸×scale,
 * backgroundPosition = -裁切原点×scale,配合 .pixelated 保证放大不糊。
 */
export interface CroppedDecoDef {
  url: string;
  sheetW: number;
  sheetH: number;
  cropX: number;
  cropY: number;
  cropW: number;
  cropH: number;
  scale: number;
  x: number;
  y: number;
  anchor: "topLeft" | "bottomCenter";
}

// ════════════════════════════════════════════════════════════════
// 围栏轮廓(2026-07-19 用户看过矩形版后反馈"不规则的围栏能做吗,你先看地形呀,右侧树太密"——
// 矩形版为了简单直接把南边界统一收在最保守的一行,切掉了东侧其实还连着的一大片草地。
// 改法:写脚本逐列核对 ARCHIPELAGO_MASK,从 row13(顶边,不变)往南数,每一列各自能连续
// 铺到第几行才碰到海:col19-21 只能到 row22(y1472);col22-25 能连到 row24(y1600);
// col26-32(右边界仍收在 col32,理由同上一版注释)能一路连到 row25(y1664)。三段南界画成
// 台阶状(两级台阶),而不是简单矩形,贴着真实海岸线走,把原来被矩形误切掉的东南角草地
// 也圈进围栏。核对脚本见任务记录,这里只保留核对后的边界常量。
// ════════════════════════════════════════════════════════════════
// 2026-07-19 围栏退海岸线,改了四轮:①先只收南界半格;②用户截图指出顶边/左墙也贴水,
// 纠正成四周同比收半格(GAP=32);③用户再截图指出两根台阶转角柱(STEP1/STEP2)那个衔接处
// 还是贴着水,南界退让量从半格加到一整格(GAP_SOUTH=64);④用户又用红框圈出整个南界台阶
// 区域(西墙下段+两根转角柱+三段横栏),要求"这个红框的不退格,你试试"——南界这段退让整体
// 撤销,退回台阶紧贴海岸线的版本(GAP_SOUTH=0),顶/左/右三边的半格退让不受影响,继续保留。
export const EAST_PEN_LEFT = 19 * TILE + 32; // 1248
export const EAST_PEN_RIGHT = 33 * TILE - 32; // 2080
export const EAST_PEN_TOP = 13 * TILE + 32; // 864
const STEP1_X = 22 * TILE; // 1408:col19-21 与 col22-25 两段的分界(内部台阶,不贴海岸,不收)
const STEP2_X = 26 * TILE; // 1664:col22-25 与 col26-32 两段的分界(同上)
const GAP_SOUTH = 0; // 南界不退让,紧贴海岸线(用户红框圈定要求撤销南界退让后的结果)
const BOTTOM_WEST = 23 * TILE - GAP_SOUTH; // 1472,col19-21 南界
const BOTTOM_MID = 25 * TILE - GAP_SOUTH; // 1600,col22-25 南界
const BOTTOM_EAST = 26 * TILE - GAP_SOUTH; // 1664,col26-32 南界,围栏最深处

const FENCE_SCALE = 4;
// 横向栏杆单元:原图 (22,3)-(38,14),16×11,4x 放大后 64×44。
const H_UNIT = { cropX: 22, cropY: 3, cropW: 16, cropH: 11 };
const H_UNIT_W = H_UNIT.cropW * FENCE_SCALE; // 64
const H_UNIT_H = H_UNIT.cropH * FENCE_SCALE; // 44
// 竖直柱单元:原图 (5,3)-(11,19),6×16,4x 放大后 24×64(一个柱身重复周期,首尾无缝)。
const V_UNIT = { cropX: 5, cropY: 3, cropW: 6, cropH: 16 };
const V_UNIT_W = V_UNIT.cropW * FENCE_SCALE; // 24
const V_UNIT_H = V_UNIT.cropH * FENCE_SCALE; // 64

function hRail(x: number, y: number): CroppedDecoDef {
  return { url: fencesUrl, sheetW: 64, sheetH: 64, ...H_UNIT, scale: FENCE_SCALE, x, y, anchor: "topLeft" };
}
function vPost(x: number, y: number): CroppedDecoDef {
  return { url: fencesUrl, sheetW: 64, sheetH: 64, ...V_UNIT, scale: FENCE_SCALE, x, y, anchor: "topLeft" };
}
/** 半高柱(裁原图纵向前一半,4x 后 32px 高),给"整墙长度不是 64 整数倍"时的收尾余数封边用。 */
function vPostHalf(x: number, y: number): CroppedDecoDef {
  return { url: fencesUrl, sheetW: 64, sheetH: 64, ...V_UNIT, cropH: V_UNIT.cropH / 2, scale: FENCE_SCALE, x, y, anchor: "topLeft" };
}
/** 半宽栏杆(裁原图横向前一半,4x 后 32px 宽),给"整段栏杆长度不是 64 整数倍"时的收尾余数封边用。 */
function hRailHalf(x: number, y: number): CroppedDecoDef {
  return { url: fencesUrl, sheetW: 64, sheetH: 64, ...H_UNIT, cropW: H_UNIT.cropW / 2, scale: FENCE_SCALE, x, y, anchor: "topLeft" };
}
/** 一段横向栏杆(x0→x1,贴着 floorY 这条"地板线"摆,栏杆底边=floorY)。
 * 长度不是 H_UNIT_W 整数倍时,末尾补一段半宽栏杆封边,不留缺口。 */
function hRun(x0: number, x1: number, floorY: number): CroppedDecoDef[] {
  const totalW = x1 - x0;
  const fullN = Math.floor(totalW / H_UNIT_W);
  const remainder = totalW - fullN * H_UNIT_W;
  const rails = Array.from({ length: fullN }, (_, i) => hRail(x0 + i * H_UNIT_W, floorY - H_UNIT_H));
  if (remainder > 0) rails.push(hRailHalf(x0 + fullN * H_UNIT_W, floorY - H_UNIT_H));
  return rails;
}
/** 一段竖直柱(y0→y1,贴着 wallX 这条"墙线"摆,posts 靠 wallX 这一侧对齐,rightAligned 时柱右边=wallX)。
 * 长度不是 V_UNIT_H 整数倍时(目前只有半格 GAP 造成的余数),末尾补一根半高柱封边,不留缺口。 */
function vRun(y0: number, y1: number, wallX: number, rightAligned: boolean): CroppedDecoDef[] {
  const totalH = y1 - y0;
  const fullN = Math.floor(totalH / V_UNIT_H);
  const remainder = totalH - fullN * V_UNIT_H;
  const x = rightAligned ? wallX - V_UNIT_W : wallX;
  const posts = Array.from({ length: fullN }, (_, i) => vPost(x, y0 + i * V_UNIT_H));
  if (remainder > 0) posts.push(vPostHalf(x, y0 + fullN * V_UNIT_H));
  return posts;
}

export const EAST_PEN_FENCE: readonly CroppedDecoDef[] = [
  // 顶边(整条,col19-32)
  ...hRun(EAST_PEN_LEFT, EAST_PEN_RIGHT, EAST_PEN_TOP + H_UNIT_H),
  // 左边(col19-21 段的西墙,只到 BOTTOM_WEST 这段浅水区南界)
  ...vRun(EAST_PEN_TOP, BOTTOM_WEST, EAST_PEN_LEFT, false),
  // 右边(col26-32 段的东墙,一路到 BOTTOM_EAST 最深处)
  ...vRun(EAST_PEN_TOP, BOTTOM_EAST, EAST_PEN_RIGHT, true),
  // 南界台阶,从西到东三段 + 两根台阶转角柱
  ...hRun(EAST_PEN_LEFT, STEP1_X, BOTTOM_WEST),
  ...vRun(BOTTOM_WEST, BOTTOM_MID, STEP1_X, true),
  ...hRun(STEP1_X, STEP2_X, BOTTOM_MID),
  ...vRun(BOTTOM_MID, BOTTOM_EAST, STEP2_X, true),
  ...hRun(STEP2_X, EAST_PEN_RIGHT, BOTTOM_EAST),
];

// ════════════════════════════════════════════════════════════════
// 围栏内 7 只动物(4 羊 + 3 鸡),故意跨包混搭(见文件顶部说明),手写坐标错落摆放,
// 全部落在围栏内侧(留出柱宽/栏杆厚度的安全边距,不压栏杆)。
// 羊 ×4:Tiny Swords 原生(Sheep_Idle,已有的 SheetSprite 动画路径,原生尺寸,不额外裁切)/
//        Animals 包(Sheep1,单帧整图)/ CuteFantasyFree(2×2 姿势图集裁左上一帧)/
//        PixelFarmRPG(5 帧行走图集裁第 1 帧)。
// 鸡 ×3:PixelFarmRPG(5 帧图集裁第 1 帧)/ CuteFantasyFree(2×2 姿势图集裁左上一帧)/
//        SproutLandsSprites(小鸡图集裁左上角一帧,注意这张图实际画的是雏鸡而非成年鸡,
//        文件名"Free Chicken Sprites"名不副实,已用 PIL 核对网格,裁的是干净的单帧,不是硬塞整图)。
// ════════════════════════════════════════════════════════════════

/** Tiny Swords 原生羊(Sheep_Idle = 768×128,6 帧 128×128,复用项目里 Sheep_Grass 同款
 * SheetSprite 播放方式,原生分辨率显示——这个素材家族在本项目里一直是原生 1x 使用
 * (island-layouts.ts / map-sample.tsx 的 Sheep_Grass 同款,没有额外缩放),1x 本身就是
 * "整数倍"的特例,不重新发明缩放机制。 */
export const EAST_PEN_SHEEP_IDLE: SheetDecoDef = {
  url: sheepIdleUrl,
  fw: 128,
  fh: 128,
  frames: 6,
  x: 1420,
  y: 1000,
  dur: 1.5,
};

// 2026-07-19 围栏放大到 14×10 格(x1216-2112,y832-1472)后,7 只动物从原来挤在西北角一小块
// 重新摊开摆满整个围栏内部(每只之间留够单体尺寸的间距,不再互相压住),边距离围栏四边至少
// 留 80px 安全边距不贴栏杆。缩放倍数沿用上一轮 Playwright 实测核对过的值不变。
export const EAST_PEN_ANIMALS: readonly CroppedDecoDef[] = [
  // 羊:Animals 包(单帧整图 32×32,2x)
  { url: sheep1Url, sheetW: 32, sheetH: 32, cropX: 0, cropY: 0, cropW: 32, cropH: 32, scale: 2, x: 1950, y: 950, anchor: "bottomCenter" },
  // 羊:CuteFantasyFree(64×64,2×2 姿势图集,取左上角 32×32 站立帧,4x)
  { url: sheepCffUrl, sheetW: 64, sheetH: 64, cropX: 0, cropY: 0, cropW: 32, cropH: 32, scale: 4, x: 1650, y: 1300, anchor: "bottomCenter" },
  // 羊:PixelFarmRPG(240×48,5 帧 48×48 行走图集,取第 1 帧,2x)
  { url: sheepPfrpgUrl, sheetW: 240, sheetH: 48, cropX: 0, cropY: 0, cropW: 48, cropH: 48, scale: 2, x: 1850, y: 1150, anchor: "bottomCenter" },
  // 鸡:PixelFarmRPG(240×48,5 帧 48×48,取第 1 帧,2x)
  { url: chickenPfrpgUrl, sheetW: 240, sheetH: 48, cropX: 0, cropY: 0, cropW: 48, cropH: 48, scale: 2, x: 1500, y: 1250, anchor: "bottomCenter" },
  // 鸡:CuteFantasyFree(64×64,2×2 姿势图集,取左上角 32×32 帧,4x)
  { url: chickenCffUrl, sheetW: 64, sheetH: 64, cropX: 0, cropY: 0, cropW: 32, cropH: 32, scale: 4, x: 1750, y: 1000, anchor: "bottomCenter" },
  // 鸡(雏鸡):SproutLandsSprites(64×32,4 列×2 行网格,取左上角 16×16 静止帧,4x)
  { url: chickenSproutUrl, sheetW: 64, sheetH: 32, cropX: 0, cropY: 0, cropW: 16, cropH: 16, scale: 4, x: 1950, y: 1350, anchor: "bottomCenter" },
];
