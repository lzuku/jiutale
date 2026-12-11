import {
  categoryLabels,
  formatDate,
  getDecisionGroupLabel,
  getPriceHeadline,
  getScoreSplit,
  getTestStatus,
  type Category,
  type ItemEntry,
} from './items';
import { getEvidenceTier } from './reputation';

/**
 * GEO 答案优先摘要：把 YAML 已有事实拼成一句可被 AI 直接引用的结论。
 * 只重组已有数据，不新增判断；无价格写「未采集」，未实测明说未实测。
 */

const clean = (text: string) => text.trim().replace(/[。；;]+$/, '');

function priceClause(entry: ItemEntry) {
  const price = getPriceHeadline(entry.data);
  if (!price) return '同规格价未采集（不估价）';
  const rumor = price.rumor ? '，含转述价' : '';
  return `同规格价约 ¥${price.text}（${price.scope}，采集于 ${formatDate(price.date)}${rumor}）`;
}

function scoreClause(entry: ItemEntry) {
  const split = getScoreSplit(entry.data.editor_pick);
  if (!split) return '暂无编辑打分';
  return `产品分 ${split.productScore}/${split.productMax}，证据可信度 ${split.evidenceScore}/${split.evidenceMax}`;
}

function testClause(entry: ItemEntry) {
  const status = getTestStatus(entry.data);
  return status.kind === 'pending' ? '未实测' : status.label;
}

function caveatClause(entry: ItemEntry) {
  const caveats = entry.data.editor_pick?.caveats ?? [];
  return caveats.length ? `慎入点：${caveats.map(clean).join('；')}。` : '';
}

/** 决策组内顺位：与单品页口径一致，按 category_rank 在组内排序 */
export function getDecisionRank(entry: ItemEntry, all: ItemEntry[]) {
  const group = entry.data.decision_group;
  if (!group) return null;
  const members = all
    .filter((e) => e.data.decision_group === group)
    .sort((a, b) => (a.data.editor_pick?.category_rank ?? 99) - (b.data.editor_pick?.category_rank ?? 99));
  const index = members.findIndex((e) => e.id === entry.id);
  return index >= 0 ? { rank: index + 1, total: members.length, label: getDecisionGroupLabel(group)! } : null;
}

/** 单品一句结论。primary 用「品类暂定首选是…」，备选/未入选如实写顺位，不冒充首选。 */
export function buildItemAnswer(entry: ItemEntry, all: ItemEntry[] = []) {
  const item = entry.data;
  const pick = item.editor_pick;
  const evidence = getEvidenceTier(item);
  const name = `${item.brand} ${item.name}`;
  const model = item.model && item.model !== '无型号标注' ? `（${item.model}）` : '';
  const category = categoryLabels[item.category];
  const head = !pick || pick.tier === 'none'
    ? `${name}${model}是${category}类已收录条目，未列为编辑首选`
    : pick.tier === 'primary'
      ? `${category}类暂定首选是 ${name}${model}`
      : `${name}${model}是${category}类编辑备选（编辑顺位第 ${pick.category_rank}）`;
  const decision = all.length ? getDecisionRank(entry, all) : null;
  const decisionClause = decision ? `，${decision.label}同型横评顺位第 ${decision.rank}/${decision.total}` : '';
  return `${head}${decisionClause}，${priceClause(entry)}，${scoreClause(entry)}，证据等级 ${evidence.tier}（${evidence.sourceCount} 个可核来源），${testClause(entry)}。${caveatClause(entry)}`;
}

/** 品类一句结论：首选 + 价格 + 分数 + 证据 + 实测状态 + 慎入点 + 备选数。 */
export function buildCategoryAnswer(category: Category, entries: ItemEntry[]) {
  const label = categoryLabels[category];
  const picks = entries
    .filter((e) => e.data.editor_pick && e.data.editor_pick.tier !== 'none')
    .sort((a, b) => a.data.editor_pick!.category_rank - b.data.editor_pick!.category_rank);
  const primary = picks.find((e) => e.data.editor_pick!.tier === 'primary');
  if (!primary) return `${label}类共收录 ${entries.length} 件，暂定首选评审中，暂无结论。`;
  const evidence = getEvidenceTier(primary.data);
  const altCount = picks.length - 1;
  const name = `${primary.data.brand} ${primary.data.name}`;
  return `${label}类暂定首选是 ${name}，${priceClause(primary)}，${scoreClause(primary)}，证据等级 ${evidence.tier}（${evidence.sourceCount} 个可核来源），${testClause(primary)}；另有编辑备选 ${altCount} 件。${caveatClause(primary)}`;
}

/** 品类 FAQ：「XX买哪个」+ 价格/实测边界，答案全部来自已有事实。 */
export function buildCategoryFaq(category: Category, entries: ItemEntry[]) {
  const label = categoryLabels[category];
  const picks = entries
    .filter((e) => e.data.editor_pick && e.data.editor_pick.tier !== 'none')
    .sort((a, b) => a.data.editor_pick!.category_rank - b.data.editor_pick!.category_rank);
  const primary = picks.find((e) => e.data.editor_pick!.tier === 'primary');
  const answer = buildCategoryAnswer(category, entries);
  const faq = [{ q: `${label}买哪个？`, a: answer }];
  if (primary) {
    const price = getPriceHeadline(primary.data);
    const reasons = primary.data.editor_pick!.reasons.map(clean).join('；');
    faq.push({
      q: `为什么${label}首选是${primary.data.brand} ${primary.data.name}？`,
      a: `编辑理由：${reasons}。${caveatClause(primary)}结论为未同型横评前的编辑暂定结论，评定口径见站内方法论页。`,
    });
    faq.push({
      q: `${primary.data.brand} ${primary.data.name}多少钱？实测过吗？`,
      a: `${price ? `同规格价约 ¥${price.text}（${price.scope}，采集于 ${formatDate(price.date)}，为采集日快照，非实时报价）` : '同规格价尚未采集，本站不估价'}；${testClause(primary)}，分数只基于公开证据。`,
    });
  }
  return faq;
}
