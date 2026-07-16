// 家园岛专用大岛布局(S5)—— 手法照抄 island-layouts.ts:手写 ASCII mask
// ('G'=陆地,'.'=海)+ 手写坐标装饰,禁止随机撒 tile。供 /base 页临时场景使用,
// S19 会用 Tiny Swords Terrain 重搭一座铺满视口的大岛整体替换本文件的内容。
//
// S18:合成台退役,原「摆放网格」(合成词实体落位用)随之下线,本文件只保留
// 地形/城堡/静态装饰,供 S18~S19 之间的过渡态 /base 页显示一个干净的岛屿。
import blueCastleUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Blue Buildings/Castle.png";
import rock2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Rocks/Rock2.png";
import bush3Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Bushes/Bushe3.png";
import tilemap2Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color2.png";

/**
 * 14×11 手写掩码(还原成原始大小——上一版把它砍成 9 行导致整座岛缩水、
 * 顶到页面顶部,是过度修正,已撤销)。
 */
export const BASE_ISLAND_MASK: readonly string[] = [
  "..............",
  "..GGGGGGGGGG..",
  ".GGGGGGGGGGGG.",
  "GGGGGGGGGGGGGG",
  "GGGGGGGGGGGGGG",
  "GGGGGGGGGGGGGG",
  "GGGGGGGGGGGGGG",
  "GGGGGGGGGGGGGG",
  "GGGGGGGGGGGGGG",
  ".GGGGGGGGGGGG.",
  "..GGGGGGGGGG..",
];

export const BASE_TILEMAP_URL = tilemap2Url;

/**
 * 手写零散装饰,避开城堡区域。
 * rock2Url 是真正的单帧静态图(64×64),可以直接当 <img> 缩放显示。
 * bush3Url 实际是 1024×128 的 8 帧动画条(每帧 128×128),裁第 0 帧
 * (frameW/frameH 标注原生帧尺寸),按原生 128×128 显示,不再拉伸。
 */
export const BASE_STATIC_DECOS: TierDeco[] = [
  { url: rock2Url, w: 64, h: 64, x: 100, y: 650 },
  { url: bush3Url, w: 128, h: 128, x: 220, y: 690, frameW: 128, frameH: 128 },
];

export interface TierDeco {
  url: string;
  w: number;
  h: number;
  x: number;
  y: number;
  frameW?: number;
  frameH?: number;
}

/**
 * 城堡地标固定显示完整城堡,不随合成词数量变化(城堡默认一直在)。
 * 锚点 x=190 中心,y=300 底边。
 */
export const BASE_BUILDING: { url: string; w: number; h: number } = {
  url: blueCastleUrl,
  w: 320,
  h: 256,
};
