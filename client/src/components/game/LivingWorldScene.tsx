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
import { EAST_PEN_FENCE, type CroppedDecoDef } from "../../game/living-world-east-pen";
import {
  WORLD_CATALOG,
  type WorldCatalogEntry,
  type WorldCroppedAsset,
  type WorldPlaqueAsset,
  type WorldSheetAsset,
} from "../../game/world-catalog";
import { useState, useCallback } from "react";

import tilemapUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Tilemap_color1.png";
import foamUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Foam.png";
import elevationUrl from "../../assets/pixel/Tiny Swords/Terrain/Ground/Tilemap_Elevation.png";

/** 逐帧动画 keyframes(页面级只需注入一次)。 */
export const LIVING_WORLD_KEYFRAMES = `
@keyframes lw-slide-3072 { to { background-position: -3072px 0; } }
@keyframes lw-slide-1536 { to { background-position: -1536px 0; } }
@keyframes lw-slide-1024 { to { background-position: -1024px 0; } }
@keyframes lw-slide-768 { to { background-position: -768px 0; } }
@keyframes lw-catalog-jump {
  0% { transform: translateY(0) scale(1); }
  30% { transform: translateY(-14px) scale(1.08); }
  55% { transform: translateY(2px) scale(0.96); }
  100% { transform: translateY(0) scale(1); }
}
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

/** S20 20.1 挂牌统一复用的 Sign.png 裁切参数(与 world-catalog.ts 的 signAsset() 同一帧,
 * 保证真实匹配的 board 和 15 个纯文字挂牌视觉一致)。 */
const PLAQUE_CROP = { sheetW: 160, sheetH: 32, cropX: 0, cropY: 0, cropW: 32, cropH: 32, scale: 3 } as const;

/** S20 20.3 代表物点击互动统一时长(ms),与 lw-catalog-jump keyframe 的 0.36s 对齐。 */
const CATALOG_BOUNCE_MS = 360;

/**
 * 2026-07-20:这 16 个 key 是 20.1 方案二临时换的配图词(为了配上 Animals/PixelFarmRPG 等
 * 素材包的图,不是 seed.ts Word 表里的原词),`assets/audio/words/` 下没有对应真人录音。
 * 曾试过浏览器内置 SpeechSynthesis 现场朗读兜底,用户反馈效果差("骆驼都成了狼叫"),已撤销。
 * 也试过反过来把这 16 个换成"既有图又有录音"的词,核对后只有 gate/home 两个勉强够格,
 * 换上去还会造成"围栏里凭空出现一扇门/一栋房子"的违和感,收益太低,放弃——这 16 个点击时
 * 退回播放音标本身发音(其余 32 个正常读单词真人录音)。
 */
const NO_WORD_AUDIO_KEYS = new Set([
  "pig", "monkey", "avocado", "bull", "kangaroo", "camel", "snake", "toad",
  "badger", "turtle", "goat", "frog", "squirrel", "lizard", "rabbit", "horse",
]);

interface CatalogEntryProps {
  entry: WorldCatalogEntry;
  bouncing: boolean;
  onClick: (entry: WorldCatalogEntry) => void;
}

/** WORLD_CATALOG "sheet" 条目(如 lamb/tree,多帧循环动画素材)。 */
function CatalogSheetSprite({ entry, bouncing, onClick }: CatalogEntryProps) {
  const { url, fw, fh, frames, dur } = entry.asset as WorldSheetAsset;
  const loop = `lw-slide-${frames * fw} ${dur}s steps(${frames}) infinite`;
  return (
    <div
      onClick={() => onClick(entry)}
      className="pixelated absolute cursor-pointer"
      style={{
        left: entry.x - fw / 2,
        top: entry.y - fh,
        width: fw,
        height: fh,
        zIndex: Math.round(entry.y),
        backgroundImage: `url("${url}")`,
        animation: bouncing ? `lw-catalog-jump ${CATALOG_BOUNCE_MS}ms ease-out, ${loop}` : loop,
      }}
    />
  );
}

/** WORLD_CATALOG "cropped" 条目(动物/作物/物件单帧裁切)。 */
function CatalogCroppedSprite({ entry, bouncing, onClick }: CatalogEntryProps) {
  const { url, sheetW, sheetH, cropX, cropY, cropW, cropH, scale, anchor } = entry.asset as WorldCroppedAsset;
  const w = cropW * scale;
  const h = cropH * scale;
  const left = anchor === "topLeft" ? entry.x : entry.x - w / 2;
  const top = anchor === "topLeft" ? entry.y : entry.y - h;
  return (
    <div
      onClick={() => onClick(entry)}
      className="pixelated absolute cursor-pointer"
      style={{
        left,
        top,
        width: w,
        height: h,
        zIndex: Math.round(entry.y),
        backgroundImage: `url("${url}")`,
        backgroundPosition: `${-cropX * scale}px ${-cropY * scale}px`,
        backgroundSize: `${sheetW * scale}px ${sheetH * scale}px`,
        animation: bouncing ? `lw-catalog-jump ${CATALOG_BOUNCE_MS}ms ease-out` : undefined,
      }}
    />
  );
}

/** WORLD_CATALOG "plaque" 条目(纯文字挂牌:Sign.png 裁一帧 + 牌面文字)。 */
function CatalogPlaqueSprite({ entry, bouncing, onClick }: CatalogEntryProps) {
  const { url } = entry.asset as WorldPlaqueAsset;
  const w = PLAQUE_CROP.cropW * PLAQUE_CROP.scale;
  const h = PLAQUE_CROP.cropH * PLAQUE_CROP.scale;
  return (
    <div
      onClick={() => onClick(entry)}
      className="absolute cursor-pointer"
      style={{
        left: entry.x - w / 2,
        top: entry.y - h,
        width: w,
        height: h,
        zIndex: Math.round(entry.y),
        animation: bouncing ? `lw-catalog-jump ${CATALOG_BOUNCE_MS}ms ease-out` : undefined,
      }}
    >
      <div
        className="pixelated absolute inset-0"
        style={{
          backgroundImage: `url("${url}")`,
          backgroundPosition: `${-PLAQUE_CROP.cropX * PLAQUE_CROP.scale}px ${-PLAQUE_CROP.cropY * PLAQUE_CROP.scale}px`,
          backgroundSize: `${PLAQUE_CROP.sheetW * PLAQUE_CROP.scale}px ${PLAQUE_CROP.sheetH * PLAQUE_CROP.scale}px`,
        }}
      />
      <span
        className="absolute left-1/2 top-[34%] -translate-x-1/2 whitespace-nowrap text-[13px] font-bold text-[#3a2a1a]"
        style={{ textShadow: "1px 1px 0 rgba(255,255,255,0.65)" }}
      >
        {entry.word}
      </span>
    </div>
  );
}

/**
 * 群岛主体(不含缩放外壳)。海岸格叠三层:泡沫(垫底)→ 峭壁面(Elevation.png 单帧,
 * 立在陆地格正下方,营造「岛屿高台」立体感)→ 陆地 tile(盖住无效的峭壁溢出)。
 *
 * S20 20.3:接收当前已驯服的音标集合(phonemeId → symbol),按 WORLD_CATALOG 过滤出已解锁
 * 的代表物渲染到场景里,点击播放读音 + 跳一下(不弹面板/无按钮,纯世界互动)。
 */
export function LivingWorldArchipelago({
  unlockedPhonemes = new Map<number, string>(),
}: {
  unlockedPhonemes?: ReadonlyMap<number, string>;
}) {
  // 当前正在播放"跳一下"动画的 phonemeId;同一时刻只需记一个(单次点击触发单次反馈)。
  const [bouncingId, setBouncingId] = useState<number | null>(null);

  const handleCatalogClick = useCallback(
    (entry: WorldCatalogEntry) => {
      // 2026-07-20:大多数点击读该代表物对应的英文单词真人录音;NO_WORD_AUDIO_KEYS 里那
      // 16 个没录音,退回读音标本身发音(不用语音合成兜底,见 NO_WORD_AUDIO_KEYS 顶部说明)。
      if (NO_WORD_AUDIO_KEYS.has(entry.key)) {
        const symbol = unlockedPhonemes.get(entry.phonemeId);
        if (symbol) {
          new Audio(`/assets/audio/${symbol.replace(/\//g, "")}.mp3`).play().catch(() => {});
        }
      } else {
        new Audio(`/assets/audio/words/${entry.key}.aac`).play().catch(() => {});
      }
      setBouncingId(entry.phonemeId);
      window.setTimeout(() => {
        setBouncingId((current) => (current === entry.phonemeId ? null : current));
      }, CATALOG_BOUNCE_MS);
    },
    [unlockedPhonemes],
  );

  const unlockedEntries = WORLD_CATALOG.filter((entry) => unlockedPhonemes.has(entry.phonemeId));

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

      {/* 5. S20 东区动物角栅栏(20.3 上线后,原先摆的 7 只跨包混搭测试动物已删除——
          真实驯服代表物见下方第 6 层,这里只保留围栏结构当主题背景)。 */}
      {EAST_PEN_FENCE.map((d, i) => (
        <CroppedSprite key={`east-pen-fence-${i}`} deco={d} />
      ))}

      {/* 6. S20 20.3 世界成长代表物(按驯服解锁,可点击听音+跳一下,不弹面板/无按钮)。 */}
      {unlockedEntries.map((entry) => {
        const bouncing = bouncingId === entry.phonemeId;
        if (entry.kind === "sheet") {
          return <CatalogSheetSprite key={entry.phonemeId} entry={entry} bouncing={bouncing} onClick={handleCatalogClick} />;
        }
        if (entry.kind === "plaque") {
          return <CatalogPlaqueSprite key={entry.phonemeId} entry={entry} bouncing={bouncing} onClick={handleCatalogClick} />;
        }
        return <CatalogCroppedSprite key={entry.phonemeId} entry={entry} bouncing={bouncing} onClick={handleCatalogClick} />;
      })}
    </div>
  );
}

export { ARCHIPELAGO_MASK, LOGO_RESERVE_AREA, SCENE_W, SCENE_H };
