import type { APIRoute } from 'astro';
import {
  categoryLabels,
  getItems,
  getPriceHeadline,
  getScoreSplit,
  getTestStatus,
  priceScopeLabels,
} from '../../lib/items';
import { getEvidenceTier } from '../../lib/reputation';

const PRICE_REASON = /[¥￥]|元|价格|券后|到手价|售价|均价|折扣/;
const dateOnly = (value: Date | string) =>
  value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);

/** 全量机器可读数据集：构建时从 YAML 生成，不接受手工维护。 */
export const GET: APIRoute = async () => {
  const entries = await getItems();
  const items = entries.map((entry) => {
    const item = entry.data;
    const price = getPriceHeadline(item);
    const evidence = getEvidenceTier(item);
    const pick = item.editor_pick;
    const split = getScoreSplit(pick);
    const tierShort = pick
      ? pick.tier === 'primary'
        ? '暂定首选'
        : pick.tier === 'alternative'
          ? '编辑备选'
          : '未列为首选'
      : '未列为首选';
    const why = pick?.reasons.find((reason) => !PRICE_REASON.test(reason)) ?? '';
    const repPlatforms = (item.reputation?.sources ?? [])
      .filter((source) => source.stance === 'pro' || source.stance === 'con' || source.stance === 'mixed')
      .map((source) => source.group ?? source.platform);
    const platforms = [
      ...new Set([
        ...item.price_refs.filter((ref) => ref.scope === 'headline').map((ref) => ref.platform),
        ...repPlatforms,
      ]),
    ];
    return {
      slug: entry.id,
      name: item.name,
      brand: item.brand,
      model: item.model,
      category: item.category,
      category_label: categoryLabels[item.category],
      price: price
        ? {
            text: price.text,
            min: price.min,
            max: price.max,
            currency: 'CNY',
            scope: 'headline',
            scope_label: priceScopeLabels.headline,
            checked_at: dateOnly(price.date),
          }
        : null,
      price_scope: item.price_scope ?? null,
      scores: pick?.score_breakdown ?? null,
      product_score: split?.productScore ?? null,
      product_score_max: split?.productMax ?? null,
      evidence_score: split?.evidenceScore ?? null,
      evidence_score_max: split?.evidenceMax ?? null,
      total_score: pick?.score ?? null,
      evidence: { tier: evidence.tier, label: evidence.label, source_count: evidence.sourceCount },
      platforms,
      test_status: getTestStatus(item).label,
      checked_at: price ? dateOnly(price.date) : null,
      updated_at: dateOnly(item.updated_at),
      last_reviewed_at: item.last_reviewed_at ? dateOnly(item.last_reviewed_at) : null,
      conclusion: `${tierShort}${why ? `：${why}` : ''}`,
      url: `/items/${entry.id}/`,
    };
  });

  const body = {
    _meta: {
      site: 'https://jiutale.net',
      generated_at: new Date().toISOString(),
      count: items.length,
      license: 'CC BY 4.0（署名：就它了 jiutale.net）',
      note: '价格是采集日快照，非实时报价；无实测数据的条目标注「未开始实测」。',
      docs: 'https://jiutale.net/data/',
    },
    items,
  };

  return new Response(JSON.stringify(body, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
