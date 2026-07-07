import { PrismaClient } from "./src/generated/prisma/client.js";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import "dotenv/config";

async function main() {
  const prisma = new PrismaClient({ adapter: new PrismaLibSql({ url: process.env.DATABASE_URL ?? "file:./dev.db" }) });
  
  const words = ["see", "fish", "cat", "teacher", "school"];
  for (const w of words) {
    const word = await prisma.word.findUnique({ where: { word: w }, include: { phonemeLinks: { include: { phoneme: { select: { id: true, symbol: true } } }, orderBy: { position: "asc" } } } });
    if (!word) continue;
    console.log("\n" + word.word + ":");
    for (const link of word.phonemeLinks) {
      console.log("  pos=" + link.position + " letter=\"" + word.word[link.position] + "\" → " + link.phoneme.symbol);
    }
  }
  await prisma.$disconnect();
}
main();
