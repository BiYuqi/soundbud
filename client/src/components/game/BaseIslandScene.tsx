// 家园岛场景(S5)—— 地形(手写掩码 autotile,照 IslandScene.tsx 手法)+ 城堡地标 +
// 摆放网格(20 格,空地/已放置实体两态)+ 空岛引导牌。
// S13.1:繁荣度装饰按 builds 数量分档累加显现,城堡地标随档位换帧,升档飘字+音效。
import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { computeLandCells, coastCells, maskSize, TILE } from "../../game/island-terrain";
import {
  BASE_ISLAND_MASK,
  BASE_TILEMAP_URL,
  BASE_STATIC_DECOS,
  GRID_CELL,
  computeGridSlots,
  prosperityTier,
  BASE_BUILDING_TIERS,
  TIER1_DECOS,
  TIER2_DECOS,
  TIER3_DECOS,
  BASE_ORDER_GUEST_ANCHOR,
  type TierDeco,
} from "../../game/base-island";
import { WordEntitySprite, wordSpriteDisplaySize } from "./WordEntitySprite";
import { OrderGuest } from "./OrderGuest";
import { PopIn, useFloatingText } from "../../pixel/motion";
import { useT } from "../../i18n/I18nContext";
import { sfx } from "../../audio/sfx";
import type { BaseBuildItem, BaseOrderItem } from "../../types/api";

import waterFoamUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Foam.png";
import shadowUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Shadow.png";
import carvedUrl from "../../assets/pixel/Tiny Swords/UI/Banners/Carved_3Slides.png";

const BASE_BUILDING_ANCHOR = { x: 190, y: 300 };
const TIER_DECOS: TierDeco[][] = [[], TIER1_DECOS, TIER2_DECOS, TIER3_DECOS];

export interface BaseIslandSceneProps {
  builds: BaseBuildItem[];
  moveModeBuildId: number | null;
  justForgedBuildId: number | null;
  onEmptySlotClick: (gridX: number, gridY: number) => void;
  onEntityClick: (build: BaseBuildItem) => void;
  order: BaseOrderItem | null;
  onGuestClick: () => void;
}

export function BaseIslandScene({
  builds,
  moveModeBuildId,
  justForgedBuildId,
  onEmptySlotClick,
  onEntityClick,
  order,
  onGuestClick,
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

  const tier = prosperityTier(builds.length);
  const building = BASE_BUILDING_TIERS[tier];
  const decos = [...BASE_STATIC_DECOS, ...TIER_DECOS.slice(0, tier + 1).flat()];

  const { push: pushFloatingText, Layer: FloatingTextLayer } = useFloatingText();
  const prevTierRef = useRef(tier);
  const firstTierRunRef = useRef(true);
  useEffect(() => {
    if (firstTierRunRef.current) {
      firstTierRunRef.current = false;
      prevTierRef.current = tier;
      return;
    }
    if (tier > prevTierRef.current) {
      sfx.celebration();
      pushFloatingText(t("base.tierUpFlash"), { color: "#f2c14e" });
    }
    prevTierRef.current = tier;
  }, [tier, t, pushFloatingText]);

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
              animation: d.animatedFrames ? `deco-fire-slide 1.1s steps(${d.animatedFrames}) infinite` : undefined,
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
      {/* 篝火(唯一动画装饰)固定 7 帧×128px=896px 位移,和 IslandScene 的 ts-slide-* 同名规则一致但作用域独立。 */}
      <style>{`@keyframes deco-fire-slide { to { background-position: -896px 0; } }`}</style>
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute"
        style={{
          left: BASE_BUILDING_ANCHOR.x - building.w / 2,
          top: BASE_BUILDING_ANCHOR.y - building.h,
          zIndex: BASE_BUILDING_ANCHOR.y,
        }}
      >
        <img src={building.url} alt="" width={building.w} height={building.h} className="pixelated" />
      </motion.div>

      <div className="absolute pointer-events-none" style={{ left: BASE_BUILDING_ANCHOR.x - 100, top: 4, width: 200, height: 60, zIndex: 2001 }}>
        <FloatingTextLayer />
      </div>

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
        const entity = (
          <div className={`relative w-full h-full transition-transform hover:scale-105 ${isMoving ? "opacity-50" : ""}`}>
            <WordEntitySprite word={build.word} entityId={build.id} onClick={() => onEntityClick(build)} />
            {isMoving && (
              <span className="absolute inset-0 rounded-full ring-2 ring-amber-400" style={{ zIndex: 1 }} />
            )}
          </div>
        );

        return (
          <div
            key={key}
            className="absolute"
            style={{ left: slot.anchorX - w / 2, top: slot.anchorY - h, width: w, height: h, zIndex: Math.round(slot.anchorY) }}
          >
            {isNew ? <PopIn className="w-full h-full">{entity}</PopIn> : entity}
          </div>
        );
      })}

      <AnimatePresence>
        {order && order.status === "pending" && (
          <motion.div key="order-guest" exit={{ opacity: 0, scale: 0.6, y: 10 }} transition={{ duration: 0.5 }}>
            <OrderGuest order={order} anchor={BASE_ORDER_GUEST_ANCHOR} onClick={onGuestClick} />
          </motion.div>
        )}
      </AnimatePresence>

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
