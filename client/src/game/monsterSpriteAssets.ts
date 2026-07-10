// 48 发音怪素材解析(S3)—— 静态帧(frame 0)渲染,对应
// server/src/services/game/monsterSprites.ts 的 "<pack>:<unit>:<color>[:<accessory>]" 编码。
// 每个 key 与后端 MONSTER_SPRITES 的值一一对应;帧尺寸已用 PIL 逐图核对(方形帧,裁 (0,0) 即取首帧)。

export interface MonsterSpriteAsset {
  url: string;
  frame: number;
}

// --- 长元音(old:tnt,192px;/ɜː/ 用独立 Dynamite 贴图,64px) ---
import tntBlue from "../assets/pixel/Tiny Swords/Factions/Goblins/Troops/TNT/Blue/TNT_Blue.png";
import tntPurple from "../assets/pixel/Tiny Swords/Factions/Goblins/Troops/TNT/Purple/TNT_Purple.png";
import tntRed from "../assets/pixel/Tiny Swords/Factions/Goblins/Troops/TNT/Red/TNT_Red.png";
import tntYellow from "../assets/pixel/Tiny Swords/Factions/Goblins/Troops/TNT/Yellow/TNT_Yellow.png";
import tntDynamite from "../assets/pixel/Tiny Swords/Factions/Goblins/Troops/TNT/Dynamite/Dynamite.png";

// --- 短元音(new:archer,192px) ---
import archerBlackIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Black Units/Archer/Archer_Idle.png";
import archerBlackShoot from "../assets/pixel/Tiny Swords (Free Pack)/Units/Black Units/Archer/Archer_Shoot.png";
import archerBlueIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Blue Units/Archer/Archer_Idle.png";
import archerBlueShoot from "../assets/pixel/Tiny Swords (Free Pack)/Units/Blue Units/Archer/Archer_Shoot.png";
import archerPurpleIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Purple Units/Archer/Archer_Idle.png";
import archerRedIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Red Units/Archer/Archer_Idle.png";
import archerYellowIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Yellow Units/Archer/Archer_Idle.png";

// --- 双元音(new:pawn,192px) ---
import pawnBlackIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Black Units/Pawn/Pawn_Idle.png";
import pawnBlueIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Blue Units/Pawn/Pawn_Idle.png";
import pawnPurpleIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Purple Units/Pawn/Pawn_Idle.png";
import pawnRedIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Red Units/Pawn/Pawn_Idle.png";
import pawnYellowIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Yellow Units/Pawn/Pawn_Idle.png";
import pawnBlackAxe from "../assets/pixel/Tiny Swords (Free Pack)/Units/Black Units/Pawn/Pawn_Idle Axe.png";
import pawnBlueHammer from "../assets/pixel/Tiny Swords (Free Pack)/Units/Blue Units/Pawn/Pawn_Idle Hammer.png";
import pawnPurplePickaxe from "../assets/pixel/Tiny Swords (Free Pack)/Units/Purple Units/Pawn/Pawn_Idle Pickaxe.png";

// --- 爆破音(new:lancer,320px) ---
import lancerBlackIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Black Units/Lancer/Lancer_Idle.png";
import lancerBlackAttack from "../assets/pixel/Tiny Swords (Free Pack)/Units/Black Units/Lancer/Lancer_Right_Attack.png";
import lancerBlueIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Blue Units/Lancer/Lancer_Idle.png";
import lancerBlueAttack from "../assets/pixel/Tiny Swords (Free Pack)/Units/Blue Units/Lancer/Lancer_Right_Attack.png";
import lancerPurpleIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Purple Units/Lancer/Lancer_Idle.png";
import lancerPurpleAttack from "../assets/pixel/Tiny Swords (Free Pack)/Units/Purple Units/Lancer/Lancer_Right_Attack.png";

// --- 摩擦音(new:monk,192px) ---
import monkBlackIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Black Units/Monk/Idle.png";
import monkBlackHeal from "../assets/pixel/Tiny Swords (Free Pack)/Units/Black Units/Monk/Heal.png";
import monkBlueIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Blue Units/Monk/Idle.png";
import monkBlueHeal from "../assets/pixel/Tiny Swords (Free Pack)/Units/Blue Units/Monk/Heal.png";
import monkPurpleIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Purple Units/Monk/Idle.png";
import monkPurpleHeal from "../assets/pixel/Tiny Swords (Free Pack)/Units/Purple Units/Monk/Heal.png";
import monkRedIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Red Units/Monk/Idle.png";
import monkRedHeal from "../assets/pixel/Tiny Swords (Free Pack)/Units/Red Units/Monk/Heal.png";
import monkYellowIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Yellow Units/Monk/Idle.png";

// --- 塞擦音(new:warrior,192px) ---
import warriorBlackIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Black Units/Warrior/Warrior_Idle.png";
import warriorBlackGuard from "../assets/pixel/Tiny Swords (Free Pack)/Units/Black Units/Warrior/Warrior_Guard.png";
import warriorBlueIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Blue Units/Warrior/Warrior_Idle.png";
import warriorPurpleIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Purple Units/Warrior/Warrior_Idle.png";
import warriorRedIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Red Units/Warrior/Warrior_Idle.png";
import warriorYellowIdle from "../assets/pixel/Tiny Swords (Free Pack)/Units/Yellow Units/Warrior/Warrior_Idle.png";

// --- 鼻音(old:torch,192px) ---
import torchBlue from "../assets/pixel/Tiny Swords/Factions/Goblins/Troops/Torch/Blue/Torch_Blue.png";
import torchPurple from "../assets/pixel/Tiny Swords/Factions/Goblins/Troops/Torch/Purple/Torch_Purple.png";
import torchRed from "../assets/pixel/Tiny Swords/Factions/Goblins/Troops/Torch/Red/Torch_Red.png";

// --- 半元音(old:barrel,192px) ---
import barrelBlue from "../assets/pixel/Tiny Swords/Factions/Goblins/Troops/Barrel/Blue/Barrel_Blue.png";
import barrelPurple from "../assets/pixel/Tiny Swords/Factions/Goblins/Troops/Barrel/Purple/Barrel_Purple.png";
import barrelRed from "../assets/pixel/Tiny Swords/Factions/Goblins/Troops/Barrel/Red/Barrel_Red.png";
import barrelYellow from "../assets/pixel/Tiny Swords/Factions/Goblins/Troops/Barrel/Yellow/Barrel_Yellow.png";

/** key = Phoneme.monsterSprite 原始字符串,与后端 MONSTER_SPRITES 的值一一对应。 */
export const MONSTER_SPRITE_ASSETS: Record<string, MonsterSpriteAsset> = {
  "old:tnt:blue": { url: tntBlue, frame: 192 },
  "old:tnt:purple": { url: tntPurple, frame: 192 },
  "old:tnt:red": { url: tntRed, frame: 192 },
  "old:tnt:yellow": { url: tntYellow, frame: 192 },
  "old:tnt:neutral:dynamite": { url: tntDynamite, frame: 64 },

  "new:archer:black": { url: archerBlackIdle, frame: 192 },
  "new:archer:black:shoot": { url: archerBlackShoot, frame: 192 },
  "new:archer:blue": { url: archerBlueIdle, frame: 192 },
  "new:archer:blue:shoot": { url: archerBlueShoot, frame: 192 },
  "new:archer:purple": { url: archerPurpleIdle, frame: 192 },
  "new:archer:red": { url: archerRedIdle, frame: 192 },
  "new:archer:yellow": { url: archerYellowIdle, frame: 192 },

  "new:pawn:black": { url: pawnBlackIdle, frame: 192 },
  "new:pawn:blue": { url: pawnBlueIdle, frame: 192 },
  "new:pawn:purple": { url: pawnPurpleIdle, frame: 192 },
  "new:pawn:red": { url: pawnRedIdle, frame: 192 },
  "new:pawn:yellow": { url: pawnYellowIdle, frame: 192 },
  "new:pawn:black:axe": { url: pawnBlackAxe, frame: 192 },
  "new:pawn:blue:hammer": { url: pawnBlueHammer, frame: 192 },
  "new:pawn:purple:pickaxe": { url: pawnPurplePickaxe, frame: 192 },

  "new:lancer:black": { url: lancerBlackIdle, frame: 320 },
  "new:lancer:black:attack": { url: lancerBlackAttack, frame: 320 },
  "new:lancer:blue": { url: lancerBlueIdle, frame: 320 },
  "new:lancer:blue:attack": { url: lancerBlueAttack, frame: 320 },
  "new:lancer:purple": { url: lancerPurpleIdle, frame: 320 },
  "new:lancer:purple:attack": { url: lancerPurpleAttack, frame: 320 },

  "new:monk:black": { url: monkBlackIdle, frame: 192 },
  "new:monk:black:heal": { url: monkBlackHeal, frame: 192 },
  "new:monk:blue": { url: monkBlueIdle, frame: 192 },
  "new:monk:blue:heal": { url: monkBlueHeal, frame: 192 },
  "new:monk:purple": { url: monkPurpleIdle, frame: 192 },
  "new:monk:purple:heal": { url: monkPurpleHeal, frame: 192 },
  "new:monk:red": { url: monkRedIdle, frame: 192 },
  "new:monk:red:heal": { url: monkRedHeal, frame: 192 },
  "new:monk:yellow": { url: monkYellowIdle, frame: 192 },

  "new:warrior:black": { url: warriorBlackIdle, frame: 192 },
  "new:warrior:black:guard": { url: warriorBlackGuard, frame: 192 },
  "new:warrior:blue": { url: warriorBlueIdle, frame: 192 },
  "new:warrior:purple": { url: warriorPurpleIdle, frame: 192 },
  "new:warrior:red": { url: warriorRedIdle, frame: 192 },
  "new:warrior:yellow": { url: warriorYellowIdle, frame: 192 },

  "old:torch:blue": { url: torchBlue, frame: 192 },
  "old:torch:purple": { url: torchPurple, frame: 192 },
  "old:torch:red": { url: torchRed, frame: 192 },

  "old:barrel:blue": { url: barrelBlue, frame: 192 },
  "old:barrel:purple": { url: barrelPurple, frame: 192 },
  "old:barrel:red": { url: barrelRed, frame: 192 },
  "old:barrel:yellow": { url: barrelYellow, frame: 192 },
};

/** 未知/缺失的 monsterSprite 编码时回退到长元音蓝 TNT,避免整页崩溃。 */
export function resolveMonsterSprite(spriteKey: string | null | undefined): MonsterSpriteAsset {
  if (spriteKey && MONSTER_SPRITE_ASSETS[spriteKey]) return MONSTER_SPRITE_ASSETS[spriteKey];
  return MONSTER_SPRITE_ASSETS["old:tnt:blue"];
}
