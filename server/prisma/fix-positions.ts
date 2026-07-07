/**
 * Fix script: corrects WordPhoneme position values in seed data.
 * Run with: npx tsx server/prisma/fix-positions.ts
 *
 * The position field should point to the 0-based character index in the word
 * where the phoneme's letter(s) begin.
 */

import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import "dotenv/config";

const prisma = new PrismaClient({
  adapter: new PrismaLibSql({
    url: process.env["DATABASE_URL"] ?? "file:./dev.db",
  }),
});

// Map: word → phoneme symbol → correct position
// Only entries that need correction are listed
const corrections: Record<string, Record<string, number>> = {
  // ===== VOWELS — Monophthongs =====
  see:     { "/iː/": 1 },          // ee starts at pos 1
  green:   { "/iː/": 2 },          // ee starts at pos 2
  sheep:   { "/iː/": 2 },          // ee starts at pos 2
  tree:    { "/iː/": 2 },          // ee starts at pos 2
  fish:    { "/ɪ/": 1, "/ʃ/": 2 }, // i at 1, sh at 2
  big:     { "/ɪ/": 1 },
  pig:     { "/ɪ/": 1 },
  sit:     { "/ɪ/": 1 },
  bed:     { "/e/": 1 },
  red:     { "/e/": 1 },
  pen:     { "/e/": 1 },
  cat:     { "/æ/": 1, "/k/": 0 },
  hat:     { "/æ/": 1 },
  bag:     { "/æ/": 1 },
  cup:     { "/ʌ/": 1 },
  sun:     { "/ʌ/": 1 },
  bus:     { "/ʌ/": 1 },
  duck:    { "/ʌ/": 1 },
  car:     { "/ɑː/": 1 },
  star:    { "/ɑː/": 2 },
  heart:   { "/ɑː/": 1 },
  dark:    { "/ɑː/": 1 },
  dog:     { "/ɒ/": 1, "/g/": 2 },
  hot:     { "/ɒ/": 1 },
  box:     { "/ɒ/": 1 },
  clock:   { "/ɒ/": 2 },
  door:    { "/ɔː/": 1 },
  horse:   { "/ɔː/": 1 },
  ball:    { "/ɔː/": 1, "/l/": 2 },
  four:    { "/ɔː/": 1 },
  book:    { "/ʊ/": 1, "/k/": 3 },
  moon:    { "/uː/": 1 },
  blue:    { "/uː/": 2 },
  school:  { "/uː/": 3 },
  zoo:     { "/uː/": 1 },
  bird:    { "/ɜː/": 1, "/d/": 3 },
  girl:    { "/ɜː/": 1 },
  work:    { "/ɜː/": 1 },
  nurse:   { "/ɜː/": 1 },
  teacher: { "/ə/": 5, "/tʃ/": 3 },
  panda:   { "/ə/": 4 },

  // ===== VOWELS — Diphthongs =====
  cake:  { "/eɪ/": 1, "/k/": 0 },
  rain:  { "/eɪ/": 1 },
  play:  { "/eɪ/": 2 },
  fly:   { "/aɪ/": 2 },
  five:  { "/aɪ/": 1 },
  rice:  { "/aɪ/": 1 },
  bike:  { "/aɪ/": 1 },
  snow:  { "/əʊ/": 2 },
  home:  { "/əʊ/": 1, "/m/": 2 },
  nose:  { "/əʊ/": 1 },
  cloud: { "/aʊ/": 2 },

  // ===== CONSONANTS =====
  bird:   { "/d/": 3 },
  book:   { "/k/": 3 },
  mouth:  { "/θ/": 3 },
  mother: { "/ð/": 2 },
  father: { "/ð/": 2 },
  mouse:  { "/s/": 3 },
  fish:   { "/ʃ/": 2 },
  television: { "/ʒ/": 6 },
  teacher:    { "/tʃ/": 3 },
  lunch:  { "/tʃ/": 3 },
  orange: { "/dʒ/": 4 },
  bridge: { "/dʒ/": 3 },
  home:   { "/m/": 2 },
  green:  { "/n/": 4 },
  sing:   { "/ŋ/": 2 },
  king:   { "/ŋ/": 2 },
  long:   { "/ŋ/": 2 },
  monkey: { "/ŋ/": 2 },
  ball:   { "/l/": 2 },
  apple:  { "/l/": 3 },
};

async function main() {
  console.log("🔧 Fixing WordPhoneme positions...\n");

  let fixed = 0;
  let skipped = 0;

  for (const [wordStr, phonemeMap] of Object.entries(corrections)) {
    // Find the word
    const word = await prisma.word.findUnique({ where: { word: wordStr } });
    if (!word) {
      console.log(`  ⚠️  Word "${wordStr}" not found in DB — skipping`);
      skipped += Object.keys(phonemeMap).length;
      continue;
    }

    for (const [phonemeSymbol, correctPos] of Object.entries(phonemeMap)) {
      // Find the phoneme
      const phoneme = await prisma.phoneme.findUnique({
        where: { symbol: phonemeSymbol },
      });
      if (!phoneme) {
        console.log(`  ⚠️  Phoneme "${phonemeSymbol}" not found — skipping`);
        skipped++;
        continue;
      }

      // Find the WordPhoneme link
      const link = await prisma.wordPhoneme.findFirst({
        where: { wordId: word.id, phonemeId: phoneme.id },
      });

      if (!link) {
        console.log(
          `  ⚠️  Link "${wordStr}" ↔ "${phonemeSymbol}" not found — skipping`,
        );
        skipped++;
        continue;
      }

      if (link.position !== correctPos) {
        await prisma.wordPhoneme.update({
          where: { id: link.id },
          data: { position: correctPos },
        });
        console.log(
          `  ✅ ${wordStr} / ${phonemeSymbol}: ${link.position} → ${correctPos}`,
        );
        fixed++;
      } else {
        skipped++;
      }
    }
  }

  console.log(`\n📊 Done: ${fixed} fixed, ${skipped} skipped (already correct or not found)`);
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
