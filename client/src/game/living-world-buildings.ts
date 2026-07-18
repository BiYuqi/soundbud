// S19 19.2 —— /base 四座固定功能建筑,坐标由用户在 19.1b 地形截图上圈定后换算成场景像素坐标
// (screen → scene: scene = (screen - offsetX) / scale,FitStage 1920×1080 视口下 offsetX≈265.6、scale≈0.6027)。
// 坐标永远不变,建筑可换皮升级但位置是孩子的空间记忆锚点,不随任何数值调整。
import towerPurpleUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Purple Buildings/Tower.png";
import houseYellowUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Yellow Buildings/House1.png";
import houseBlueUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Blue Buildings/House2.png";

export type BuildingId = "forest" | "battle" | "library" | "home";

export interface BuildingDef {
  id: BuildingId;
  /** 建筑贴图;探险森林没有实体建筑,直接用密植森林本身当地标,留空。 */
  url?: string;
  w: number;
  h: number;
  /** 锚点(底部中点),对齐地面。 */
  x: number;
  y: number;
  route: string;
  labelKey: string;
}

export const BUILDINGS: readonly BuildingDef[] = [
  // 探险森林 = 东北密植森林预留区本身(19.1b 已铺满树),这里只放一个不带建筑贴图的
  // 点击热区 + 名牌,不额外挂建筑素材。
  { id: "forest", w: 220, h: 160, x: 1920, y: 330, route: "/learn", labelKey: "base.building.forest" },
  { id: "battle", url: towerPurpleUrl, w: 128, h: 256, x: 1052, y: 1493, route: "/battle", labelKey: "base.building.battle" },
  { id: "library", url: houseYellowUrl, w: 128, h: 192, x: 1950, y: 1300, route: "/collection", labelKey: "base.building.library" },
  { id: "home", url: houseBlueUrl, w: 128, h: 192, x: 351, y: 849, route: "/profile", labelKey: "base.building.home" },
];
