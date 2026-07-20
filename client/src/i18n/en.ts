import type { Translations } from "./zh";

const en: Translations = {
  // Navigation
  "nav.profile": "Profile",
  "nav.logout": "Logout",
  "nav.forest": "My Island",
  "nav.explore": "Adventure",
  "nav.challenge": "Training",
  "nav.battle": "Pirate Bay",
  "nav.collection": "Codex",

  // Auth - shared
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

  // Sound effects toggle (S10)
  "sfx.mute": "Mute",
  "sfx.unmute": "Sound",
  "sfx.settingLabel": "Sound Effects",
  "sfx.settingHint": "Turn off to silence all interaction sound effects",

  // Countdown speed (S11)
  "countdownSpeed.settingLabel": "Countdown Speed",
  "countdownSpeed.settingHint": "Answer faster for more sound blocks!",
  "countdownSpeed.fast": "⚡Fast 3s",
  "countdownSpeed.normal": "🙂Normal 5s",
  "countdownSpeed.slow": "🐢Slow 8s",

  // Archipelago map (S1)
  "map.mastery": "Mastery",
  "map.isleSuffix": " Isle",
  "map.captured": "Captured",
  "map.captureUnlockPrefix": "Capture ",
  "map.captureUnlockSuffix": " more to unlock",
  "map.enterHabitat": "Enter",
  "map.continueCta": "Continue",

  // Encounter (S3 catch loop)
  "encounter.back": "Back",
  "encounter.firstBadge": "First time meeting!",
  "encounter.reencounterBadge": "We meet again!",
  "encounter.whoIsCalling": "Who's calling?",
  "encounter.replay": "Replay",
  "encounter.wrongHint": "It got away — listen again!",
  "encounter.correctCatch": "Gotcha!",
  "encounter.correctTwin": "You heard it! Nice ear!",
  "encounter.timeoutEscaped": "Too slow — it got away!",
  "encounter.fastAnswerBadge": "⚡Quick +1",
  "encounter.rewardCapped": "(Today's reward limit reached — come back tomorrow)",

  // Taming ceremony (S4)
  "tame.step1Title": "Its Call",
  "tame.step2Title": "Learn to Call",
  "tame.step3Title": "Call It Back",
  "tame.stepPrefix": "Step ",
  "tame.stepSuffix": "",
  "tame.next": "Next",
  "tame.countdownPrompt": "Repeat along with it!",
  "tame.repeatDone": "Done Repeating",
  "tame.completeTitle": "Tamed!",
  "tame.completeHint": "Codex entry unlocked",
  "tame.loading": "Waking it up…",
  "tame.notTameable": "This one hasn't been caught yet — go catch it first!",
  "tame.micDenied": "No mic access — no worries, let's practice a different way!",
  "tame.recording": "Recording…",
  "tame.stopRecording": "Stop Recording",
  "tame.yourRecording": "Your Recording",
  "tame.originalAudio": "Original",
  "tame.vs": "VS",
  "tame.retry": "Try Again",
  "tame.skipRating": "Good Enough",
  "tame.evaluating": "Scoring…",
  "tame.finish": "Done",

  // Codex (S4, S17 header revamp)
  "collection.title": "Sound Codex",
  "collection.caughtStat": "Caught",
  "collection.tamedStat": "Tamed",
  "collection.tamedBadge": "Tamed",
  "collection.twinBadge": "Twins",
  "collection.loading": "Sorting the codex…",
  "collection.locked": "Not caught yet",
  "collection.lockedHint": "Go catch it first to unlock its secret!",
  "collection.goEncounter": "Go Catch",
  "collection.backToCodex": "Back to Codex",
  "collection.detailCry": "Call",
  "collection.detailMouth": "Mouth Shape",
  "collection.blocksLabel": "Sound Blocks",
  "collection.reencounter": "🔊 Catch again for sound blocks!",
  "collection.goTame": "Go Tame",
  "collection.tamedLabel": "Tamed",
  "collection.notTamedLabel": "Not tamed yet",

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

  // Dashboard(formerly a standalone page; S5 merged its content into profile, only still-used keys kept)
  "dashboard.phonemesLearned": "Learned Today",
  "dashboard.practiceCount": "Practices",
  "dashboard.practiceScore": "Practice Score",
  "dashboard.dayStreak": "Day Streak",
  "dashboard.days": "days",
  "dashboard.recentActivity": "Recent Activity",
  "dashboard.noRecentActivity": "No practice records yet. Let's go practice!",

  // Practice (/practice route removed from nav/App.tsx in S7; code kept for future rework, so keys stay)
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
  "detail.audio": "Audio",
  "detail.play": "Play",
  "detail.pause": "Pause",
  "detail.loop": "Loop",
  "detail.noAudio": "No audio available",
  "detail.tips": "How to Make the Sound",
  "detail.mouthShape": "Mouth Shape",
  "detail.front": "Front",
  "detail.side": "Side",
  "detail.noMouthShape": "No mouth shape available",
  "detail.words": "It appears in these words",
  "detail.backToMap": "Back to Map",
  "detail.notFound": "Phoneme Not Found",

  // Word Detail
  "word.back": "Back",
  "word.breakdown": "Phoneme Breakdown",
  "word.phoneme": "Phoneme",
  "word.relatedWords": "Related Words",
  "word.relatedHint": "These words share phonemes with the current word. Learn them together!",
  "word.notFound": "Word Not Found",
  "word.notFoundMessage": "This word doesn't exist. Let's try another!",

  // Pirate Bay · Listening Boss Battle (S14)
  "battle.title": "Pirate Bay",
  "battle.subtitle": "Fight time! Use your ears to beat the noisy pirates!",
  "battle.emptyTitle": "The pirates don't know you yet",
  "battle.emptyHint": "Go catch a few sound monsters before you challenge them!",
  "battle.emptyCta": "Explore",
  "battle.readyTitle": "Ready?",
  "battle.readyHint": "The captain is waiting — listen closely before you strike!",
  "battle.startCta": "Start Battle",
  "battle.bossName": "Captain",
  "battle.critText": "Critical Hit!",
  "battle.bossCounterHint": "The pirate struck back!",
  "battle.replay": "Replay",
  "battle.tapToListenHint": "👆 Tap to listen!",
  "battle.audioRetryHint": "⚠️ Sound failed to load — tap to retry!",
  "battle.victoryTitle": "The pirates surrender!",
  "battle.victoryRewardsTitle": "This Round's Haul",
  "battle.victoryFirstBonusPrefix": "First win bonus +",
  "battle.victoryFirstBonusSuffix": " sound blocks!",
  "battle.victoryBackCta": "Close",
  "battle.defeatTitle": "The pirates pushed you back",
  "battle.defeatHint": "No worries — every hit you landed is saved. Try again!",
  "battle.retryCta": "Try Again",
  "battle.roundsOverTitle": "That batch is done",
  "battle.roundsOverHint": "Your progress is saved — tap below to jump right into the next batch!",
  "battle.lockedTooltip": "Finish the tutorial first",
  "battle.wonTodayHint": "You've already beaten the captain today — this round is just for bonus practice!",
  "battle.wonTodayBadge": "🏆 Defeated today · Bonus practice",
  "battle.loading": "Setting sail for Pirate Bay…",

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
  "profile.guest": "Learner",
  "profile.editNickname": "Edit Nickname",
  "profile.save": "Save",
  "profile.cancel": "Cancel",
  "profile.saved": "Saved!",
  "profile.saveFailed": "Save failed",
  "profile.chooseAvatar": "Choose Avatar",
  "profile.clearData": "Clear Learning Data",
  "profile.clearDataWarning": "This will delete all your learning records and progress. This cannot be undone!",
  "profile.clearDataConfirm": "Are you sure you want to clear all data?",
  "profile.soundBlocks": "Sound Blocks",
  "profile.codexProgress": "Codex Collected",
  "profile.battleVictories": "Pirate Bay Wins",
  "profile.achievementsUnlocked": "Achievements",
  "profile.autoJumpLabel": "Auto-jump to Next Chapter",
  "profile.autoJumpHint": "Jump to the chapter you haven't finished when entering the map",
  "profile.autoJumpOn": "On",
  "profile.autoJumpOff": "Off",

  // Base (S5 home island; forge table + guest orders retired in S18)
  "base.continueAdventure": "Continue Adventure",
  // S19 four-building navigation (the island itself is the nav, replacing the old sidebar)
  // S22: the achievement cottage was removed from the map; achievements moved into Settings.
  "base.building.explore": "Explore",
  "base.building.battle": "Pirate Bay",
  "base.building.collection": "Field Guide",
  "base.backToIsland": "Back to Island",
  "base.settings": "Settings",

  // Settings page (S19 19.3; language/sfx/logout migrated from the old Sidebar)
  // S22: merged in the old /profile page (avatar/nickname/growth stats/achievement wall/clear data).
  // S22 round 2: removed the Account/Data Management/About/Help/Privacy placeholder groups per user request —
  // they were static "coming soon" stubs that never shipped.
  "settings.title": "Settings",
  "settings.general": "General",
  "settings.profileSection": "Profile",
  "settings.growthSection": "Growth",
  "settings.achievementsSection": "Achievements",
  "settings.achievementHiddenName": "Mystery Achievement",
  "settings.achievementHiddenCondition": "Unlocks on a hidden condition",

  // World growth (S20 20.3: tame a phoneme -> a decoration grows on the island)
  "base.worldGrewPrefix": "Your world grew ",
  "base.worldGrewSuffix": "!",

  // FTUE onboarding (S6; S18 removed the middle forge step)
  "ftue.welcomeTitle": "Welcome to Sound Isles!",
  "ftue.welcomeBody": "Catch a sound monster, tame it, and watch your world grow!",
  "ftue.welcomeCta": "Let's Explore!",
  "ftue.skip": "Skip Tutorial",
  "ftue.tryHereHint": "Try this one!",
  "ftue.tameBanner": "Follow these three steps!",
  "ftue.celebrationText": "Awesome! Head home to see your island, then catch another sound monster!",

  // Error & Not Found
  "error.oops": "Oops! Something went wrong",
  "error.tryAgain": "Try Again",
  "error.loadFailed": "Failed to load",
  "notFound.title": "Page Not Found",
  "notFound.message": "This page doesn't exist. Let's go back home!",
  "notFound.backHome": "🏠 Back to Home",
};

export default en;
