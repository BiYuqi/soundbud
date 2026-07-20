// S22 —— 从 continent-map.tsx 的 Hud 抽出的共享组件,/base 页新增右上角 HUD 时复用同一张
// 木牌贴图和排版,不再各写一份(见 docs/tasks/s22-home-cottage.md 方向调整)。
import carvedUrl from "../../assets/pixel/Tiny Swords/UI/Banners/Carved_3Slides.png";
import coinUrl from "../../assets/pixel/Tiny Swords (Free Pack)/UI Elements/UI Elements/Icons/Icon_03.png";

export interface GameHudProps {
  nickname: string | null;
  coins: number;
  progressCurrent: number;
  progressTotal: number;
}

export function GameHud({ nickname, coins, progressCurrent, progressTotal }: GameHudProps) {
  const panelW = 180;
  const panelH = 64;
  return (
    <div className="relative" style={{ width: panelW, height: panelH }}>
      <img src={carvedUrl} alt="" width={panelW} height={panelH} className="pixelated absolute inset-0" />
      <div className="absolute inset-0 flex flex-col justify-center gap-1 px-4">
        {nickname && (
          <span className="truncate text-xs font-bold" style={{ color: "#6f6046" }}>
            {nickname}
          </span>
        )}
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-xs font-bold" style={{ color: "#6f6046" }}>
            <img src={coinUrl} alt="" width={14} height={14} className="pixelated" />
            {coins}
          </span>
          <span className="text-xs font-bold" style={{ color: "#6f6046" }}>
            🚩{progressCurrent}/{progressTotal}
          </span>
        </div>
      </div>
    </div>
  );
}
