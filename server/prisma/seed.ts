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
  words: { word: string; meaning: string; image: string; position: number }[];
}

const phonemes: PhonemeSeed[] = [
  // =====================
  // Vowels — Monophthongs (12)
  // =====================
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
        { imageUrl: "/assets/video/mouth/iː.mp4", view: "front", description: "正面：嘴角向两侧展开，嘴唇扁平" }
      ],
    words: [
      { word: "see", meaning: "看见", image: "👁️", position: 1 },
      { word: "green", meaning: "绿色", image: "🟢", position: 2 },
      { word: "sheep", meaning: "绵羊", image: "🐑", position: 2 },
      { word: "tree", meaning: "树", image: "🌳", position: 2 },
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
        { imageUrl: "/assets/video/mouth/ɪ.mp4", view: "front", description: "正面：嘴角微展，比 /iː/ 放松" }
      ],
    words: [
      { word: "fish", meaning: "鱼", image: "🐟", position: 1 },
      { word: "big", meaning: "大的", image: "🦖", position: 1 },
      { word: "pig", meaning: "猪", image: "🐷", position: 1 },
      { word: "sit", meaning: "坐", image: "🪑", position: 1 },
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
        { imageUrl: "/assets/video/mouth/e.mp4", view: "front", description: "正面：嘴巴自然张开，上下齿间约一食指宽" }
      ],
    words: [
      { word: "bed", meaning: "床", image: "🛏️", position: 1 },
      { word: "red", meaning: "红色", image: "🔴", position: 1 },
      { word: "egg", meaning: "鸡蛋", image: "🥚", position: 0 },
      { word: "pen", meaning: "笔", image: "🖊️", position: 1 },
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
        { imageUrl: "/assets/video/mouth/æ.mp4", view: "front", description: "正面：嘴巴充分张开，上下齿间距大" }
      ],
    words: [
      { word: "cat", meaning: "猫", image: "🐱", position: 1 },
      { word: "apple", meaning: "苹果", image: "🍎", position: 0 },
      { word: "hat", meaning: "帽子", image: "🎩", position: 1 },
      { word: "bag", meaning: "包", image: "🎒", position: 1 },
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
        { imageUrl: "/assets/video/mouth/ʌ.mp4", view: "front", description: "正面：嘴巴自然微张，上下齿间距一小指" }
      ],
    words: [
      { word: "cup", meaning: "杯子", image: "☕", position: 1 },
      { word: "sun", meaning: "太阳", image: "☀️", position: 1 },
      { word: "bus", meaning: "公交车", image: "🚌", position: 1 },
      { word: "duck", meaning: "鸭子", image: "🦆", position: 1 },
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
        { imageUrl: "/assets/video/mouth/ɑː.mp4", view: "front", description: "正面：嘴巴张大呈圆形，可见喉咙" }
      ],
    words: [
      { word: "car", meaning: "汽车", image: "🚗", position: 1 },
      { word: "star", meaning: "星星", image: "⭐", position: 2 },
      { word: "heart", meaning: "心", image: "❤️", position: 1 },
      { word: "dark", meaning: "黑暗", image: "🌑", position: 1 },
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
        { imageUrl: "/assets/video/mouth/ɒ.mp4", view: "front", description: "正面：嘴巴张大，双唇略圆" }
      ],
    words: [
      { word: "dog", meaning: "狗", image: "🐕", position: 1 },
      { word: "hot", meaning: "热的", image: "🔥", position: 1 },
      { word: "box", meaning: "盒子", image: "📦", position: 1 },
      { word: "clock", meaning: "时钟", image: "🕐", position: 2 },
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
        { imageUrl: "/assets/video/mouth/ɔː.mp4", view: "front", description: "正面：双唇收圆突出呈小圆形" }
      ],
    words: [
      { word: "door", meaning: "门", image: "🚪", position: 1 },
      { word: "horse", meaning: "马", image: "🐴", position: 1 },
      { word: "ball", meaning: "球", image: "⚽", position: 1 },
      { word: "four", meaning: "四", image: "4️⃣", position: 1 },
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
        { imageUrl: "/assets/video/mouth/ʊ.mp4", view: "front", description: "正面：双唇收圆微突，开口较小" }
      ],
    words: [
      { word: "book", meaning: "书", image: "📖", position: 1 },
      { word: "foot", meaning: "脚", image: "🦶", position: 1 },
      { word: "cook", meaning: "做饭", image: "👨‍🍳", position: 1 },
      { word: "good", meaning: "好的", image: "👍", position: 1 },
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
        { imageUrl: "/assets/video/mouth/uː.mp4", view: "front", description: "正面：双唇收圆突出，形成小圆孔" }
      ],
    words: [
      { word: "moon", meaning: "月亮", image: "🌙", position: 1 },
      { word: "blue", meaning: "蓝色", image: "🔵", position: 2 },
      { word: "school", meaning: "学校", image: "🏫", position: 3 },
      { word: "zoo", meaning: "动物园", image: "🦁", position: 1 },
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
        { imageUrl: "/assets/video/mouth/ɜː.mp4", view: "front", description: "正面：嘴唇自然微张，不圆不扁" }
      ],
    words: [
      { word: "bird", meaning: "鸟", image: "🐦", position: 1 },
      { word: "girl", meaning: "女孩", image: "👧", position: 1 },
      { word: "work", meaning: "工作", image: "💼", position: 1 },
      { word: "nurse", meaning: "护士", image: "👩‍⚕️", position: 1 },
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
        { imageUrl: "/assets/video/mouth/ə.mp4", view: "front", description: "正面：嘴唇自然微张，完全放松" }
      ],
    words: [
      { word: "banana", meaning: "香蕉", image: "🍌", position: 1 },
      { word: "about", meaning: "关于", image: "ℹ️", position: 0 },
      { word: "teacher", meaning: "老师", image: "👩‍🏫", position: 5 },
      { word: "panda", meaning: "熊猫", image: "🐼", position: 4 },
    ],
  },

  // =====================
  // Vowels — Diphthongs (8)
  // =====================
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
        { imageUrl: "/assets/video/mouth/eɪ.mp4", view: "front", description: "正面：从半开滑向微闭，嘴角展开" }
      ],
    words: [
      { word: "cake", meaning: "蛋糕", image: "🎂", position: 1 },
      { word: "rain", meaning: "雨", image: "🌧️", position: 1 },
      { word: "play", meaning: "玩", image: "🎮", position: 2 },
      { word: "eight", meaning: "八", image: "8️⃣", position: 0 },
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
        { imageUrl: "/assets/video/mouth/aɪ.mp4", view: "front", description: "正面：从大开口滑向微闭" }
      ],
    words: [
      { word: "fly", meaning: "飞", image: "✈️", position: 2 },
      { word: "five", meaning: "五", image: "5️⃣", position: 1 },
      { word: "rice", meaning: "米饭", image: "🍚", position: 1 },
      { word: "bike", meaning: "自行车", image: "🚲", position: 1 },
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
        { imageUrl: "/assets/video/mouth/ɔɪ.mp4", view: "front", description: "正面：嘴唇从圆滑向展" }
      ],
    words: [
      { word: "boy", meaning: "男孩", image: "👦", position: 0 },
      { word: "toy", meaning: "玩具", image: "🧸", position: 0 },
      { word: "coin", meaning: "硬币", image: "🪙", position: 0 },
      { word: "noise", meaning: "噪音", image: "📢", position: 0 },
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
        { imageUrl: "/assets/video/mouth/əʊ.mp4", view: "front", description: "正面：嘴唇从微张滑向收圆" }
      ],
    words: [
      { word: "boat", meaning: "船", image: "⛵", position: 0 },
      { word: "snow", meaning: "雪", image: "❄️", position: 2 },
      { word: "home", meaning: "家", image: "🏠", position: 1 },
      { word: "nose", meaning: "鼻子", image: "👃", position: 1 },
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
        { imageUrl: "/assets/video/mouth/aʊ.mp4", view: "front", description: "正面：从大开口滑向收圆" }
      ],
    words: [
      { word: "cow", meaning: "奶牛", image: "🐄", position: 0 },
      { word: "house", meaning: "房子", image: "🏠", position: 0 },
      { word: "cloud", meaning: "云", image: "☁️", position: 2 },
      { word: "mouse", meaning: "老鼠", image: "🐭", position: 0 },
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
        { imageUrl: "/assets/video/mouth/ɪə.mp4", view: "front", description: "正面：嘴唇从微展滑向自然张开" }
      ],
    words: [
      { word: "ear", meaning: "耳朵", image: "👂", position: 0 },
      { word: "deer", meaning: "鹿", image: "🦌", position: 0 },
      { word: "near", meaning: "附近", image: "📍", position: 0 },
      { word: "hear", meaning: "听见", image: "🔊", position: 0 },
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
        { imageUrl: "/assets/video/mouth/eə.mp4", view: "front", description: "正面：从半开滑向自然微张" }
      ],
    words: [
      { word: "bear", meaning: "熊", image: "🐻", position: 0 },
      { word: "hair", meaning: "头发", image: "💇", position: 0 },
      { word: "chair", meaning: "椅子", image: "🪑", position: 0 },
      { word: "pear", meaning: "梨", image: "🍐", position: 0 },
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
        { imageUrl: "/assets/video/mouth/ʊə.mp4", view: "front", description: "正面：嘴唇从微圆滑向自然" }
      ],
    words: [
      { word: "tour", meaning: "旅游", image: "🧳", position: 0 },
      { word: "poor", meaning: "贫穷", image: "🪙", position: 0 },
      { word: "sure", meaning: "确定", image: "✅", position: 0 },
    ],
  },

  // =====================
  // Consonants — Plosives (6)
  // =====================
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
        { imageUrl: "/assets/video/mouth/p.mp4", view: "front", description: "正面：双唇紧闭后突然张开" }
      ],
    words: [
      { word: "pig", meaning: "猪", image: "🐷", position: 0 },
      { word: "pen", meaning: "笔", image: "🖊️", position: 0 },
      { word: "apple", meaning: "苹果", image: "🍎", position: 1 },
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
        { imageUrl: "/assets/video/mouth/b.mp4", view: "front", description: "正面：双唇紧闭后张开，声带振动" }
      ],
    words: [
      { word: "book", meaning: "书", image: "📖", position: 0 },
      { word: "bird", meaning: "鸟", image: "🐦", position: 0 },
      { word: "baby", meaning: "宝宝", image: "👶", position: 0 },
      { word: "ball", meaning: "球", image: "⚽", position: 0 },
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
        { imageUrl: "/assets/video/mouth/t.mp4", view: "front", description: "正面：嘴巴微张，舌尖抵上齿龈" }
      ],
    words: [
      { word: "tea", meaning: "茶", image: "🍵", position: 0 },
      { word: "toy", meaning: "玩具", image: "🧸", position: 0 },
      { word: "cat", meaning: "猫", image: "🐱", position: 2 },
      { word: "two", meaning: "二", image: "2️⃣", position: 0 },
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
        { imageUrl: "/assets/video/mouth/d.mp4", view: "front", description: "正面：舌尖抵上齿龈，声带振动" }
      ],
    words: [
      { word: "dog", meaning: "狗", image: "🐕", position: 0 },
      { word: "door", meaning: "门", image: "🚪", position: 0 },
      { word: "red", meaning: "红色", image: "🔴", position: 2 },
      { word: "bird", meaning: "鸟", image: "🐦", position: 3 },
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
        { imageUrl: "/assets/video/mouth/k.mp4", view: "front", description: "正面：嘴巴微张，舌后部抬起" }
      ],
    words: [
      { word: "cat", meaning: "猫", image: "🐱", position: 0 },
      { word: "cake", meaning: "蛋糕", image: "🎂", position: 0 },
      { word: "book", meaning: "书", image: "📖", position: 3 },
      { word: "cup", meaning: "杯子", image: "☕", position: 0 },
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
        { imageUrl: "/assets/video/mouth/g.mp4", view: "front", description: "正面：口型与 /k/ 相同，声带振动" }
      ],
    words: [
      { word: "girl", meaning: "女孩", image: "👧", position: 0 },
      { word: "green", meaning: "绿色", image: "🟢", position: 0 },
      { word: "egg", meaning: "鸡蛋", image: "🥚", position: 1 },
      { word: "dog", meaning: "狗", image: "🐕", position: 2 },
    ],
  },

  // =====================
  // Consonants — Fricatives (9)
  // =====================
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
        { imageUrl: "/assets/video/mouth/f.mp4", view: "front", description: "正面：上齿轻咬下唇" }
      ],
    words: [
      { word: "fish", meaning: "鱼", image: "🐟", position: 0 },
      { word: "foot", meaning: "脚", image: "🦶", position: 0 },
      { word: "four", meaning: "四", image: "4️⃣", position: 0 },
      { word: "five", meaning: "五", image: "5️⃣", position: 0 },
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
        { imageUrl: "/assets/video/mouth/v.mp4", view: "front", description: "正面：口型与 /f/ 相同，声带振动" }
      ],
    words: [
      { word: "five", meaning: "五", image: "5️⃣", position: 0 },
      { word: "love", meaning: "爱", image: "❤️", position: 2 },
      { word: "van", meaning: "货车", image: "🚐", position: 0 },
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
        { imageUrl: "/assets/video/mouth/θ.mp4", view: "front", description: "正面：舌尖露出于上下齿间" }
      ],
    words: [
      { word: "three", meaning: "三", image: "3️⃣", position: 0 },
      { word: "mouth", meaning: "嘴巴", image: "👄", position: 3 },
      { word: "think", meaning: "思考", image: "🤔", position: 0 },
      { word: "tooth", meaning: "牙齿", image: "🦷", position: 2 },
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
        { imageUrl: "/assets/video/mouth/ð.mp4", view: "front", description: "正面：口型与 /θ/ 相同，声带振动" }
      ],
    words: [
      { word: "mother", meaning: "妈妈", image: "👩", position: 2 },
      { word: "father", meaning: "爸爸", image: "👨", position: 2 },
      { word: "this", meaning: "这个", image: "👉", position: 0 },
      { word: "that", meaning: "那个", image: "☝️", position: 0 },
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
        { imageUrl: "/assets/video/mouth/s.mp4", view: "front", description: "正面：嘴角微展，上下齿闭合" }
      ],
    words: [
      { word: "sun", meaning: "太阳", image: "☀️", position: 0 },
      { word: "star", meaning: "星星", image: "⭐", position: 0 },
      { word: "school", meaning: "学校", image: "🏫", position: 0 },
      { word: "mouse", meaning: "老鼠", image: "🐭", position: 3 },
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
        { imageUrl: "/assets/video/mouth/z.mp4", view: "front", description: "正面：口型与 /s/ 相同，声带振动" }
      ],
    words: [
      { word: "zoo", meaning: "动物园", image: "🦁", position: 0 },
      { word: "nose", meaning: "鼻子", image: "👃", position: 2 },
      { word: "zero", meaning: "零", image: "0️⃣", position: 0 },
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
        { imageUrl: "/assets/video/mouth/ʃ.mp4", view: "front", description: "正面：双唇微突，上下齿靠近" }
      ],
    words: [
      { word: "fish", meaning: "鱼", image: "🐟", position: 2 },
      { word: "ship", meaning: "船", image: "🚢", position: 0 },
      { word: "shoe", meaning: "鞋", image: "👟", position: 0 },
      { word: "sheep", meaning: "绵羊", image: "🐑", position: 0 },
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
        { imageUrl: "/assets/video/mouth/ʒ.mp4", view: "front", description: "正面：口型与 /ʃ/ 相同，声带振动" }
      ],
    words: [
      { word: "television", meaning: "电视", image: "📺", position: 6 },
      { word: "usually", meaning: "通常", image: "🔄", position: 1 },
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
        { imageUrl: "/assets/video/mouth/h.mp4", view: "front", description: "正面：嘴巴自然张开，气流自由呼出" }
      ],
    words: [
      { word: "hat", meaning: "帽子", image: "🎩", position: 0 },
      { word: "house", meaning: "房子", image: "🏠", position: 0 },
      { word: "heart", meaning: "心", image: "❤️", position: 0 },
      { word: "horse", meaning: "马", image: "🐴", position: 0 },
    ],
  },

  // =====================
  // Consonants — Affricates (2)
  // =====================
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
        { imageUrl: "/assets/video/mouth/tʃ.mp4", view: "front", description: "正面：双唇微突，舌尖抵上齿龈后" }
      ],
    words: [
      { word: "chair", meaning: "椅子", image: "🪑", position: 0 },
      { word: "chicken", meaning: "鸡", image: "🐔", position: 0 },
      { word: "teacher", meaning: "老师", image: "👩‍🏫", position: 3 },
      { word: "lunch", meaning: "午餐", image: "🍱", position: 3 },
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
        { imageUrl: "/assets/video/mouth/dʒ.mp4", view: "front", description: "正面：口型与 /tʃ/ 相同，声带振动" }
      ],
    words: [
      { word: "orange", meaning: "橙子", image: "🍊", position: 4 },
      { word: "bridge", meaning: "桥", image: "🌉", position: 3 },
      { word: "juice", meaning: "果汁", image: "🧃", position: 0 },
      { word: "jump", meaning: "跳", image: "🦘", position: 0 },
    ],
  },

  // =====================
  // Consonants — Nasals (3)
  // =====================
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
        { imageUrl: "/assets/video/mouth/m.mp4", view: "front", description: "正面：双唇紧闭" }
      ],
    words: [
      { word: "moon", meaning: "月亮", image: "🌙", position: 0 },
      { word: "mother", meaning: "妈妈", image: "👩", position: 0 },
      { word: "mouse", meaning: "老鼠", image: "🐭", position: 0 },
      { word: "home", meaning: "家", image: "🏠", position: 2 },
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
        { imageUrl: "/assets/video/mouth/n.mp4", view: "front", description: "正面：嘴巴微张，舌尖抵上齿龈" }
      ],
    words: [
      { word: "nose", meaning: "鼻子", image: "👃", position: 0 },
      { word: "nine", meaning: "九", image: "9️⃣", position: 0 },
      { word: "sun", meaning: "太阳", image: "☀️", position: 2 },
      { word: "green", meaning: "绿色", image: "🟢", position: 4 },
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
        { imageUrl: "/assets/video/mouth/ŋ.mp4", view: "front", description: "正面：嘴巴微张，舌后部抬升" }
      ],
    words: [
      { word: "sing", meaning: "唱歌", image: "🎤", position: 2 },
      { word: "king", meaning: "国王", image: "👑", position: 2 },
      { word: "long", meaning: "长的", image: "📏", position: 2 },
      { word: "monkey", meaning: "猴子", image: "🐒", position: 2 },
    ],
  },

  // =====================
  // Consonants — Liquids & Glides (4)
  // =====================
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
        { imageUrl: "/assets/video/mouth/l.mp4", view: "front", description: "正面：舌尖抵上齿龈，嘴巴微张" }
      ],
    words: [
      { word: "lion", meaning: "狮子", image: "🦁", position: 0 },
      { word: "ball", meaning: "球", image: "⚽", position: 2 },
      { word: "apple", meaning: "苹果", image: "🍎", position: 3 },
      { word: "blue", meaning: "蓝色", image: "🔵", position: 0 },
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
        { imageUrl: "/assets/video/mouth/r.mp4", view: "front", description: "正面：双唇微突，舌尖卷起" }
      ],
    words: [
      { word: "red", meaning: "红色", image: "🔴", position: 0 },
      { word: "rice", meaning: "米饭", image: "🍚", position: 0 },
      { word: "rain", meaning: "雨", image: "🌧️", position: 0 },
      { word: "rabbit", meaning: "兔子", image: "🐰", position: 0 },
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
        { imageUrl: "/assets/video/mouth/j.mp4", view: "front", description: "正面：嘴角展开，舌前部抬起" }
      ],
    words: [
      { word: "yellow", meaning: "黄色", image: "🟡", position: 0 },
      { word: "yes", meaning: "是的", image: "✅", position: 0 },
      { word: "you", meaning: "你", image: "👉", position: 0 },
      { word: "yogurt", meaning: "酸奶", image: "🥛", position: 0 },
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
        { imageUrl: "/assets/video/mouth/w.mp4", view: "front", description: "正面：双唇收圆突出，形成小圆" }
      ],
    words: [
      { word: "water", meaning: "水", image: "💧", position: 0 },
      { word: "window", meaning: "窗户", image: "🪟", position: 0 },
      { word: "one", meaning: "一", image: "1️⃣", position: 0 },
      { word: "winter", meaning: "冬天", image: "⛄", position: 0 },
    ],
  },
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
      nickname: "demo",
      password: "$2b$10$placeholder", // bcrypt hash will be replaced by actual registration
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
