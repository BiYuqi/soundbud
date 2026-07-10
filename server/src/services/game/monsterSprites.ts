// =====================================================================
// 48 发音怪 —— Tiny Swords 家族化素材映射（S2 定案，见 docs/game-design.md §8）。
//
// key 格式："<pack>:<unit>:<color>[:<accessory>]"
//   pack:  old = Tiny Swords（老包，CC0，client/src/assets/pixel/Tiny Swords/）
//          new = Tiny Swords (Free Pack)（新包，禁转售，.../Tiny Swords (Free Pack)/）
//   unit:  体型，同一发音家族（Phoneme.subtype）共用一个体型
//   color: old 包 4 色（blue/purple/red/yellow）；new 包 5 色（black/blue/purple/red/yellow）
//   accessory: 家族内颜色不够时的配件/姿态位（如 shoot/attack/heal/guard/held-item），
//              同时也是「双胞胎」区分位——同体型同色，仅靠 accessory 一处细节不同。
//
// 家族 → 体型分配：
//   nasal(3)        → old:torch    (Troops/Torch)
//   approximant(4)  → old:barrel   (Troops/Barrel)          glide+liquid 合并为「半元音」
//   long vowel(5)   → old:tnt      (Troops/TNT，含中性 neutral:dynamite 附件补第 5 只)
//   short vowel(7)  → new:archer
//   plosive(6)      → new:lancer
//   fricative(9)    → new:monk
//   affricate(6)    → new:warrior
//   diphthong(8)    → new:pawn     (Pawn 持物变体最丰富，覆盖溢出个体)
//
// 双胞胎（最小对立对，MINIMAL_PAIRS）：均取自同一家族内的经典对立对（清浊辅音对 +
// 两组短元音对），因此天然满足「同体型同色」，仅用 accessory 标出成对中的一只。
// =====================================================================

export const MONSTER_SPRITES: Record<string, string> = {
  // --- 长元音（old:tnt，5 = 4 色 + 1 neutral） ---
  "/iː/": "old:tnt:blue",
  "/ɑː/": "old:tnt:purple",
  "/ɔː/": "old:tnt:red",
  "/uː/": "old:tnt:yellow",
  "/ɜː/": "old:tnt:neutral:dynamite",

  // --- 短元音（new:archer，5 色；e/æ 与 ɒ/ʌ 为双胞胎对，共色靠 shoot 区分） ---
  "/e/": "new:archer:black",
  "/æ/": "new:archer:black:shoot",
  "/ɒ/": "new:archer:blue",
  "/ʌ/": "new:archer:blue:shoot",
  "/ɪ/": "new:archer:purple",
  "/ʊ/": "new:archer:red",
  "/ə/": "new:archer:yellow",

  // --- 双元音（new:pawn，5 色 + 3 持物配件补溢出） ---
  "/eɪ/": "new:pawn:black",
  "/aɪ/": "new:pawn:blue",
  "/ɔɪ/": "new:pawn:purple",
  "/əʊ/": "new:pawn:red",
  "/aʊ/": "new:pawn:yellow",
  "/ɪə/": "new:pawn:black:axe",
  "/eə/": "new:pawn:blue:hammer",
  "/ʊə/": "new:pawn:purple:pickaxe",

  // --- 爆破音（new:lancer，3 对清浊双胞胎，attack 区分浊音） ---
  "/p/": "new:lancer:black",
  "/b/": "new:lancer:black:attack",
  "/t/": "new:lancer:blue",
  "/d/": "new:lancer:blue:attack",
  "/k/": "new:lancer:purple",
  "/g/": "new:lancer:purple:attack",

  // --- 摩擦音（new:monk，4 对清浊双胞胎 + /h/ 单独一色，heal 区分浊音） ---
  "/f/": "new:monk:black",
  "/v/": "new:monk:black:heal",
  "/θ/": "new:monk:blue",
  "/ð/": "new:monk:blue:heal",
  "/s/": "new:monk:purple",
  "/z/": "new:monk:purple:heal",
  "/ʃ/": "new:monk:red",
  "/ʒ/": "new:monk:red:heal",
  "/h/": "new:monk:yellow",

  // --- 塞擦音（new:warrior，tʃ/dʒ 一对双胞胎 guard 区分，其余 4 个各占一色） ---
  "/tʃ/": "new:warrior:black",
  "/dʒ/": "new:warrior:black:guard",
  "/dr/": "new:warrior:blue",
  "/tr/": "new:warrior:purple",
  "/ts/": "new:warrior:red",
  "/dz/": "new:warrior:yellow",

  // --- 鼻音（old:torch，3 色，无双胞胎） ---
  "/m/": "old:torch:blue",
  "/n/": "old:torch:purple",
  "/ŋ/": "old:torch:red",

  // --- 半元音 glide+liquid（old:barrel，4 色，无双胞胎） ---
  "/l/": "old:barrel:blue",
  "/r/": "old:barrel:purple",
  "/j/": "old:barrel:red",
  "/w/": "old:barrel:yellow",
};

/** 双胞胎（最小对立对）：外形 95% 相同，仅 accessory 一处细节不同，S3/S4 靠此做孪生怪。 */
export const MINIMAL_PAIRS: Array<[string, string]> = [
  ["/p/", "/b/"],
  ["/t/", "/d/"],
  ["/k/", "/g/"],
  ["/f/", "/v/"],
  ["/s/", "/z/"],
  ["/θ/", "/ð/"],
  ["/ʃ/", "/ʒ/"],
  ["/tʃ/", "/dʒ/"],
  ["/e/", "/æ/"],
  ["/ɒ/", "/ʌ/"],
];
