-- CreateTable
CREATE TABLE "UserBuild" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "blueprintKey" TEXT NOT NULL,
    "gridX" INTEGER NOT NULL,
    "gridY" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "UserBuild_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Phoneme" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "symbol" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "subtype" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "difficulty" INTEGER NOT NULL DEFAULT 1,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "tips" TEXT,
    "spriteName" TEXT,
    "spriteEmoji" TEXT,
    "spriteIntro" TEXT,
    "region" TEXT NOT NULL DEFAULT 'vowel_plains',
    "monsterSprite" TEXT
);
INSERT INTO "new_Phoneme" ("description", "difficulty", "id", "region", "sortOrder", "spriteEmoji", "spriteIntro", "spriteName", "subtype", "symbol", "tips", "type") SELECT "description", "difficulty", "id", "region", "sortOrder", "spriteEmoji", "spriteIntro", "spriteName", "subtype", "symbol", "tips", "type" FROM "Phoneme";
DROP TABLE "Phoneme";
ALTER TABLE "new_Phoneme" RENAME TO "Phoneme";
CREATE UNIQUE INDEX "Phoneme_symbol_key" ON "Phoneme"("symbol");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "UserBuild_userId_gridX_gridY_key" ON "UserBuild"("userId", "gridX", "gridY");
