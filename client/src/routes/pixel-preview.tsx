import { useState } from "react";
import {
  Sprite,
  TileGrid,
  TINY_DUNGEON,
  PixelPanel,
  PixelButton,
  PixelBar,
  useFloatingText,
  ShakeBox,
  PopIn,
  FogReveal,
  type TileCell,
} from "../pixel";

// G1 自查页:核对像素风格统一 + 作为 Tiny Dungeon tile 索引参照表(G3+ 按此选 tile)。

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="font-pixel mb-3 text-xl text-land-700">{title}</h2>
      {children}
    </section>
  );
}

/** 全部 132 张 tile,标注索引,供后续按图选 tile。 */
function TileAtlas() {
  const total = TINY_DUNGEON.cols * TINY_DUNGEON.rows;
  return (
    <div className="flex flex-wrap gap-2">
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className="flex flex-col items-center">
          <div className="pixel-border bg-land-200" style={{ ["--pb" as string]: "#6b4423" }}>
            <Sprite sheet={TINY_DUNGEON} index={i} scale={2} />
          </div>
          <span className="mt-0.5 text-[10px] text-stone-400">{i}</span>
        </div>
      ))}
    </div>
  );
}

/** 一小块示例场景(证明 TileGrid 可拼图)。 */
function SampleScene() {
  const F = 0; // 地块(临时索引)
  const W = 1; // 墙(临时索引)
  const tiles: TileCell[][] = [
    [W, W, W, W, W, W],
    [W, F, F, F, F, W],
    [W, F, F, F, F, W],
    [W, F, F, F, F, W],
    [W, W, W, W, W, W],
  ];
  return (
    <TileGrid
      tiles={tiles}
      scale={3}
      renderOverlay={(x, y) =>
        x === 3 && y === 2 ? (
          <div className="absolute inset-0 grid place-items-center">
            <Sprite sheet={TINY_DUNGEON} index={26} scale={3} alt="示例角色" />
          </div>
        ) : null
      }
    />
  );
}

export function PixelPreviewPage() {
  const { push, Layer } = useFloatingText();
  const [shake, setShake] = useState(0);
  const [popKey, setPopKey] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [hp, setHp] = useState(80);

  return (
    <div className="min-h-dvh bg-land-50 p-6">
      <h1 className="font-pixel mb-1 text-3xl text-land-700">像素底座预览 · G1</h1>
      <p className="mb-8 text-sm text-stone-400">Kenney Tiny Dungeon + UI Pack · CC0 · 16px · DOM 精灵图(无 canvas)</p>

      <Section title="① Pixel UI 组件">
        <div className="flex flex-wrap items-start gap-6">
          <PixelPanel tone="parchment">
            <p className="font-pixel mb-2">羊皮纸面板</p>
            <p className="text-sm">神庙学习 / 对话框用</p>
          </PixelPanel>
          <PixelPanel tone="stone">石板面板</PixelPanel>
          <PixelPanel tone="wood">木牌面板</PixelPanel>
          <div className="flex flex-col gap-3">
            <PixelButton variant="primary">开始冒险</PixelButton>
            <PixelButton variant="danger">攻击!</PixelButton>
            <PixelButton variant="gold">领取奖励</PixelButton>
            <PixelButton variant="stone" disabled>已锁定</PixelButton>
          </div>
        </div>
      </Section>

      <Section title="② 血条 / 经验 / 材料条">
        <div className="max-w-sm space-y-3">
          <PixelBar value={hp} max={100} kind="hp" showLabel height={20} />
          <PixelBar value={45} max={100} kind="xp" showLabel height={20} />
          <PixelBar value={30} max={50} kind="crystal" showLabel height={20} />
          <div className="flex gap-2">
            <PixelButton variant="danger" onClick={() => setHp((h) => Math.max(0, h - 15))}>-15 HP</PixelButton>
            <PixelButton variant="primary" onClick={() => setHp((h) => Math.min(100, h + 15))}>+15 HP</PixelButton>
          </div>
        </div>
      </Section>

      <Section title="③ 动效基建(战斗复用)">
        <div className="flex flex-wrap gap-8">
          <div className="relative">
            <ShakeBox shakeKey={shake}>
              <PixelPanel tone="stone" className="grid h-28 w-28 place-items-center">
                <Sprite sheet={TINY_DUNGEON} index={98} scale={3} alt="发音怪示例" />
              </PixelPanel>
            </ShakeBox>
            <Layer />
            <div className="mt-2 flex gap-2">
              <PixelButton variant="danger" onClick={() => { setShake((s) => s + 1); push("-12"); }}>命中</PixelButton>
              <PixelButton variant="gold" onClick={() => { setShake((s) => s + 1); push("暴击 -30!", { crit: true }); }}>暴击</PixelButton>
            </div>
          </div>

          <div>
            <PopIn key={popKey}>
              <PixelPanel tone="wood" className="grid h-28 w-28 place-items-center">
                <Sprite sheet={TINY_DUNGEON} index={30} scale={3} alt="登场示例" />
              </PixelPanel>
            </PopIn>
            <PixelButton className="mt-2" onClick={() => setPopKey((k) => k + 1)}>重新登场</PixelButton>
          </div>

          <div>
            <FogReveal revealed={revealed} className="pixel-border" >
              <div style={{ ["--pb" as string]: "#292d38" }}>
                <SampleScene />
              </div>
            </FogReveal>
            <PixelButton variant="primary" className="mt-2" onClick={() => setRevealed((r) => !r)}>
              {revealed ? "重新盖雾" : "揭开迷雾"}
            </PixelButton>
          </div>
        </div>
      </Section>

      <Section title="④ 示例场景(TileGrid)">
        <SampleScene />
      </Section>

      <Section title="⑤ Tiny Dungeon Tile 索引参照表(132)">
        <p className="mb-2 text-sm text-stone-400">G3 地图 / G4 神庙 / G5 怪物按此表选 tile 索引,回填 tiles.ts。</p>
        <TileAtlas />
      </Section>
    </div>
  );
}
