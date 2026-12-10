import { getTestStatus, type ItemEntry } from './items';

export type QaEntry = { q: string; a: string };

const PRICE_REASON = /[¥￥]|元|价格|券后|到手价|售价|均价|折扣/;
const dateOnly = (value: Date | string) =>
  value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
const DIMS = [
  ['price_value', '价格与规格'],
  ['durability', '耐用与做工'],
  ['repurchase', '复购与耗材'],
  ['evidence', '公开证据'],
] as const;

/** 单品页可见问答：只重组 YAML 已有事实，不引入页面之外的数据。 */
export function buildItemQa({
  entry,
  price,
  evidence,
  peerTotal,
  radarEnabled,
}: {
  entry: ItemEntry;
  price: ReturnType<typeof import('./items').getPriceHeadline>;
  evidence: ReturnType<typeof import('./reputation').getEvidenceTier>;
  peerTotal: number;
  radarEnabled: boolean;
}): QaEntry[] {
  const item = entry.data;
  const pick = item.editor_pick;
  const test = getTestStatus(item);
  const tierShort = pick
    ? pick.tier === 'primary'
      ? '本月首选'
      : pick.tier === 'alternative'
        ? '编辑备选'
        : '未入选本月首选'
    : '未入选本月首选';
  const why = pick?.reasons.find((reason) => !PRICE_REASON.test(reason)) ?? '';
  const qa: QaEntry[] = [];

  qa.push({
    q: `${item.brand} ${item.name}值得买吗？`,
    a: pick
      ? `${tierShort}，编辑打分 ${pick.score}/100。${why ? `${why}。` : ''}证据等级 ${evidence.tier}。`
      : `本期未进入推荐位（证据等级 ${evidence.tier}），详见上方结论块。`,
  });

  qa.push({
    q: '同规格多少钱算正常？',
    a: price
      ? `同规格价 ¥${price.text}（采集于 ${dateOnly(price.date)}），口径见价格一节；价格随活动变动，不估价。`
      : '同规格价尚未采集，页面写「未采集」，不做估价。',
  });

  const dims = pick
    ? DIMS.map(([key, label]) => ({ key, label, score: pick.score_breakdown[key].score }))
    : [];
  const top = dims.length ? dims.reduce((a, b) => (b.score > a.score ? b : a)) : null;
  const low = dims.length ? dims.reduce((a, b) => (b.score < a.score ? b : a)) : null;
  qa.push({
    q: '和同品类其他款差在哪？',
    a:
      top && low
        ? `四项打分里「${top.label}」${top.score}/25 最高，「${low.label}」${low.score}/25 最低；同品类收录 ${peerTotal} 件，逐项对比见${radarEnabled ? '第 07 节对比表' : '第 11 节对比表'}。`
        : `同品类收录 ${peerTotal} 件，逐项对比见${radarEnabled ? '第 07 节对比表' : '第 11 节对比表'}。`,
  });

  qa.push({
    q: '什么人不适合？',
    a: `${item.unsuitable_for}`,
  });

  qa.push({
    q: '证据够不够硬？有没有实测？',
    a: `证据等级 ${evidence.tier}，独立来源 ${evidence.sourceCount} 个；当前状态「${test.label}」，分数只基于公开证据与采集价，不含实测数据。证据细节见上方决策卡。`,
  });

  return qa;
}
