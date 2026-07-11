// word → sprite 映射表(S5 合成台)—— 8 个 MVP 配方词各配一张 Tiny Swords 实物贴图。
// 写法风格照 monsterSpriteAssets.ts:Record<string, WordSpriteAsset>,key = Word.word。
// 帧尺寸/帧数全部用 PIL 逐图核对过(见完工报告),禁止凭猜。
import tree1Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Wood/Trees/Tree1.png";
import cloud1Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Clouds/Clouds_01.png";
import purpleCastleUrl from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Purple Buildings/Castle.png";
import yellowHouse1Url from "../assets/pixel/Tiny Swords (Free Pack)/Buildings/Yellow Buildings/House1.png";
import woodResourceUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Wood/Wood Resource/Wood Resource.png";
import sheepIdleUrl from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Resources/Meat/Sheep/Sheep_Idle.png";
import barrelRedUrl from "../assets/pixel/Tiny Swords/Factions/Goblins/Troops/Barrel/Red/Barrel_Red.png";
import bushe1Url from "../assets/pixel/Tiny Swords (Free Pack)/Terrain/Decorations/Bushes/Bushe1.png";

/** 静态整图(不是精灵表,直接按 displayW/H 缩放渲染)。 */
export interface WordSpriteStatic {
  kind: "static";
  url: string;
  nativeW: number;
  nativeH: number;
  displayW: number;
  displayH: number;
}

/** 精灵表裁第 0 帧,frames>1 时循环播放(steps 动画,复用 IslandScene 的 ts-slide-* keyframes)。 */
export interface WordSpriteSheet {
  kind: "sheet";
  url: string;
  frameW: number;
  frameH: number;
  frames: number;
  dur: number; // 秒
  displayW: number;
  displayH: number;
}

export type WordSpriteAsset = WordSpriteStatic | WordSpriteSheet;

/**
 * key = Word.word。素材来源(PIL 逐图核对尺寸/帧数):
 * - tree:  Tree1.png 1536×256 = 8 帧 192×256(摇摆动画)
 * - cloud: Clouds_01.png 576×256 静态整图,4 等分缩放展示
 * - home:  Purple Buildings/Castle.png 320×256 静态(岛屿自身地标用 Blue Castle,故此处换色避免撞脸)
 * - hut:   Yellow Buildings/House1.png 128×192 静态
 * - wood:  Wood Resource.png 64×64 静态
 * - lamb:  Sheep_Idle.png 768×128 = 6 帧 128×128(idle 动画)
 * - red:   Barrel_Red.png 768×768,首帧 128×128 干净(768/6=128,非 768/4=192——已用 PIL 实测,
 *          不是 monsterSpriteAssets.ts 里"old:barrel:red"沿用的 192,那个假设未必对这张图,
 *          S5 只裁自己核对过的 128,不影响 S3 已有用法)
 * - grass: Bushe1.png 1024×128 = 8 帧 128×128(摇摆动画,代表草丛)
 */
export const WORD_SPRITE_ASSETS: Record<string, WordSpriteAsset> = {
  tree: {
    kind: "sheet",
    url: tree1Url,
    frameW: 192,
    frameH: 256,
    frames: 8,
    dur: 1.9,
    displayW: 84,
    displayH: 112,
  },
  cloud: {
    kind: "static",
    url: cloud1Url,
    nativeW: 576,
    nativeH: 256,
    displayW: 108,
    displayH: 48,
  },
  home: {
    kind: "static",
    url: purpleCastleUrl,
    nativeW: 320,
    nativeH: 256,
    displayW: 96,
    displayH: 77,
  },
  hut: {
    kind: "static",
    url: yellowHouse1Url,
    nativeW: 128,
    nativeH: 192,
    displayW: 64,
    displayH: 96,
  },
  wood: {
    kind: "static",
    url: woodResourceUrl,
    nativeW: 64,
    nativeH: 64,
    displayW: 56,
    displayH: 56,
  },
  lamb: {
    kind: "sheet",
    url: sheepIdleUrl,
    frameW: 128,
    frameH: 128,
    frames: 6,
    dur: 1.4,
    displayW: 64,
    displayH: 64,
  },
  red: {
    kind: "sheet",
    url: barrelRedUrl,
    frameW: 128,
    frameH: 128,
    frames: 1,
    dur: 1,
    displayW: 56,
    displayH: 56,
  },
  grass: {
    kind: "sheet",
    url: bushe1Url,
    frameW: 128,
    frameH: 128,
    frames: 8,
    dur: 1.6,
    displayW: 60,
    displayH: 60,
  },
};

/** 未知 word 时的回退(理论上不会命中,防整页崩溃)。 */
export function resolveWordSprite(word: string): WordSpriteAsset | null {
  return WORD_SPRITE_ASSETS[word] ?? null;
}
