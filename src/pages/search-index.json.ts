import {
  getItems,
  categoryLabels,
  categoryDescriptions,
  formatMonthDay,
  getPriceHeadline,
  getScoreSplit,
  getStats,
} from '../lib/items';
import { itemScenarios } from '../data/synonyms';
import { scenes } from '../data/scenes';
import { compareGroups } from '../data/compare-groups';
import { getDecisionGroupLabel } from '../lib/items';

/** 与单品页结论卡同一取法：第一条非纯价格理由 */
function verdictWhy(reasons: string[]) {
  return reasons.find((r) => !/[¥￥]|元|价格|券后|到手价|售价|均价|折扣/.test(r)) ?? reasons[0] ?? '';
}

export async function GET() {
  const items = await getItems();
  const nameById = new Map(items.map((entry) => [entry.id, `${entry.data.brand} ${entry.data.name}`]));

  const data = items.map((entry) => {
    const { rate, sample } = getStats(entry.data);
    const price = getPriceHeadline(entry.data);
    const scenarios = itemScenarios[entry.id] || [];
    const reasons = entry.data.editor_pick?.reasons ?? [];
    return {
      kind: 'item',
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
      relatedTerms: scenarios
        .filter((s) => s.kind === 'related')
        .map((s) => ({ term: s.term, note: s.note ?? '' })),
      countries: entry.data.countries.map((c) => c.country),
      sample,
      rate,
      pickTier: entry.data.editor_pick?.tier ?? 'none',
      pickRank: entry.data.editor_pick?.category_rank ?? null,
      pickScore: entry.data.editor_pick?.score ?? null,
      productScore: getScoreSplit(entry.data.editor_pick)?.productScore ?? null,
      evidenceScore: getScoreSplit(entry.data.editor_pick)?.evidenceScore ?? null,
      image: entry.data.image ? { src: entry.data.image.src, alt: entry.data.image.alt } : null,
      testStatus: entry.data.test_status,
      testedDays: entry.data.tested_days ?? 0,
      updatedAt: formatMonthDay(entry.data.updated_at),
      // 全文检索用字段：别名/口语、相近说法、结论、理由、取舍
      aliasText: [...entry.data.aliases, ...scenarios.filter((s) => s.kind === 'exact').map((s) => s.term)].join(' '),
      relatedText: scenarios.filter((s) => s.kind === 'related').map((s) => s.term).join(' '),
      verdict: verdictWhy(reasons),
      reasons: [...reasons, ...entry.data.pros].join(' '),
      consText: [...entry.data.cons, entry.data.unsuitable_for].join(' '),
    };
  });

  // 页面类结果：场景清单与品类页。字段结构与单品一致，检索与打分复用同一套实现
  const scenePages = scenes.map((scene) => {
    const included = scene.slugs.map((slug) => nameById.get(slug)).filter(Boolean);
    return {
      kind: 'scene',
      typeLabel: '清单',
      slug: scene.slug,
      url: `/scenes/${scene.slug}/`,
      pickRank: 1,
      name: scene.title,
      brand: '',
      model: '',
      categoryLabel: '场景清单',
      summary: scene.question,
      meta: `${scene.slugs.length} 件单品`,
      aliasText: [scene.title, scene.question, scene.intro, ...included].join(' '),
      relatedText: '',
      suitableFor: '',
      verdict: scene.question,
      reasons: '',
      consText: '',
    };
  });

  const scenesIndexPage = {
    kind: 'scene',
    typeLabel: '清单',
    slug: 'scenes',
    url: '/scenes/',
    pickRank: 99,
    name: '场景清单',
    brand: '',
    model: '',
    categoryLabel: '场景清单',
    summary: '按具体生活场景挑出的站内清单：租房配齐、给父母换小家电、梅雨季防潮、厨房开火、独居清洁、换季收纳。',
    meta: `${scenes.length} 张清单`,
    aliasText: [
      '场景清单',
      scenes.map((s) => s.title).join(' '),
      '不知道该买哪个 先看场景 一次配齐 整套 清单 新手入门',
    ].join(' '),
    relatedText: '',
    suitableFor: '',
    verdict: '不知道该买哪个时，先看场景：每个场景只列站内已收录、同规格价可核的条目。',
    reasons: '',
    consText: '',
  };

  const categoryPages = (Object.keys(categoryLabels) as Array<keyof typeof categoryLabels>).map((key) => {
    const label = categoryLabels[key];
    const desc = categoryDescriptions[key];
    const primary = items
      .filter((entry) => entry.data.category === key && entry.data.editor_pick?.tier === 'primary')
      .sort((a, b) => a.data.editor_pick!.category_rank - b.data.editor_pick!.category_rank)[0];
    const reasons = primary?.data.editor_pick?.reasons ?? [];
    const pickText = primary ? `暂定首选：${primary.data.brand} ${primary.data.name}` : '';
    return {
      kind: 'category',
      typeLabel: '品类',
      slug: key,
      url: `/items/c/${key}/`,
      pickRank: 1,
      name: label,
      brand: '',
      model: '',
      categoryLabel: '品类页',
      summary: `${desc}。收录 ${items.filter((entry) => entry.data.category === key).length} 件。`,
      meta: `收录 ${items.filter((entry) => entry.data.category === key).length} 件`,
      aliasText: [label, desc, primary ? `${primary.data.brand} ${primary.data.name}` : ''].join(' '),
      relatedText: '',
      suitableFor: '',
      verdict: [pickText, reasons.slice(0, 2).join('；')].filter(Boolean).join('。'),
      reasons: '',
      consText: '',
    };
  });

  const comparePages = compareGroups.map((group) => {
    const members = items.filter((e) => e.data.decision_group === group.slug);
    const label = getDecisionGroupLabel(group.slug) ?? group.slug;
    return {
      kind: 'compare',
      typeLabel: '横评',
      slug: group.slug,
      url: `/compare/${group.slug}/`,
      pickRank: 1,
      name: `${label}横评`,
      brand: '',
      model: '',
      categoryLabel: '同型横评',
      summary: `${label}买哪个？${members.length} 款同型横评，每组一个暂定首选。`,
      meta: `${members.length} 款横评`,
      aliasText: [label, `${label}买哪个`, `${label}推荐`, `${label}哪款好`, ...members.map((m) => `${m.data.brand} ${m.data.name}`)].join(' '),
      relatedText: '',
      suitableFor: '',
      verdict: `${label}买哪个？`,
      reasons: '',
      consText: '',
    };
  });
  const compareIndexPage = {
    kind: 'compare',
    typeLabel: '横评',
    slug: 'compare',
    url: '/compare/',
    pickRank: 99,
    name: '同型横评',
    brand: '',
    model: '',
    categoryLabel: '同型横评',
    summary: '同类产品只比同型：扫拖机器人、电饭煲、空气炸锅等每组一个暂定首选。',
    meta: `${compareGroups.length} 组横评`,
    aliasText: ['同型横评', '对比', '横评', '哪款好', '买哪个'].join(' '),
    relatedText: '',
    suitableFor: '',
    verdict: '同型横评',
    reasons: '',
    consText: '',
  };

  return new Response(JSON.stringify({ items: data, pages: [scenesIndexPage, ...scenePages, compareIndexPage, ...comparePages, ...categoryPages] }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
