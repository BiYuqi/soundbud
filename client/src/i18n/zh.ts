const zh = {
  // Navigation
  "nav.home": "首页",
  "nav.learn": "学习",
  "nav.practice": "练习",
  "nav.profile": "我的",
  "nav.logout": "退出登录",

  // Auth - shared
  "auth.nickname": "昵称",
  "auth.password": "密码",
  "auth.loggingIn": "登录中…",
  "auth.creatingAccount": "创建中…",

  // Login
  "login.title": "PhonoKids",
  "login.subtitle": "欢迎回来！准备好学习了吗？🎉",
  "login.nicknameLabel": "👤 昵称",
  "login.nicknamePlaceholder": "输入你的昵称",
  "login.passwordLabel": "🔒 密码",
  "login.passwordPlaceholder": "••••••",
  "login.fillBoth": "请填写昵称和密码！",
  "login.loginBtn": "登录 🚀",
  "login.noAccount": "还没有账号？",
  "login.signUp": "点这里注册！",
  "login.failed": "登录失败，请重试。",

  // Register
  "register.title": "加入 PhonoKids",
  "register.subtitle": "一起学习英语发音吧！🎵",
  "register.nicknameLabel": "👤 取个昵称",
  "register.nicknamePlaceholder": "例如：小学霸",
  "register.passwordLabel": "🔒 设置密码",
  "register.passwordPlaceholder": "至少 6 个字符",
  "register.passwordHint": "🛡️ 我们会保护好你的学习进度！",
  "register.passwordMin": "密码至少需要 6 个字符！",
  "register.nicknameRequired": "请输入昵称！",
  "register.registerBtn": "开始学习！🎉",
  "register.hasAccount": "已经有账号了？",
  "register.loginHere": "点这里登录！",
  "register.failed": "注册失败，请重试。",

  // Logout
  "logout.title": "确定要退出吗？",
  "logout.message": "退出后需要重新登录哦",
  "logout.confirm": "退出",
  "logout.cancel": "取消",

  // Language
  "lang.switch": "EN",
  "lang.label": "语言",

  // Learning Map
  "learn.title": "学习地图",
  "learn.subtitle": "探索全部 44 个英语音标！点击卡片开始学习。",
  "learn.progress": "📊 学习进度",
  "learn.noPhonemes": "没有找到音标",
  "learn.tryDifferent": "试试选择其他分类",
  "learn.all": "全部",

  // Phoneme status
  "status.completed": "已掌握",
  "status.learning": "学习中",
  "status.not_started": "未学习",

  // Category types
  "cat.vowel": "元音",
  "cat.consonant": "辅音",

  // Vowel subtypes
  "cat.long": "长元音",
  "cat.short": "短元音",
  "cat.diphthong": "双元音",

  // Consonant subtypes
  "cat.plosive": "爆破音",
  "cat.fricative": "摩擦音",
  "cat.affricate": "破擦音",
  "cat.nasal": "鼻音",
  "cat.liquid": "流音",
  "cat.glide": "滑音",

  // Dashboard
  "dashboard.welcome": "你好，小学习者！👋",
  "dashboard.phonemesLearned": "已学音标",
  "dashboard.practiceScore": "练习得分",
  "dashboard.dayStreak": "连续天数",

  // Practice
  "practice.title": "练习",
  "practice.subtitle": "选择一种练习方式，巩固你的发音！",
  "practice.listenMatch": "听音选择",
  "practice.spellIt": "拼写练习",
  "practice.minimalPairs": "最小对比",
  "practice.recordCompare": "录音对比",
  "practice.comingSoon": "即将上线",

  // Phoneme Detail
  "detail.comingSoon": "音标详情即将上线",
  "detail.title": "音标详情",
  "detail.audio": "发音",
  "detail.play": "播放",
  "detail.pause": "暂停",
  "detail.speed": "语速",
  "detail.loop": "循环",
  "detail.noAudio": "暂无音频",
  "detail.tips": "发音技巧",
  "detail.mouthShape": "口型示范",
  "detail.front": "正面",
  "detail.side": "侧面",
  "detail.noMouthShape": "暂无口型示意图",
  "detail.words": "相关单词",
  "detail.startPractice": "开始练习",
  "detail.prev": "上一个",
  "detail.next": "下一个",
  "detail.backToMap": "返回学习地图",
  "detail.notFound": "音标未找到",
  "detail.notFoundMessage": "这个音标不存在哦，我们换个看看？",
  "detail.enlarge": "点击放大",
  "detail.closeLightbox": "关闭",

  // Word Detail
  "word.back": "返回",
  "word.breakdown": "音标拆解",
  "word.letter": "字母",
  "word.phoneme": "音标",
  "word.playWord": "播放单词发音",
  "word.relatedWords": "相关单词",
  "word.relatedHint": "这些单词和当前单词有共同的音标，一起学习吧！",
  "word.notFound": "单词未找到",
  "word.notFoundMessage": "这个单词不存在哦，我们换个看看？",

  // Profile
  "profile.comingSoon": "个人主页即将上线",

  // Error & Not Found
  "error.oops": "哎呀，出问题了！",
  "error.tryAgain": "再试一次",
  "error.loadFailed": "加载失败",
  "notFound.title": "找不到页面",
  "notFound.message": "这个页面不存在，我们回家吧！",
  "notFound.backHome": "🏠 回到首页",
};

export default zh;
export type Translations = typeof zh;
