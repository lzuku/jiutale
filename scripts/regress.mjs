/**
 * 预部署回归闸门（只读 dist，不改任何文件）
 *
 * 用法：
 *   node scripts/regress.mjs          # 扫 dist，全部检查通过 exit 0，否则 exit 1
 *
 * 说明：
 *   - 必须在 astro build 之后运行；deploy.ps1 会在 wrangler pages deploy 前调用。
 *   - 横向溢出由 scripts/check-overflow.mjs 单独把关（无头 Chrome 真实视口 375/768/1440），本脚本不重复检查。
 *   - 例外：404 页的文件是 dist/404.html，canonical 按站内路由记为 /404/。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runSearch } from '../src/lib/search-match.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const ITEMS_DIR = path.join(ROOT, 'src', 'content', 'items');
const EDGE_DIR = path.join(ROOT, 'functions', '_data');

const SITE = 'https://jiutale.net';
/** 固定页 22（含 /changes、/data、/scenes 与 6 张场景页）；单品与品类数按源数据动态计 */
const FIXED_PAGES = 38; // 含 8 张同型横评页 + 横评索引页
const MAX_TITLE = 60;
const FORBIDDEN = ['undefined/75', 'NaN', 'jiutale.com', 'pages.dev', 'REPLACE_WITH_'];
const DEBUG_MARKS = ['console.log(', 'TODO', 'lorem'];

const problems = [];
const checks = [];
const startedAt = Date.now();

function ok(name, detail = '') { checks.push({ name, pass: true, detail }); }
function bad(name, detail, file) {
  checks.push({ name, pass: false, detail });
  problems.push({ name, detail, file });
}

/** 平台验证文件：public/ 根目录原样落到 dist/ 根，不是站点页面，不计入页数与 SEO 探针 */
function isVerificationFile(name) {
  return /^google[0-9a-z]+\.html$/i.test(name)
    || /^baidu_verify_.*\.html$/i.test(name)
    || /^yandex_.*\.html$/i.test(name);
}

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(p, out);
    else if (entry.isFile() && entry.name.endsWith('.html') && !isVerificationFile(entry.name)) out.push(p);
  }
  return out;
}

/** 文件 → 站内路由（含尾斜杠），404 例外 */
function routeOf(file) {
  const rel = path.relative(DIST, file).split(path.sep).join('/');
  if (rel === '404.html') return '/404/';
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

function yamlField(text, field) {
  const m = text.match(new RegExp('^' + field + ':\\s*(.+)$', 'm'));
  return m ? m[1].trim().replace(/^["']|["']$/g, '') : null;
}

if (!fs.existsSync(DIST)) {
  console.error('[失败] dist 不存在 —— 先跑 astro build 再执行回归。');
  process.exit(1);
}

/* ---------- 0. 源数据基线 ---------- */
const itemFiles = fs.readdirSync(ITEMS_DIR).filter(f => f.endsWith('.yaml'));
const itemSlugs = itemFiles.map(f => f.replace(/\.yaml$/, ''));
const categories = [...new Set(itemFiles.map(f => yamlField(fs.readFileSync(path.join(ITEMS_DIR, f), 'utf8'), 'category')).filter(Boolean))].sort();

/* ---------- 1. 页数 ---------- */
const pages = walkHtml(DIST);
const pageCount = pages.length;
const expectedPages = itemFiles.length + categories.length + FIXED_PAGES;
if (pageCount === expectedPages) ok('产物页数', `${pageCount} 页`);
else bad('产物页数', `实际 ${pageCount} 页，预期 ${expectedPages} 页（${itemFiles.length} 单品 + ${categories.length} 品类 + ${FIXED_PAGES} 固定页）`);

// 同型横评页：每组页存在、首选与决策组顺位一致、价格与单品头条一致
{
  const compareProblems = [];
  const groups = {};
  for (const file of itemFiles) {
    const text = fs.readFileSync(path.join(ITEMS_DIR, file), 'utf8');
    const g = text.match(/^decision_group: (.+)$/m);
    if (!g) continue;
    const rank = Number((text.match(/category_rank: (\d+)/) || [])[1] ?? 99);
    const brand = (text.match(/^brand: (.+)$/m) || [])[1]?.trim() ?? '';
    const name = (text.match(/^name: (.+)$/m) || [])[1]?.trim() ?? '';
    const headlineMins = [...text.matchAll(/scope: headline, price_min: ([\d.]+)/g)].map((m) => Number(m[1]));
    const headline = headlineMins.length ? [null, Math.min(...headlineMins)] : null;
    (groups[g[1].trim()] ??= []).push({ slug: file.replace(/\.yaml$/, ''), rank, label: `${brand} ${name}`, priceMin: headline ? Number(headline[1]) : null });
  }
  for (const [group, members] of Object.entries(groups)) {
    members.sort((a, b) => a.rank - b.rank);
    const pagePath = path.join(DIST, 'compare', group, 'index.html');
    if (!fs.existsSync(pagePath)) { compareProblems.push(`${group} 横评页缺失`); continue; }
    const html = fs.readFileSync(pagePath, 'utf8');
    const winner = members[0];
    if (!html.includes(winner.label)) compareProblems.push(`${group} 横评页未出现首选 ${winner.label}`);
    if (!html.includes('暂定首选')) compareProblems.push(`${group} 横评页缺暂定首选口径`);
    for (const m of members) {
      if (!html.includes(`/items/${m.slug}/`)) compareProblems.push(`${group} 横评页缺成员链接 ${m.slug}`);
      if (m.priceMin !== null && !html.includes(`¥${m.priceMin}`)) compareProblems.push(`${group} 横评页价格与单品不一致：${m.slug} 应含 ¥${m.priceMin}`);
    }
  }
  if (!fs.existsSync(path.join(DIST, 'compare', 'index.html'))) compareProblems.push('横评索引页缺失');
  if (compareProblems.length) bad('同型横评页', compareProblems.join('；'));
  else ok('同型横评页', `${Object.keys(groups).length} 组横评页 · 首选/成员/价格与数据一致`);
}

/* ---------- 2. 边缘数据 ---------- */
try {
  const slugs = JSON.parse(fs.readFileSync(path.join(EDGE_DIR, 'slugs.json'), 'utf8'));
  const seeds = JSON.parse(fs.readFileSync(path.join(EDGE_DIR, 'seeds.json'), 'utf8'));
  const slugSet = new Set(slugs);
  const missingEdge = itemSlugs.filter(s => !slugSet.has(s));
  const extraEdge = slugs.filter(s => !itemSlugs.includes(s));
  const missingSeed = itemSlugs.filter(s => !seeds[s]);
  if (missingEdge.length || extraEdge.length || missingSeed.length) {
    bad('边缘数据', `slugs.json 缺 ${missingEdge.length} / 多 ${extraEdge.length}，seeds.json 缺 ${missingSeed.length} —— 先跑 gen-edge-data.mjs${missingEdge.length ? '（缺：' + missingEdge.slice(0, 5).join(', ') + '）' : ''}`);
  } else {
    ok('边缘数据', `slugs ${slugs.length}、seeds ${Object.keys(seeds).length}，与 ${itemSlugs.length} 件 YAML 一致`);
  }
} catch (e) {
  bad('边缘数据', `functions/_data 读取失败：${e.message} —— 先跑 gen-edge-data.mjs`);
}

/* ---------- 3–8. 逐页探针 ---------- */
const titles = new Map();
const seenRoutes = new Set();
let h1Bad = 0, canonBad = 0, canonPathBad = 0, titleBad = 0, titleLong = 0, descBad = 0;
const forbiddenHits = [];
const debugHits = [];

for (const file of pages) {
  const html = fs.readFileSync(file, 'utf8');
  const route = routeOf(file);
  const rel = path.relative(ROOT, file).split(path.sep).join('/');
  seenRoutes.add(route);

  // h1 恰好 1 个
  const h1Count = (html.match(/<h1[\s>]/g) || []).length;
  if (h1Count !== 1) { h1Bad++; bad('h1 数量', `发现 ${h1Count} 个 <h1>，应为 1 个`, rel); }

  // canonical：恰好 1 个、绝对地址、jiutale.net、尾斜杠、与路由一致
  const canonicals = [...html.matchAll(/<link rel="canonical" href="([^"]*)"/g)].map(m => m[1]);
  const canonical = canonicals[0] || '';
  if (canonicals.length !== 1) {
    canonBad++;
    bad('canonical', `canonical 出现 ${canonicals.length} 次，应为 1 次`, rel);
  } else if (!canonical.startsWith(SITE + '/') || !canonical.endsWith('/')) {
    canonBad++;
    bad('canonical', `不是 ${SITE} 下的绝对地址或缺少尾斜杠：${canonical || '(空)'}`, rel);
  } else if (canonical !== SITE + route) {
    canonPathBad++;
    bad('canonical 路径', `canonical ${canonical} 与文件路由 ${SITE + route} 不一致`, rel);
  }

  // title：非空、不重复、≤60 字符
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
  const t = title.trim();
  if (!t) { titleBad++; bad('title', 'title 为空', rel); }
  else {
    if ([...t].length > MAX_TITLE) { titleLong++; bad('title 长度', `${[...t].length} 字符（上限 ${MAX_TITLE}）：${t}`, rel); }
    const prev = titles.get(t);
    if (prev) { titleBad++; bad('title 重复', `与 ${prev} 重复：${t}`, rel); }
    else titles.set(t, rel);
  }

  // description：非空
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  if (!desc.trim()) { descBad++; bad('description', 'description 为空', rel); }

  // 禁用字符串 + 调试残留
  for (const need of FORBIDDEN) {
    if (html.includes(need)) forbiddenHits.push({ file: rel, need });
  }
  for (const need of DEBUG_MARKS) {
    if (html.includes(need)) debugHits.push({ file: rel, need });
  }
}

if (!h1Bad) ok('h1 数量', `${pageCount} 页每页 1 个`);
if (!canonBad) ok('canonical', `${pageCount} 页齐全且为 ${SITE} 绝对地址`);
if (!canonPathBad) ok('canonical 路径', `${pageCount} 页与文件路由一致（含尾斜杠）`);
if (!titleBad) ok('title 非空/唯一', `${titles.size} 个唯一 title`);
if (!titleLong) ok('title 长度', `全部 ≤ ${MAX_TITLE} 字符`);
if (!descBad) ok('description', `${pageCount} 页非空`);

if (forbiddenHits.length) {
  for (const h of forbiddenHits) bad('禁用字符串', `出现「${h.need}」`, h.file);
} else ok('禁用字符串', `0 处（${FORBIDDEN.join(' / ')}）`);

if (debugHits.length) {
  for (const h of debugHits) bad('调试残留', `出现「${h.need}」`, h.file);
} else ok('调试残留', `0 处（${DEBUG_MARKS.join(' / ')}）`);

/* ---------- 9. 必备页面 ---------- */
const required = ['/', '/items/', ...categories.map(c => `/items/c/${c}/`), ...itemSlugs.map(s => `/items/${s}/`)];
const missingPages = required.filter(r => !seenRoutes.has(r));
if (missingPages.length) {
  bad('必备页面', `缺 ${missingPages.length} 个：${missingPages.slice(0, 8).join(', ')}${missingPages.length > 8 ? ' …' : ''}`);
} else {
  ok('必备页面', `首页 + /items + ${categories.length} 品类 + ${itemSlugs.length} 单品，共 ${required.length} 个`);
}

/* ---------- 9b. 来源可选字段取值 ---------- */
const TIERS = new Set(['T1', 'T2', 'T3', 'T4']);
const INCENTIVE = new Set(['yes', 'no', 'unknown']);
const fieldProblems = [];
for (const f of itemFiles) {
  const lines = fs.readFileSync(path.join(ITEMS_DIR, f), 'utf8').split(/\r?\n/);
  let inRep = false;
  let inSources = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^reputation:\s*$/.test(line)) { inRep = true; inSources = false; continue; }
    if (inRep && /^\S/.test(line)) { inRep = false; inSources = false; }
    if (!inRep) continue;
    if (/^\s+sources:\s*$/.test(line)) { inSources = true; continue; }
    if (inSources && /^\s{2}\S/.test(line)) inSources = false;
    if (!inSources) continue;
    const m = line.match(/^\s+(tier|incentivized|sample_note):\s*(.*)$/);
    if (!m) continue;
    const key = m[1];
    const val = m[2].trim().replace(/^["']|["']$/g, '');
    if (key === 'tier' && !TIERS.has(val)) fieldProblems.push(`${f}:${i + 1} tier=${val || '(空)'}`);
    if (key === 'incentivized' && !INCENTIVE.has(val)) fieldProblems.push(`${f}:${i + 1} incentivized=${val || '(空)'}`);
    if (key === 'sample_note' && !val) fieldProblems.push(`${f}:${i + 1} sample_note 为空`);
  }
}
if (fieldProblems.length) {
  bad('来源可选字段', `非法值 ${fieldProblems.length} 处：${fieldProblems.slice(0, 5).join('；')}${fieldProblems.length > 5 ? ' …' : ''}`);
} else {
  ok('来源可选字段', 'tier / incentivized / sample_note 取值合法或未填');
}

/* ---------- 9c. 来源数口径：总数 = 括号明细之和，且与证据行独立来源数一致 ---------- */
const sourceProblems = [];
for (const slug of itemSlugs) {
  const file = path.join(DIST, 'items', slug, 'index.html');
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, 'utf8');
  for (const m of html.matchAll(/来源\s*(\d+)\s*个（([^）]+)）/g)) {
    const totalNum = Number(m[1]);
    const sum = [...m[2].matchAll(/(\d+)\s*(?:口碑|价格|重合)/g)].reduce((n, x) => n + Number(x[1]), 0);
    if (sum !== totalNum) sourceProblems.push(`${slug}: 来源 ${totalNum} 个，明细合计 ${sum}`);
  }
  const evidence = html.match(/独立来源\s*(\d+)\s*个/);
  const badge = html.match(/来源\s*(\d+)\s*个（/);
  if (evidence && badge && Number(evidence[1]) !== Number(badge[1])) {
    sourceProblems.push(`${slug}: 证据行 ${evidence[1]} 个 ≠ 卡片 ${badge[1]} 个`);
  }
}
if (sourceProblems.length) {
  bad('来源数口径', `${sourceProblems.length} 处不一致：${sourceProblems.slice(0, 5).join('；')}`);
} else {
  ok('来源数口径', '总数与括号明细之和一致，且与证据行独立来源数相同');
}

/* ---------- 9d. 搜索索引结构与检索用例 ---------- */
let searchIndex = null;
try {
  searchIndex = JSON.parse(fs.readFileSync(path.join(DIST, 'search-index.json'), 'utf8'));
} catch (e) {
  bad('搜索索引', `dist/search-index.json 读取失败：${e.message} —— 先跑 scripts/build-search-index.mjs`);
}

if (searchIndex) {
  const indexProblems = [];
  if (!Array.isArray(searchIndex.items) || searchIndex.items.length !== itemSlugs.length) {
    indexProblems.push(`items ${searchIndex.items?.length ?? 0} 条，预期 ${itemSlugs.length} 条`);
  }
  if (!Array.isArray(searchIndex.vocab) || searchIndex.vocab.length < 500) {
    indexProblems.push(`词表 ${searchIndex.vocab?.length ?? 0} 词，疑似未做 jieba 分词`);
  }
  const pageCountIndex = searchIndex.pages?.length ?? 0;
  if (pageCountIndex !== 41) indexProblems.push(`页面结果 ${pageCountIndex} 个，预期 41 个（11 张场景页 + 18 个品类页 + 12 张横评页）`);
  const intentCount = searchIndex.intents?.length ?? 0;
  if (intentCount < 30 || intentCount > 50) indexProblems.push(`意图词表 ${intentCount} 组，应在 30–50 组`);
  const missingPy = (searchIndex.items || []).filter((it) => !it.py || !it.pyi).length;
  if (missingPy) indexProblems.push(`${missingPy} 条缺拼音字段`);
  if (indexProblems.length) bad('搜索索引', indexProblems.join('；'));
  else ok('搜索索引', `${searchIndex.items.length} 件单品 + ${pageCountIndex} 个页面 · 词表 ${searchIndex.vocab.length} 词 · 意图 ${intentCount} 组`);

  // 检索用例：rank 表示期望出现在前几名（1 = 必须第一）
  const searchCases = [
    { q: '衣物去油', slug: 'laundry-liquid', rank: 2 },
    { q: '洗衣服', slug: 'laundry-liquid', rank: 1 },
    { q: '去油渍', slug: 'scrub-sponge', related: true },
    { q: '马桶刷', slug: 'cleaning-008', rank: 1 },
    { q: '除螨', slug: 'clean-appliance-004', rank: 1 },
    { q: '花洒', slug: 'bath-001', rank: 1 },
    { q: '地漏', slug: 'bath-005', rank: 1 },
    { q: '台灯', slug: 'lighting-008', rank: 1 },
    { q: '压缩袋', slug: 'fresh-004', rank: 1 },
    { q: 'xyqy', slug: 'laundry-liquid', rank: 2 },
    { q: 'xiyiye', slug: 'laundry-liquid', rank: 2 },
    { q: 'chuwu', slug: 'ikea-korken-jar', rank: 3 },
    { q: '皂', slug: 'laundry-010', rank: 1 },
    { q: '租房', slug: 'utility-005', rank: 1 },
    { q: '冰箱除味', slug: 'laoguanjia-fridge-box', rank: 1 },
    { q: '水垢', slug: 'kao-bath-cleaner', rank: 1 },
    // 页面类结果：必须命中对应页面，且类型正确
    { q: '租房', kind: 'scene', slug: 'rental-first-set', rank: 1 },
    { q: '厨房', kind: 'scene', slug: 'kitchen-from-zero', rank: 1 },
    { q: '梅雨', kind: 'scene', slug: 'rainy-season-damp', rank: 1 },
    { q: '马桶', kind: 'scene', slug: 'solo-cleaning-minimum', rank: 1 },
    { q: '收纳', kind: 'scene', slug: 'seasonal-storage', rank: 1 },
    { q: '收纳', kind: 'category', slug: 'storage', rank: 1 },
    { q: '马桶', kind: 'category', slug: 'bath', rank: 3 },
    // 相关性：口语油污查询前两位必须是洗衣/去渍类，低价值字段单独命中的不得算命中
    { q: '衣服油污', topTwo: ['laundry-liquid', 'laundry-005', 'bluemoon-laundry-3kg'] },
    { q: '衣服油污', notHit: ['clothespins', 'humidity-003', 'fresh-004', 'electrostatic-mop'] },
    { q: '衣服上的油', topTwo: ['laundry-liquid', 'laundry-005', 'bluemoon-laundry-3kg'] },
    { q: '去油渍', topTwo: ['laundry-liquid', 'laundry-005', 'bluemoon-laundry-3kg'] },
    { q: '去油渍', notHit: ['clothespins', 'humidity-003', 'fresh-004'] },
  ];
  const searchFailures = [];
  for (const c of searchCases) {
    const { rows } = runSearch(c.q, searchIndex);
    const itemHits = rows.filter((r) => !r.relatedOnly && (r.item.kind || 'item') === 'item');

    if (c.topTwo) {
      const top2 = itemHits.slice(0, 2).map((r) => r.item.slug);
      if (top2.length < 2 || !top2.every((slug) => c.topTwo.includes(slug))) {
        searchFailures.push(`「${c.q}」前两位应为洗衣/去渍类，实际 ${top2.join(' / ') || '空'}`);
      }
      continue;
    }
    if (c.notHit) {
      const appeared = c.notHit.filter((slug) => itemHits.some((r) => r.item.slug === slug));
      if (appeared.length) searchFailures.push(`「${c.q}」${appeared.join('、')} 不应算命中（应落到相近区）`);
      continue;
    }
    if (c.related) {
      const row = rows.find((r) => r.item.slug === c.slug);
      if (!row) searchFailures.push(`「${c.q}」未检索到 ${c.slug}`);
      else if (!row.relatedOnly) searchFailures.push(`「${c.q}」${c.slug} 应落在相近区，实际是命中 ${row.pct}%`);
      continue;
    }

    const kind = c.kind || 'item';
    const pool = rows.filter((r) => (r.item.kind || 'item') === kind);
    const at = pool.findIndex((r) => r.item.slug === c.slug);
    if (at < 0 || at >= c.rank) {
      searchFailures.push(`「${c.q}」期望 ${kind}:${c.slug} 进前 ${c.rank}，实际 ${at < 0 ? '未命中' : (at + 1) + ' 名'}`);
    }
  }
  if (searchFailures.length) bad('检索用例', `${searchFailures.length}/${searchCases.length} 条不达标：${searchFailures.slice(0, 4).join('；')}`);
  else ok('检索用例', `${searchCases.length} 条全部命中预期名次（含 7 条页面类、5 条相关性）`);
}

/* ---------- 9e. 首页搜索：按 v2 索引结构取值，且复用同一套匹配实现 ---------- */
try {
  const homeHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const entryScripts = [...homeHtml.matchAll(/<script[^>]+src="([^"]+\.js)"/g)].map((m) => m[1]);
  const seen = new Set();
  const chunks = [];
  const visit = (url) => {
    if (seen.has(url)) return;
    seen.add(url);
    const file = path.join(DIST, url.replace(/^\//, ''));
    if (!fs.existsSync(file)) return;
    const text = fs.readFileSync(file, 'utf8');
    chunks.push(text);
    for (const m of text.matchAll(/from\s*"([^"]+\.js)"/g)) {
      const spec = m[1];
      const next = spec.startsWith('/')
        ? spec
        : path.posix.join('/', path.posix.dirname(url.slice(1)), spec);
      visit(next);
    }
  };
  entryScripts.forEach(visit);
  const code = chunks.join('\n');
  const homeProblems = [];
  if (!code.includes('search-index.json')) homeProblems.push('首页脚本没有加载 /search-index.json');
  if (!code.includes('relatedOnly')) homeProblems.push('首页没有复用 src/lib/search-match.mjs（找不到匹配器标记）');
  if (code.includes('kvClassify')) homeProblems.push('首页仍留着旧的 kvClassify 匹配逻辑');
  // 索引已升到 v2 对象 { items, pages }：代码必须有 Array.isArray 兜底，否则 forEach 会直接抛错
  if (!code.includes('Array.isArray')) homeProblems.push('首页未兼容 v2 对象结构（缺 Array.isArray 守卫，仍可能按数组遍历）');
  if (!code.includes('items') || !code.includes('pages')) homeProblems.push('首页脚本没有读取 items / pages');
  if (homeProblems.length) bad('首页搜索索引', homeProblems.join('；'));
  else ok('首页搜索索引', `首页脚本 ${chunks.length} 个 chunk · 读 v2 的 items/pages · 复用共享匹配器`);
} catch (e) {
  bad('首页搜索索引', `读取 dist/index.html 失败：${e.message}`);
}

/* ---------- 10. 探针文件 ---------- */
const probeFiles = [];
(function scan(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) scan(p);
    else if (/probe|\.test\.|^tmp/i.test(entry.name)) probeFiles.push(path.relative(ROOT, p));
  }
})(DIST);
if (probeFiles.length) {
  for (const f of probeFiles) problems.push({ name: '探针文件', detail: '疑似测试/临时文件残留在产物里', file: f });
} else ok('探针文件', '0 个');

/* ---------- 汇总 ---------- */
const secs = ((Date.now() - startedAt) / 1000).toFixed(1);
if (problems.length) {
  console.log(`回归失败：${problems.length} 项，耗时 ${secs}s\n`);
  for (const p of problems) {
    console.log(`[失败] ${p.name} — ${p.file ? p.file + '：' : ''}${p.detail}`);
  }
  console.log('\n横向溢出：由 scripts/check-overflow.mjs 在下一道闸门检查（真实视口 375/768/1440）。');
  process.exit(1);
}

console.log(`回归通过：${pageCount} 页，${new Set(checks.map(c => c.name)).size} 项检查，耗时 ${secs}s`);
console.log(`  ${checks.map(c => `${c.name}（${c.detail}）`).join('\n  ')}`);
console.log('  横向溢出：由 scripts/check-overflow.mjs 在下一道闸门检查（真实视口 375/768/1440）。');
process.exit(0);
