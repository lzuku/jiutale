import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

const dir = 'src/content/items';
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.yaml'));
const items = files.map((file) => {
  const data = YAML.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  return { file, slug: file.replace(/\.yaml$/, ''), data };
});

// 证据等级只认页面：直接读 dist 产物里的徽标，避免脚本与 src/lib/reputation.ts 各算一套。
// 页面徽标由 reputation.ts 的 getEvidenceTier() 生成；本脚本不再自行推导等级。
const distBadge = (slug) => {
  const file = path.join('dist', 'items', slug, 'index.html');
  if (!fs.existsSync(file)) return null;
  const m = fs.readFileSync(file, 'utf8').match(/证据 ([ABC]) ·/);
  return m ? m[1] : null;
};
const tierOf = (it) => {
  const tier = distBadge(it.slug);
  if (!tier) {
    console.log(`缺少页面徽标：dist/items/${it.slug}/index.html（先构建再跑本脚本）`);
    process.exit(1);
  }
  return tier;
};

const byCat = new Map();
const ids = new Map();
for (const it of items) {
  const d = it.data;
  if (ids.has(d.id)) console.log(`重复 id: ${d.id} (${ids.get(d.id)} / ${it.file})`);
  ids.set(d.id, it.file);
  const cat = d.category;
  if (!byCat.has(cat)) byCat.set(cat, []);
  byCat.get(cat).push({ ...it, tier: tierOf(it) });
}

const total = items.length;
const tierCount = { A: 0, B: 0, C: 0 };
for (const it of items) tierCount[tierOf(it)]++;

console.log(`文件总数 ${total}`);
console.log(`证据等级 A ${tierCount.A} / B ${tierCount.B} / C ${tierCount.C}（C 占比 ${((tierCount.C / total) * 100).toFixed(1)}%；读自 dist 页面徽标）`);

const scoreOf = (d) => d.editor_pick?.score ?? -1;
const reviewOf = (d) => {
  const top = d.reputation?.review_count;
  if (typeof top === 'number') return top;
  return Math.max(0, ...(d.reputation?.sources ?? []).map((s) => s.review_count ?? 0));
};
const tierRank = { A: 3, B: 2, C: 1 };

for (const [cat, list] of [...byCat].sort((a, b) => a[0].localeCompare(b[0]))) {
  const sorted = [...list].sort((a, b) => {
    const s = scoreOf(b.data) - scoreOf(a.data);
    if (s !== 0) return s;
    const t = tierRank[b.tier] - tierRank[a.tier];
    if (t !== 0) return t;
    const r = reviewOf(b.data) - reviewOf(a.data);
    if (r !== 0) return r;
    return a.data.id.localeCompare(b.data.id);
  });
  const ranks = list.map((x) => x.data.editor_pick?.category_rank).sort((a, b) => a - b);
  const expected = list.map((_, i) => i + 1);
  const rankOk = JSON.stringify(ranks) === JSON.stringify(expected);
  const primaries = list.filter((x) => x.data.editor_pick?.tier === 'primary');
  const primary = primaries[0];
  const orderOk = sorted.every((x, i) => x.data.editor_pick?.category_rank === i + 1);
  const hasA = list.some((x) => x.tier === 'A');
  console.log(
    `${cat}: ${list.length} 件 | A ${list.filter((x) => x.tier === 'A').length} B ${list.filter((x) => x.tier === 'B').length} C ${list.filter((x) => x.tier === 'C').length} | primary=${primary?.data.id ?? '无'}(${primary?.data.editor_pick?.score ?? '-'})${primary?.tier ? '/' + primary.tier : ''} | 排名连续=${rankOk} 顺序正确=${orderOk} 有A=${hasA} primary数=${primaries.length}`,
  );
  if (!orderOk) {
    console.log('  期望顺序:', sorted.map((x) => `${x.data.id}:${x.data.editor_pick?.score}/${x.tier}/r${reviewOf(x.data)}`).join(' > '));
  }
}

// 字段完整性
const bad = [];
for (const it of items) {
  const d = it.data;
  if (!d.editor_pick) { bad.push(`${it.file}: 缺 editor_pick`); continue; }
  for (const k of ['price_value', 'durability', 'repurchase', 'evidence']) {
    const b = d.editor_pick.score_breakdown?.[k]?.basis;
    if (!b || b.length < 10 || b.length > 120) bad.push(`${it.file}: ${k}.basis 长度 ${b?.length ?? 0}`);
  }
  const sum = ['price_value', 'durability', 'repurchase', 'evidence'].reduce((n, k) => n + (d.editor_pick.score_breakdown?.[k]?.score ?? 0), 0);
  if (sum !== d.editor_pick.score) bad.push(`${it.file}: 分项合计 ${sum} != score ${d.editor_pick.score}`);
  if (!d.suitable_for || !d.unsuitable_for) bad.push(`${it.file}: 缺 suitable_for/unsuitable_for`);
  if ((d.price_refs ?? []).length < 1) bad.push(`${it.file}: 无 price_refs`);
  if (!d.review_log?.length) bad.push(`${it.file}: 无 review_log`);
  if (!d.countries?.length) bad.push(`${it.file}: 无 countries`);
  if (!d.comparisons || d.comparisons.length < 2) bad.push(`${it.file}: comparisons < 2`);
  if (!d.reputation?.sources?.length) bad.push(`${it.file}: 无 reputation.sources`);
  for (const s of d.reputation?.sources ?? []) {
    if (!s.stance || !s.independence || !s.group || !s.confidence) bad.push(`${it.file}: reputation source ${s.platform} 缺 stance/independence/group/confidence`);
  }
  for (const p of d.price_refs ?? []) {
    if (!p.scope) bad.push(`${it.file}: price_refs ${p.platform} 缺 scope`);
  }
  if (d.editor_pick.tier === 'primary' && d.editor_pick.category_rank !== 1) bad.push(`${it.file}: primary 非 rank1`);
}
console.log(`字段问题 ${bad.length} 处`);
for (const b of bad.slice(0, 40)) console.log(' -', b);
