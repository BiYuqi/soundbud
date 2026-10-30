// 移植自 server/src/routes/forest.ts(GET /api/forest 内联逻辑)与 services/game/soundBlocks.ts(GET /api/base)。
import type { BaseResponse, ForestResponse } from "../types/api";
import type { SaveV1 } from "../storage/save-schema";
import { audioOf, findPhoneme } from "./catalog";
import { REGIONS } from "./game/regions";
import { heroLevelInfo, heroMaxHp, unlockedSkills } from "./game/hero";

export function getForest(save: SaveV1): ForestResponse {
  const info = heroLevelInfo(save.hero.forestXP);

  // 与原查询一致:已捕获的 UserPhoneme,按行 id(创建顺序)排列。
  const monsters = save.userPhonemes
    .filter((up) => up.isCollected)
    .flatMap((up) => {
      const p = findPhoneme(up.phonemeId);
      if (!p) return [];
      return [
        {
          phonemeId: p.id,
          symbol: p.symbol,
          type: p.type,
          spriteName: p.spriteName,
          spriteEmoji: p.spriteEmoji,
          spriteIntro: p.spriteIntro,
          monsterSprite: p.monsterSprite,
          region: p.region,
          mastery: up.mastery,
          masteryLevel: up.masteryLevel,
          battleCount: up.battleCount,
          soundBlocks: up.soundBlocks,
          tamed: up.tamed,
        },
      ];
    });

  return {
    hero: {
      level: info.level,
      xp: save.hero.forestXP,
      xpIntoLevel: info.xpIntoLevel,
      xpToNextLevel: info.xpToNextLevel,
      maxHp: heroMaxHp(info.level),
      skills: unlockedSkills(info.level).map((s) => ({
        key: s.key,
        name: s.name,
        effect: s.effect,
        description: s.description,
      })),
    },
    materials: save.hero.starEnergy,
    conqueredCount: monsters.length,
    totalMonsters: 48,
    monsters,
    regions: REGIONS.map((r) => ({
      key: r.key,
      order: r.order,
      unlockAtConquered: r.unlockAtConquered,
      unlocked: monsters.length >= r.unlockAtConquered,
    })),
  };
}

/** 有音块余额或已收藏的音标余额(按 phonemeId 升序)。 */
export function getBase(save: SaveV1): BaseResponse {
  const soundBlocks = save.userPhonemes
    .filter((u) => u.soundBlocks > 0 || u.isCollected)
    .sort((a, b) => a.phonemeId - b.phonemeId)
    .flatMap((u) => {
      const p = findPhoneme(u.phonemeId);
      if (!p) return [];
      return [
        {
          phonemeId: p.id,
          symbol: p.symbol,
          soundBlocks: u.soundBlocks,
          audioUrl: audioOf(p.id)[0]?.audioUrl ?? null,
        },
      ];
    });
  return { soundBlocks };
}
