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

// ---- 展示字段校验：品牌只写一次 ----
// 卡片标题 = brand + name，详情页型号行 = brand + model。
// YAML 里再写一遍品牌就会渲染成「花王 花王 …」「美的 · 美的 …」。
// 这里在写数据快照前一次性拦下所有违规项（而不是遇到第一条就退出），退出码非 0，让 deploy.ps1 直接中止。
const normalize = (text) => text.normalize('NFKC').toLowerCase().replace(/[\s\u3000]+/g, '');
const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const readScalar = (raw, key) => {
  const m = raw.match(new RegExp('^' + key + ':\\s*(.*)$', 'm'));
  return m ? m[1].replace(/^["']|["']$/g, '').trim() : '';
};
const stripBrand = (value, brand) =>
  value.replace(new RegExp('^\\s*' + escapeRe(brand) + '\\s*', 'i'), '').trim() || value;

const violations = [];
for (const slug of slugs) {
  const file = `src/content/items/${slug}.yaml`;
  const raw = fs.readFileSync(path.join(itemsDir, `${slug}.yaml`), 'utf8');
  const brand = readScalar(raw, 'brand');
  const name = readScalar(raw, 'name');
  const model = readScalar(raw, 'model');
  if (!brand) continue;

  if (name && normalize(name).startsWith(normalize(brand))) {
    violations.push({
      file,
      slug,
      field: 'name',
      value: name,
      why: `name 又以品牌「${brand}」开头，卡片会渲染成「${brand} ${name}」，品牌出现两次`,
      fix: `name: ${stripBrand(name, brand)}   ← 品牌由 brand 字段单独渲染`,
    });
  }
  if (model && model !== '无型号标注' && normalize(model).startsWith(normalize(brand))) {
    violations.push({
      file,
      slug,
      field: 'model',
      value: model,
      why: `model 又以品牌「${brand}」开头，详情页型号行会渲染成「${brand} · ${model}」，品牌出现两次`,
      fix: `model: ${stripBrand(model, brand)}   ← 品牌由 brand 字段单独渲染`,
    });
  }
}

if (violations.length > 0) {
  const lines = [
    `[数据校验失败] ${violations.length} 处字段重复了品牌，已中止，未写入 functions/_data（共扫描 ${slugs.length} 件）`,
    '',
  ];
  violations.forEach((v, i) => {
    lines.push(
      `${i + 1}) ${v.file}`,
      `   slug     : ${v.slug}`,
      `   字段     : ${v.field}`,
      `   实际值   : ${v.value}`,
      `   为什么错 : ${v.why}`,
      `   正确写法 : ${v.fix}`,
      '',
    );
  });
  lines.push('修复后重跑：npx -y node@22.23.4 scripts/gen-edge-data.mjs');
  console.error(lines.join('\n'));
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'slugs.json'), JSON.stringify(slugs, null, 2) + '\n');
fs.writeFileSync(path.join(outDir, 'seeds.json'), JSON.stringify(seeds, null, 2) + '\n');
console.log(`[edge-data] slugs=${slugs.length} seeds=${Object.keys(seeds).length}`);
