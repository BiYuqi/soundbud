import type { Translations } from "./zh";

const en: Translations = {
  // Navigation
  "nav.home": "Home",
  "nav.learn": "Learn",
  "nav.practice": "Practice",
  "nav.profile": "Profile",
  "nav.logout": "Logout",

  // Auth - shared
  "auth.nickname": "Nickname",
  "auth.password": "Password",
  "auth.loggingIn": "Logging in…",
  "auth.creatingAccount": "Creating account…",

  // Login
  "login.title": "PhonoKids",
  "login.subtitle": "Welcome back! Ready to learn? 🎉",
  "login.nicknameLabel": "👤 Nickname",
  "login.nicknamePlaceholder": "Your nickname",
  "login.passwordLabel": "🔒 Password",
  "login.passwordPlaceholder": "••••••",
  "login.fillBoth": "Please fill in both fields!",
  "login.loginBtn": "Login 🚀",
  "login.noAccount": "Don't have an account?",
  "login.signUp": "Sign up here!",
  "login.failed": "Login failed. Please try again.",

  // Register
  "register.title": "Join PhonoKids",
  "register.subtitle": "Let's learn English sounds together! 🎵",
  "register.nicknameLabel": "👤 Pick a nickname",
  "register.nicknamePlaceholder": "e.g. SuperLearner",
  "register.passwordLabel": "🔒 Create a password",
  "register.passwordPlaceholder": "At least 6 characters",
  "register.passwordHint": "🛡️ We'll keep your learning progress safe!",
  "register.passwordMin": "Password needs at least 6 characters!",
  "register.nicknameRequired": "Please enter a nickname!",
  "register.registerBtn": "Start Learning! 🎉",
  "register.hasAccount": "Already have an account?",
  "register.loginHere": "Login here!",
  "register.failed": "Registration failed. Please try again.",

  // Logout
  "logout.title": "Are you sure?",
  "logout.message": "You'll need to login again",
  "logout.confirm": "Logout",
  "logout.cancel": "Cancel",

  // Language
  "lang.switch": "中文",
  "lang.label": "Language",

  // Learning Map
  "learn.title": "Learning Map",
  "learn.subtitle": "Explore all 44 English phonemes! Tap a card to start learning.",
  "learn.progress": "📊 Learning Progress",
  "learn.noPhonemes": "No phonemes found",
  "learn.tryDifferent": "Try selecting a different category",
  "learn.all": "All",

  // Phoneme status
  "status.completed": "Mastered",
  "status.learning": "Learning",
  "status.not_started": "Not Started",

  // Category types
  "cat.vowel": "Vowels",
  "cat.consonant": "Consonants",

  // Vowel subtypes
  "cat.long": "Long",
  "cat.short": "Short",
  "cat.diphthong": "Diphthong",

  // Consonant subtypes
  "cat.plosive": "Plosive",
  "cat.fricative": "Fricative",
  "cat.affricate": "Affricate",
  "cat.nasal": "Nasal",
  "cat.liquid": "Liquid",
  "cat.glide": "Glide",

  // Dashboard
  "dashboard.welcome": "Welcome, Learner! 👋",
  "dashboard.phonemesLearned": "Phonemes Learned",
  "dashboard.practiceScore": "Practice Score",
  "dashboard.dayStreak": "Day Streak",

  // Practice
  "practice.title": "Practice",
  "practice.subtitle": "Choose a practice mode to sharpen your skills!",
  "practice.listenMatch": "Listen & Match",
  "practice.spellIt": "Spell It",
  "practice.minimalPairs": "Minimal Pairs",
  "practice.recordCompare": "Record & Compare",
  "practice.comingSoon": "Coming soon",

  // Phoneme Detail
  "detail.comingSoon": "Phoneme detail coming soon",
  "detail.title": "Phoneme Detail",
  "detail.audio": "Audio",
  "detail.play": "Play",
  "detail.pause": "Pause",
  "detail.speed": "Speed",
  "detail.loop": "Loop",
  "detail.noAudio": "No audio available",
  "detail.tips": "Pronunciation Tips",
  "detail.mouthShape": "Mouth Shape",
  "detail.front": "Front",
  "detail.side": "Side",
  "detail.noMouthShape": "No mouth shape available",
  "detail.words": "Related Words",
  "detail.startPractice": "Start Practice",
  "detail.prev": "Previous",
  "detail.next": "Next",
  "detail.backToMap": "Back to Map",
  "detail.notFound": "Phoneme Not Found",
  "detail.notFoundMessage": "This phoneme doesn't exist. Let's try another!",
  "detail.enlarge": "Click to enlarge",
  "detail.closeLightbox": "Close",

  // Word Detail
  "word.back": "Back",
  "word.breakdown": "Phoneme Breakdown",
  "word.letter": "Letter",
  "word.phoneme": "Phoneme",
  "word.playWord": "Play word pronunciation",
  "word.relatedWords": "Related Words",
  "word.relatedHint": "These words share phonemes with the current word. Learn them together!",
  "word.notFound": "Word Not Found",
  "word.notFoundMessage": "This word doesn't exist. Let's try another!",

  // Profile
  "profile.comingSoon": "Profile page coming soon",

  // Error & Not Found
  "error.oops": "Oops! Something went wrong",
  "error.tryAgain": "Try Again",
  "error.loadFailed": "Failed to load",
  "notFound.title": "Page Not Found",
  "notFound.message": "This page doesn't exist. Let's go back home!",
  "notFound.backHome": "🏠 Back to Home",
};

export default en;
