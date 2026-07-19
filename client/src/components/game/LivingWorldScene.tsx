// S19 19.1b —— /base 群岛场景(第一轮:纯地形+树木复刻,不含建筑/人物/羊群)。
// 构图手法照 /map-sample(已验收美术基准)抄:absolute 定位 + 手写坐标 + Sprite 裁帧,禁随机撒 tile。
import {
  ARCHIPELAGO_MASK,
  COAST_CELLS,
  LAND_CELLS,
  LOGO_RESERVE_AREA,
  ROCKS,
  SCENE_H,
  SCENE_W,
  TILE,
  TREES,
  WATER_ROCKS,
  type SheetDecoDef,
  type StaticDecoDef,
} from "../../game/living-world-archipelago";
import { EAST_PEN_ANIMALS, EAST_PEN_FENCE, EAST_PEN_SHEEP_IDLE, type CroppedDecoDef } from "../../game/living-world-east-pen";

import tilemapUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color1.png";
import foamUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Foam.png";
import elevationUrl from "../../assets/pixel/Tiny Swords/Terrain/Ground/Tilemap_Elevation.png";

/** 逐帧动画 keyframes(页面级只需注入一次)。 */
export const LIVING_WORLD_KEYFRAMES = `
@keyframes lw-slide-3072 { to { background-position: -3072px 0; } }
@keyframes lw-slide-1536 { to { background-position: -1536px 0; } }
@keyframes lw-slide-1024 { to { background-position: -1024px 0; } }
`;

function SheetSprite({ deco }: { deco: SheetDecoDef }) {
  const { url, fw, fh, frames, x, y, dur } = deco;
  return (
    <div
      className="pixelated pointer-events-none absolute"
      style={{
        left: x - fw / 2,
        top: y - fh,
        width: fw,
        height: fh,
        zIndex: Math.round(y),
        backgroundImage: `url("${url}")`,
        animation: `lw-slide-${frames * fw} ${dur}s steps(${frames}) infinite`,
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
      className="pixelated pointer-events-none absolute"
      style={{ left: x - w / 2, top: y - h, zIndex: Math.round(y) }}
    />
  );
}

/**
 * S20 东区动物角原型专用:精灵表裁一帧当静态贴图(围栏局部 / 动物图集单帧),
 * backgroundSize 按 scale 整数倍放大,配合 .pixelated 保证最近邻缩放不糊。
 * anchor="topLeft" 给围栏用(按网格步进手算方便),anchor="bottomCenter" 给动物用
 * (与 TREES/ROCKS 同一「底部中点」约定)。
 */
function CroppedSprite({ deco }: { deco: CroppedDecoDef }) {
  const { url, sheetW, sheetH, cropX, cropY, cropW, cropH, scale, x, y, anchor } = deco;
  const w = cropW * scale;
  const h = cropH * scale;
  const left = anchor === "topLeft" ? x : x - w / 2;
  const top = anchor === "topLeft" ? y : y - h;
  return (
    <div
      className="pixelated pointer-events-none absolute"
      style={{
        left,
        top,
        width: w,
        height: h,
        zIndex: Math.round(y),
        backgroundImage: `url("${url}")`,
        backgroundPosition: `${-cropX * scale}px ${-cropY * scale}px`,
        backgroundSize: `${sheetW * scale}px ${sheetH * scale}px`,
      }}
    />
  );
}

/**
 * 群岛主体(不含缩放外壳)。海岸格叠三层:泡沫(垫底)→ 峭壁面(Elevation.png 单帧,
 * 立在陆地格正下方,营造「岛屿高台」立体感)→ 陆地 tile(盖住无效的峭壁溢出)。
 */
export function LivingWorldArchipelago() {
  return (
    <div className="relative shrink-0" style={{ width: SCENE_W, height: SCENE_H }}>
      {/* 1. 泡沫层 */}
      {COAST_CELLS.map((c) => (
        <div
          key={`foam-${c.x}-${c.y}`}
          className="pixelated pointer-events-none absolute"
          style={{
            left: c.x * TILE - TILE,
            top: c.y * TILE - TILE,
            width: 192,
            height: 192,
            backgroundImage: `url("${foamUrl}")`,
            animation: "lw-slide-3072 1.8s steps(16) infinite",
            animationDelay: `${((c.x + c.y) % 5) * -0.36}s`,
          }}
        />
      ))}

      {/* 2. 峭壁面层(垫在海岸格正下方一格,陆地格覆盖掉在陆地内部的溢出部分) */}
      {COAST_CELLS.map((c) => (
        <div
          key={`cliff-${c.x}-${c.y}`}
          className="pixelated pointer-events-none absolute"
          style={{
            left: c.x * TILE,
            top: (c.y + 1) * TILE,
            width: TILE,
            height: TILE,
            backgroundImage: `url("${elevationUrl}")`,
            backgroundPosition: "0px 0px",
          }}
        />
      ))}

      {/* 3. 陆地 tile 层 */}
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

      {/* 4. 树木 / 岩石 / 水中礁石(zIndex = 底部 y,保证前后遮挡正确) */}
      {TREES.map((d, i) => (
        <SheetSprite key={`tree-${i}`} deco={d} />
      ))}
      {ROCKS.map((d, i) => (
        <StaticSprite key={`rock-${i}`} deco={d} />
      ))}
      {WATER_ROCKS.map((d, i) => (
        <SheetSprite key={`water-rock-${i}`} deco={d} />
      ))}

      {/* 5. S20 东区动物角原型(静态摆放,不接驯服数据/解锁逻辑)——围栏 + 7 只跨包混搭动物。 */}
      {EAST_PEN_FENCE.map((d, i) => (
        <CroppedSprite key={`east-pen-fence-${i}`} deco={d} />
      ))}
      <SheetSprite deco={EAST_PEN_SHEEP_IDLE} />
      {EAST_PEN_ANIMALS.map((d, i) => (
        <CroppedSprite key={`east-pen-animal-${i}`} deco={d} />
      ))}
    </div>
  );
}

export { ARCHIPELAGO_MASK, LOGO_RESERVE_AREA, SCENE_W, SCENE_H };
