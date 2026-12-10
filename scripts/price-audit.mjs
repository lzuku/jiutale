// 价格复核审计（只读）：扫全部商品 YAML，按采集日期分档，找出过期、无日期、单平台头条价。
// 用法：npx -y node@22.23.4 scripts/price-audit.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const itemsDir = path.join(ROOT, 'src', 'content', 'items');
const TODAY = new Date();
TODAY.setHours(0, 0, 0, 0);

const files = fs.readdirSync(itemsDir).filter((f) => f.endsWith('.yaml')).sort();

// 把 `{ a: 1, b: "x, y", c: z }` 拆成键值对，逗号只在引号外生效
function parseInlineMap(raw) {
  const out = {};
  const parts = [];
  let buf = '';
  let quote = null;
  for (const ch of raw) {
    if (quote) {
      if (ch === quote) quote = null;
      buf += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      buf += ch;
    } else if (ch === ',') {
      parts.push(buf);
      buf = '';
    } else {
      buf += ch;
    }
  }
  if (buf.trim()) parts.push(buf);
  for (const part of parts) {
    const m = part.match(/^\s*([A-Za-z_]+)\s*:\s*([\s\S]*)$/);
    if (!m) continue;
    let value = m[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    out[m[1]] = value;
  }
  return out;
}

function readPriceRefs(raw) {
  const lines = raw.split(/\r?\n/);
  const start = lines.findIndex((line) => /^price_refs:\s*$/.test(line));
  if (start === -1) return [];
  const refs = [];
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i];
    if (/^\S/.test(line)) break; // 下一个顶层字段
    const m = line.match(/^\s*-\s*\{(.*)\}\s*$/);
    if (m) refs.push(parseInlineMap(m[1]));
  }
  return refs;
}

function daysSince(dateText) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText || '')) return null;
  const d = new Date(`${dateText}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  return Math.round((TODAY - d) / 86400000);
}

const rows = [];
const noDate = [];
const headlinePlatforms = new Map();

for (const file of files) {
  const slug = file.replace(/\.yaml$/, '');
  const raw = fs.readFileSync(path.join(itemsDir, file), 'utf8');
  const refs = readPriceRefs(raw);
  const platforms = new Set();
  for (const ref of refs) {
    const platform = ref.platform || '（未填平台）';
    const scope = ref.scope || '（未填 scope）';
    const checked = ref.checked_at || '';
    const age = daysSince(checked);
    const price = ref.price_min && ref.price_max && ref.price_min !== ref.price_max
      ? `${ref.price_min}–${ref.price_max}`
      : (ref.price_min || ref.price_max || '');
    if (scope === 'headline') platforms.add(platform);
    if (age === null) {
      noDate.push({ slug, platform, scope, price, checked });
      continue;
    }
    rows.push({ slug, platform, scope, price, checked, age });
  }
  if (refs.length > 0) headlinePlatforms.set(slug, platforms);
}

const over90 = rows.filter((r) => r.age > 90).sort((a, b) => b.age - a.age || a.slug.localeCompare(b.slug));
const b60to90 = rows.filter((r) => r.age > 60 && r.age <= 90).sort((a, b) => b.age - a.age || a.slug.localeCompare(b.slug));
const b30to60 = rows.filter((r) => r.age > 30 && r.age <= 60).sort((a, b) => b.age - a.age || a.slug.localeCompare(b.slug));
const fresh = rows.filter((r) => r.age <= 30);

const noHeadline = [...headlinePlatforms.entries()].filter(([, platforms]) => platforms.size === 0).map(([slug]) => slug);
const singleHeadline = [...headlinePlatforms.entries()]
  .filter(([, platforms]) => platforms.size === 1)
  .map(([slug, platforms]) => {
    const h = rows.filter((r) => r.slug === slug && r.scope === 'headline').sort((a, b) => b.age - a.age)[0];
    return { slug, platform: [...platforms][0], price: h.price, checked: h.checked, age: h.age };
  })
  .sort((a, b) => b.age - a.age || a.slug.localeCompare(b.slug));

function table(title, list, columns) {
  console.log(`\n${title}（${list.length} 条）`);
  if (list.length === 0) {
    console.log('  无');
    return;
  }
  const widths = columns.map((c) => Math.max(c.label.length, ...list.map((row) => String(c.get(row)).length)));
  const line = (cells) => '  ' + cells.map((cell, i) => {
    const text = String(cell);
    const pad = widths[i] - text.length;
    return text + ' '.repeat(Math.max(0, pad));
  }).join(' | ');
  console.log(line(columns.map((c) => c.label)));
  console.log('  ' + widths.map((w) => '-'.repeat(w)).join('-+-'));
  list.forEach((row) => console.log(line(columns.map((c) => c.get(row)))));
}

const todayText = `${TODAY.getFullYear()}-${String(TODAY.getMonth() + 1).padStart(2, '0')}-${String(TODAY.getDate()).padStart(2, '0')}`;
console.log('价格复核审计（只读）');
console.log(`基准日：${todayText}`);
console.log(`商品：${files.length} 件；价格条目：${rows.length + noDate.length} 条（有日期 ${rows.length} / 无日期 ${noDate.length}）`);
console.log(`新鲜（≤30 天）：${fresh.length} 条 · 31–60 天：${b30to60.length} 条 · 61–90 天：${b60to90.length} 条 · >90 天：${over90.length} 条`);

const cols = [
  { label: 'slug', get: (r) => r.slug },
  { label: '平台', get: (r) => r.platform },
  { label: 'scope', get: (r) => r.scope },
  { label: '价格', get: (r) => r.price },
  { label: '采集日', get: (r) => r.checked },
  { label: '天数', get: (r) => r.age },
];

table('>90 天（最该复核）', over90, cols);
table('61–90 天', b60to90, cols);
table('31–60 天', b30to60, cols);

table('完全没有采集日期', noDate, [
  { label: 'slug', get: (r) => r.slug },
  { label: '平台', get: (r) => r.platform },
  { label: 'scope', get: (r) => r.scope },
  { label: '价格', get: (r) => r.price },
]);

table('头条价只有一个平台来源', singleHeadline, [
  { label: 'slug', get: (r) => r.slug },
  { label: '平台', get: (r) => r.platform },
  { label: '价格', get: (r) => r.price },
  { label: '采集日', get: (r) => r.checked },
  { label: '天数', get: (r) => r.age ?? '—' },
]);

console.log(`\n无 headline 价（需补采或标注未采集）：${noHeadline.length} 件${noHeadline.length ? ' — ' + noHeadline.join(', ') : ''}`);
console.log('\n说明：只读，不修改任何 YAML。复核流程见 launch/价格复核SOP.md。');
