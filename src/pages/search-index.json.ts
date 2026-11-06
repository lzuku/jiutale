import { getItems, categoryLabels, formatMonthDay, getPriceHeadline, getStats } from '../lib/items';
import { itemScenarios } from '../data/synonyms';

export async function GET() {
  const items = await getItems();
  const data = items.map((entry) => {
    const { rate, sample } = getStats(entry.data);
    const price = getPriceHeadline(entry.data);
    const aliases = entry.data.aliases.map((term) => ({
      term,
      kind: 'exact' as const,
      note: null,
      source: 'alias' as const,
    }));
    const scenarios = (itemScenarios[entry.id] || []).map((s) => ({
      term: s.term,
      kind: s.kind,
      note: s.note ?? null,
      source: 'scenario' as const,
    }));
    return {
      slug: entry.id,
      name: entry.data.name,
      brand: entry.data.brand,
      model: entry.data.model,
      suitableFor: entry.data.suitable_for,
      category: entry.data.category,
      categoryLabel: categoryLabels[entry.data.category],
      price: price
        ? `¥${price.text}${price.scope === entry.data.model ? '' : ` · ${price.scope}`} · ${formatMonthDay(price.date)}`
        : `未采集 · ${entry.data.price_scope ?? entry.data.model}`,
      aliases: entry.data.aliases,
      terms: [...aliases, ...scenarios],
      countries: entry.data.countries.map((c) => c.country),
      sample,
      rate,
      pickTier: entry.data.editor_pick?.tier ?? 'none',
      pickRank: entry.data.editor_pick?.category_rank ?? null,
      pickScore: entry.data.editor_pick?.score ?? null,
      testStatus: entry.data.test_status,
      testedDays: entry.data.tested_days ?? 0,
      updatedAt: formatMonthDay(entry.data.updated_at),
    };
  });
  return new Response(JSON.stringify(data), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
