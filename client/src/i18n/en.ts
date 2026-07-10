import type { Translations } from "./zh";

const en: Translations = {
  // Navigation
  "nav.home": "Home",
  "nav.learn": "Learn",
  "nav.practice": "Practice",
  "nav.profile": "Profile",
  "nav.review": "Review",
  "nav.logout": "Logout",
  "nav.forest": "Base",
  "nav.explore": "Adventure",
  "nav.challenge": "Training",
  "nav.collection": "Codex",
  "nav.store": "Workshop",

  // Auth - shared
  "auth.nickname": "Nickname",
  "auth.password": "Password",
  "auth.loggingIn": "Logging in…",
  "auth.creatingAccount": "Creating account…",

  // Login
  "login.title": "PhonoKids",
  "login.subtitle": "Welcome back! Ready to learn? 🎉",
  "login.usernameLabel": "👤 Username",
  "login.usernamePlaceholder": "Your username",
  "login.passwordLabel": "🔒 Password",
  "login.passwordPlaceholder": "••••••",
  "login.fillBoth": "Please enter username and password!",
  "login.loginBtn": "Login 🚀",
  "login.noAccount": "Don't have an account?",
  "login.signUp": "Sign up here!",
  "login.failed": "Login failed. Please try again.",

  // Register
  "register.title": "Join PhonoKids",
  "register.subtitle": "Let's learn English sounds together! 🎵",
  "register.usernameLabel": "👤 Username",
  "register.usernamePlaceholder": "Choose a login name",
  "register.usernameRequired": "Please enter a username!",
  "register.nicknameLabel": "✨ Nickname",
  "register.nicknamePlaceholder": "How others see you (optional)",
  "register.optional": "optional",
  "register.passwordLabel": "🔒 Create a password",
  "register.passwordPlaceholder": "At least 6 characters",
  "register.passwordHint": "🛡️ We'll keep your learning progress safe!",
  "register.passwordMin": "Password needs at least 6 characters!",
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

  // Dashboard (reused label)
  "learn.progress": "📊 Learning Progress",

  // Continent Map (G3, legacy)
  "map.title": "Sound Isles",
  "map.subtitle": "Listen closely — catch the sound monsters hiding in the grass!",
  "map.materials": "Materials",
  "map.conquered": "Conquered",
  "map.loading": "Drawing the continent…",
  "map.empty": "No shrines in this region yet",
  "map.lockedPrefix": "🔒 Conquer ",
  "map.lockedSuffix": " more to unlock",
  "map.enter": "Enter Shrine",
  "map.mastery": "Mastery",
  "map.regionLocked": "Region locked",

  // Archipelago map (S1)
  "map.isleSuffix": " Isle",
  "map.home": "My Island",
  "map.underConstruction": "Under Construction",
  "map.captured": "Captured",
  "map.notCaptured": "Not captured yet",
  "map.captureUnlockPrefix": "Capture ",
  "map.captureUnlockSuffix": " more to unlock",
  "map.enterHabitat": "Enter",
  "map.islandLocked": "This isle is not unlocked yet",

  // Encounter (S3 catch loop)
  "encounter.back": "Back",
  "encounter.firstBadge": "First Encounter",
  "encounter.reencounterBadge": "Re-encounter",
  "encounter.whoIsCalling": "Who's calling?",
  "encounter.replay": "Replay",
  "encounter.wrongHint": "It got away — listen again!",
  "encounter.correctCatch": "Gotcha!",
  "encounter.correctTwin": "You heard it! Nice ear!",

  // Continent regions
  "region.vowel_plains": "Vowel Plains",
  "region.diphthong_valley": "Diphthong Valley",
  "region.plosive_volcano": "Plosive Volcano",
  "region.fricative_desert": "Fricative Desert",
  "region.affricate_canyon": "Affricate Canyon",
  "region.nasal_swamp": "Nasal Swamp",
  "region.approximant_forest": "Approximant Forest",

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
  "dashboard.phonemesLearned": "Learned Today",
  "dashboard.practiceCount": "Practices",
  "dashboard.practiceScore": "Practice Score",
  "dashboard.dayStreak": "Day Streak",
  "dashboard.days": "days",
  "dashboard.quickActions": "Quick Actions",
  "dashboard.startLearning": "Start Learning",
  "dashboard.continueLast": "Continue",
  "dashboard.todayPractice": "Practice",
  "dashboard.noLastPhoneme": "No learning records yet",
  "dashboard.recentActivity": "Recent Activity",
  "dashboard.noRecentActivity": "No practice records yet. Let's go practice!",
  "dashboard.onboardingTitle": "Welcome to PhonoKids! 🎉",
  "dashboard.onboardingMessage": "Tap \"Start Learning\" below to explore all 44 English phonemes and begin your pronunciation journey!",
  "dashboard.onboardingCTA": "Start Learning",

  // Practice
  "practice.title": "Practice",
  "practice.subtitle": "Choose a practice mode to sharpen your skills!",
  "practice.listenMatch": "Listen & Match",
  "practice.matchMode": "Phoneme Match",
  "practice.spellIt": "Spell It",
  "practice.minimalPairs": "Minimal Pairs",
  "practice.recordCompare": "Record & Compare",
  "practice.comingSoon": "Coming soon",

  // Practice mode descriptions
  "practice.listenDesc": "Listen to the sound and pick the correct phoneme",
  "practice.matchDesc": "See a word and pick the phoneme it contains",
  "practice.spellDesc": "See a word and spell it with phonemes",
  "practice.minimalDesc": "Listen and tell similar sounds apart",

  // Practice prompts
  "practice.listenPrompt": "👂 Listen carefully — which phoneme is this?",
  "practice.matchPrompt": "🔍 Which phoneme is in this word?",
  "practice.matchHint": "Pick the phoneme in this word",
  "practice.spellPrompt": "✍️ What sound does this letter make?",
  "practice.spellHintPrefix": "Position ",
  "practice.spellHintSuffix": " — which phoneme?",
  "practice.minimalPrompt": "👂 Listen — which phoneme do you hear?",
  "practice.minimalHint": "Pick the phoneme you heard",

  // Practice flow
  "practice.question": "Question",
  "practice.correct": "Correct!",
  "practice.wrong": "Not quite",
  "practice.tryAgainHint": "Not quite, try again!",
  "practice.oneMoreChance": "You have one more chance 💪",
  "practice.nextQuestion": "Next",
  "practice.exit": "Exit",
  "practice.loading": "Preparing questions…",
  "practice.error": "Failed to load, please retry",

  // Results
  "practice.results": "Results",
  "practice.yourScore": "Score",
  "practice.scoreLabel": "pts",
  "practice.correctCount": "Correct",
  "practice.time": "Time",
  "practice.questionsCount": "Questions",
  "practice.mistakes": "Mistakes",
  "practice.mistakeItem": "Wrong answer",
  "practice.tryAgain": "Try Again",
  "practice.backToModes": "Change Mode",
  "practice.perfect": "Perfect score! 🎉",
  "practice.greatJob": "Great job! Well done!",
  "practice.goodEffort": "Good effort, keep it up!",
  "practice.keepPracticing": "Don't give up, practice makes perfect! 💪",
  "practice.retry": "Retry",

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

  // Review
  "review.title": "Review Center",
  "review.subtitle": "Review mistakes and strengthen weak spots!",
  "review.empty": "No mistakes — awesome!",
  "review.emptyHint": "Keep practicing to maintain your streak",
  "review.errorCount": "Errors",
  "review.lastError": "Last error",

  // Stats
  "stats.weekActivity": "This Week",
  "stats.noActivity": "No practice this week yet",
  "stats.minutes": "min",
  "stats.sun": "Sun",
  "stats.mon": "Mon",
  "stats.tue": "Tue",
  "stats.wed": "Wed",
  "stats.thu": "Thu",
  "stats.fri": "Fri",
  "stats.sat": "Sat",

  // Profile
  "profile.comingSoon": "Profile page coming soon",
  "profile.myProfile": "My Learning Profile",
  "profile.overallProgress": "Overall Progress",
  "profile.guest": "Learner",
  "profile.editNickname": "Edit Nickname",
  "profile.save": "Save",
  "profile.cancel": "Cancel",
  "profile.saved": "Saved!",
  "profile.saveFailed": "Save failed",
  "profile.nicknameTaken": "Nickname already taken",
  "profile.chooseAvatar": "Choose Avatar",
  "profile.clearData": "Clear Learning Data",
  "profile.clearDataWarning": "This will delete all your learning records and progress. This cannot be undone!",
  "profile.clearDataConfirm": "Are you sure you want to clear all data?",
  "profile.clearDataDone": "Data cleared",
  "profile.stats": "Learning Stats",
  "profile.totalPractices": "Total Practices",
  "profile.avgScore": "Average Score",
  "profile.bestStreak": "Best Streak",

  // Error & Not Found
  "error.oops": "Oops! Something went wrong",
  "error.tryAgain": "Try Again",
  "error.loadFailed": "Failed to load",
  "notFound.title": "Page Not Found",
  "notFound.message": "This page doesn't exist. Let's go back home!",
  "notFound.backHome": "🏠 Back to Home",
};

export default en;
