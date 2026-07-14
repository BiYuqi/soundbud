// 单座岛的渲染:地形(手写掩码 autotile)+ 建筑 + 装饰 + 栖息点(三态)+ 未解锁云罩。
// 构图手法照 /map-sample(已验收美术基准)抄:静态 <img>/背景精灵,禁随机撒 tile。
import { motion } from "framer-motion";
import { computeLandCells, coastCells, maskSize, TILE } from "../../game/island-terrain";
import type { IslandDef, SheetDecoDef, StaticDecoDef } from "../../game/island-layouts";
import type { MapRegion } from "../../hooks/useContinentMap";
import { regionTheme } from "../../game/regions";
import { useT } from "../../i18n/I18nContext";

import waterFoamUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Water Foam.png";
import shadowUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Tileset/Shadow.png";
import bushUncapturedUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Bushes/Bushe1.png";
import bushCapturedUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Bushes/Bushe3.png";
import coinUrl from "../../assets/pixel/Tiny Swords (Free Pack)/UI Elements/UI Elements/Icons/Icon_03.png";
import ribbonBlueUrl from "../../assets/pixel/Tiny Swords/UI/Ribbons/Ribbon_Blue_3Slides.png";
import carvedUrl from "../../assets/pixel/Tiny Swords/UI/Banners/Carved_3Slides.png";
import cloud1Url from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Clouds/Clouds_02.png";
import cloud2Url from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Clouds/Clouds_05.png";

// S8 8.6 —— 装饰精灵不应吃掉栖息点按钮的点击,统一 pointer-events-none。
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
        animation: `ts-slide-${frames * fw} ${dur}s steps(${frames}) infinite`,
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

/** 逐帧动画 keyframes(页面级只需注入一次)。总位移 = 帧数 × 帧宽。 */
export const ISLAND_KEYFRAMES = `
@keyframes ts-slide-3072 { to { background-position: -3072px 0; } }
@keyframes ts-slide-1536 { to { background-position: -1536px 0; } }
@keyframes ts-slide-1024 { to { background-position: -1024px 0; } }
`;

const HABITAT_BUSH = 128;
const HABITAT_LABEL_W = 92;
const HABITAT_LABEL_H = 30;

interface HabitatMarkerProps {
  /** 灌木锚点(底边中心)。 */
  x: number;
  y: number;
  /** 音标标签锚点(标签中心)——与灌木完全独立,互不牵动,由 habitatSlots 手写指定。 */
  labelX: number;
  labelY: number;
  ipa: string;
  captured: boolean;
  highlighted?: boolean;
  onClick: () => void;
}

function HabitatMarker({ x, y, labelX, labelY, ipa, captured, highlighted, onClick }: HabitatMarkerProps) {
  const t = useT();
  const bushUrl = captured ? bushCapturedUrl : bushUncapturedUrl;
  const labelUrl = captured ? ribbonBlueUrl : carvedUrl;
  return (
    <>
      {/* 灌木纯装饰,不响应点击——只有下方音标标签能触发跳转。 */}
      <div
        className="pointer-events-none absolute"
        style={{ left: x - 64, top: y - HABITAT_BUSH, width: 128, height: 128, zIndex: 1000 + Math.round(y) }}
      >
        {/* S6 FTUE step1 —— 高亮引导节点:脉冲光环 + 气泡文案,不新增图片素材。 */}
        {highlighted && (
          <>
            <span
              className="pointer-events-none absolute rounded-full border-4 border-amber-300 animate-ping"
              style={{ left: 4, top: 4, width: 120, height: 120 }}
            />
            <div
              className="pointer-events-none absolute whitespace-nowrap rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold text-white shadow-md"
              style={{ left: 64, top: -30, transform: "translateX(-50%)" }}
            >
              {t("ftue.tryHereHint")}
            </div>
          </>
        )}
        <div
          className="pixelated absolute"
          style={{
            left: 0,
            top: 0,
            width: 128,
            height: 128,
            backgroundImage: `url("${bushUrl}")`,
            animation: "ts-slide-1024 1.6s steps(8) infinite",
            filter: captured ? undefined : "grayscale(0.5) brightness(0.85)",
          }}
        />
      </div>
      <button
        type="button"
        onClick={onClick}
        className="absolute cursor-pointer border-0 bg-transparent p-0"
        style={{
          left: labelX - HABITAT_LABEL_W / 2,
          top: labelY - HABITAT_LABEL_H / 2,
          width: HABITAT_LABEL_W,
          height: HABITAT_LABEL_H,
          zIndex: 1000 + Math.round(labelY),
        }}
        aria-label={ipa}
      >
        <img src={labelUrl} alt="" width={HABITAT_LABEL_W} height={HABITAT_LABEL_H} className="pixelated absolute inset-0" />
        <span
          className="absolute inset-x-0 text-center font-mono font-bold"
          style={{ top: 6, fontSize: 12, lineHeight: "12px", color: captured ? "#f2fbfa" : "#6f6046" }}
        >
          {ipa}
        </span>
        {/* 金币徽章跟着音标标签(labelX/labelY)走,不跟灌木(x/y)——之前塞在灌木装饰里，
            灌木和标签允许在美术上分离摆放，导致金币明显偏离音标标签实际位置。 */}
        {captured && (
          <img
            src={coinUrl}
            alt=""
            width={20}
            height={20}
            className="pixelated pointer-events-none absolute"
            style={{ right: -8, top: -10 }}
          />
        )}
      </button>
    </>
  );
}

interface UnlockBannerProps {
  remaining: number;
}

function UnlockBanner({ remaining }: UnlockBannerProps) {
  const t = useT();
  return (
    <div className="absolute" style={{ left: "50%", top: "50%", transform: "translate(-50%,-50%)", zIndex: 900, width: 220, height: 74 }}>
      <img src={carvedUrl} alt="" width={220} height={74} className="pixelated absolute inset-0" />
      <span
        className="absolute inset-x-0 text-center font-semibold"
        style={{ top: 24, fontSize: 14, color: "#6f6046", padding: "0 12px" }}
      >
        {t("map.captureUnlockPrefix")}
        {remaining}
        {t("map.captureUnlockSuffix")}
      </span>
    </div>
  );
}

function CloudOverlay({ w, h }: { w: number; h: number }) {
  const urls = [cloud1Url, cloud2Url];
  const cols = Math.ceil(w / 320);
  const rows = Math.ceil(h / 200);
  const tiles: { x: number; y: number; url: string }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      tiles.push({ x: c * 320 - 40, y: r * 200 - 30, url: urls[(r + c) % urls.length] });
    }
  }
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ zIndex: 800 }}>
      {tiles.map((t, i) => (
        <img
          key={i}
          src={t.url}
          alt=""
          width={360}
          height={200}
          className="pixelated absolute"
          style={{ left: t.x, top: t.y, opacity: 0.94 }}
        />
      ))}
    </div>
  );
}

function IslandTitle({ emoji, label, accent }: { emoji: string; label: string; accent: string }) {
  return (
    <div className="relative shrink-0" style={{ width: 260, height: 68 }}>
      <img src={ribbonBlueUrl} alt="" width={260} height={68} className="pixelated absolute inset-0" style={{ filter: `hue-rotate(0deg)` }} />
      <div className="absolute inset-x-0 flex items-center justify-center gap-2" style={{ top: 14 }}>
        <span style={{ fontSize: 22 }}>{emoji}</span>
        <span
          className="text-base font-bold tracking-wide text-white"
          style={{ textShadow: "0 2px 0 rgba(24,52,60,0.6)", borderBottom: `3px solid ${accent}` }}
        >
          {label}
        </span>
      </div>
    </div>
  );
}

export interface IslandSceneProps {
  island: IslandDef;
  region?: MapRegion;
  conqueredCount: number;
  onEnter: (phonemeId: number) => void;
  /** S6 FTUE step1 —— 需要高亮引导的栖息点 phonemeId,非引导中传 null/undefined。 */
  ftueHighlightPhonemeId?: number | null;
  sceneRef?: (el: HTMLDivElement | null) => void;
}

export function IslandScene({
  island,
  region,
  conqueredCount,
  onEnter,
  ftueHighlightPhonemeId,
  sceneRef,
}: IslandSceneProps) {
  const t = useT();
  const size = maskSize(island.mask);
  const land = computeLandCells(island.mask);
  const coast = coastCells(land);
  const locked = region ? !region.unlocked : false;
  const theme = regionTheme(island.key);
  const title = `${t(`region.${island.key}`)}${t("map.isleSuffix")}`;
  const remaining = region ? Math.max(0, region.unlockAtConquered - conqueredCount) : 0;
  const { building } = island;

  return (
    <div ref={sceneRef} className="flex flex-col items-center gap-2">
      <IslandTitle emoji={theme.emoji} label={title} accent={theme.accent} />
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
              backgroundImage: `url("${island.tilemapUrl}")`,
              backgroundPosition: `${-(c.tile % 9) * TILE}px ${-Math.floor(c.tile / 9) * TILE}px`,
            }}
          />
        ))}
        <img
          src={shadowUrl}
          alt=""
          width={128}
          height={128}
          className="pixelated pointer-events-none absolute"
          style={{ left: building.x - 64, top: building.y - 76, opacity: 0.35, zIndex: building.y - 2 }}
        />
        {island.sheetDecos.map((d, i) => (
          <SheetSprite key={`sd-${i}`} deco={d} />
        ))}
        {island.staticDecos.map((d, i) => (
          <StaticSprite key={`st-${i}`} deco={d} />
        ))}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute"
          style={{ left: building.x - building.w / 2, top: building.y - building.h, zIndex: building.y }}
        >
          <img src={building.url} alt="" width={building.w} height={building.h} className="pixelated" />
        </motion.div>
        {!locked &&
          region &&
          region.nodes.map((node, i) => {
            const slot = island.habitatSlots[i];
            if (!slot) return null;
            return (
              <HabitatMarker
                key={node.phoneme.id}
                x={slot.x}
                y={slot.y}
                labelX={slot.labelX}
                labelY={slot.labelY}
                ipa={node.phoneme.symbol}
                captured={node.state === "captured"}
                highlighted={node.phoneme.id === ftueHighlightPhonemeId}
                onClick={() => onEnter(node.phoneme.id)}
              />
            );
          })}
        {locked && <CloudOverlay w={size.w} h={size.h} />}
        {locked && <UnlockBanner remaining={remaining} />}
      </div>
    </div>
  );
}
