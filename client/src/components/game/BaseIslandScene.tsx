// 家园岛场景(S5)—— 地形(手写掩码 autotile,照 IslandScene.tsx 手法)+ 城堡地标 +
// 静态装饰。城堡固定显示,不随任何数值变化。
//
// S18:合成台/小客人订单退役,原摆放网格 + 单词实体渲染 + NPC 一并下线(实体贴图
// 组件 WordEntitySprite 已删除,老账号历史合成数据不删,只是不再显示,见 s18 spec 18.1/18.4)。
// 本场景是 S18~S19 之间的过渡态,S19 会用 Tiny Swords Terrain 重搭铺满视口的大岛整体替换。
import { computeLandCells, coastCells, maskSize, TILE } from "../../game/island-terrain";
import { BASE_ISLAND_MASK, BASE_TILEMAP_URL, BASE_STATIC_DECOS, BASE_BUILDING } from "../../game/base-island";

import waterFoamUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Foam.png";
import shadowUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Shadow.png";

const BASE_BUILDING_ANCHOR = { x: 190, y: 300 };

export function BaseIslandScene() {
  const size = maskSize(BASE_ISLAND_MASK);
  const land = computeLandCells(BASE_ISLAND_MASK);
  const coast = coastCells(land);

  const building = BASE_BUILDING;
  const decos = BASE_STATIC_DECOS;

  return (
    <div className="relative shrink-0" style={{ width: size.w, height: size.h }}>
      {coast.map((c) => (
        <div
          key={`foam-${c.x}-${c.y}`}
          className="pixelated absolute"
          style={{
            left: c.x * TILE - TILE,
            top: c.y * TILE - TILE,
            width: 192,
            height: 192,
            backgroundImage: `url("${waterFoamUrl}")`,
            animation: "ts-slide-3072 1.8s steps(16) infinite",
            animationDelay: `${((c.x + c.y) % 5) * -0.36}s`,
          }}
        />
      ))}
      {land.map((c) => (
        <div
          key={`land-${c.x}-${c.y}`}
          className="pixelated absolute"
          style={{
            left: c.x * TILE,
            top: c.y * TILE,
            width: TILE,
            height: TILE,
            backgroundImage: `url("${BASE_TILEMAP_URL}")`,
            backgroundPosition: `${-(c.tile % 9) * TILE}px ${-Math.floor(c.tile / 9) * TILE}px`,
          }}
        />
      ))}

      <img
        src={shadowUrl}
        alt=""
        width={128}
        height={128}
        className="pixelated absolute"
        style={{
          left: BASE_BUILDING_ANCHOR.x - 64,
          top: BASE_BUILDING_ANCHOR.y - 76,
          opacity: 0.35,
          zIndex: BASE_BUILDING_ANCHOR.y - 2,
        }}
      />
      {decos.map((d, i) => {
        const crop = "frameW" in d && d.frameW ? d : null;
        return crop ? (
          <div
            key={`deco-${i}`}
            className="pixelated absolute"
            style={{
              left: d.x - d.w / 2,
              top: d.y - d.h,
              width: crop.frameW,
              height: crop.frameH,
              zIndex: Math.round(d.y),
              backgroundImage: `url("${d.url}")`,
              backgroundPosition: "0 0",
            }}
          />
        ) : (
          <img
            key={`deco-${i}`}
            src={d.url}
            alt=""
            width={d.w}
            height={d.h}
            className="pixelated absolute"
            style={{ left: d.x - d.w / 2, top: d.y - d.h, zIndex: Math.round(d.y) }}
          />
        );
      })}
      <img
        src={building.url}
        alt=""
        width={building.w}
        height={building.h}
        className="pixelated absolute"
        style={{
          left: BASE_BUILDING_ANCHOR.x - building.w / 2,
          top: BASE_BUILDING_ANCHOR.y - building.h,
          zIndex: BASE_BUILDING_ANCHOR.y,
        }}
      />
    </div>
  );
}
