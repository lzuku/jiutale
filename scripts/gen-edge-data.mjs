// 构建前生成边缘函数要用的数据快照：slug 白名单 + 种子基线。
// 一个人维护时只需要改 src/content/items/*.yaml 与 src/data/seed-votes.ts，然后 npm run build。
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const itemsDir = path.join(ROOT, 'src', 'content', 'items');
const outDir = path.join(ROOT, 'functions', '_data');

const slugs = fs
  .readdirSync(itemsDir)
  .filter((f) => f.endsWith('.yaml'))
  .map((f) => f.replace(/\.yaml$/, ''))
  .sort();

const seedSrc = fs.readFileSync(path.join(ROOT, 'src', 'data', 'seed-votes.ts'), 'utf8');
const seeds = {};
for (const m of seedSrc.matchAll(/\{ slug: '([^']+)', up: (\d+), down: (\d+), skip: (\d+) \}/g)) {
  seeds[m[1]] = { up: Number(m[2]), down: Number(m[3]), skip: Number(m[4]) };
}

if (slugs.length === 0) throw new Error('no items found');
if (Object.keys(seeds).length === 0) throw new Error('no seed plans found');

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'slugs.json'), JSON.stringify(slugs, null, 2) + '\n');
fs.writeFileSync(path.join(outDir, 'seeds.json'), JSON.stringify(seeds, null, 2) + '\n');
console.log(`[edge-data] slugs=${slugs.length} seeds=${Object.keys(seeds).length}`);
