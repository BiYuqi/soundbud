// TEMP dev preview for S19 19.1b round-1 screenshot review (no auth needed, like /map-sample).
// Remove once the archipelago terrain is signed off and wired permanently into /base.
import { FitStage } from "../components/game/FitStage";
import { LivingWorldArchipelago, LIVING_WORLD_KEYFRAMES } from "../components/game/LivingWorldScene";
import { SCENE_H, SCENE_W } from "../game/living-world-archipelago";

const SEA_COLOR = "#47aba9";

export function LivingWorldPreviewPage() {
  return (
    <div className="h-screen w-screen overflow-hidden" style={{ backgroundColor: SEA_COLOR }}>
      <style>{LIVING_WORLD_KEYFRAMES}</style>
      <FitStage width={SCENE_W} height={SCENE_H} seaColor={SEA_COLOR}>
        <LivingWorldArchipelago />
      </FitStage>
    </div>
  );
}
