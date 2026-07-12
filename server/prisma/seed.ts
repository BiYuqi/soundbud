import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { regionForSubtype } from "../src/services/game/regions.js";
import { MONSTER_SPRITES } from "../src/services/game/monsterSprites.js";
import "dotenv/config";

const prisma = new PrismaClient({
  adapter: new PrismaLibSql({
    url: process.env["DATABASE_URL"] ?? "file:./dev.db",
  }),
});

interface SpriteInfo {
  name: string;
  emoji: string;
  intro: string;
}

interface PhonemeSeed {
  symbol: string;
  type: string;
  subtype: string;
  description: string;
  difficulty: number;
  sortOrder: number;
  tips: string;
  sprite: SpriteInfo;
  mouthShapes: { imageUrl: string; view: string; description: string }[];
  words: { word: string; meaning: string; image: string; phonetic: string; audio: string; position: number }[];
}

interface StoreItemSeed {
  key: string;
  name: string;
  type: string;
  price: number;
  forestLevel: number;
}

const phonemes: PhonemeSeed[] = [
  {
    symbol: "/iː/",
    type: "vowel",
    subtype: "long",
    description: "长元音 [i:] — 舌尖抵下齿，舌前部向硬腭抬起，嘴唇向两侧拉开",
    difficulty: 1,
    sortOrder: 1,
    sprite: { name: "长音兔", emoji: "1f430", intro: "声音很长很长，像唱歌一样" },
    tips: JSON.stringify([
      "嘴角向两侧展开，呈微笑状",
      "舌前部抬高靠近上颚",
      "声音拉长，肌肉保持紧张",
      "类似中文「衣」但更长更紧",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/iː.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "bee", meaning: "蜜蜂", image: "🐝", phonetic: "/biː/", audio: "/assets/audio/words/bee.aac", position: 1 },
      { word: "read", meaning: "阅读", image: "📖", phonetic: "/riːd/", audio: "/assets/audio/words/read.aac", position: 2 },
      { word: "we", meaning: "我们", image: "👥", phonetic: "/wiː/", audio: "/assets/audio/words/we.aac", position: 1 },
    ],
  },
  {
    symbol: "/ɪ/",
    type: "vowel",
    subtype: "short",
    description: "短元音 [ɪ] — 舌位比 /iː/ 略低，口腔肌肉放松，发音短促",
    difficulty: 1,
    sortOrder: 2,
    sprite: { name: "跳跳鱼", emoji: "1f41f", intro: "短促有力，轻轻一跳" },
    tips: JSON.stringify([
      "口腔比 /iː/ 更放松",
      "舌位略低于 /iː/",
      "发音短促有力",
      "类似中文「一」但更短更松",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/ɪ.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "fish", meaning: "鱼", image: "🐟", phonetic: "/fɪʃ/", audio: "/assets/audio/words/fish.aac", position: 1 },
      { word: "little", meaning: "小的", image: "🤏", phonetic: "/ˈlɪt.əl/", audio: "/assets/audio/words/little.aac", position: 1 },
      { word: "sit", meaning: "坐", image: "🪑", phonetic: "/sɪt/", audio: "/assets/audio/words/sit.aac", position: 1 },
    ],
  },
  {
    symbol: "/e/",
    type: "vowel",
    subtype: "short",
    description: "短元音 [e] — 舌尖抵下齿，舌前部稍抬起，开口中等",
    difficulty: 1,
    sortOrder: 3,
    sprite: { name: "蛋壳鸡", emoji: "1f95a", intro: "嘴巴微张，不大不小刚刚好" },
    tips: JSON.stringify([
      "舌尖抵住下齿",
      "舌前部微微抬起",
      "开口度适中，不要太大",
      "类似中文「诶」但更短",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/e.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "bed", meaning: "床", image: "🛏️", phonetic: "/bed/", audio: "/assets/audio/words/bed.aac", position: 1 },
      { word: "egg", meaning: "鸡蛋", image: "🥚", phonetic: "/eɡ/", audio: "/assets/audio/words/egg.aac", position: 0 },
      { word: "red", meaning: "红色", image: "🔴", phonetic: "/red/", audio: "/assets/audio/words/red.aac", position: 1 },
    ],
  },
  {
    symbol: "/æ/",
    type: "vowel",
    subtype: "short",
    description: "短元音 [æ] — 舌尖抵下齿，舌前部压低，开口较大",
    difficulty: 2,
    sortOrder: 4,
    sprite: { name: "大嘴羊", emoji: "1f411", intro: "嘴巴张得大大的，超大声" },
    tips: JSON.stringify([
      "嘴巴张大，上下齿间约两指宽",
      "舌尖抵下齿，舌前部压低",
      "嘴角向两侧拉开",
      "类似中文「安」的前半部分但开口更大",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/æ.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "ant", meaning: "蚂蚁", image: "🐜", phonetic: "/ænt/", audio: "/assets/audio/words/ant.aac", position: 0 },
      { word: "lamb", meaning: "羊羔", image: "🐑", phonetic: "/læm/", audio: "/assets/audio/words/lamb.aac", position: 1 },
      { word: "mass", meaning: "大量", image: "📦", phonetic: "/mæs/", audio: "/assets/audio/words/mass.aac", position: 1 },
    ],
  },
  {
    symbol: "/ʌ/",
    type: "vowel",
    subtype: "short",
    description: "短元音 [ʌ] — 舌中部抬起，舌尖轻触下齿，口腔自然张开",
    difficulty: 2,
    sortOrder: 5,
    sprite: { name: "小太阳", emoji: "2600-fe0f", intro: "温暖又短促，充满活力" },
    tips: JSON.stringify([
      "口腔自然张开，放松",
      "舌中部微微抬起",
      "发音短促",
      "类似中文「啊」但更短更靠后",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/ʌ.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "bus", meaning: "公交车", image: "🚌", phonetic: "/bʌs/", audio: "/assets/audio/words/bus.aac", position: 1 },
      { word: "cup", meaning: "杯子", image: "☕", phonetic: "/kʌp/", audio: "/assets/audio/words/cup.aac", position: 1 },
      { word: "sun", meaning: "太阳", image: "☀️", phonetic: "/sʌn/", audio: "/assets/audio/words/sun.aac", position: 1 },
    ],
  },
  {
    symbol: "/ɑː/",
    type: "vowel",
    subtype: "long",
    description: "长元音 [ɑː] — 嘴巴张大，舌身压低后缩，发音拉长",
    difficulty: 2,
    sortOrder: 6,
    sprite: { name: "长啸鲨", emoji: "1f988", intro: "张大嘴巴，声音拉得长长的" },
    tips: JSON.stringify([
      "嘴巴充分张大",
      "舌身后缩，舌后部压低",
      "声音拉长，从喉咙深处发出",
      "类似医生检查喉咙时的「啊」",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/ɑː.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "father", meaning: "爸爸", image: "👨", phonetic: "/ˈfɑː.ðər/", audio: "/assets/audio/words/father.aac", position: 1 },
      { word: "mark", meaning: "标记", image: "✏️", phonetic: "/mɑːk/", audio: "/assets/audio/words/mark.aac", position: 2 },
      { word: "shark", meaning: "鲨鱼", image: "🦈", phonetic: "/ʃɑːk/", audio: "/assets/audio/words/shark.aac", position: 2 },
    ],
  },
  {
    symbol: "/ɒ/",
    type: "vowel",
    subtype: "short",
    description: "短元音 [ɒ] — 嘴巴张大，舌后部压低，双唇收圆",
    difficulty: 2,
    sortOrder: 7,
    sprite: { name: "圆嘴猫头鹰", emoji: "1f989", intro: "嘴巴圆圆短短的，好可爱" },
    tips: JSON.stringify([
      "嘴巴张大，双唇略收圆",
      "舌后部压低并后缩",
      "发音短促",
      "类似中文「哦」但开口更大",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/ɒ.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "box", meaning: "盒子", image: "📦", phonetic: "/bɒks/", audio: "/assets/audio/words/box.aac", position: 1 },
      { word: "dog", meaning: "狗", image: "🐕", phonetic: "/dɒɡ/", audio: "/assets/audio/words/dog.aac", position: 1 },
      { word: "stop", meaning: "停止", image: "🛑", phonetic: "/stɒp/", audio: "/assets/audio/words/stop.aac", position: 2 },
    ],
  },
  {
    symbol: "/ɔː/",
    type: "vowel",
    subtype: "long",
    description: "长元音 [ɔː] — 双唇收圆突出，舌后部抬起，发音拉长",
    difficulty: 2,
    sortOrder: 8,
    sprite: { name: "高音鹰", emoji: "1f985", intro: "嘴唇圆圆突出，声音高昂" },
    tips: JSON.stringify([
      "双唇收圆并向前突出",
      "舌后部向软腭抬起",
      "声音拉长",
      "类似中文「哦」但更长，嘴唇更圆更突出",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/ɔː.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "board", meaning: "板子", image: "🪧", phonetic: "/bɔːd/", audio: "/assets/audio/words/board.aac", position: 2 },
      { word: "caught", meaning: "抓住", image: "🤚", phonetic: "/kɔːt/", audio: "/assets/audio/words/caught.aac", position: 2 },
      { word: "walk", meaning: "走路", image: "🚶", phonetic: "/wɔːk/", audio: "/assets/audio/words/walk.aac", position: 1 },
    ],
  },
  {
    symbol: "/ʊ/",
    type: "vowel",
    subtype: "short",
    description: "短元音 [ʊ] — 双唇收圆微突，舌后部抬起，发音短促",
    difficulty: 2,
    sortOrder: 9,
    sprite: { name: "短尾狐", emoji: "1f98a", intro: "短短的轻轻的，像小狐狸的尾巴" },
    tips: JSON.stringify([
      "双唇收圆，微微突出",
      "舌后部向软腭抬起",
      "发音短促，肌肉放松",
      "类似中文「屋」但更短更松",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/ʊ.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "book", meaning: "书", image: "📖", phonetic: "/bʊk/", audio: "/assets/audio/words/book.aac", position: 1 },
      { word: "full", meaning: "满的", image: "🈵", phonetic: "/fʊl/", audio: "/assets/audio/words/full.aac", position: 1 },
      { word: "good", meaning: "好的", image: "👍", phonetic: "/ɡʊd/", audio: "/assets/audio/words/good.aac", position: 2 },
    ],
  },
  {
    symbol: "/uː/",
    type: "vowel",
    subtype: "long",
    description: "长元音 [uː] — 双唇收圆突出，舌后部抬高，发音拉长",
    difficulty: 1,
    sortOrder: 10,
    sprite: { name: "长笛熊", emoji: "1f43b", intro: "嘴唇突出声音拉长，像在吹笛子" },
    tips: JSON.stringify([
      "双唇收圆并充分突出",
      "舌后部向软腭充分抬起",
      "声音拉长，肌肉紧张",
      "类似中文「乌」但更长更紧，嘴唇更突出",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/uː.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "cool", meaning: "酷", image: "😎", phonetic: "/kuːl/", audio: "/assets/audio/words/cool.aac", position: 1 },
      { word: "rude", meaning: "粗鲁", image: "😤", phonetic: "/ruːd/", audio: "/assets/audio/words/rude.aac", position: 1 },
      { word: "tooth", meaning: "牙齿", image: "🦷", phonetic: "/tuːθ/", audio: "/assets/audio/words/tooth.aac", position: 2 },
    ],
  },
  {
    symbol: "/ɜː/",
    type: "vowel",
    subtype: "long",
    description: "长元音 [ɜː] — 舌中部抬起，嘴唇自然放松，发音拉长",
    difficulty: 3,
    sortOrder: 11,
    sprite: { name: "中音雀", emoji: "1f424", intro: "舌在中央，声音平稳悠长" },
    tips: JSON.stringify([
      "嘴唇自然放松，不圆不扁",
      "舌中部抬起至口腔中部",
      "声音拉长",
      "类似中文「饿」但舌位更高",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/ɜː.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "bird", meaning: "鸟", image: "🐦", phonetic: "/bɜːd/", audio: "/assets/audio/words/bird.aac", position: 2 },
      { word: "word", meaning: "单词", image: "📝", phonetic: "/wɜːd/", audio: "/assets/audio/words/word.aac", position: 2 },
      { word: "work", meaning: "工作", image: "💼", phonetic: "/wɜːk/", audio: "/assets/audio/words/work.aac", position: 2 },
    ],
  },
  {
    symbol: "/ə/",
    type: "vowel",
    subtype: "short",
    description: "短元音 [ə] — 最放松的中央元音，舌头平放，嘴唇自然",
    difficulty: 1,
    sortOrder: 12,
    sprite: { name: "懒懒龟", emoji: "1f422", intro: "最放松最省力的发音，躺平了" },
    tips: JSON.stringify([
      "整个口腔最放松的状态",
      "舌头自然平放在口腔底部",
      "嘴唇自然微张",
      "发音极短极轻",
      "类似中文「了」中的 e",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/ə.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "actor", meaning: "演员", image: "🎭", phonetic: "/ˈæk.tər/", audio: "/assets/audio/words/actor.aac", position: 4 },
      { word: "center", meaning: "中心", image: "🎯", phonetic: "/ˈsen.tər/", audio: "/assets/audio/words/center.aac", position: 4 },
      { word: "panda", meaning: "熊猫", image: "🐼", phonetic: "/ˈpæn.də/", audio: "/assets/audio/words/panda.aac", position: 4 },
    ],
  },
  {
    symbol: "/eɪ/",
    type: "vowel",
    subtype: "diphthong",
    description: "双元音 [eɪ] — 从 /e/ 滑向 /ɪ/，类似字母 A 的发音",
    difficulty: 2,
    sortOrder: 13,
    sprite: { name: "滑音蛇", emoji: "1f40d", intro: "从开到合，滑过去咯" },
    tips: JSON.stringify([
      "从 /e/ 的位置开始",
      "平滑滑向 /ɪ/ 的位置",
      "前长后短，前重后轻",
      "类似中文「诶」拉长后收尾",
      "嘴巴从开到合",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/eɪ.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "hate", meaning: "讨厌", image: "😠", phonetic: "/heɪt/", audio: "/assets/audio/words/hate.aac", position: 1 },
      { word: "late", meaning: "迟到", image: "⏰", phonetic: "/leɪt/", audio: "/assets/audio/words/late.aac", position: 1 },
      { word: "wait", meaning: "等待", image: "⏳", phonetic: "/weɪt/", audio: "/assets/audio/words/wait.aac", position: 1 },
    ],
  },
  {
    symbol: "/aɪ/",
    type: "vowel",
    subtype: "diphthong",
    description: "双元音 [aɪ] — 从 /a/ 滑向 /ɪ/，类似字母 I 的发音",
    difficulty: 2,
    sortOrder: 14,
    sprite: { name: "大嘴虎", emoji: "1f405", intro: "嘴巴从大到小，嗷呜" },
    tips: JSON.stringify([
      "从张大嘴的 /a/ 开始",
      "平滑滑向 /ɪ/",
      "嘴巴从大到小",
      "类似中文「爱」但起始位置更开",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/aɪ.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "my", meaning: "我的", image: "🙋", phonetic: "/maɪ/", audio: "/assets/audio/words/my.aac", position: 1 },
      { word: "why", meaning: "为什么", image: "❓", phonetic: "/waɪ/", audio: "/assets/audio/words/why.aac", position: 2 },
      { word: "write", meaning: "写", image: "✍️", phonetic: "/raɪt/", audio: "/assets/audio/words/write.aac", position: 2 },
    ],
  },
  {
    symbol: "/ɔɪ/",
    type: "vowel",
    subtype: "diphthong",
    description: "双元音 [ɔɪ] — 从 /ɔ/ 滑向 /ɪ/，嘴唇从圆到扁",
    difficulty: 3,
    sortOrder: 15,
    sprite: { name: "泡泡海豚", emoji: "1f42c", intro: "从圆到扁，像吐泡泡" },
    tips: JSON.stringify([
      "从 /ɔ/ 的位置开始（圆唇）",
      "滑向 /ɪ/（展唇）",
      "嘴唇从圆到扁",
      "类似中文「奥伊」连读",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/ɔɪ.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "noise", meaning: "噪音", image: "📢", phonetic: "/nɔɪz/", audio: "/assets/audio/words/noise.aac", position: 0 },
      { word: "oil", meaning: "油", image: "🛢️", phonetic: "/ɔɪl/", audio: "/assets/audio/words/oil.aac", position: 0 },
      { word: "point", meaning: "点", image: "📍", phonetic: "/pɔɪnt/", audio: "/assets/audio/words/point.aac", position: 0 },
    ],
  },
  {
    symbol: "/əʊ/",
    type: "vowel",
    subtype: "diphthong",
    description: "双元音 [əʊ] — 从 /ə/ 滑向 /ʊ/，类似字母 O 的发音",
    difficulty: 2,
    sortOrder: 16,
    sprite: { name: "渐变鹿", emoji: "1f98c", intro: "嘴巴从开到圆，优雅的过渡" },
    tips: JSON.stringify([
      "从放松的 /ə/ 开始",
      "滑向 /ʊ/，嘴唇逐渐收圆",
      "嘴巴从开到合，从扁到圆",
      "类似中文「欧」",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/əʊ.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "know", meaning: "知道", image: "🧠", phonetic: "/nəʊ/", audio: "/assets/audio/words/know.aac", position: 1 },
      { word: "mode", meaning: "模式", image: "🔘", phonetic: "/məʊd/", audio: "/assets/audio/words/mode.aac", position: 1 },
      { word: "pose", meaning: "姿势", image: "🧘", phonetic: "/pəʊz/", audio: "/assets/audio/words/pose.aac", position: 1 },
    ],
  },
  {
    symbol: "/aʊ/",
    type: "vowel",
    subtype: "diphthong",
    description: "双元音 [aʊ] — 从 /a/ 滑向 /ʊ/，嘴巴从大到小",
    difficulty: 2,
    sortOrder: 17,
    sprite: { name: "云中龙", emoji: "1f409", intro: "从大到小到圆，腾云驾雾" },
    tips: JSON.stringify([
      "从张大嘴的 /a/ 开始",
      "滑向 /ʊ/，嘴唇收圆",
      "嘴巴从大到小，从开到合",
      "类似中文「傲」",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/aʊ.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "cloud", meaning: "云", image: "☁️", phonetic: "/klaʊd/", audio: "/assets/audio/words/cloud.aac", position: 2 },
      { word: "mouse", meaning: "老鼠", image: "🐭", phonetic: "/maʊs/", audio: "/assets/audio/words/mouse.aac", position: 0 },
      { word: "town", meaning: "城镇", image: "🏘️", phonetic: "/taʊn/", audio: "/assets/audio/words/town.aac", position: 1 },
    ],
  },
  {
    symbol: "/ɪə/",
    type: "vowel",
    subtype: "diphthong",
    description: "双元音 [ɪə] — 从 /ɪ/ 滑向 /ə/，舌位从高到低",
    difficulty: 3,
    sortOrder: 18,
    sprite: { name: "轻盈蝶", emoji: "1f98b", intro: "从高滑到低，轻盈优雅" },
    tips: JSON.stringify([
      "从 /ɪ/ 的位置开始",
      "滑向中央元音 /ə/",
      "舌位从高到低",
      "类似中文「伊尔」连读但不卷舌",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/ɪə.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "beer", meaning: "啤酒", image: "🍺", phonetic: "/bɪər/", audio: "/assets/audio/words/beer.aac", position: 1 },
      { word: "deer", meaning: "鹿", image: "🦌", phonetic: "/dɪər/", audio: "/assets/audio/words/deer.aac", position: 1 },
      { word: "mere", meaning: "仅仅", image: "🤏", phonetic: "/mɪər/", audio: "/assets/audio/words/mere.aac", position: 1 },
    ],
  },
  {
    symbol: "/eə/",
    type: "vowel",
    subtype: "diphthong",
    description: "双元音 [eə] — 从 /e/ 滑向 /ə/",
    difficulty: 3,
    sortOrder: 19,
    sprite: { name: "双音松鼠", emoji: "1f43f", intro: "从半开到自然，活泼可爱" },
    tips: JSON.stringify([
      "从 /e/ 的位置开始",
      "滑向中央元音 /ə/",
      "嘴巴从半开到自然张开",
      "类似中文「埃尔」连读但不卷舌",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/eə.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "bear", meaning: "熊", image: "🐻", phonetic: "/beər/", audio: "/assets/audio/words/bear.aac", position: 1 },
      { word: "fare", meaning: "车费", image: "💰", phonetic: "/feər/", audio: "/assets/audio/words/fare.aac", position: 1 },
      { word: "wear", meaning: "穿", image: "👗", phonetic: "/weər/", audio: "/assets/audio/words/wear.aac", position: 1 },
    ],
  },
  {
    symbol: "/ʊə/",
    type: "vowel",
    subtype: "diphthong",
    description: "双元音 [ʊə] — 从 /ʊ/ 滑向 /ə/",
    difficulty: 3,
    sortOrder: 20,
    sprite: { name: "圆唇企鹅", emoji: "1f427", intro: "从圆到自然，摇摇摆摆" },
    tips: JSON.stringify([
      "从 /ʊ/ 的位置开始（圆唇）",
      "滑向中央元音 /ə/",
      "嘴唇从圆到自然",
      "类似中文「乌尔」连读但不卷舌",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/ʊə.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "poor", meaning: "贫穷", image: "🪙", phonetic: "/pʊər/", audio: "/assets/audio/words/poor.aac", position: 1 },
      { word: "pure", meaning: "纯净", image: "💧", phonetic: "/pjʊər/", audio: "/assets/audio/words/pure.aac", position: 1 },
      { word: "tour", meaning: "旅游", image: "🧳", phonetic: "/tʊər/", audio: "/assets/audio/words/tour.aac", position: 1 },
    ],
  },
  {
    symbol: "/p/",
    type: "consonant",
    subtype: "plosive",
    description: "清辅音 [p] — 双唇紧闭，气流冲出，声带不振动",
    difficulty: 1,
    sortOrder: 21,
    sprite: { name: "爆破熊猫", emoji: "1f43c", intro: "双唇紧闭，突然放出气流" },
    tips: JSON.stringify([
      "双唇紧闭形成阻碍",
      "气流突然冲出",
      "声带不振动（清辅音）",
      "类似中文「泼」的声母但送气更强",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/p.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "cup", meaning: "杯子", image: "☕", phonetic: "/kʌp/", audio: "/assets/audio/words/cup.aac", position: 2 },
      { word: "put", meaning: "放", image: "👇", phonetic: "/pʊt/", audio: "/assets/audio/words/put.aac", position: 0 },
      { word: "sip", meaning: "小口喝", image: "🥤", phonetic: "/sɪp/", audio: "/assets/audio/words/sip.aac", position: 2 },
    ],
  },
  {
    symbol: "/b/",
    type: "consonant",
    subtype: "plosive",
    description: "浊辅音 [b] — 双唇紧闭，气流冲出，声带振动",
    difficulty: 1,
    sortOrder: 22,
    sprite: { name: "大嗓门熊", emoji: "1f43b", intro: "和/p/一样但喉咙要振动" },
    tips: JSON.stringify([
      "双唇紧闭形成阻碍，与 /p/ 相同",
      "气流冲出时声带振动（浊辅音）",
      "类似中文「波」的声母",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/b.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "bread", meaning: "面包", image: "🍞", phonetic: "/bred/", audio: "/assets/audio/words/bread.aac", position: 0 },
      { word: "club", meaning: "俱乐部", image: "🏛️", phonetic: "/klʌb/", audio: "/assets/audio/words/club.aac", position: 3 },
      { word: "lab", meaning: "实验室", image: "🧪", phonetic: "/læb/", audio: "/assets/audio/words/lab.aac", position: 2 },
    ],
  },
  {
    symbol: "/t/",
    type: "consonant",
    subtype: "plosive",
    description: "清辅音 [t] — 舌尖抵上齿龈，气流冲出，声带不振动",
    difficulty: 1,
    sortOrder: 23,
    sprite: { name: "轻啄鸟", emoji: "1f426", intro: "舌尖轻轻啄一下上齿龈" },
    tips: JSON.stringify([
      "舌尖抵住上齿龈",
      "气流突然冲出",
      "声带不振动（清辅音）",
      "类似中文「特」的声母但舌尖位置不同",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/t.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "today", meaning: "今天", image: "📆", phonetic: "/təˈdeɪ/", audio: "/assets/audio/words/today.aac", position: 0 },
      { word: "tomorrow", meaning: "明天", image: "📅", phonetic: "/təˈmɒr.əʊ/", audio: "/assets/audio/words/tomorrow.aac", position: 0 },
      { word: "top", meaning: "顶部", image: "🔝", phonetic: "/tɒp/", audio: "/assets/audio/words/top.aac", position: 0 },
    ],
  },
  {
    symbol: "/d/",
    type: "consonant",
    subtype: "plosive",
    description: "浊辅音 [d] — 舌尖抵上齿龈，气流冲出，声带振动",
    difficulty: 1,
    sortOrder: 24,
    sprite: { name: "重敲鹿", emoji: "1f98c", intro: "和/t/一样但喉咙要振动" },
    tips: JSON.stringify([
      "舌尖抵住上齿龈，与 /t/ 相同",
      "气流冲出时声带振动（浊辅音）",
      "类似中文「的」的声母",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/d.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "bed", meaning: "床", image: "🛏️", phonetic: "/bed/", audio: "/assets/audio/words/bed.aac", position: 2 },
      { word: "card", meaning: "卡片", image: "🃏", phonetic: "/kɑːd/", audio: "/assets/audio/words/card.aac", position: 3 },
      { word: "dog", meaning: "狗", image: "🐕", phonetic: "/dɒɡ/", audio: "/assets/audio/words/dog.aac", position: 0 },
    ],
  },
  {
    symbol: "/k/",
    type: "consonant",
    subtype: "plosive",
    description: "清辅音 [k] — 舌后部抵软腭，气流冲出，声带不振动",
    difficulty: 1,
    sortOrder: 25,
    sprite: { name: "咳嗽猫", emoji: "1f408", intro: "舌后部抵软腭，轻轻咳一下" },
    tips: JSON.stringify([
      "舌后部抵住软腭",
      "气流突然冲出",
      "声带不振动（清辅音）",
      "类似中文「科」的声母但送气更强",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/k.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "card", meaning: "卡片", image: "🃏", phonetic: "/kɑːd/", audio: "/assets/audio/words/card.aac", position: 0 },
      { word: "cat", meaning: "猫", image: "🐱", phonetic: "/kæt/", audio: "/assets/audio/words/cat.aac", position: 0 },
      { word: "cup", meaning: "杯子", image: "☕", phonetic: "/kʌp/", audio: "/assets/audio/words/cup.aac", position: 0 },
    ],
  },
  {
    symbol: "/g/",
    type: "consonant",
    subtype: "plosive",
    description: "浊辅音 [g] — 舌后部抵软腭，气流冲出，声带振动",
    difficulty: 1,
    sortOrder: 26,
    sprite: { name: "咕咕鸽", emoji: "1f54a-fe0f", intro: "和/k/一样但喉咙要振动" },
    tips: JSON.stringify([
      "舌后部抵住软腭，与 /k/ 相同",
      "气流冲出时声带振动（浊辅音）",
      "类似中文「哥」的声母",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/g.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "dig", meaning: "挖", image: "⛏️", phonetic: "/dɪɡ/", audio: "/assets/audio/words/dig.aac", position: 2 },
      { word: "egg", meaning: "鸡蛋", image: "🥚", phonetic: "/eɡ/", audio: "/assets/audio/words/egg.aac", position: 2 },
      { word: "gate", meaning: "大门", image: "🚪", phonetic: "/ɡeɪt/", audio: "/assets/audio/words/gate.aac", position: 0 },
    ],
  },
  {
    symbol: "/f/",
    type: "consonant",
    subtype: "fricative",
    description: "清辅音 [f] — 上齿咬下唇，气流挤出，声带不振动",
    difficulty: 1,
    sortOrder: 27,
    sprite: { name: "吹风狐", emoji: "1f98a", intro: "上齿咬下唇，轻轻吹气" },
    tips: JSON.stringify([
      "上齿轻轻接触下唇",
      "气流从唇齿间挤出",
      "声带不振动（清辅音）",
      "类似中文「佛」的声母",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/f.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "fish", meaning: "鱼", image: "🐟", phonetic: "/fɪʃ/", audio: "/assets/audio/words/fish.aac", position: 0 },
      { word: "floor", meaning: "地板", image: "🪵", phonetic: "/flɔːr/", audio: "/assets/audio/words/floor.aac", position: 0 },
      { word: "free", meaning: "自由", image: "🕊️", phonetic: "/friː/", audio: "/assets/audio/words/free.aac", position: 0 },
    ],
  },
  {
    symbol: "/v/",
    type: "consonant",
    subtype: "fricative",
    description: "浊辅音 [v] — 上齿咬下唇，气流挤出，声带振动",
    difficulty: 2,
    sortOrder: 28,
    sprite: { name: "嗡嗡蜂", emoji: "1f41d", intro: "上齿咬下唇，喉咙嗡嗡振动" },
    tips: JSON.stringify([
      "上齿轻咬下唇，与 /f/ 相同",
      "气流挤出时声带振动（浊辅音）",
      "中文没有这个音，注意区分 /f/ 和 /v/",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/v.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "dove", meaning: "鸽子", image: "🕊️", phonetic: "/dʌv/", audio: "/assets/audio/words/dove.aac", position: 2 },
      { word: "ever", meaning: "曾经", image: "⏮️", phonetic: "/ˈev.ər/", audio: "/assets/audio/words/ever.aac", position: 1 },
      { word: "very", meaning: "非常", image: "💯", phonetic: "/ˈver.i/", audio: "/assets/audio/words/very.aac", position: 0 },
    ],
  },
  {
    symbol: "/θ/",
    type: "consonant",
    subtype: "fricative",
    description: "清辅音 [θ] — 舌尖置于上下齿间，气流挤出，声带不振动",
    difficulty: 3,
    sortOrder: 29,
    sprite: { name: "舌尖蛇", emoji: "1f40d", intro: "舌尖轻轻放在齿间，嘶嘶" },
    tips: JSON.stringify([
      "舌尖轻轻放在上下齿之间",
      "气流从舌齿缝隙挤出",
      "声带不振动（清辅音）",
      "中文没有这个音！注意不要发成 /s/",
      "想象轻轻咬住舌尖吹气",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/θ.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "math", meaning: "数学", image: "🧮", phonetic: "/mæθ/", audio: "/assets/audio/words/math.aac", position: 2 },
      { word: "path", meaning: "小路", image: "🛤️", phonetic: "/pɑːθ/", audio: "/assets/audio/words/path.aac", position: 2 },
      { word: "think", meaning: "思考", image: "🤔", phonetic: "/θɪŋk/", audio: "/assets/audio/words/think.aac", position: 0 },
    ],
  },
  {
    symbol: "/ð/",
    type: "consonant",
    subtype: "fricative",
    description: "浊辅音 [ð] — 舌尖置于上下齿间，气流挤出，声带振动",
    difficulty: 4,
    sortOrder: 30,
    sprite: { name: "嗡嗡蚊", emoji: "1f99f", intro: "舌尖齿间，喉咙嗡嗡振动" },
    tips: JSON.stringify([
      "舌尖轻轻放在上下齿之间，与 /θ/ 相同",
      "气流挤出时声带振动（浊辅音）",
      "中文没有这个音！注意区分 /θ/ 和 /ð/",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/ð.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "other", meaning: "其他", image: "🔀", phonetic: "/ˈʌð.ər/", audio: "/assets/audio/words/other.aac", position: 2 },
      { word: "they", meaning: "他们", image: "👫", phonetic: "/ðeɪ/", audio: "/assets/audio/words/they.aac", position: 0 },
      { word: "those", meaning: "那些", image: "👉", phonetic: "/ðəʊz/", audio: "/assets/audio/words/those.aac", position: 0 },
    ],
  },
  {
    symbol: "/s/",
    type: "consonant",
    subtype: "fricative",
    description: "清辅音 [s] — 舌尖靠近上齿龈，气流挤出，声带不振动",
    difficulty: 1,
    sortOrder: 31,
    sprite: { name: "丝丝蛇", emoji: "1f40d", intro: "舌尖靠近齿龈，丝丝声不断" },
    tips: JSON.stringify([
      "舌尖靠近上齿龈但不接触",
      "气流从舌齿缝隙挤出",
      "声带不振动（清辅音）",
      "类似中文「丝」的声母",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/s.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "bus", meaning: "公交车", image: "🚌", phonetic: "/bʌs/", audio: "/assets/audio/words/bus.aac", position: 2 },
      { word: "nice", meaning: "好的", image: "👍", phonetic: "/naɪs/", audio: "/assets/audio/words/nice.aac", position: 2 },
      { word: "sit", meaning: "坐", image: "🪑", phonetic: "/sɪt/", audio: "/assets/audio/words/sit.aac", position: 0 },
    ],
  },
  {
    symbol: "/z/",
    type: "consonant",
    subtype: "fricative",
    description: "浊辅音 [z] — 舌尖靠近上齿龈，气流挤出，声带振动",
    difficulty: 2,
    sortOrder: 32,
    sprite: { name: "蜜蜂侠", emoji: "1f41d", intro: "和/s/一样但喉咙要振动" },
    tips: JSON.stringify([
      "舌尖靠近上齿龈，与 /s/ 相同",
      "气流挤出时声带振动（浊辅音）",
      "类似中文「资」的声母但摩擦更强",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/z.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "seize", meaning: "抓住", image: "✊", phonetic: "/siːz/", audio: "/assets/audio/words/seize.aac", position: 3 },
      { word: "size", meaning: "尺寸", image: "📏", phonetic: "/saɪz/", audio: "/assets/audio/words/size.aac", position: 2 },
      { word: "zero", meaning: "零", image: "0️⃣", phonetic: "/ˈzɪə.rəʊ/", audio: "/assets/audio/words/zero.aac", position: 0 },
    ],
  },
  {
    symbol: "/ʃ/",
    type: "consonant",
    subtype: "fricative",
    description: "清辅音 [ʃ] — 舌尖靠近上齿龈后，双唇微突，声带不振动",
    difficulty: 2,
    sortOrder: 33,
    sprite: { name: "安静猴", emoji: "1f412", intro: "双唇微突，嘘——请安静" },
    tips: JSON.stringify([
      "舌尖靠近上齿龈后部",
      "双唇微微突出",
      "声带不振动（清辅音）",
      "类似中文「诗」的声母但嘴唇更突",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/ʃ.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "fish", meaning: "鱼", image: "🐟", phonetic: "/fɪʃ/", audio: "/assets/audio/words/fish.aac", position: 2 },
      { word: "ship", meaning: "船", image: "🚢", phonetic: "/ʃɪp/", audio: "/assets/audio/words/ship.aac", position: 0 },
      { word: "shirt", meaning: "衬衫", image: "👕", phonetic: "/ʃɜːt/", audio: "/assets/audio/words/shirt.aac", position: 0 },
    ],
  },
  {
    symbol: "/ʒ/",
    type: "consonant",
    subtype: "fricative",
    description: "浊辅音 [ʒ] — 舌尖靠近上齿龈后，双唇微突，声带振动",
    difficulty: 3,
    sortOrder: 34,
    sprite: { name: "震动蛙", emoji: "1f438", intro: "双唇微突，喉咙嗡嗡振动" },
    tips: JSON.stringify([
      "舌尖靠近上齿龈后部，与 /ʃ/ 相同",
      "气流挤出时声带振动（浊辅音）",
      "中文没有这个音！注意区分 /ʃ/ 和 /ʒ/",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/ʒ.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "decision", meaning: "决定", image: "🤔", phonetic: "/dɪˈsɪʒ.ən/", audio: "/assets/audio/words/decision.aac", position: 6 },
      { word: "leisure", meaning: "休闲", image: "🏖️", phonetic: "/ˈleʒ.ər/", audio: "/assets/audio/words/leisure.aac", position: 4 },
      { word: "television", meaning: "电视", image: "📺", phonetic: "/ˈtel.ɪ.vɪʒ.ən/", audio: "/assets/audio/words/television.aac", position: 8 },
    ],
  },
  {
    symbol: "/h/",
    type: "consonant",
    subtype: "fricative",
    description: "清辅音 [h] — 声门摩擦，气流自由通过，声带不振动",
    difficulty: 1,
    sortOrder: 35,
    sprite: { name: "哈气狗", emoji: "1f415", intro: "轻轻哈一口气，温暖的感觉" },
    tips: JSON.stringify([
      "气流从声门通过，轻微摩擦",
      "口腔形状取决于后面的元音",
      "声带不振动（清辅音）",
      "类似中文「喝」的声母但更轻",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/h.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "hello", meaning: "你好", image: "👋", phonetic: "/həˈləʊ/", audio: "/assets/audio/words/hello.aac", position: 0 },
      { word: "home", meaning: "家", image: "🏠", phonetic: "/həʊm/", audio: "/assets/audio/words/home.aac", position: 0 },
      { word: "hut", meaning: "小屋", image: "🛖", phonetic: "/hʌt/", audio: "/assets/audio/words/hut.aac", position: 0 },
    ],
  },
  {
    symbol: "/tʃ/",
    type: "consonant",
    subtype: "affricate",
    description: "清辅音 [tʃ] — 舌尖抵上齿龈后，气流冲出摩擦，声带不振动",
    difficulty: 2,
    sortOrder: 36,
    sprite: { name: "喷嚏鸡", emoji: "1f413", intro: "先堵住再摩擦，像打喷嚏" },
    tips: JSON.stringify([
      "舌尖抵住上齿龈后部",
      "气流先阻塞后摩擦",
      "声带不振动（清辅音）",
      "类似中文「吃」的声母",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/tʃ.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "chick", meaning: "小鸡", image: "🐤", phonetic: "/tʃɪk/", audio: "/assets/audio/words/chick.aac", position: 0 },
      { word: "coach", meaning: "教练", image: "👨‍🏫", phonetic: "/kəʊtʃ/", audio: "/assets/audio/words/coach.aac", position: 3 },
      { word: "rich", meaning: "富有", image: "💎", phonetic: "/rɪtʃ/", audio: "/assets/audio/words/rich.aac", position: 2 },
    ],
  },
  {
    symbol: "/dʒ/",
    type: "consonant",
    subtype: "affricate",
    description: "浊辅音 [dʒ] — 舌尖抵上齿龈后，气流冲出摩擦，声带振动",
    difficulty: 2,
    sortOrder: 37,
    sprite: { name: "跳跃袋鼠", emoji: "1f998", intro: "先堵再摩擦，喉咙振动" },
    tips: JSON.stringify([
      "舌尖抵住上齿龈后部，与 /tʃ/ 相同",
      "气流冲出时声带振动（浊辅音）",
      "类似中文「知」的声母",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/dʒ.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "July", meaning: "七月", image: "📅", phonetic: "/dʒʊˈlaɪ/", audio: "/assets/audio/words/July.aac", position: 0 },
      { word: "bridge", meaning: "桥", image: "🌉", phonetic: "/brɪdʒ/", audio: "/assets/audio/words/bridge.aac", position: 4 },
      { word: "jam", meaning: "果酱", image: "🍯", phonetic: "/dʒæm/", audio: "/assets/audio/words/jam.aac", position: 0 },
    ],
  },
  {
    symbol: "/m/",
    type: "consonant",
    subtype: "nasal",
    description: "浊辅音 [m] — 双唇紧闭，气流从鼻腔通过，声带振动",
    difficulty: 1,
    sortOrder: 38,
    sprite: { name: "鼻音牛", emoji: "1f402", intro: "双唇紧闭，鼻子发出声音" },
    tips: JSON.stringify([
      "双唇紧闭",
      "软腭下垂，气流从鼻腔通过",
      "声带振动（浊辅音）",
      "类似中文「摸」的声母",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/m.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "move", meaning: "移动", image: "🚚", phonetic: "/muːv/", audio: "/assets/audio/words/move.aac", position: 0 },
      { word: "mud", meaning: "泥巴", image: "🟤", phonetic: "/mʌd/", audio: "/assets/audio/words/mud.aac", position: 0 },
      { word: "smart", meaning: "聪明", image: "🧠", phonetic: "/smɑːt/", audio: "/assets/audio/words/smart.aac", position: 1 },
    ],
  },
  {
    symbol: "/n/",
    type: "consonant",
    subtype: "nasal",
    description: "浊辅音 [n] — 舌尖抵上齿龈，气流从鼻腔通过，声带振动",
    difficulty: 1,
    sortOrder: 39,
    sprite: { name: "鼻音马", emoji: "1f40e", intro: "舌尖抵齿龈，鼻子发声" },
    tips: JSON.stringify([
      "舌尖抵住上齿龈",
      "软腭下垂，气流从鼻腔通过",
      "声带振动（浊辅音）",
      "类似中文「呢」的声母",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/n.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "find", meaning: "找到", image: "🔍", phonetic: "/faɪnd/", audio: "/assets/audio/words/find.aac", position: 2 },
      { word: "hunt", meaning: "打猎", image: "🏹", phonetic: "/hʌnt/", audio: "/assets/audio/words/hunt.aac", position: 2 },
      { word: "no", meaning: "不", image: "🚫", phonetic: "/nəʊ/", audio: "/assets/audio/words/no.aac", position: 0 },
    ],
  },
  {
    symbol: "/ŋ/",
    type: "consonant",
    subtype: "nasal",
    description: "浊辅音 [ŋ] — 舌后部抵软腭，气流从鼻腔通过，声带振动",
    difficulty: 2,
    sortOrder: 40,
    sprite: { name: "后鼻龙", emoji: "1f409", intro: "舌后部抬起来，鼻子发声" },
    tips: JSON.stringify([
      "舌后部抵住软腭",
      "气流从鼻腔通过",
      "声带振动（浊辅音）",
      "类似中文「ng」韵尾（如「英」的结尾）",
      "注意：普通话中 ŋ 只做韵尾，英语中可出现在词中",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/ŋ.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "ink", meaning: "墨水", image: "🖋️", phonetic: "/ɪŋk/", audio: "/assets/audio/words/ink.aac", position: 1 },
      { word: "sing", meaning: "唱歌", image: "🎤", phonetic: "/sɪŋ/", audio: "/assets/audio/words/sing.aac", position: 2 },
      { word: "spring", meaning: "春天", image: "🌸", phonetic: "/sprɪŋ/", audio: "/assets/audio/words/spring.aac", position: 5 },
    ],
  },
  {
    symbol: "/l/",
    type: "consonant",
    subtype: "liquid",
    description: "浊辅音 [l] — 舌尖抵上齿龈，气流从舌两侧通过，声带振动",
    difficulty: 2,
    sortOrder: 41,
    sprite: { name: "弹舌蜥蜴", emoji: "1f98e", intro: "舌尖弹齿龈，两边出气" },
    tips: JSON.stringify([
      "舌尖抵住上齿龈",
      "气流从舌头两侧通过",
      "声带振动（浊辅音）",
      "类似中文「了」的声母",
      "注意区分清晰的 /l/（词首）和含糊的 /l/（词尾）",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/l.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "alive", meaning: "活着", image: "💚", phonetic: "/əˈlaɪv/", audio: "/assets/audio/words/alive.aac", position: 2 },
      { word: "line", meaning: "线", image: "📏", phonetic: "/laɪn/", audio: "/assets/audio/words/line.aac", position: 0 },
      { word: "pool", meaning: "泳池", image: "🏊", phonetic: "/puːl/", audio: "/assets/audio/words/pool.aac", position: 3 },
    ],
  },
  {
    symbol: "/r/",
    type: "consonant",
    subtype: "fricative",
    description: "浊辅音 [r] — 舌尖向硬腭卷起，气流通过，声带振动",
    difficulty: 3,
    sortOrder: 42,
    sprite: { name: "卷舌狮", emoji: "1f981", intro: "舌尖卷起来但不碰任何地方" },
    tips: JSON.stringify([
      "舌尖向上卷起靠近硬腭",
      "舌尖不接触任何部位",
      "声带振动（浊辅音）",
      "注意：英语 /r/ 不卷舌，舌尖不碰上颚",
      "类似中文「日」的声母但更轻，不摩擦",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/r.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "grass", meaning: "草地", image: "🌿", phonetic: "/ɡrɑːs/", audio: "/assets/audio/words/grass.aac", position: 1 },
      { word: "read", meaning: "阅读", image: "📖", phonetic: "/riːd/", audio: "/assets/audio/words/read.aac", position: 0 },
      { word: "write", meaning: "写", image: "✍️", phonetic: "/raɪt/", audio: "/assets/audio/words/write.aac", position: 0 },
    ],
  },
  {
    symbol: "/j/",
    type: "consonant",
    subtype: "glide",
    description: "浊辅音 [j] — 舌前部向硬腭抬起，快速滑向后面的元音",
    difficulty: 1,
    sortOrder: 43,
    sprite: { name: "滑翔燕", emoji: "1f424", intro: "轻轻一滑，飞向后面的元音" },
    tips: JSON.stringify([
      "舌前部向硬腭抬起",
      "快速滑向后面的元音",
      "声带振动（浊辅音）",
      "类似中文「也」的声母但更短",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/j.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "yak", meaning: "牦牛", image: "🐃", phonetic: "/jæk/", audio: "/assets/audio/words/yak.aac", position: 0 },
      { word: "yell", meaning: "喊叫", image: "📣", phonetic: "/jel/", audio: "/assets/audio/words/yell.aac", position: 0 },
      { word: "youth", meaning: "青年", image: "🧑", phonetic: "/juːθ/", audio: "/assets/audio/words/youth.aac", position: 0 },
    ],
  },
  {
    symbol: "/w/",
    type: "consonant",
    subtype: "glide",
    description: "浊辅音 [w] — 双唇收圆突出，快速滑向后面的元音",
    difficulty: 1,
    sortOrder: 44,
    sprite: { name: "圆唇鲸", emoji: "1f40b", intro: "双唇突出，像吹泡泡一样" },
    tips: JSON.stringify([
      "双唇收圆并突出",
      "快速滑向后面的元音",
      "声带振动（浊辅音）",
      "类似中文「我」的声母但嘴唇更突出",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/w.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "what", meaning: "什么", image: "❓", phonetic: "/wɒt/", audio: "/assets/audio/words/what.aac", position: 0 },
      { word: "wood", meaning: "木头", image: "🪵", phonetic: "/wʊd/", audio: "/assets/audio/words/wood.aac", position: 0 },
      { word: "work", meaning: "工作", image: "💼", phonetic: "/wɜːk/", audio: "/assets/audio/words/work.aac", position: 0 },
    ],
  },
  {
    symbol: "/dr/",
    type: "consonant",
    subtype: "affricate",
    description: "浊辅音 [dr] — 辅音连缀，/d/ + /r/ 快速连读",
    difficulty: 2,
    sortOrder: 45,
    sprite: { name: "连击鼓手", emoji: "1f941", intro: "d和r快速连读，咚咚咚" },
    tips: JSON.stringify([
      "舌尖抵上齿龈发 /d/",
      "快速滑向 /r/ 的位置",
      "声带振动",
      "类似中文「捉」的声母但不卷舌",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/dr.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "dream", meaning: "梦", image: "💭", phonetic: "/driːm/", audio: "/assets/audio/words/dream.aac", position: 0 },
      { word: "dress", meaning: "裙子", image: "👗", phonetic: "/dres/", audio: "/assets/audio/words/dress.aac", position: 0 },
      { word: "drink", meaning: "喝", image: "🥤", phonetic: "/drɪŋk/", audio: "/assets/audio/words/drink.aac", position: 0 },
    ],
  },
  {
    symbol: "/tr/",
    type: "consonant",
    subtype: "affricate",
    description: "清辅音 [tr] — 辅音连缀，/t/ + /r/ 快速连读",
    difficulty: 2,
    sortOrder: 46,
    sprite: { name: "轻敲树懒", emoji: "1f9a5", intro: "t和r快速连读，轻轻敲" },
    tips: JSON.stringify([
      "舌尖抵上齿龈发 /t/",
      "快速滑向 /r/ 的位置",
      "声带不振动",
      "类似中文「戳」的声母但不卷舌",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/tr.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "track", meaning: "轨道", image: "🛤️", phonetic: "/træk/", audio: "/assets/audio/words/track.aac", position: 0 },
      { word: "tree", meaning: "树", image: "🌳", phonetic: "/triː/", audio: "/assets/audio/words/tree.aac", position: 0 },
      { word: "trill", meaning: "颤音", image: "🎵", phonetic: "/trɪl/", audio: "/assets/audio/words/trill.aac", position: 0 },
    ],
  },
  {
    symbol: "/ts/",
    type: "consonant",
    subtype: "affricate",
    description: "清辅音 [ts] — 辅音连缀，/t/ + /s/ 快速连读",
    difficulty: 2,
    sortOrder: 47,
    sprite: { name: "冲刺豹", emoji: "1f406", intro: "t和s快速连读，嗖的一下" },
    tips: JSON.stringify([
      "舌尖抵上齿龈发 /t/",
      "快速滑向 /s/",
      "声带不振动",
      "类似中文「次」的声母",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/ts.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "cats", meaning: "猫群", image: "🐱", phonetic: "/kæts/", audio: "/assets/audio/words/cats.aac", position: 2 },
      { word: "eats", meaning: "吃", image: "🍽️", phonetic: "/iːts/", audio: "/assets/audio/words/eats.aac", position: 2 },
      { word: "gifts", meaning: "礼物", image: "🎁", phonetic: "/ɡɪfts/", audio: "/assets/audio/words/gifts.aac", position: 4 },
    ],
  },
  {
    symbol: "/dz/",
    type: "consonant",
    subtype: "affricate",
    description: "浊辅音 [dz] — 辅音连缀，/d/ + /z/ 快速连读",
    difficulty: 2,
    sortOrder: 48,
    sprite: { name: "重奏蝉", emoji: "1f997", intro: "d和z快速连读，嗡嗡嗡" },
    tips: JSON.stringify([
      "舌尖抵上齿龈发 /d/",
      "快速滑向 /z/",
      "声带振动",
      "类似中文「资」的声母",
    ]),
    mouthShapes: [
        { imageUrl: "/assets/video/mouth/dz.mp4", view: "front", description: "正面口型示范" }
      ],
    words: [
      { word: "adds", meaning: "增加", image: "➕", phonetic: "/ædz/", audio: "/assets/audio/words/adds.aac", position: 2 },
      { word: "beds", meaning: "床铺", image: "🛏️", phonetic: "/bedz/", audio: "/assets/audio/words/beds.aac", position: 2 },
      { word: "friends", meaning: "朋友", image: "👫", phonetic: "/frendz/", audio: "/assets/audio/words/friends.aac", position: 6 },
    ],
  }
];

const storeItems: StoreItemSeed[] = [
  // 装饰品 (20种)
  { key: "flower_01", name: "🌸 小红花", type: "decoration", price: 10, forestLevel: 1 },
  { key: "flower_02", name: "🌻 向日葵", type: "decoration", price: 20, forestLevel: 1 },
  { key: "flower_03", name: "🌹 玫瑰", type: "decoration", price: 30, forestLevel: 3 },
  { key: "mushroom_01", name: "🍄 红蘑菇", type: "decoration", price: 15, forestLevel: 1 },
  { key: "mushroom_02", name: "🍄‍🟫 蓝蘑菇", type: "decoration", price: 25, forestLevel: 3 },
  { key: "tree_01", name: "🌳 大榕树", type: "decoration", price: 50, forestLevel: 5 },
  { key: "tree_02", name: "🎄 圣诞树", type: "decoration", price: 80, forestLevel: 8 },
  { key: "lamp_01", name: "🏮 星星灯", type: "decoration", price: 30, forestLevel: 3 },
  { key: "lamp_02", name: "💡 萤火虫灯", type: "decoration", price: 40, forestLevel: 5 },
  { key: "bridge_01", name: "🌈 彩虹桥", type: "decoration", price: 100, forestLevel: 12 },
  { key: "house_01", name: "🛖 小木屋", type: "decoration", price: 60, forestLevel: 5 },
  { key: "house_02", name: "🏰 迷你城堡", type: "decoration", price: 120, forestLevel: 16 },
  { key: "pond_01", name: "🪷 荷花池", type: "decoration", price: 40, forestLevel: 3 },
  { key: "waterfall_01", name: "💧 小瀑布", type: "decoration", price: 70, forestLevel: 8 },
  { key: "path_01", name: "🪨 石子小路", type: "decoration", price: 15, forestLevel: 1 },
  { key: "fence_01", name: "🪵 木栅栏", type: "decoration", price: 20, forestLevel: 1 },
  { key: "statue_01", name: "🗿 精灵雕像", type: "decoration", price: 90, forestLevel: 12 },
  { key: "swing_01", name: "🎪 秋千", type: "decoration", price: 45, forestLevel: 3 },
  { key: "cave_01", name: "🕳️ 神秘洞穴", type: "decoration", price: 80, forestLevel: 8 },
  { key: "star_01", name: "🌟 金色星星", type: "decoration", price: 100, forestLevel: 16 },
  // 宝箱 (3种)
  { key: "chest_small", name: "📦 小宝箱", type: "chest", price: 20, forestLevel: 1 },
  { key: "chest_medium", name: "🎁 中宝箱", type: "chest", price: 50, forestLevel: 3 },
  { key: "chest_large", name: "👑 大宝箱", type: "chest", price: 100, forestLevel: 5 },
  // 游戏券 (2种)
  { key: "ticket_monster", name: "🎫 音标打怪兽券", type: "game_ticket", price: 30, forestLevel: 5 },
  { key: "ticket_detective", name: "🔍 口型侦探券", type: "game_ticket", price: 30, forestLevel: 8 },
  // 建造蓝图 (G7 据点建造) —— forestLevel 语义为「勇者等级」解锁门槛
  { key: "blueprint_torch", name: "🔥 火把蓝图", type: "blueprint", price: 15, forestLevel: 1 },
  { key: "blueprint_wall", name: "🧱 城墙蓝图", type: "blueprint", price: 30, forestLevel: 1 },
  { key: "blueprint_farm", name: "🌾 农田蓝图", type: "blueprint", price: 40, forestLevel: 2 },
  { key: "blueprint_house", name: "🏠 木屋蓝图", type: "blueprint", price: 60, forestLevel: 3 },
  { key: "blueprint_flag", name: "🚩 旗帜蓝图", type: "blueprint", price: 25, forestLevel: 3 },
  { key: "blueprint_tower", name: "🗼 瞭望塔蓝图", type: "blueprint", price: 90, forestLevel: 5 },
  // 技能强化 (skill) —— 材料购买解锁战斗加成（与等级解锁并行）
  { key: "skill_combo", name: "⚡ 连击强化", type: "skill", price: 80, forestLevel: 2 },
  { key: "skill_heal", name: "💗 战斗回血", type: "skill", price: 100, forestLevel: 3 },
  { key: "skill_shield", name: "🛡️ 护盾术", type: "skill", price: 120, forestLevel: 5 },
];

// =====================================================================
// 发音怪文案（G2.1）—— 覆盖 phoneme 内联 sprite，把「精灵」remap 为「发音怪」。
// 按音标符号索引；名字为冒险/怪物风，介绍保留发音口型教学线索。
// emoji 沿用原占位；像素怪物精灵走 Phoneme.monsterSprite（下方按 sortOrder 生成占位 key）。
// =====================================================================
interface MonsterInfo {
  name: string;
  intro: string;
}

const MONSTERS: Record<string, MonsterInfo> = {
  "/iː/": { name: "长嘶妖", intro: "把嘴角咧到最开，声音拖得又长又尖，像它的尖啸" },
  "/ɪ/": { name: "短刺怪", intro: "嘴巴放松半张，声音短短一戳就收，像它的小尖刺" },
  "/e/": { name: "半张兽", intro: "嘴巴不大不小张开，一声脆响正好卡住你" },
  "/æ/": { name: "巨口魔", intro: "把嘴张到最大，一声大吼震得地面发抖" },
  "/ʌ/": { name: "火花精", intro: "嘴巴中央轻轻一顿，短促迸出像火花" },
  "/ɑː/": { name: "深喉鲨", intro: "张大嘴巴，从喉咙深处拉出悠长的低吼" },
  "/ɒ/": { name: "圆瞳怪", intro: "嘴唇圆圆短短一收，瞪着圆眼睛盯住你" },
  "/ɔː/": { name: "号角妖", intro: "嘴唇撅圆向前突，吹出又圆又长的号角声" },
  "/ʊ/": { name: "缩尾兽", intro: "嘴唇微圆轻轻一送，短促收回，像缩起的尾巴" },
  "/uː/": { name: "长笛魔", intro: "嘴唇突出成小圆，长长送气，像幽幽笛声" },
  "/ɜː/": { name: "卷舌灵", intro: "舌头卷在中央，声音平稳绵长地回荡" },
  "/ə/": { name: "慵懒魔", intro: "全身放松，最省力地哼出一声轻音" },
  "/eɪ/": { name: "滑行蛇妖", intro: "嘴巴从开滑到合，一路溜过去" },
  "/aɪ/": { name: "巨颚虎怪", intro: "嘴巴从大猛地收小，咬合发出双段音" },
  "/ɔɪ/": { name: "吐泡海妖", intro: "嘴唇从圆变扁，像连着吐出泡泡" },
  "/əʊ/": { name: "渐圆鹿灵", intro: "嘴巴从张缓缓收圆，优雅地滑过" },
  "/aʊ/": { name: "腾云龙怪", intro: "嘴巴从大到圆一路收拢，腾云而起" },
  "/ɪə/": { name: "轻翼妖", intro: "声音从高轻轻滑向低，像振翅掠过" },
  "/eə/": { name: "双鸣鼠怪", intro: "嘴巴从半开滑回自然，蹦出两段音" },
  "/ʊə/": { name: "摇摆企魔", intro: "嘴唇从圆滑回自然，一摇一摆" },
  "/p/": { name: "爆气魔", intro: "双唇紧闭憋住气，猛地爆开一口气流" },
  "/b/": { name: "震喉熊怪", intro: "和爆气魔一样爆开，但喉咙要嗡嗡震动" },
  "/t/": { name: "弹舌雀妖", intro: "舌尖在上齿龈轻轻一弹，脆响出击" },
  "/d/": { name: "重击鹿怪", intro: "和弹舌一样弹舌尖，但喉咙要震动" },
  "/k/": { name: "咳喉猫妖", intro: "舌根抵住软腭，从喉咙轻轻咳出一击" },
  "/g/": { name: "咕噜怪", intro: "和咳喉一样，但喉咙要嗡嗡震动" },
  "/f/": { name: "送风狐妖", intro: "上齿咬住下唇，长长送出一阵气" },
  "/v/": { name: "振翅蜂魔", intro: "上齿咬下唇，喉咙嗡嗡震动送气" },
  "/θ/": { name: "咬舌蛇怪", intro: "舌尖轻轻伸到齿缝间，嘶嘶漏气" },
  "/ð/": { name: "震舌蚊妖", intro: "舌尖伸到齿缝，喉咙一起嗡嗡震动" },
  "/s/": { name: "丝鸣蛇魔", intro: "舌尖靠近齿龈，丝丝丝地不断漏气" },
  "/z/": { name: "嗡鸣蜂怪", intro: "和丝鸣一样，但喉咙要嗡嗡震动" },
  "/ʃ/": { name: "噤声猿妖", intro: "双唇微微撅起，嘘——一声让四周安静" },
  "/ʒ/": { name: "震声蛙怪", intro: "双唇微撅，喉咙嗡嗡地震动送气" },
  "/h/": { name: "哈气犬魔", intro: "轻轻哈出一口暖气，像叹息一击" },
  "/tʃ/": { name: "喷嚏鸟怪", intro: "先堵住气再摩擦放开，像打个喷嚏" },
  "/dʒ/": { name: "跃击袋兽", intro: "先堵后擦，喉咙一起震动地跳击" },
  "/m/": { name: "闭唇牛怪", intro: "双唇紧闭，声音从鼻子里嗡嗡冒出" },
  "/n/": { name: "抵舌马妖", intro: "舌尖抵住齿龈，声音从鼻子哼出" },
  "/ŋ/": { name: "后鼻龙怪", intro: "舌根抬起堵住口腔，声音从鼻腔轰出" },
  "/l/": { name: "弹舌蜥怪", intro: "舌尖弹上齿龈，气流从两边溜走" },
  "/r/": { name: "卷舌狮妖", intro: "舌尖卷起悬空不碰任何地方，低吼一声" },
  "/j/": { name: "滑翔燕妖", intro: "舌位轻轻一滑，飞速冲向后面的元音" },
  "/w/": { name: "圆唇鲸怪", intro: "双唇突圆向前一送，像吹出一个泡" },
  "/dr/": { name: "连鼓兽", intro: "d 和 r 咚咚连读，鼓点般连击" },
  "/tr/": { name: "敲木懒怪", intro: "t 和 r 快速连读，轻轻叩两下" },
  "/ts/": { name: "疾冲豹妖", intro: "t 和 s 嗖地连读，一闪而过" },
  "/dz/": { name: "嗡奏蝉怪", intro: "d 和 z 连读，嗡嗡地震动作响" },
};

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data (order matters due to FK constraints)
  await prisma.dailyActivity.deleteMany();
  await prisma.dailyQuest.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.userPhoneme.deleteMany();
  await prisma.storeItem.deleteMany();
  await prisma.practiceRecord.deleteMany();
  await prisma.learningProgress.deleteMany();
  await prisma.wordPhoneme.deleteMany();
  await prisma.mouthShape.deleteMany();
  await prisma.phonemeAudio.deleteMany();
  await prisma.word.deleteMany();
  await prisma.phoneme.deleteMany();
  await prisma.user.deleteMany();

  // Create demo user
  const demoUser = await prisma.user.create({
    data: {
      username: "demo",
      nickname: "Demo",
      password: "$2b$10$placeholder",
      avatar: "👦",
    },
  });
  console.log(`  ✅ Demo user created (id: ${demoUser.id})`);

  // Create words cache (deduplicate by word string)
  const wordMap = new Map<string, number>();
  const phonemeIdBySymbol = new Map<string, number>();

  for (const p of phonemes) {
    // Create phoneme
    const phoneme = await prisma.phoneme.create({
      data: {
        symbol: p.symbol,
        type: p.type,
        subtype: p.subtype,
        description: p.description,
        difficulty: p.difficulty,
        sortOrder: p.sortOrder,
        tips: p.tips,
        spriteName: MONSTERS[p.symbol]?.name ?? p.sprite.name,
        spriteEmoji: p.sprite.emoji,
        spriteIntro: MONSTERS[p.symbol]?.intro ?? p.sprite.intro,
        region: regionForSubtype(p.subtype),
        monsterSprite: MONSTER_SPRITES[p.symbol] ?? null,
      },
    });
    phonemeIdBySymbol.set(p.symbol, phoneme.id);

    // Create audio record
    await prisma.phonemeAudio.create({
      data: {
        phonemeId: phoneme.id,
        audioUrl: `/assets/audio/${p.symbol.replace(/\//g, "")}.mp3`,
        speed: "normal",
      },
    });

    // Create mouth shapes
    for (const ms of p.mouthShapes) {
      await prisma.mouthShape.create({
        data: {
          phonemeId: phoneme.id,
          imageUrl: ms.imageUrl,
          view: ms.view,
          description: ms.description,
        },
      });
    }

    // Create words and word-phoneme links
    for (const w of p.words) {
      let wordId = wordMap.get(w.word);
      if (!wordId) {
        const word = await prisma.word.create({
          data: {
            word: w.word,
            meaning: w.meaning,
            image: w.image,
            phonetic: w.phonetic,
            audio: w.audio,
          },
        });
        wordId = word.id;
        wordMap.set(w.word, wordId);
      }

      await prisma.wordPhoneme.create({
        data: {
          wordId: wordId,
          phonemeId: phoneme.id,
          position: w.position,
        },
      });
    }
  }

  // =====================================================================
  // S2 MVP 配方补全 —— 上面每个单词大多只挂了 1 条链接（因为它是「某音标的
  // 例词」），这里按各词 phonetic 字段补齐完整有序音标序列，供合成台判定用。
  // position 沿用已有链接为锚点，只新增缺失的那几个音标。
  // =====================================================================
  const MVP_RECIPE_LINKS: Array<{ word: string; symbol: string; position: number }> = [
    { word: "cat", symbol: "/æ/", position: 1 },
    { word: "cat", symbol: "/t/", position: 2 },
    { word: "bus", symbol: "/b/", position: 0 },
    { word: "dog", symbol: "/g/", position: 2 },
    { word: "bed", symbol: "/b/", position: 0 },
    { word: "sit", symbol: "/t/", position: 2 },
    { word: "read", symbol: "/d/", position: 3 },
    { word: "bee", symbol: "/b/", position: 0 },
    { word: "we", symbol: "/w/", position: 0 },
    { word: "book", symbol: "/b/", position: 0 },
    { word: "book", symbol: "/k/", position: 3 },
    { word: "cool", symbol: "/k/", position: 0 },
    { word: "cool", symbol: "/l/", position: 3 },
    { word: "bird", symbol: "/b/", position: 0 },
    { word: "bird", symbol: "/d/", position: 3 },
    { word: "board", symbol: "/b/", position: 0 },
    { word: "board", symbol: "/d/", position: 4 },
    { word: "top", symbol: "/ɒ/", position: 1 },
    { word: "top", symbol: "/p/", position: 2 },
    { word: "put", symbol: "/ʊ/", position: 1 },
    { word: "put", symbol: "/t/", position: 2 },
    { word: "mud", symbol: "/ʌ/", position: 1 },
    { word: "mud", symbol: "/d/", position: 2 },
    { word: "card", symbol: "/ɑː/", position: 1 },
    { word: "lab", symbol: "/l/", position: 0 },
    { word: "lab", symbol: "/æ/", position: 1 },
    { word: "sip", symbol: "/s/", position: 0 },
    { word: "sip", symbol: "/ɪ/", position: 1 },
    { word: "panda", symbol: "/p/", position: 0 },
    { word: "panda", symbol: "/æ/", position: 1 },
    { word: "panda", symbol: "/n/", position: 2 },
    { word: "panda", symbol: "/d/", position: 3 },
  ];

  for (const link of MVP_RECIPE_LINKS) {
    const wordId = wordMap.get(link.word);
    const phonemeId = phonemeIdBySymbol.get(link.symbol);
    if (!wordId || !phonemeId) {
      throw new Error(`MVP recipe link 找不到 word=${link.word} symbol=${link.symbol}`);
    }
    await prisma.wordPhoneme.create({ data: { wordId, phonemeId, position: link.position } });
  }
  console.log(`  ✅ ${MVP_RECIPE_LINKS.length} MVP recipe word-phoneme links added`);

  // Create store items
  for (const item of storeItems) {
    await prisma.storeItem.create({ data: item });
  }
  console.log(`  ✅ ${storeItems.length} store items created`);

  const phonemeCount = await prisma.phoneme.count();
  const wordCount = await prisma.word.count();
  const mouthShapeCount = await prisma.mouthShape.count();
  const linkCount = await prisma.wordPhoneme.count();

  console.log(`\n📊 Seed complete:`);
  console.log(`   Phonemes:     ${phonemeCount}`);
  console.log(`   Words:        ${wordCount}`);
  console.log(`   Mouth shapes: ${mouthShapeCount}`);
  console.log(`   Word links:   ${linkCount}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

