import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import "dotenv/config";

const prisma = new PrismaClient({
  adapter: new PrismaLibSql({
    url: process.env["DATABASE_URL"] ?? "file:./dev.db",
  }),
});

interface PhonemeSeed {
  symbol: string;
  type: string;
  subtype: string;
  description: string;
  difficulty: number;
  sortOrder: number;
  tips: string;
  mouthShapes: { imageUrl: string; view: string; description: string }[];
  words: { word: string; meaning: string; image: string; phonetic: string; audio: string; position: number }[];
}

const phonemes: PhonemeSeed[] = [
  {
    symbol: "/iː/",
    type: "vowel",
    subtype: "long",
    description: "长元音 [i:] — 舌尖抵下齿，舌前部向硬腭抬起，嘴唇向两侧拉开",
    difficulty: 1,
    sortOrder: 1,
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
    subtype: "liquid",
    description: "浊辅音 [r] — 舌尖向硬腭卷起，气流通过，声带振动",
    difficulty: 3,
    sortOrder: 42,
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

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data (order matters due to FK constraints)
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
      },
    });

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

