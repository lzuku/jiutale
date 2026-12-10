import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

const dir = 'src/content/items';
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.yaml'));

const tierOf = (d) => {
  const repGroups = new Set(
    (d.reputation?.sources ?? [])
      .filter((s) => ['pro', 'con', 'mixed'].includes(s.stance))
      .map((s) => s.group ?? s.platform),
  );
  const pricePlatforms = new Set(
    (d.price_refs ?? []).filter((p) => p.scope === 'headline').map((p) => p.platform),
  );
  const hasHeadline = pricePlatforms.size > 0;
  const keys = new Set([...repGroups, ...[...pricePlatforms].map((p) => `price:${p}`)]);
  if (keys.size >= 3 && hasHeadline) return 'A';
  if (keys.size >= 2) return 'B';
  return 'C';
};

const items = files.map((file) => {
  const raw = fs.readFileSync(path.join(dir, file), 'utf8');
  const data = YAML.parse(raw);
  return { file, raw, data, tier: tierOf(data) };
});

const scoreOf = (d) => d.editor_pick?.score ?? -1;
const reviewOf = (d) => {
  if (typeof d.reputation?.review_count === 'number') return d.reputation.review_count;
  return Math.max(0, ...(d.reputation?.sources ?? []).map((s) => s.review_count ?? 0));
};
const tierRank = { A: 3, B: 2, C: 1 };

const byCat = new Map();
for (const it of items) {
  const cat = it.data.category;
  if (!byCat.has(cat)) byCat.set(cat, []);
  byCat.get(cat).push(it);
}

let changed = 0;
for (const [cat, list] of byCat) {
  const sorted = [...list].sort((a, b) => {
    const s = scoreOf(b.data) - scoreOf(a.data);
    if (s !== 0) return s;
    const t = tierRank[b.tier] - tierRank[a.tier];
    if (t !== 0) return t;
    const r = reviewOf(b.data) - reviewOf(a.data);
    if (r !== 0) return r;
    return a.data.id.localeCompare(b.data.id);
  });
  sorted.forEach((it, i) => {
    const wantRank = i + 1;
    const wantTier = i === 0 ? 'primary' : 'alternative';
    let raw = it.raw;
    let touched = false;
    // 只在 editor_pick 块内替换
    const lines = raw.split('\n');
    let inPick = false;
    for (let n = 0; n < lines.length; n++) {
      const line = lines[n];
      if (/^editor_pick:\s*$/.test(line)) { inPick = true; continue; }
      if (inPick && /^\S/.test(line)) inPick = false;
      if (!inPick) continue;
      if (/^  tier:\s*\S+\s*$/.test(line)) {
        const next = `  tier: ${wantTier}`;
        if (line !== next) { lines[n] = next; touched = true; }
      } else if (/^  category_rank:\s*\d+\s*$/.test(line)) {
        const next = `  category_rank: ${wantRank}`;
        if (line !== next) { lines[n] = next; touched = true; }
      }
    }
    if (touched) {
      fs.writeFileSync(path.join(dir, it.file), lines.join('\n'));
      changed++;
    }
  });
}
console.log(`已改写 ${changed} 个文件`);
