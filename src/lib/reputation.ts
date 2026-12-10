import { formatMonthDay, type Item } from './items';

type Reputation = NonNullable<Item['reputation']>;
type Source = Reputation['sources'][number];

export type Stance = 'pro' | 'con' | 'mixed' | 'unclear';

export type SourceTier = 'T1' | 'T2' | 'T3' | 'T4';

/**
 * 平台 → 来源层级。与 launch/来源披露规范.md 第 2 节逐行对应，改这里必须同步改文档。
 * 顺序自上而下，命中即停；YAML 的 tier 字段优先于本表（同一平台内容性质不同时用）。
 */
const SOURCE_TIER_RULES: [RegExp, SourceTier][] = [
  // T1：官方与标准，只支撑规格/厂商标称/合规事实，不支撑体验结论
  [/官网|官方|旗舰店|品牌自营|IKEA|宜家/i, 'T1'],
  [/国家标准|国标|CQC|市场监管|抽检|认证/, 'T1'],
  // T3：方法透明的评测与比较试验
  [/什么值得买|值得买|Consumer Reports|Wirecutter|RTINGS|Tom's Guide|中关村在线|ZOL|太平洋电脑网|爱否|先看|my-best|消保委|消协|消费者委员会|测评|评测|媒体|报道|TODAY\.com|NBC/i, 'T3'],
  // T2：零售平台与比价平台的结构化数据（星级、评价数、价格历史）
  [/京东|天猫|淘宝|苏宁|拼多多|亚马逊|Amazon|Tesco|Walmart|沃尔玛|Costco|山姆|Best Buy|Target|Lowe's|Boots|Waitrose|Tokopedia|@cosme|识货|商城|1688|有品|慢慢买|聚超值|买购网/i, 'T2'],
  // T4：开放社区与个人分享，只作方向性线索
  [/小红书|微博|贴吧|知乎|豆瓣|Reddit|Bilibili|哔哩哔哩|抖音|快手|论坛|社区/i, 'T4'],
];

export function resolveSourceTier(source: { platform: string; tier?: SourceTier }): {
  tier: SourceTier;
  from: 'yaml' | 'mapping' | 'default';
} {
  if (source.tier) return { tier: source.tier, from: 'yaml' };
  for (const [pattern, tier] of SOURCE_TIER_RULES) {
    if (pattern.test(source.platform)) return { tier, from: 'mapping' };
  }
  return { tier: 'T4', from: 'default' };
}

export const TIER_LABELS: Record<SourceTier, string> = {
  T1: '官方与标准',
  T2: '零售平台评价',
  T3: '方法透明的评测',
  T4: '社区与个人分享',
};

export interface SourceView {
  platform: string;
  url?: string;
  checkedAt: Date | null;
  score?: number;
  reviewCount?: number;
  sampleBasis: string;
  sampleNote: string | null;
  stance: Stance | null;
  keyPoints: string[];
  note?: string;
  spec?: string;
  independence?: 'independent' | 'same-group';
  group?: string;
  confidence?: 'high' | 'medium' | 'low';
  tier: SourceTier;
  tierFrom: 'yaml' | 'mapping' | 'default';
  incentivized: 'yes' | 'no' | 'unknown' | null;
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
  const sources: SourceView[] = raw.map((s) => {
    const tier = resolveSourceTier(s);
    return {
      platform: s.platform,
      url: s.url,
      checkedAt: s.checked_at ?? s.collected_at ?? null,
      score: s.score,
      reviewCount: s.review_count,
      sampleBasis: s.sample_basis,
      sampleNote: s.sample_note ?? null,
      stance: resolveStance(s),
      keyPoints: s.key_points ?? [],
      note: s.note,
      spec: s.spec,
      independence: s.independence,
      group: s.group,
      confidence: s.confidence,
      tier: tier.tier,
      tierFrom: tier.from,
      incentivized: s.incentivized ?? null,
    };
  });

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

  const tierCounts: Record<SourceTier, number> = { T1: 0, T2: 0, T3: 0, T4: 0 };
  for (const source of sources) tierCounts[source.tier] += 1;

  return {
    sources,
    sourceCount: sources.length,
    platformCount,
    independentCount,
    checkedAt,
    tierCounts,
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
  /** 独立来源数：口碑来源按运营方去重 + 同规格价格平台 */
  sourceCount: number;
  label: string;
  /** C 级必须带一句中性说明；被新规则封顶的 B 级说明封顶原因；其余为空 */
  note: string;
}

/**
 * 把平台名归一到运营方：同一运营方的口碑与价格只算 1 个独立来源。
 * 例：口碑 group「苏宁」与同规格价平台「苏宁易购」是同一家，不能各算一次。
 */
const OPERATOR_RULES: [RegExp, string][] = [
  [/苏宁/, '苏宁'],
  [/淘宝|天猫/, '淘宝天猫'],
  [/京东/, '京东'],
  [/拼多多/, '拼多多'],
  [/小米|米家|有品/, '小米'],
  [/什么值得买/, '值得买'],
];
function operatorKey(name: string): string {
  for (const [pattern, key] of OPERATOR_RULES) {
    if (pattern.test(name)) return key;
  }
  return name;
}

/**
 * 证据等级由现有字段推导，不新增手填字段：
 * - 口碑来源只计有方向的（pro/con/mixed），按 group 去重；官方参数页（unclear）不计。
 * - 同规格价格按平台去重，每个平台算 1 个可核来源。
 * - 口碑与价格先归一到运营方再合并去重（苏宁口碑 + 苏宁价格 = 1 源）。
 * - A = ≥3、同规格价格可核、有 T2/T3 且非全 T4，并同时满足：至少 2 个独立
 *   运营方的有方向口碑来源，且不存在正反方向分歧（pro 与 con 并存即封顶 B）。
 * - B = 2，或满足旧 A 条件但被方向来源不足 / 正反分歧封顶；C = ≤1 或仅官方参数。
 * 这样旧数据无需改库，也不会出现页面等级与来源表互相打架。
 */
export function getEvidenceTier(item: Item): EvidenceTierView {
  const agg = getReputationAggregate(item);
  const repGroups = new Set(
    agg.sources
      .filter((s) => s.stance === 'pro' || s.stance === 'con' || s.stance === 'mixed')
      .map((s) => operatorKey(s.group ?? s.platform)),
  );
  const pricePlatforms = new Set(
    item.price_refs.filter((r) => r.scope === 'headline').map((r) => r.platform),
  );
  const keys = new Set<string>([...repGroups, ...[...pricePlatforms].map(operatorKey)]);
  const sourceCount = keys.size;
  const hasHeadline = pricePlatforms.size > 0;
  // 全是社区分享（T4）的条目不能升到 A：条数再多也只作方向性线索
  const allCommunity = agg.sources.length > 0 && agg.sources.every((s) => s.tier === 'T4');
  const hasVerifiableTier = agg.sources.some((s) => s.tier === 'T2' || s.tier === 'T3');
  // A 级方向门槛：有方向口碑按运营方去重；正反并存说明证据本身未收敛，不能给 A
  const directionalOperators = new Set(
    agg.sources
      .filter((s) => s.stance === 'pro' || s.stance === 'con' || s.stance === 'mixed')
      .map((s) => operatorKey(s.group ?? s.platform)),
  );
  const proOperators = new Set(
    agg.sources.filter((s) => s.stance === 'pro').map((s) => operatorKey(s.group ?? s.platform)),
  );
  const conOperators = new Set(
    agg.sources.filter((s) => s.stance === 'con').map((s) => operatorKey(s.group ?? s.platform)),
  );
  const hasDirectionDivergence = proOperators.size > 0 && conOperators.size > 0;
  const meetsLegacyA = sourceCount >= 3 && hasHeadline && hasVerifiableTier && !allCommunity;
  const cappedReasons: string[] = [];
  if (meetsLegacyA && directionalOperators.size < 2) {
    cappedReasons.push(`有方向的独立口碑来源仅 ${directionalOperators.size} 个（A 级需至少 2 个）`);
  }
  if (meetsLegacyA && hasDirectionDivergence) {
    cappedReasons.push('口碑来源存在正反方向分歧');
  }

  let tier: EvidenceTier = 'C';
  if (meetsLegacyA && cappedReasons.length === 0) tier = 'A';
  else if (sourceCount >= 2) tier = 'B';

  const label =
    tier === 'A'
      ? `证据 A · ${sourceCount} 源可核`
      : tier === 'B'
        ? sourceCount >= 3 && !hasHeadline
          ? `证据 B · ${sourceCount} 源（价格待核）`
          : `证据 B · ${sourceCount} 源可核`
        : '证据 C · 基础收录';
  const note =
    tier === 'C'
      ? '本条目前仅有官方参数与单一来源，结论待更多使用反馈印证。'
      : cappedReasons.length > 0
        ? `证据封顶 B：${cappedReasons.join('；')}，待补证后重新评定。`
        : allCommunity
          ? '以上来源以社区分享为主，只作方向性线索，不单独支撑结论。'
          : '';

  return { tier, sourceCount, label, note };
}

export type CoverageBadge = { kind: 'none' | 'single' | 'multi'; label: string };

export function getCoverageBadge(item: Item): CoverageBadge {
  const agg = getReputationAggregate(item);
  // 与 getEvidenceTier 同口径：口碑来源按运营方去重 + 同规格价格平台。
  // 只数口碑会让「证据 B · 2 源可核」旁边出现「暂无来源」，两行互相打架。
  const repKeys = new Set(
    agg.sources
      .filter((s) => s.stance === 'pro' || s.stance === 'con' || s.stance === 'mixed')
      .map((s) => operatorKey(s.group ?? s.platform)),
  );
  const priceKeys = new Set(
    item.price_refs.filter((r) => r.scope === 'headline').map((r) => operatorKey(r.platform)),
  );
  // 与 getEvidenceTier 同口径：运营方归一后合并去重，避免苏宁口碑 + 苏宁价格算成 2 源
  const sourceCount = new Set([...repKeys, ...priceKeys]).size;
  if (sourceCount === 0) return { kind: 'none', label: '暂无来源 · 待采集' };
  if (sourceCount === 1) {
    return {
      kind: 'single',
      label: repKeys.size === 0 ? '仅 1 个价格来源 · 待补口碑' : '单一来源 · 待补第二来源',
    };
  }
  // 明细必须是同一口径下的子集，且相加等于总数；口碑与价格重合的运营方单列，不重复计数
  const overlap = [...repKeys].filter((key) => priceKeys.has(key)).length;
  const repOnly = repKeys.size - overlap;
  const priceOnly = priceKeys.size - overlap;
  const parts = [
    repOnly > 0 ? `${repOnly} 口碑` : '',
    priceOnly > 0 ? `${priceOnly} 价格` : '',
    overlap > 0 ? `${overlap} 重合` : '',
  ].filter(Boolean);
  const checked = agg.checkedAt ? ` · 采集 ${formatMonthDay(agg.checkedAt)}` : '';
  return {
    kind: 'multi',
    label: `来源 ${sourceCount} 个（${parts.join(' + ')}）${checked}`,
  };
}

/** 榜单卡/品类卡的小标签：只在有真实来源时给出方向，不把单源说成多源 */
export function getSourceTag(item: Item, slug: string) {
  const agg = getReputationAggregate(item);
  if (agg.sourceCount === 0) {
    return { label: '暂无口碑来源', href: `/items/${slug}/#reputation-title`, kind: 'none' as const };
  }
  if (agg.sourceCount === 1) {
    return { label: '单一口碑来源', href: `/items/${slug}/#reputation-title`, kind: 'single' as const };
  }
  if (agg.hasDisagreement) {
    const count = agg.divergences.length || agg.divergencePoints.length || 1;
    return { label: `来源分歧 ${count} 处`, href: `/items/${slug}/#source-divergence`, kind: 'divergence' as const };
  }
  if (agg.hasConsensus) {
    // 全部来源同属一个运营方时只是同方口径一致，不写成跨运营方共识
    if (agg.independentCount === 1) {
      return { label: '同方口径 · 1 独立来源', href: `/items/${slug}/#reputation-title`, kind: 'same-group' as const };
    }
    return { label: `${agg.proCount} 源共识`, href: `/items/${slug}/#reputation-title`, kind: 'consensus' as const };
  }
  return { label: `${agg.sourceCount} 个来源`, href: `/items/${slug}/#reputation-title`, kind: 'multi' as const };
}
