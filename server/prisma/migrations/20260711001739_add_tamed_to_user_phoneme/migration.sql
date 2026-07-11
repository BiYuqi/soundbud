-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_UserPhoneme" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "phonemeId" INTEGER NOT NULL,
    "learnCount" INTEGER NOT NULL DEFAULT 0,
    "mastery" INTEGER NOT NULL DEFAULT 0,
    "isCollected" BOOLEAN NOT NULL DEFAULT false,
    "fedCount" INTEGER NOT NULL DEFAULT 0,
    "spriteLevel" INTEGER NOT NULL DEFAULT 1,
    "soundBlocks" INTEGER NOT NULL DEFAULT 0,
    "tamed" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "UserPhoneme_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "UserPhoneme_phonemeId_fkey" FOREIGN KEY ("phonemeId") REFERENCES "Phoneme" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_UserPhoneme" ("fedCount", "id", "isCollected", "learnCount", "mastery", "phonemeId", "soundBlocks", "spriteLevel", "userId") SELECT "fedCount", "id", "isCollected", "learnCount", "mastery", "phonemeId", "soundBlocks", "spriteLevel", "userId" FROM "UserPhoneme";
DROP TABLE "UserPhoneme";
ALTER TABLE "new_UserPhoneme" RENAME TO "UserPhoneme";
CREATE UNIQUE INDEX "UserPhoneme_userId_phonemeId_key" ON "UserPhoneme"("userId", "phonemeId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
