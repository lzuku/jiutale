import { formatMonthDay, type Item } from './items';

type Reputation = NonNullable<Item['reputation']>;
type Source = Reputation['sources'][number];

export type Stance = 'pro' | 'con' | 'mixed' | 'unclear';

export interface SourceView {
  platform: string;
  url?: string;
  checkedAt: Date | null;
  score?: number;
  reviewCount?: number;
  sampleBasis: string;
  stance: Stance | null;
  keyPoints: string[];
  note?: string;
  spec?: string;
  independence?: 'independent' | 'same-group';
  group?: string;
  confidence?: 'high' | 'medium' | 'low';
}

/** 仅从已采集的评分/好评率归类方向；没有数值证据的来源留空，不做推断 */
function resolveStance(source: Source): Stance | null {
  if (source.stance) return source.stance;
  if (typeof source.score === 'number') {
    if (source.score >= 4) return 'pro';
    if (source.score < 3) return 'con';
    return 'mixed';
  }
  const basis = source.sample_basis;
  if (/好评率\s*(9[0-9]|100)%|(9[0-9]|100)%\s*(推荐|好评)/.test(basis)) return 'pro';
  return null;
}

const pointKey = (point: string) => point.replace(/\s+/g, '').replace(/[，。；、]/g, '');

/** 构建时聚合：来源数、平台数、共识点、分歧点全部由来源字段推导 */
export function getReputationAggregate(item: Item) {
  const raw = item.reputation?.sources ?? [];
  const sources: SourceView[] = raw.map((s) => ({
    platform: s.platform,
    url: s.url,
    checkedAt: s.checked_at ?? s.collected_at ?? null,
    score: s.score,
    reviewCount: s.review_count,
    sampleBasis: s.sample_basis,
    stance: resolveStance(s),
    keyPoints: s.key_points ?? [],
    note: s.note,
    spec: s.spec,
    independence: s.independence,
    group: s.group,
    confidence: s.confidence,
  }));

  const platformCount = new Set(sources.map((s) => s.platform)).size;
  const proSources = sources.filter((s) => s.stance === 'pro');
  const conSources = sources.filter((s) => s.stance === 'con');
  const mixedSources = sources.filter((s) => s.stance === 'mixed');
  const divergences = item.reputation?.divergences ?? [];
  const hasDisagreement = (proSources.length > 0 && conSources.length > 0) || divergences.length > 0;

  // 独立来源数 = 不同运营方/生态组数；同组多站点只算 1，不按站点数放大
  const groupKeys = new Set(
    sources.map((s) => s.group ?? (s.independence === 'same-group' ? `same:${s.platform}` : `solo:${s.platform}`)),
  );
  const independentCount = groupKeys.size;

  const checkedDates = sources.map((s) => s.checkedAt).filter((d): d is Date => d instanceof Date);
  const checkedAt = checkedDates.length
    ? new Date(Math.max(...checkedDates.map((d) => d.getTime())))
    : null;

  const scored = sources.filter((s) => typeof s.score === 'number') as Array<SourceView & { score: number }>;
  const ratingMin = scored.length ? Math.min(...scored.map((s) => s.score)) : null;
  const ratingMax = scored.length ? Math.max(...scored.map((s) => s.score)) : null;
  const ratingSpread = ratingMin !== null && ratingMax !== null ? Math.round((ratingMax - ratingMin) * 100) / 100 : null;
  const ratingMinSource = ratingMin !== null ? scored.find((s) => s.score === ratingMin) ?? null : null;
  const ratingMaxSource = ratingMax !== null ? scored.find((s) => s.score === ratingMax) ?? null : null;

  // 共识点：≥2 个同向来源出现同一要点（按文字归一化匹配）
  const groups = new Map<string, { point: string; sources: SourceView[] }>();
  for (const source of sources) {
    if (source.stance !== 'pro' && source.stance !== 'con') continue;
    for (const point of source.keyPoints) {
      const key = `${source.stance}|${pointKey(point)}`;
      const group = groups.get(key) ?? { point, sources: [] };
      group.sources.push(source);
      groups.set(key, group);
    }
  }
  const consensusPoints = [...groups.values()].filter((g) => g.sources.length >= 2);

  // 分歧点：同一要点同时出现正面与反面来源
  const divergencePoints: Array<{ point: string; pro: SourceView[]; con: SourceView[] }> = [];
  const byKey = new Map<string, { point: string; pro: SourceView[]; con: SourceView[] }>();
  for (const source of sources) {
    if (!source.stance || source.stance === 'mixed') continue;
    for (const point of source.keyPoints) {
      const key = pointKey(point);
      const entry = byKey.get(key) ?? { point, pro: [], con: [] };
      if (source.stance === 'pro') entry.pro.push(source);
      else entry.con.push(source);
      byKey.set(key, entry);
    }
  }
  for (const entry of byKey.values()) {
    if (entry.pro.length && entry.con.length) divergencePoints.push(entry);
  }

  return {
    sources,
    sourceCount: sources.length,
    platformCount,
    independentCount,
    checkedAt,
    divergences,
    proSources,
    conSources,
    mixedSources,
    proCount: proSources.length,
    conCount: conSources.length,
    hasDisagreement,
    consensusPoints,
    divergencePoints,
    ratingMin,
    ratingMax,
    ratingSpread,
    ratingMinSource,
    ratingMaxSource,
    /** 至少 2 个同向来源才算跨源一致；单源与“1 正 1 未知”均不算 */
    hasConsensus: proSources.length >= 2 || conSources.length >= 2 || consensusPoints.length > 0,
  };
}

export type EvidenceTier = 'A' | 'B' | 'C';

export interface EvidenceTierView {
  tier: EvidenceTier;
  /** 独立来源数：口碑来源按运营方去重 + 同规格头条价格平台 */
  sourceCount: number;
  label: string;
  /** C 级必须带一句中性说明；A/B 为空 */
  note: string;
}

/**
 * 证据等级由现有字段推导，不新增手填字段：
 * - 口碑来源只计有方向的（pro/con/mixed），按 group 去重；官方参数页（unclear）不计。
 * - 同规格头条价格按平台去重，每个平台算 1 个可核来源。
 * - A = ≥3 且同规格价格可核；B = 2；C = ≤1 或仅官方参数。
 * 这样 15 件旧数据无需改库，也不会出现页面等级与来源表互相打架。
 */
export function getEvidenceTier(item: Item): EvidenceTierView {
  const agg = getReputationAggregate(item);
  const repGroups = new Set(
    agg.sources
      .filter((s) => s.stance === 'pro' || s.stance === 'con' || s.stance === 'mixed')
      .map((s) => s.group ?? s.platform),
  );
  const pricePlatforms = new Set(
    item.price_refs.filter((r) => r.scope === 'headline').map((r) => r.platform),
  );
  const keys = new Set<string>([...repGroups, ...[...pricePlatforms].map((p) => `price:${p}`)]);
  const sourceCount = keys.size;
  const hasHeadline = pricePlatforms.size > 0;

  let tier: EvidenceTier = 'C';
  if (sourceCount >= 3 && hasHeadline) tier = 'A';
  else if (sourceCount >= 2) tier = 'B';

  const label =
    tier === 'A'
      ? '证据 A · 3 源可核'
      : tier === 'B'
        ? sourceCount >= 3
          ? `证据 B · ${sourceCount} 源（价格待核）`
          : `证据 B · ${sourceCount} 源可核`
        : '证据 C · 基础收录';
  const note =
    tier === 'C'
      ? '本条目前仅有官方参数与单一来源，结论待更多使用反馈印证。'
      : '';

  return { tier, sourceCount, label, note };
}

export type CoverageBadge = { kind: 'none' | 'single' | 'multi'; label: string };

export function getCoverageBadge(item: Item): CoverageBadge {
  const agg = getReputationAggregate(item);
  if (agg.sourceCount === 0) return { kind: 'none', label: '暂无来源 · 待采集' };
  if (agg.sourceCount === 1) return { kind: 'single', label: '单一来源 · 待补第二来源' };
  const date = agg.checkedAt ? formatMonthDay(agg.checkedAt) : '日期未标注';
  return {
    kind: 'multi',
    label: `来源 ${agg.sourceCount} 个 · 覆盖 ${agg.platformCount} 个平台 · 独立 ${agg.independentCount} 个 · 采集 ${date}`,
  };
}

/** 榜单卡/品类卡的小标签：只在有真实来源时给出方向，不把单源说成多源 */
export function getSourceTag(item: Item, slug: string) {
  const agg = getReputationAggregate(item);
  if (agg.sourceCount === 0) {
    return { label: '暂无来源', href: `/items/${slug}#reputation-title`, kind: 'none' as const };
  }
  if (agg.sourceCount === 1) {
    return { label: '单一来源', href: `/items/${slug}#reputation-title`, kind: 'single' as const };
  }
  if (agg.hasDisagreement) {
    const count = agg.divergences.length || agg.divergencePoints.length || 1;
    return { label: `来源分歧 ${count} 处`, href: `/items/${slug}#source-divergence`, kind: 'divergence' as const };
  }
  if (agg.hasConsensus) {
    // 全部来源同属一个运营方时只是同方口径一致，不写成跨运营方共识
    if (agg.independentCount === 1) {
      return { label: '同方口径 · 1 独立来源', href: `/items/${slug}#reputation-title`, kind: 'same-group' as const };
    }
    return { label: `${agg.proCount} 源共识`, href: `/items/${slug}#reputation-title`, kind: 'consensus' as const };
  }
  return { label: `${agg.sourceCount} 个来源`, href: `/items/${slug}#reputation-title`, kind: 'multi' as const };
}
