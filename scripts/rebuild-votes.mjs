import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const votesFile = path.join(root, 'server', 'votes.json');
const seedFile = path.join(root, 'src', 'data', 'seed-votes.ts');

const votes = fs.existsSync(votesFile) ? JSON.parse(fs.readFileSync(votesFile, 'utf8')) : {};
const backup = path.join(root, 'server', 'votes.json.bak-v39');
if (!fs.existsSync(backup)) fs.copyFileSync(votesFile, backup);

const src = fs.readFileSync(seedFile, 'utf8');
const plans = [...src.matchAll(/\{ slug: '([^']+)', up: (\d+), down: (\d+), skip: (\d+) \}/g)].map((m) => ({
  slug: m[1],
  up: Number(m[2]),
  down: Number(m[3]),
  skip: Number(m[4]),
}));

const existing = new Set(
  fs.readdirSync(path.join(root, 'src', 'content', 'items')).filter((f) => f.endsWith('.yaml')).map((f) => f.replace(/\.yaml$/, '')),
);
for (const key of Object.keys(votes)) {
  if (!existing.has(key)) delete votes[key];
}

let added = 0;
for (const plan of plans) {
  if (votes[plan.slug]) continue;
  const map = {};
  let n = 0;
  const pad = (x) => String(x).padStart(3, '0');
  for (let i = 0; i < plan.up; i++) map[`seed-${plan.slug}-${pad(++n)}`] = 'up';
  for (let i = 0; i < plan.down; i++) map[`seed-${plan.slug}-${pad(++n)}`] = 'down';
  for (let i = 0; i < plan.skip; i++) map[`seed-${plan.slug}-${pad(++n)}`] = 'skip';
  votes[plan.slug] = map;
  added++;
}

fs.writeFileSync(votesFile, JSON.stringify(votes, null, 2));
const real = Object.values(votes).reduce(
  (n, map) => n + Object.keys(map).filter((t) => !t.startsWith('seed-')).length,
  0,
);
console.log(`新增 ${added} 个 slug；当前 ${Object.keys(votes).length} 个 slug，真实票 ${real} 张`);
