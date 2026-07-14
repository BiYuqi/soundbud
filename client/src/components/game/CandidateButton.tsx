// 候选牌按钮 —— 从 encounter.tsx 提取(S14),供遭遇页 + 海盗湾战斗页共用。
// 视觉构成:丛林掩体(8 帧循环动画)+ 中心怪物精灵(可选,无精灵信息时只留掩体空镜)+
// 底部刻字牌显示 IPA 符号,答错时可挂 ShakeBox 抖动反馈。
import { MonsterSprite } from "./MonsterSprite";
import { ShakeBox } from "../../pixel/motion";

import bushUrl from "../../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Bushes/Bushe1.png";
import carvedUrl from "../../assets/pixel/Tiny Swords/UI/Banners/Carved_3Slides.png";

// Bushe1.png 是 1024×128 的 8 帧动画表(每帧 128×128),须按帧动画渲染,
// 不能当整张静态图用 cover 铺(会把 8 帧横条硬塞进方块,画面错位)。
const BUSH_FRAME = 128;
const BUSH_SCALE_DEFAULT = 1.4;
// 怪物贴图在掩体上方的固定上抬偏移,原是按 BUSH_SCALE_DEFAULT 下的显示尺寸标定的比例(30/179.2),
// 传入更小 scale(如 S14 战斗页)时按同比例缩放,避免怪物"飘"在掩体外或陷进掩体里。
const BUSH_MONSTER_LIFT_RATIO = 30 / (BUSH_FRAME * BUSH_SCALE_DEFAULT);

export interface CandidateItem {
  phonemeId: number;
  symbol: string;
  monsterSprite: string | null;
}

export interface CandidateButtonProps {
  candidate: CandidateItem;
  disabled: boolean;
  shakeToken: number | null;
  onPick: (id: number) => void;
  /** 掩体缩放倍数,默认 1.4(遭遇页原尺寸)。S14 战斗页移动端一屏预算紧张,传更小值压缩候选卡尺寸。 */
  scale?: number;
}

// 刻字牌(IPA 符号底板)原尺寸,按 BUSH_SCALE_DEFAULT 标定。它是固定尺寸图片,不会随 bush 的
// `scale` 自动变化——S14fix R3 之前只缩小了 bush,牌子没跟着缩,导致 scale 降到 ~0.86 以下时
// 牌子(110px 宽)反而成了按钮宽度的瓶颈,继续调小 scale 也压不小按钮宽度。这里让牌子也按同一个
// `scale`(相对默认值等比)缩放,遭遇页不传 scale 时 plateScale=1,牌子尺寸和原来完全一致。
const PLATE_WIDTH_DEFAULT = 110;
const PLATE_HEIGHT_DEFAULT = 36;
const PLATE_FONT_DEFAULT = 20;
const PLATE_TOP_DEFAULT = 7;

export function CandidateButton({ candidate, disabled, shakeToken, onPick, scale = BUSH_SCALE_DEFAULT }: CandidateButtonProps) {
  const bushDisplay = BUSH_FRAME * scale;
  const monsterLift = Math.round(bushDisplay * BUSH_MONSTER_LIFT_RATIO);
  // 牌子缩放下限 0.6(对应约 12px 字号)——低于这个字号 IPA 符号在小孩的手机屏幕上会看不清,
  // 就算 bush 缩得更小(战斗页移动端压高度需要),牌子也不再跟着继续缩小。
  const plateScale = Math.max(scale / BUSH_SCALE_DEFAULT, 0.6);
  const plateWidth = Math.round(PLATE_WIDTH_DEFAULT * plateScale);
  const plateHeight = Math.round(PLATE_HEIGHT_DEFAULT * plateScale);
  const plateFontSize = Math.round(PLATE_FONT_DEFAULT * plateScale * 10) / 10;
  const plateTop = Math.round(PLATE_TOP_DEFAULT * plateScale);
  // 按钮自身的内边距/内部纵向间距原是固定 8px(p-2/gap-2),遭遇页(plateScale=1)保持不变;
  // 战斗页 plateScale<1 时按比例收紧,给移动端一屏预算省一点(下限 4px,不至于挤没缝隙)。
  const buttonPad = Math.max(Math.round(8 * plateScale), 4);
  const buttonGap = Math.max(Math.round(8 * plateScale), 4);
  const inner = (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onPick(candidate.phonemeId)}
      className="relative flex flex-col items-center border-0 bg-transparent disabled:opacity-60"
      style={{ padding: buttonPad, gap: buttonGap }}
    >
      <div className="relative shrink-0 overflow-hidden" style={{ width: bushDisplay, height: bushDisplay }}>
        <div
          className="pixelated absolute left-0 top-0"
          style={{
            width: BUSH_FRAME,
            height: BUSH_FRAME,
            backgroundImage: `url("${bushUrl}")`,
            animation: "ts-slide-1024 1.6s steps(8) infinite",
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center" style={{ transform: `translateY(-${monsterLift}px)` }}>
          <MonsterSprite spriteKey={candidate.monsterSprite} size={bushDisplay * 0.72} />
        </div>
      </div>
      <div className="relative" style={{ width: plateWidth, height: plateHeight }}>
        <img src={carvedUrl} alt="" width={plateWidth} height={plateHeight} className="pixelated absolute inset-0" />
        <span
          className="absolute inset-x-0 text-center font-mono font-bold"
          style={{ top: plateTop, fontSize: plateFontSize, color: "#6f6046" }}
        >
          {candidate.symbol}
        </span>
      </div>
    </button>
  );

  return shakeToken != null ? <ShakeBox shakeKey={shakeToken}>{inner}</ShakeBox> : inner;
}
