// S21 —— 氛围活层素材常量(小船/小鸟/蝴蝶)。
// 船只朝向帧号是用 PIL 对 boat0001-sheet.png 49 格网格做主轴 PCA + 色块朝向消歧后
// 实测得出的(而非目测猜的):idx0=南(180°)/idx12=西(270°)/idx24=北(0°)/idx36=东(90°),
// 每帧只挪 64px(未缩放),已用 idx24=正北(船头朝上,视觉核对通过)校验过换算无误。
import boatUrl from "../assets/pixel/TopDownBoat/boat/boat0001-sheet.png";
import birdUrl from "../assets/pixel/PixelArtBird16x16/BirdSprite.png";
import butterflyUrl from "../assets/pixel/butterfly-1.0/PNG/16x32/butterfly.png";
import pirateUrl from "../assets/pixel/Tiny Swords (Free Pack)/Units/Purple Units/Warrior/Warrior_Idle.png";

export const BOAT_URL = boatUrl;
export const BOAT_SHEET_SIZE = 448;
export const BOAT_CELL = 64;
/** 2026-07-20 用户反馈原尺寸太小、要求放大。128px(scale 2.0)是本地图开阔海域(减去四座建筑
 * 包围盒后)实测能放下且不擦到陆地/建筑的上限——programmatic 验证过 144px 起就会在多段航道上
 * 蹭到陆地或建筑边缘,192px(完整 2 倍)在任何一条可用航道上都放不下,所以没有直接翻倍。 */
export const BOAT_SCALE = 2.0;

/** 船体四个航向对应的裁切帧(row,col),来自实测的 49 格旋转网格。 */
export const BOAT_HEADING_FRAME = {
  south: { row: 0, col: 0 },
  west: { row: 1, col: 5 },
  north: { row: 3, col: 3 },
  east: { row: 5, col: 1 },
} as const;

export function boatFrameBgPosition(frame: { row: number; col: number }): string {
  const x = -(frame.col * BOAT_CELL * BOAT_SCALE);
  const y = -(frame.row * BOAT_CELL * BOAT_SCALE);
  return `${x}px ${y}px`;
}

export const BIRD_URL = birdUrl;
/** BirdSprite.png:128×48=8列×3行,16×16 格。飞行动画在第 2 行(row=1),8 帧连续。 */
export const BIRD_CELL = 16;
export const BIRD_SHEET_W = 128;
export const BIRD_SHEET_H = 48;
export const BIRD_SCALE = 3;
export const BIRD_FLY_ROW = 1;
export const BIRD_FLY_FRAMES = 8;

export const BUTTERFLY_URL = butterflyUrl;
/** butterfly.png:48×128=3列×4行,16×32 格。只用第 1 行(row=0)3 帧扇翅循环。 */
export const BUTTERFLY_CELL_W = 16;
export const BUTTERFLY_CELL_H = 32;
export const BUTTERFLY_SHEET_W = 48;
export const BUTTERFLY_SHEET_H = 128;
export const BUTTERFLY_SCALE = 2;
export const BUTTERFLY_FLAP_FRAMES = 3;

/** 船上的"海盗"(素材包无专属海盗贴图,沿用 S19 海盗湾守卫同款紫色武将 Idle 站姿,
 * 见 living-world-buildings.ts 的 BATTLE_GUARD 同一张图)。固定朝向不随船只转向翻转
 * (沿用 S19 巡逻守卫"scaleX 翻转=纸片感"被否决的结论,鸟/蝶同理)。 */
export const PIRATE_URL = pirateUrl;
export const PIRATE_CELL = 192;
export const PIRATE_FRAMES = 8;
export const PIRATE_SCALE = 0.3;
