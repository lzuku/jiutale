import { getScoreSplit, getTestStatus, type ItemEntry } from './items';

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
  decisionGroupLabel = null,
  decisionRank = null,
}: {
  entry: ItemEntry;
  price: ReturnType<typeof import('./items').getPriceHeadline>;
  evidence: ReturnType<typeof import('./reputation').getEvidenceTier>;
  peerTotal: number;
  radarEnabled: boolean;
  decisionGroupLabel?: string | null;
  decisionRank?: number | null;
}): QaEntry[] {
  const item = entry.data;
  const pick = item.editor_pick;
  const test = getTestStatus(item);
  const tierShort = pick
    ? pick.tier === 'primary'
      ? '暂定首选'
      : pick.tier === 'alternative'
        ? '编辑备选'
        : '未列为首选'
    : '未列为首选';
  const why = pick?.reasons.find((reason) => !PRICE_REASON.test(reason)) ?? '';
  const split = getScoreSplit(pick);
  const qa: QaEntry[] = [];

  qa.push({
    q: `${item.brand} ${item.name}值得买吗？`,
    a: pick
      ? `${tierShort}，产品分 ${split!.productScore}/${split!.productMax}，证据可信度 ${split!.evidenceScore}/${split!.evidenceMax}。${why ? `${why}。` : ''}证据等级 ${evidence.tier}。`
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
  const peerScope = decisionGroupLabel
    ? `同型收录 ${peerTotal} 件（${decisionGroupLabel}横评组），本件横评顺位第 ${decisionRank}`
    : `站内宽品类收录 ${peerTotal} 件，同型横评待补`;
  qa.push({
    q: decisionGroupLabel ? `和同型${decisionGroupLabel}其他机型差在哪？` : '和站内宽品类其他条目差在哪？',
    a:
      top && low
        ? `四项打分里「${top.label}」${top.score}/25 最高，「${low.label}」${low.score}/25 最低（公开证据为可信度，不计入产品分）；${peerScope}，逐项对照见${radarEnabled ? '第 07 节对比表' : '第 11 节对比表'}。`
        : `${peerScope}，逐项对照见${radarEnabled ? '第 07 节对比表' : '第 11 节对比表'}。`,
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
