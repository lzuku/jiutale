import { getCollection, type CollectionEntry } from 'astro:content';

import { siteConfig } from '../config';
import { getSeedVotes } from '../data/seed-votes';

export type ItemEntry = CollectionEntry<'items'>;
export type Item = ItemEntry['data'];
export type Category = Item['category'];

export const categoryLabels: Record<Category, string> = {
  cleaning: '清洁',
  laundry: '衣物护理',
  storage: '收纳',
  kitchen: '厨房小工具',
  fresh: '食品保鲜',
  personal: '个护家居',
  humidity: '除湿除味',
  waste: '垃圾处理',
  drink: '饮水',
  utility: '工具与用电',
};

export const categoryDescriptions: Record<Category, string> = {
  cleaning: '卫浴、地面与表面清洁',
  laundry: '洗衣、晾晒与衣物除毛',
  storage: '收纳容器与打包耗材',
  kitchen: '餐厨清洁与顺手小物',
  fresh: '保鲜袋、盒、夹与真空收纳',
  personal: '口腔、身体与随身日用品',
  humidity: '除湿、防霉与除味',
  waste: '垃圾桶、垃圾袋与分类动线',
  drink: '滤水壶、杯壶与滤芯',
  utility: '文具、五金小工具与用电安全',
};

export const sourceLabels: Record<Item['source'], string> = {
  self: '自购',
  gifted: '品牌送测',
  reader: '读者投稿',
  pending: '已收录',
};

export const sourceDescriptions: Record<Item['source'], string> = {
  self: '由项目自行购入，保留购入与实测记录。',
  gifted: '由品牌或相关方提供，页面持续标注送测关系。',
  reader: '由读者提供使用记录，发布前核对原始材料。',
  pending: '条目已收录；当前内容为公开证据与观察点记录。',
};

/** 实测状态徽标：只陈述当前进度，不暗示已测完 */
export function getTestStatus(item: Item) {
  if (item.test_status === 'tested' && item.tested_days > 0) {
    return { kind: 'tested' as const, label: `已实测 ${item.tested_days} 天` };
  }
  if (item.test_status === 'testing') {
    return { kind: 'testing' as const, label: '实测中' };
  }
  return { kind: 'pending' as const, label: '未开始实测' };
}

export function getStats(item: Item) {
  const { up, down, sample } = item.votes;
  const ratedVotes = up + down;
  return {
    sample,
    rate: ratedVotes > 0 ? Math.round((up / ratedVotes) * 1000) / 10 : null,
  };
}

/** 头条价格带：只取 scope=headline 的同一规格采集价，不做跨规格聚合。
 *  无采集返回 null，页面写「未采集」，不插值、不估价 */
export function getPriceHeadline(item: Item) {
  const refs = item.price_refs.filter((r) => r.scope === 'headline' && !(r.note ?? '').includes('美元'));
  if (refs.length === 0) return null;
  const min = Math.min(...refs.map((r) => r.price_min));
  const max = Math.max(...refs.map((r) => r.price_max));
  const date = refs.reduce((latest, r) => (r.checked_at > latest ? r.checked_at : latest), refs[0].checked_at);
  return {
    min,
    max,
    text: min === max ? `${min}` : `${min}–${max}`,
    scope: item.price_scope ?? item.model,
    date,
    rumor: refs.some((r) => /转述|快照|比价|爆料/.test(r.note ?? '')),
  };
}

/** 价格表「口径」标签，与采集记录 scope 一一对应 */
export const priceScopeLabels: Record<Item['price_refs'][number]['scope'], string> = {
  headline: '头条 · 同规格',
  'same-spec': '同规格 · 不入头条',
  'other-pack': '异包装 · 不入头条',
  'cross-spec': '跨规格 · 不单列',
  'other-model': '非同型号 · 仅旁证',
};

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'UTC',
  }).format(date).replaceAll('/', '-');
}

export function formatMonthDay(date: Date) {
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${month}-${day}`;
}

const neutralizePending = (text: string) =>
  text.replaceAll('待实测：', '观察点：').replaceAll('待实测', '观察点').replaceAll('，未实测', '');

/** 读取条目；seedSample=true 时用固定内测样本覆盖表态初值，YAML 本身不改。
 *  空态措辞的渲染层替换对所有模式生效，避免关掉种子后旧文案回潮 */
export async function getItems() {
  const entries = await getCollection('items');
  return entries.map((entry) => {
    const seed = siteConfig.seedSample ? getSeedVotes(entry.id) : null;
    const data = {
      ...entry.data,
      ...(seed ? { votes: { up: seed.up, down: seed.down, sample: seed.sample } } : {}),
      pros: entry.data.pros.map(neutralizePending),
      cons: entry.data.cons.map(neutralizePending),
      comparisons: entry.data.comparisons.map((c) => ({ ...c, note: neutralizePending(c.note ?? '') })),
      review_log: entry.data.review_log.map((r) => ({ ...r, note: neutralizePending(r.note ?? '') })),
    };
    return { ...entry, data } as ItemEntry;
  });
}

export function sortByUpdated(items: ItemEntry[]) {
  return [...items].sort((a, b) => b.data.updated_at.getTime() - a.data.updated_at.getTime());
}

/** 反向复核触发：样本 ≥10 且认可率 <40%（只统计 认可/不认可） */
export const REVIEW_MIN_SAMPLE = 10;
export const REVIEW_RATE_BELOW = 40;

export function needsReview(votes: { sample: number; up: number; down: number }) {
  const rated = votes.up + votes.down;
  return votes.sample >= REVIEW_MIN_SAMPLE && rated > 0 && (votes.up / rated) * 100 < REVIEW_RATE_BELOW;
}

/** 印证徽章：投票不改变排序，只展示表态状态 */
export function getEndorsementBadge(votes: { sample: number; up: number; down: number }) {
  if (needsReview(votes)) return { stage: 'review' as const, label: '复核中' };
  if (votes.sample === 0) return { stage: 'pending' as const, label: '样本同步中' };
  if (votes.sample < REVIEW_MIN_SAMPLE) return { stage: 'voting' as const, label: `已有 ${votes.sample} 人表态` };
  const rate = Math.round((votes.up / (votes.up + votes.down)) * 1000) / 10;
  return { stage: 'reached' as const, label: `${votes.sample} 人表态 · ${rate}% 认可` };
}

/** 票数双显：不足 10 人只显绝对票数；满 10 人加百分比 */
export function formatVoteCounts(votes: { sample: number; up: number; down: number }) {
  const rated = votes.up + votes.down;
  if (votes.sample === 0) return '样本同步中';
  if (votes.sample < REVIEW_MIN_SAMPLE || rated === 0) {
    return `已有 ${votes.sample} 人表态`;
  }
  const rate = Math.round((votes.up / rated) * 1000) / 10;
  return `${votes.sample} 人表态 · ${rate}% 认可（${votes.up} 认可 / ${votes.down} 不认可）`;
}

/** 按品类取编辑推荐（primary 在前，其余按 category_rank 升序） */
export function getPicksByCategory(items: ItemEntry[], category: Category) {
  return items
    .filter((e) => e.data.category === category && e.data.editor_pick && e.data.editor_pick.tier !== 'none')
    .sort((a, b) => (a.data.editor_pick!.category_rank ?? 99) - (b.data.editor_pick!.category_rank ?? 99));
}

/** 全部本月首选（每品类 1 件） */
export function getPrimaryPicks(items: ItemEntry[]) {
  return items.filter((e) => e.data.editor_pick?.tier === 'primary');
}

/** 品类结论导语：本月首选 + 备选用数 + 投票边界 */
export function getCategoryLead(entries: ItemEntry[]) {
  const picks = entries
    .filter((e) => e.data.editor_pick && e.data.editor_pick.tier !== 'none')
    .sort((a, b) => a.data.editor_pick!.category_rank - b.data.editor_pick!.category_rank);
  const primary = picks.find((e) => e.data.editor_pick!.tier === 'primary');
  const altCount = picks.length - (primary ? 1 : 0);
  if (!primary) return `${entries.length} 件候选，本月首选评审中。投票仅作印证，不改变排序。`;
  return `本月首选：${primary.data.name}（编辑打分 ${primary.data.editor_pick!.score}）。备选 ${altCount} 件。投票仅作印证，不改变排序。`;
}
