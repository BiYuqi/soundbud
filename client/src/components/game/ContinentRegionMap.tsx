import { useMemo } from "react";
import { TileGrid, TD, DEFAULT_SCALE, FogReveal, type TileCell } from "../../pixel";
import { ShrineNode } from "./ShrineNode";
import { useT } from "../../i18n/I18nContext";
import type { MapRegion } from "../../hooks/useContinentMap";

export interface ContinentRegionMapProps {
  region: MapRegion;
  accent: string;
  onEnter: (phonemeId: number) => void;
}

const CELL = 16 * DEFAULT_SCALE;
/** 节点间隔(单位:tile 格),留出空地给路径连线穿过,避免节点贴脸拼成一坨。 */
const STEP = 2;

/** 简单确定性哈希,给地板撒装饰 tile 用(避免每次渲染随机跳动)。 */
function hash(x: number, y: number): number {
  return (x * 31 + y * 17) % 7;
}

/** 节点逻辑坐标(0-based) → 地形网格坐标(含边框偏移)。 */
function terrainCoord(logical: number): number {
  return 1 + logical * STEP;
}

function terrainSize(count: number): number {
  return count <= 0 ? 3 : (count - 1) * STEP + 1 + 2;
}

function buildTerrain(region: MapRegion): TileCell[][] {
  const cols = terrainSize(region.cols);
  const rows = terrainSize(region.rows);
  const tiles: TileCell[][] = [];

  for (let y = 0; y < rows; y++) {
    const row: TileCell[] = [];
    for (let x = 0; x < cols; x++) {
      const isBorder = x === 0 || y === 0 || x === cols - 1 || y === rows - 1;
      if (isBorder) {
        row.push(TD.wallBrick);
        continue;
      }
      const h = hash(x, y);
      if (region.key === "fricative_desert") {
        row.push(TD.sand[h % TD.sand.length]);
      } else if (region.key === "plosive_volcano") {
        row.push(h === 0 ? TD.lavaArch : TD.floor);
      } else if (h === 0) {
        row.push(TD.floorDebrisA);
      } else if (h === 1) {
        row.push(TD.floorSpeckled);
      } else {
        row.push(TD.floor);
      }
    }
    tiles.push(row);
  }
  return tiles;
}

/** 单区域的 tile 地图场景 + 神庙节点 + 路径连线。 */
export function ContinentRegionMap({ region, accent, onEnter }: ContinentRegionMapProps) {
  const t = useT();
  const tiles = useMemo(() => buildTerrain(region), [region]);

  const width = terrainSize(region.cols) * CELL;
  const height = terrainSize(region.rows) * CELL;

  const points = region.nodes.map((n) => ({
    x: (terrainCoord(n.col) + 0.5) * CELL,
    y: (terrainCoord(n.row) + 0.5) * CELL,
  }));

  if (region.nodes.length === 0) {
    return (
      <div className="flex items-center justify-center py-16 text-stone-400">{t("map.empty")}</div>
    );
  }

  return (
    <FogReveal revealed={region.unlocked}>
      <div className="relative overflow-auto" style={{ width: "100%" }}>
        <div className="relative" style={{ width, height }}>
          <TileGrid tiles={tiles} scale={DEFAULT_SCALE} />
          {points.length > 1 && (
            <svg
              className="pointer-events-none absolute inset-0"
              width={width}
              height={height}
              style={{ zIndex: 1 }}
            >
              <polyline
                points={points.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none"
                stroke={accent}
                strokeWidth={4}
                strokeDasharray="2 8"
                strokeLinecap="round"
                opacity={0.8}
              />
            </svg>
          )}
          <div className="absolute inset-0" style={{ zIndex: 2 }}>
            {region.nodes.map((node) => (
              <ShrineNode
                key={node.phoneme.id}
                node={node}
                accent={accent}
                cell={CELL}
                x={terrainCoord(node.col) * CELL}
                y={terrainCoord(node.row) * CELL}
                onEnter={onEnter}
              />
            ))}
          </div>
        </div>
      </div>
    </FogReveal>
  );
}
