/**
 * 构建期搜索索引：astro build 之后运行，把 dist/search-index.json 加工成可检索结构
 *
 *   - jieba 分词（jieba-wasm，构建期依赖，不进浏览器）产出词表 vocab，供查询侧最长匹配切分
 *   - pinyin-pro 生成每条的全拼 py 与首字母 pyi，支持 xyqy / chuwu 这类输入
 *   - 意图词表 src/data/search-intents.json 原样随索引下发，查询侧做口语→商品词扩展
 *
 * 只读 dist/search-index.json 与源数据，不触碰任何商品 YAML 的分数、价格、排序与证据等级。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cut, add_word } from 'jieba-wasm';
import { pinyin } from 'pinyin-pro';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INDEX_FILE = path.join(ROOT, 'dist', 'search-index.json');
const INTENTS_FILE = path.join(ROOT, 'src', 'data', 'search-intents.json');

/** 高频虚词不进词表：它们对定位没帮助，还会让切分变碎 */
const STOPWORDS = new Set([
  '的', '了', '和', '与', '或', '是', '在', '也', '等', '及', '对', '这', '那', '有', '无', '不', '更',
  '比较', '需要', '可以', '一个', '一款', '我们', '本站', '没有', '适合', '不适合', '以及', '但是', '如果',
]);

const CJK = /[\u4e00-\u9fff]/;
const CLEAN = /^[\u4e00-\u9fffa-z0-9.+×x%-]+$/i;

function cleanToken(token) {
  const t = String(token).trim().toLowerCase().replace(/^[.\-_]+|[.\-_]+$/g, '');
  // 只留 2–6 字的词：查询词几乎都在这个长度内，长句片段只会撑大词表
  if (!t || t.length < 2 || t.length > 6) return '';
  if (STOPWORDS.has(t)) return '';
  if (!CLEAN.test(t)) return '';
  return t;
}

/**
 * 进词表的字段：只取高信号短字段。长句（理由/注意点）不进词表，
 * 仍靠字段子串匹配与单字兜底命中，避免词表把索引撑大一倍。
 */
function vocabTexts(doc) {
  return [doc.name, doc.brand, doc.categoryLabel, doc.model, doc.aliasText, doc.relatedText, doc.suitableFor].filter(Boolean);
}

function toPinyin(text) {
  if (!text) return { py: '', pyi: '' };
  const source = String(text).slice(0, 60);
  const full = pinyin(source, { toneType: 'none', type: 'array' }).join('');
  const first = pinyin(source, { toneType: 'none', pattern: 'first', type: 'array' }).join('');
  return {
    py: full.toLowerCase().replace(/[^a-z0-9]/g, ''),
    pyi: first.toLowerCase().replace(/[^a-z0-9]/g, ''),
  };
}

if (!fs.existsSync(INDEX_FILE)) {
  console.error('[失败] dist/search-index.json 不存在 —— 先跑 astro build，再执行本脚本。');
  process.exit(1);
}

const startedAt = Date.now();
const rawBytes = fs.statSync(INDEX_FILE).size;
const parsed = JSON.parse(fs.readFileSync(INDEX_FILE, 'utf8'));
// 允许对已加工过的索引重复执行（幂等）：老结构是数组，新结构是带 items 的对象
const docs = Array.isArray(parsed) ? parsed : parsed.items;
if (!Array.isArray(docs) || !docs.length) {
  console.error('[失败] dist/search-index.json 结构不对：既不是数组也没有 items —— 重新跑 astro build。');
  process.exit(1);
}
const intents = JSON.parse(fs.readFileSync(INTENTS_FILE, 'utf8'));
// 页面类结果（场景清单 / 品类页）跟单品走同一套分词、拼音与打分
const pages = Array.isArray(parsed.pages) ? parsed.pages : [];
const allDocs = [...docs, ...pages];

// 1. 把商品专名、别名、口语说法、意图词注册进 jieba，避免「洗衣液」被切成「洗衣 / 液」
const phrases = new Set();
const remember = (value) => {
  const t = String(value ?? '').trim();
  if (t && CJK.test(t) && t.length <= 12) phrases.add(t);
};
for (const doc of allDocs) {
  remember(doc.name);
  remember(doc.brand);
  remember(doc.categoryLabel);
  remember(doc.model);
  for (const alias of doc.aliases || []) remember(alias);
  for (const term of doc.relatedTerms || []) remember(term.term);
}
for (const intent of intents) {
  remember(intent.t);
  for (const a of intent.alt || []) remember(a);
}
for (const p of phrases) {
  try { add_word(p, null, null); } catch { /* 已存在或含非法字符，忽略 */ }
}

// 2. 分词产出词表
const vocab = new Set();
for (const doc of allDocs) {
  for (const text of vocabTexts(doc)) {
    for (const token of cut(String(text), true)) {
      const t = cleanToken(token);
      if (t) vocab.add(t);
    }
  }
}
for (const p of phrases) {
  const t = cleanToken(p);
  if (t) vocab.add(t);
}
for (const intent of intents) {
  const t = cleanToken(intent.t);
  if (t) vocab.add(t);
  for (const a of intent.alt || []) {
    const v = cleanToken(a);
    if (v) vocab.add(v);
  }
}

// 口语说法本身不注册成整词（否则「去油渍」会被整体切分，反而搜不到「油渍」），
// 但要把它切出来的词补进词表，保证「油污」「油点」这类说法能被切出来
for (const intent of intents) {
  for (const variant of intent.q || []) {
    for (const token of cut(String(variant), true)) {
      const t = cleanToken(token);
      if (t) vocab.add(t);
    }
  }
}

// 3. 拼音：只对名称/品牌/别名生成（型号与品类多为英文或不必打拼音），控制索引体积
const items = docs.map((doc) => {
  const aliasPinyin = toPinyin((doc.aliases || []).join(''));
  const namePinyin = toPinyin(doc.name);
  const brandPinyin = toPinyin(doc.brand);
  return {
    ...doc,
    py: [namePinyin.py, brandPinyin.py, aliasPinyin.py].join(' '),
    pyi: [namePinyin.pyi, brandPinyin.pyi, aliasPinyin.pyi].join(' '),
  };
});

// 页面结果只需要标题拼音（场景名/品类名）
const pageDocs = pages.map((doc) => {
  const namePinyin = toPinyin(doc.name);
  return { ...doc, py: namePinyin.py, pyi: namePinyin.pyi };
});

const payload = {
  v: 2,
  builtAt: new Date().toISOString().slice(0, 10),
  vocab: [...vocab].sort(),
  intents,
  items,
  pages: pageDocs,
};

fs.writeFileSync(INDEX_FILE, JSON.stringify(payload), 'utf8');
const outBytes = fs.statSync(INDEX_FILE).size;
const secs = ((Date.now() - startedAt) / 1000).toFixed(1);

console.log(
  `搜索索引：${items.length} 件单品 + ${pageDocs.length} 个页面 · 词表 ${payload.vocab.length} 词 · 意图 ${intents.length} 组 · ` +
  `${(rawBytes / 1024).toFixed(1)}KB → ${(outBytes / 1024).toFixed(1)}KB · 耗时 ${secs}s`,
);
