// 一次性脚本(S25.1):把 server/prisma/seed.ts 的种子数据导出为 client/src/data/*.json。
// 做法:读 seed.ts 源码文本 → 去掉 PrismaClient 初始化/自动执行的 main() 调用 → 换成内存假 prisma
// (只记录 create 调用并模拟自增 id)→ 动态执行,最后把内存表写成 JSON。seed.ts 本身不被修改。
// 运行:cd client && ../server/node_modules/.bin/tsx scripts/export-seed.ts
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const seedPath = join(root, "server/prisma/seed.ts");
const outDir = join(root, "client/src/data");

let src = readFileSync(seedPath, "utf8");

// 1) 去掉 5 行 import + prisma 初始化(到第一个 "interface SpriteInfo" 之前)
const cut = src.indexOf("interface SpriteInfo");
if (cut < 0) throw new Error("seed.ts 结构变化:找不到 interface SpriteInfo");
const regionsUrl = pathToFileURL(join(root, "server/src/services/game/regions.ts")).href;
const spritesUrl = pathToFileURL(join(root, "server/src/services/game/monsterSprites.ts")).href;
const fakeUrl = pathToFileURL(join(tmpdir(), "phono-fake-prisma.ts")).href;
const header = `import { regionForSubtype } from "${regionsUrl}";
import { MONSTER_SPRITES } from "${spritesUrl}";
import { prisma } from "${fakeUrl}";
`;
src = header + src.slice(cut);

// 2) 去掉末尾自动执行的 main().then(...) 链,改成 export
const tail = src.lastIndexOf("\nmain()");
if (tail < 0) throw new Error("seed.ts 结构变化:找不到末尾 main() 调用");
src = src.slice(0, tail) + "\nexport { main };\n";

// 3) 内存假 prisma:每张表一个数组,create 自增 id,deleteMany 清空,count 返回长度
const fake = `
type Row = Record<string, unknown>;
export const tables: Record<string, Row[]> = {};
function model(name: string) {
  tables[name] = [];
  let seq = 0;
  return {
    deleteMany: async () => { tables[name] = []; seq = 0; return { count: 0 }; },
    create: async ({ data }: { data: Row }) => { const row = { id: ++seq, ...data }; tables[name].push(row); return row; },
    count: async () => tables[name].length,
  };
}
const names = ["dailyActivity","dailyQuest","achievement","userPhoneme","storeItem","practiceRecord","learningProgress","wordPhoneme","mouthShape","phonemeAudio","word","phoneme","user"];
export const prisma: Record<string, ReturnType<typeof model>> = {};
for (const n of names) prisma[n] = model(n);
export const $disconnect = async () => {};
`;
const tmp = mkdtempSync(join(tmpdir(), "phono-seed-"));
writeFileSync(join(tmpdir(), "phono-fake-prisma.ts"), fake);
const seedTmp = join(tmp, "seed-transformed.ts");
writeFileSync(seedTmp, src);

const fakeMod = (await import(fakeUrl)) as { tables: Record<string, Row[]> };
type Row = Record<string, unknown>;
const seedMod = (await import(pathToFileURL(seedTmp).href)) as { main: () => Promise<void> };
const log = console.log;
console.log = () => {};
await seedMod.main();
console.log = log;

mkdirSync(outDir, { recursive: true });
const t = fakeMod.tables;
const write = (name: string, rows: Row[]) => {
  writeFileSync(join(outDir, name), JSON.stringify(rows, null, 1) + "\n");
  log(`  ${name}: ${rows.length} rows`);
};
write("phonemes.json", t["phoneme"]);
write("phoneme-audio.json", t["phonemeAudio"]);
write("mouth-shapes.json", t["mouthShape"]);
write("words.json", t["word"]);
write("word-phonemes.json", t["wordPhoneme"]);
