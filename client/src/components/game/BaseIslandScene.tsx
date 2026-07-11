// 家园岛场景(S5)—— 地形(手写掩码 autotile,照 IslandScene.tsx 手法)+ 城堡地标 +
// 摆放网格(20 格,空地/已放置实体两态)+ 空岛引导牌。
import { motion, AnimatePresence } from "framer-motion";
import { computeLandCells, coastCells, maskSize, TILE } from "../../game/island-terrain";
import {
  BASE_ISLAND_MASK,
  BASE_TILEMAP_URL,
  BASE_BUILDING,
  BASE_STATIC_DECOS,
  GRID_CELL,
  computeGridSlots,
} from "../../game/base-island";
import { WordEntitySprite, wordSpriteDisplaySize } from "./WordEntitySprite";
import { PopIn } from "../../pixel/motion";
import { useT } from "../../i18n/I18nContext";
import type { BaseBuildItem } from "../../types/api";

import waterFoamUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Foam.png";
import shadowUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Shadow.png";
import carvedUrl from "../../assets/pixel/Tiny Swords/UI/Banners/Carved_3Slides.png";

export interface BaseIslandSceneProps {
  builds: BaseBuildItem[];
  moveModeBuildId: number | null;
  justForgedBuildId: number | null;
  onEmptySlotClick: (gridX: number, gridY: number) => void;
  onEntityClick: (build: BaseBuildItem) => void;
}

export function BaseIslandScene({
  builds,
  moveModeBuildId,
  justForgedBuildId,
  onEmptySlotClick,
  onEntityClick,
}: BaseIslandSceneProps) {
  const t = useT();
  const size = maskSize(BASE_ISLAND_MASK);
  const land = computeLandCells(BASE_ISLAND_MASK);
  const coast = coastCells(land);
  const slots = computeGridSlots();
  const buildByPos = new Map(builds.map((b) => [`${b.gridX},${b.gridY}`, b]));

  const gridMinX = Math.min(...slots.map((s) => s.left));
  const gridMaxX = Math.max(...slots.map((s) => s.left + GRID_CELL));
  const gridMinY = Math.min(...slots.map((s) => s.top));
  const gridCenterX = (gridMinX + gridMaxX) / 2;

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
        style={{ left: BASE_BUILDING.x - 64, top: BASE_BUILDING.y - 76, opacity: 0.35, zIndex: BASE_BUILDING.y - 2 }}
      />
      {BASE_STATIC_DECOS.map((d, i) => {
        const crop = "frameW" in d ? d : null;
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
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute"
        style={{
          left: BASE_BUILDING.x - BASE_BUILDING.w / 2,
          top: BASE_BUILDING.y - BASE_BUILDING.h,
          zIndex: BASE_BUILDING.y,
        }}
      >
        <img src={BASE_BUILDING.url} alt="" width={BASE_BUILDING.w} height={BASE_BUILDING.h} className="pixelated" />
      </motion.div>

      {slots.map((slot) => {
        const build = buildByPos.get(`${slot.gridX},${slot.gridY}`);
        const key = `slot-${slot.gridX}-${slot.gridY}`;

        if (!build) {
          const isDropTarget = moveModeBuildId !== null;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onEmptySlotClick(slot.gridX, slot.gridY)}
              className={`absolute cursor-pointer rounded-lg border-2 border-dashed transition-colors ${
                isDropTarget
                  ? "border-amber-400 bg-amber-200/30 animate-pulse"
                  : "border-white/50 bg-white/10 hover:bg-white/25 hover:border-white/80"
              }`}
              style={{ left: slot.left, top: slot.top, width: GRID_CELL, height: GRID_CELL, zIndex: slot.top }}
              aria-label={t("base.emptySlot")}
            />
          );
        }

        const { w, h } = wordSpriteDisplaySize(build.word);
        const isMoving = build.id === moveModeBuildId;
        const isNew = build.id === justForgedBuildId;
        const button = (
          <button
            type="button"
            onClick={() => onEntityClick(build)}
            className={`relative block w-full h-full cursor-pointer border-0 bg-transparent p-0 transition-transform hover:scale-105 ${
              isMoving ? "opacity-50" : ""
            }`}
            aria-label={build.word}
          >
            <WordEntitySprite word={build.word} />
            {isMoving && <span className="absolute inset-0 rounded-full ring-2 ring-amber-400" style={{ zIndex: 1 }} />}
          </button>
        );

        return (
          <div
            key={key}
            className="absolute"
            style={{ left: slot.anchorX - w / 2, top: slot.anchorY - h, width: w, height: h, zIndex: Math.round(slot.anchorY) }}
          >
            {isNew ? <PopIn className="w-full h-full">{button}</PopIn> : button}
          </div>
        );
      })}

      <AnimatePresence>
        {builds.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute pointer-events-none"
            style={{ left: gridCenterX - 110, top: gridMinY - 74 - 24, width: 220, height: 74 }}
          >
            <img src={carvedUrl} alt="" width={220} height={74} className="pixelated absolute inset-0" />
            <span
              className="absolute inset-x-0 text-center font-semibold"
              style={{ top: 24, fontSize: 13, color: "#6f6046", padding: "0 14px" }}
            >
              {t("base.emptyIslandGuide")}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
