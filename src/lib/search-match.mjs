/**
 * 站内搜索匹配逻辑（构建期闸门与浏览器共用，单一实现，避免两边口径漂移）
 *
 * 数据侧：scripts/build-search-index.mjs 在 astro build 之后给 dist/search-index.json 补
 *   vocab（jieba 词表）、intents（意图词表）、每条的 py/pyi（全拼 / 首字母）。
 * 查询侧：本模块负责归一化、按词表做最长匹配切分（未登录词回落单字兜底）、
 *   字段加权打分、拼音匹配，输出匹配度百分比与命中字段。
 */

/** 字段权重：标题 > 品牌 > 品类 = 别名 > 型号 = 适用场景 > 结论 > 理由 > 注意点 > 相近说法 */
export const FIELD_WEIGHT = { n: 1, b: 0.95, c: 0.9, a: 0.9, m: 0.85, f: 0.85, v: 0.8, r: 0.7, x: 0.55, l: 0.7 };

export const FIELD_LABEL = {
  n: '标题',
  b: '品牌',
  c: '品类',
  a: '别名/口语',
  m: '型号规格',
  f: '适用场景',
  v: '编辑结论',
  r: '理由/优点',
  x: '适合与不适合',
  l: '相近说法',
  p: '拼音',
  i: '意图匹配',
};

/** 全角转半角、去空格、去标点，只保留可匹配字符 */
export function normalize(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[\uff01-\uff5e]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/[\s\u3000]+/g, '')
    .replace(/[·・,，。、:：;；!！?？'"“”‘’()（）[\]【】<>《》/\\|_\-—~`@#$%^&*+=]/g, '');
}

/** 单条商品的可检索字段（全部归一化后） */
export function fieldTexts(item) {
  return {
    n: normalize(item.name),
    b: normalize(item.brand),
    c: normalize(item.categoryLabel),
    a: normalize(item.aliasText),
    m: normalize(item.model),
    f: normalize(item.suitableFor),
    v: normalize(item.verdict),
    r: normalize(item.reasons),
    x: normalize(item.consText),
    l: normalize(item.relatedText),
  };
}

/**
 * 按词表做最长匹配切分；词表里没有的连续片段按单字兜底，
 * 保证「皂」「刷」这类单字查询也能命中。
 */
export function segment(query, vocab, maxLen = 8) {
  const q = query;
  const out = [];
  let i = 0;
  while (i < q.length) {
    let hit = '';
    for (let len = Math.min(maxLen, q.length - i); len >= 2; len--) {
      const piece = q.slice(i, i + len);
      if (vocab.has(piece)) { hit = piece; break; }
    }
    if (!hit) hit = q[i];
    out.push(hit);
    i += hit.length;
  }
  return out;
}

/** 查询词命中的意图组：primary 命中的目标词加权最高，alt 只做轻量补充；c 是品类偏好 */
export function matchIntents(q, intents) {
  const primary = new Set();
  const alt = new Set();
  const cats = new Set();
  const hits = [];
  for (const intent of intents || []) {
    const matched = (intent.q || []).some((v) => {
      const n = normalize(v);
      if (!n) return false;
      if (q.includes(n)) return true;
      return q.length >= 2 && n.length > q.length && n.includes(q);
    });
    if (!matched) continue;
    hits.push(intent);
    const targets = Array.isArray(intent.t) ? intent.t : [intent.t];
    for (const target of targets) primary.add(normalize(target));
    for (const a of intent.alt || []) alt.add(normalize(a));
    if (intent.c) cats.add(intent.c);
  }
  for (const p of primary) alt.delete(p);
  return { primary, alt, cats, hits };
}

/** 拼音匹配：全拼 / 首字母 / 前缀 / 包含 */
export function pinyinQuality(q, item) {
  const py = item.py || '';
  const pyi = item.pyi || '';
  if (!py || !/^[a-z0-9]+$/.test(q)) return 0;
  if (py === q || pyi === q) return 1;
  if (pyi.startsWith(q)) return 0.92;
  if (py.startsWith(q)) return 0.9;
  if (py.includes(q)) return 0.85;
  if (q.length >= 3 && pyi.includes(q)) return 0.7;
  return 0;
}

/** 低价值字段：只作加权，单独命中只能落到「相近」，不能算命中 */
export const LOW_VALUE_FIELDS = new Set(['x', 'l']);

/** 计算一条商品的匹配度；返回 null 表示不相关 */
export function scoreItem(item, ctx) {
  const texts = fieldTexts(item);
  const idfOf = (seg) => (ctx.idf && ctx.idf.get(seg)) || 1;

  // 意图命中：阿拉伯数字/拼音查询也要走这一层，否则 xyqy 只能靠拼音硬碰
  const hasPrimary = (term) => texts.a.includes(term) || texts.n.includes(term) || texts.m.includes(term);
  const hasAlt = (term) => texts.a.includes(term) || texts.r.includes(term) || texts.l.includes(term) || texts.n.includes(term);
  let intentHit = '';
  for (const term of ctx.primary) {
    if (hasPrimary(term)) { intentHit = 'primary'; break; }
  }
  if (!intentHit) {
    for (const term of ctx.alt) {
      if (hasAlt(term)) { intentHit = 'alt'; break; }
    }
  }
  // 同品类信号：衣物洗护对「衣物去油」应高于家纺，权重小但能拉开同分
  const catBonus = item.category && ctx.cats && ctx.cats.has(item.category) ? 0.05 : 0;

  if (ctx.latin) {
    const quality = pinyinQuality(ctx.q, item);
    if (quality <= 0 && !intentHit) return null;
    const base = quality > 0 ? quality * 0.95 : 0;
    const bonus = intentHit === 'primary' ? 0.8 : intentHit === 'alt' ? 0.12 : 0;
    return {
      pct: Math.round(Math.min(0.98, base + bonus + catBonus) * 100),
      field: quality > 0 ? 'p' : 'i',
      relatedOnly: false,
      intentHit,
    };
  }

  let matchedChars = 0;
  let matchedWeight = 0;
  let bestField = '';
  let bestWeight = 0;
  let hasCore = false;

  // 单字只在「整句就是一个字」或「切不出多字词」时兜底；长查询里的残字（如「铝牙刷头」的「铝」）
  // 不参与打分，否则会把筒灯、汤锅这类只碰巧含同一个字的条目拉进结果
  const hasMulti = ctx.segments.some((s) => s.length > 1);
  for (const seg of ctx.segments) {
    if (seg.length === 1 && ctx.q.length > 1 && hasMulti) continue;
    let segWeight = 0;
    let segField = '';
    for (const key of Object.keys(texts)) {
      if (!texts[key] || !texts[key].includes(seg)) continue;
      if (FIELD_WEIGHT[key] > segWeight) { segWeight = FIELD_WEIGHT[key]; segField = key; }
    }
    if (!segWeight) continue;
    matchedChars += seg.length;
    matchedWeight += idfOf(seg);
    if (segWeight > bestWeight) { bestWeight = segWeight; bestField = segField; }
    if (!LOW_VALUE_FIELDS.has(segField)) hasCore = true;
  }

  // 覆盖率按词的稀缺度加权：只命中「衣服」这种到处都有的词，不能和命中「油污」同分
  const totalChars = ctx.segments.reduce((n, s) => n + s.length, 0) || 1;
  const totalWeight = ctx.totalWeight || totalChars;
  const coverage = Math.min(1, matchedWeight / totalWeight);
  const charCoverage = Math.min(1, matchedChars / totalChars);
  const nameHit = texts.n.includes(ctx.q) ? 0.2 : texts.a.includes(ctx.q) ? 0.16 : 0;

  const intentBonus = intentHit === 'primary' ? 0.78 : intentHit === 'alt' ? 0.07 : 0;
  const pct = Math.round(
    Math.min(0.98, 0.55 * coverage + 0.25 * bestWeight * charCoverage + nameHit + intentBonus + catBonus) * 100,
  );
  // 同分时标题命中优先于正文命中：搜「收纳」应先出「换季收纳」而不是正文里提到收纳盒的搬家页
  const nameRank = texts.n.includes(ctx.q) ? 2 : texts.a.includes(ctx.q) ? 1 : 0;
  // 低于 20% 的只能算噪音（常见于只沾一个高频字），直接不出现在结果里
  if (pct < 20) return null;

  // 只有 alt 命中、没有任何字段命中时，本质是「相近」而不是命中；primary 意图命中算命中
  const altOnly = !bestField && intentHit === 'alt';
  // 中文名词短语重心在后：「衣服油污」的重心是「油污」，只命中「衣服」的晾衣夹不能算命中
  const lastSeg = ctx.segments[ctx.segments.length - 1] || '';
  const head = lastSeg.length > 1 ? lastSeg : ctx.q.slice(-1);
  const headMatched = head ? Object.keys(texts).some((key) => texts[key] && texts[key].includes(head)) : false;
  // 覆盖率太低（只沾了一个到处都有的词）或缺重心词，都算相近；意图明确指向的品类不受此限
  const weak = !hasCore || coverage < 0.35 || (ctx.segments.length > 1 && !headMatched);
  return {
    pct,
    nameRank,
    field: bestField || (intentHit === 'primary' ? 'i' : altOnly ? 'l' : ''),
    relatedOnly: (weak || altOnly) && intentHit !== 'primary',
    intentHit,
  };
}

/** 查询上下文：切分 + 意图 + 是否拼音输入 */
export function buildContext(rawQuery, index) {
  const q = normalize(rawQuery);
  const latin = /^[a-z0-9]+$/.test(q);
  const vocab = new Set(index.vocab || []);
  const segments = latin ? [] : segment(q, vocab);
  const intent = matchIntents(q, index.intents || []);
  return { q, latin, segments, ...intent };
}

/** 全量检索：单品与页面（清单/品类）一起打分，返回按匹配度降序的结果 */
export function runSearch(rawQuery, index) {
  const ctx = buildContext(rawQuery, index);
  if (!ctx.q) return { ctx, rows: [] };
  const docs = [...(index.items || []), ...(index.pages || [])];

  // 词稀缺度：命中「油污」应该比命中「衣服」更有分量，否则一堆只沾「衣服」的条目会同分
  if (!ctx.latin && ctx.segments.length) {
    const idf = new Map();
    for (const seg of new Set(ctx.segments)) {
      let df = 0;
      for (const doc of docs) {
        const texts = fieldTexts(doc);
        if (Object.keys(texts).some((key) => texts[key] && texts[key].includes(seg))) df += 1;
      }
      idf.set(seg, Math.log(1 + docs.length / Math.max(1, df)));
    }
    ctx.idf = idf;
    // 分母只算真正参与打分的词：被跳过的单字（如「去油渍」的「渍」）不该拉低覆盖率
    const hasMulti = ctx.segments.some((s) => s.length > 1);
    ctx.eligible = ctx.segments.filter((s) => !(s.length === 1 && ctx.q.length > 1 && hasMulti));
    ctx.totalWeight = ctx.eligible.reduce((sum, seg) => sum + (idf.get(seg) || 1), 0);
  }

  const rows = [];
  for (const item of docs) {
    const hit = scoreItem(item, ctx);
    if (!hit) continue;
    rows.push({ item, ...hit });
  }
  rows.sort((a, b) => b.pct - a.pct || (b.nameRank ?? 0) - (a.nameRank ?? 0) || (a.item.pickRank ?? 99) - (b.item.pickRank ?? 99));
  return { ctx, rows };
}
