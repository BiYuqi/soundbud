// Tiny Dungeon 命名 tile 索引(index = row*12 + col,12 列)。
// 已按 /pixel-preview 132 张图对照回填(见 docs/tasks/g3-continent-map.md)。
//
// Tiny Dungeon 是**地牢内景**素材(地板/石墙/门/宝箱/怪物脸),没有草地/河流等
// 户外地貌图块。G3 大陆地图因此不追求逐区域写实地形贴图,而是:统一地牢地板
// 拼底 + 沙漠区用真实沙地图块(48-53) + 火山区用熔岩拱门(29)做点缀,其余区域
// 靠区域主题色(见 client/src/game/regions.ts)+ emoji 区分,而非重画像素图。
import { TINY_DUNGEON } from "./sheets";

/** 由列、行取 Tiny Dungeon tile 的线性索引。 */
export const td = (col: number, row: number): number => row * TINY_DUNGEON.cols + col;

/** 常用 tile 语义别名(对照 /pixel-preview 图集核对)。 */
export const TD = {
  // 地形
  floor: td(0, 0), // 素地板
  floorDebrisA: td(9, 0), // 地板+碎石(装饰用,低概率撒点)
  floorDebrisB: td(0, 1), // 地板+晶石(装饰用)
  floorSpeckled: td(0, 2), // 地板+白石斑点(装饰用)
  wallBrick: td(10, 4), // 蓝灰砖墙(地图边框,58)
  sand: [td(0, 4), td(1, 4), td(2, 4), td(3, 4), td(4, 4), td(5, 4)] as const, // 沙漠区地板(48-53)
  lavaArch: td(5, 2), // 熔岩拱门(火山区点缀,29)

  // 神庙节点
  shrineAltar: td(4, 0), // 神庙祭坛底座(金色镶边石台,4)
  shrineDoorOpen: td(9, 1), // 可进入拱门(21)
  shrineRune: td(8, 4), // 圆形符文纹章(通用神庙符号,56)
  shrineGuardian: td(7, 1), // 石墙怪脸浮雕(未解锁守卫感,19)
  shrineGem: td(8, 2), // 掌握晶石(已攻克标记,32)

  // 勇者
  heroAvatar: td(2, 8), // 勇者头像(角色肖像,98)
} as const;
