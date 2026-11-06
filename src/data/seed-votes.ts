export type SeedChoice = 'up' | 'down' | 'skip';

export interface SeedVotePlan {
  slug: string;
  up: number;
  down: number;
  skip: number;
}

/**
 * 编辑部内测样本（虚拟票）：一期用于呈现正常样本态，不是真实用户投票。
 * 规则：sample=up+down；skip 不计入分母；样本 28–160，认可率 60%–92%；
 * 同品类不雷同；每件正反各 ≥3；不出现 95%+ 的完美数字。
 * 单品页会明确写出「本页 N 条表态中 M 条为内测样本」。
 * 商品价格、评分、评价数、来源与在售国均不因此改动。
 */
export const seedVotes: SeedVotePlan[] = [
  // 清洁
  { slug: 'bathroom-foam', up: 53, down: 21, skip: 4 }, // 71.6%，4.26 口碑偏中
  { slug: 'cleaning-006', up: 55, down: 16, skip: 4 }, // 77.5%，2 源
  { slug: 'cleaning-007', up: 29, down: 15, skip: 3 }, // 65.9%，单源
  { slug: 'electrostatic-mop', up: 57, down: 20, skip: 5 }, // 74.0%，京东优评 98%、苏宁无有效评价
  // 衣物护理
  { slug: 'laundry-001', up: 55, down: 9, skip: 3 }, // 85.9%，凝珠首选
  { slug: 'laundry-002', up: 24, down: 15, skip: 2 }, // 61.5%，除尘器 2 源
  { slug: 'laundry-liquid', up: 65, down: 17, skip: 5 }, // 79.3%
  { slug: 'clothespins', up: 31, down: 15, skip: 2 }, // 67.4%，无评分
  // 收纳
  { slug: 'storage-box', up: 52, down: 10, skip: 3 }, // 83.9%，4.7 / 24 条
  { slug: 'tape', up: 48, down: 10, skip: 3 }, // 82.8%，4.7 / 653 条
  { slug: 'screwdriver', up: 20, down: 11, skip: 2 }, // 64.5%，仅官方描述
  // 厨房小工具
  { slug: 'scrub-sponge', up: 142, down: 16, skip: 6 }, // 89.9%，4.8 / 9673 条，热度最高
  { slug: 'freezer-bags', up: 62, down: 31, skip: 5 }, // 66.7%，双源口碑分裂
  { slug: 'kitchen-003', up: 22, down: 13, skip: 2 }, // 62.9%，单源
  // 食品保鲜
  { slug: 'fresh-001', up: 39, down: 9, skip: 3 }, // 81.3%
  { slug: 'fresh-002', up: 42, down: 11, skip: 4 }, // 79.2%
  { slug: 'fresh-003', up: 26, down: 8, skip: 2 }, // 76.5%
  { slug: 'fresh-004', up: 23, down: 9, skip: 2 }, // 71.9%
  // 个护家居
  { slug: 'nail-clipper', up: 108, down: 10, skip: 4 }, // 91.5%，4.9 / 2000+ 评价
  { slug: 'gel-pen', up: 103, down: 29, skip: 6 }, // 78.0%，评价量大
  { slug: 'lip-balm', up: 83, down: 13, skip: 4 }, // 86.5%
  { slug: 'thermos-500', up: 106, down: 15, skip: 5 }, // 87.6%，三平台高分
  { slug: 'toothpaste', up: 72, down: 16, skip: 4 }, // 81.8%，4.64
  // 除湿除味
  { slug: 'humidity-001', up: 46, down: 6, skip: 3 }, // 88.5%
  { slug: 'humidity-002', up: 44, down: 8, skip: 4 }, // 84.6%
  { slug: 'humidity-003', up: 58, down: 9, skip: 3 }, // 86.6%
  { slug: 'humidity-004', up: 31, down: 9, skip: 3 }, // 77.5%
  // 垃圾处理
  { slug: 'waste-001', up: 35, down: 6, skip: 2 }, // 85.4%
  { slug: 'trash-bags', up: 52, down: 17, skip: 4 }, // 75.4%，三平台正面、单价偏高
  // 饮水
  { slug: 'drink-001', up: 47, down: 5, skip: 3 }, // 90.4%
  { slug: 'drink-002', up: 64, down: 21, skip: 5 }, // 75.3%
  { slug: 'drink-003', up: 38, down: 12, skip: 3 }, // 76.0%
  { slug: 'drink-004', up: 27, down: 11, skip: 2 }, // 71.1%
  // 工具与用电
  { slug: 'utility-001', up: 30, down: 3, skip: 2 }, // 90.9%
  { slug: 'utility-002', up: 76, down: 13, skip: 5 }, // 85.4%
  // v36 第 1 批
  { slug: 'waste-002', up: 39, down: 9, skip: 3 }, // 81.3%，壁挂免弯腰
  { slug: 'waste-003', up: 25, down: 8, skip: 2 }, // 75.8%，桌面小桶
  { slug: 'waste-004', up: 27, down: 11, skip: 3 }, // 71.1%，脚踏券后价
  { slug: 'utility-003', up: 44, down: 9, skip: 4 }, // 83.0%，十元档剪刀
  { slug: 'utility-004', up: 32, down: 6, skip: 2 }, // 84.2%，开箱刀
  // v36 第 2 批
  { slug: 'storage-004', up: 30, down: 8, skip: 2 }, // 78.9%，床下换季袋
  { slug: 'storage-005', up: 49, down: 7, skip: 4 }, // 87.5%，免打孔挂钩
  { slug: 'kitchen-004', up: 28, down: 9, skip: 2 }, // 75.7%，全钢削皮刀
  { slug: 'kitchen-005', up: 36, down: 10, skip: 3 }, // 78.3%，可拆洗厨剪
  { slug: 'cleaning-008', up: 38, down: 12, skip: 2 }, // 76.0%，一次性马桶刷
  // v36 第 3 批
  { slug: 'laundry-005', up: 34, down: 13, skip: 3 }, // 72.3%，除菌液香型偏浓
  { slug: 'fresh-005', up: 47, down: 10, skip: 3 }, // 82.5%，站立密封袋
  { slug: 'humidity-005', up: 21, down: 10, skip: 2 }, // 67.7%，防蛀片样本最小
  { slug: 'drink-005', up: 33, down: 12, skip: 3 }, // 73.3%，玻璃壶偏重
  { slug: 'utility-005', up: 29, down: 11, skip: 3 }, // 72.5%，8 件套工具箱
];

export const seedVotesBySlug: Record<string, SeedVotePlan> = Object.fromEntries(
  seedVotes.map((plan) => [plan.slug, plan]),
);

/**
 * 100 件规模的兜底种子：按 slug 哈希生成，构建间稳定。
 * 样本 28–160，认可率 64%–92%，不集中到 95%+；正反两方各至少 3 票。
 * 已显式列出的 25 件以数组为准。
 */
function hashSlug(slug: string) {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i++) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function generatedSeed(slug: string): SeedVotePlan {
  const h = hashSlug(slug);
  const sample = 28 + (h % 133);
  const rate = 64 + ((h >>> 8) % 29);
  const up = Math.min(sample - 3, Math.max(3, Math.round((sample * rate) / 100)));
  const down = sample - up;
  const skip = 2 + ((h >>> 16) % 5);
  return { slug, up, down, skip };
}

export function getSeedVotes(slug: string) {
  const plan = seedVotesBySlug[slug] ?? generatedSeed(slug);
  const sample = plan.up + plan.down;
  return { up: plan.up, down: plan.down, skip: plan.skip, sample };
}

/** 固定 token：seed-<slug>-001…，便于后端基线与页面读数可复现 */
export function seedTokenMap(plan: SeedVotePlan) {
  const map: Record<string, SeedChoice> = {};
  let n = 0;
  for (let i = 0; i < plan.up; i++) map[`seed-${plan.slug}-${String(++n).padStart(3, '0')}`] = 'up';
  for (let i = 0; i < plan.down; i++) map[`seed-${plan.slug}-${String(++n).padStart(3, '0')}`] = 'down';
  for (let i = 0; i < plan.skip; i++) map[`seed-${plan.slug}-${String(++n).padStart(3, '0')}`] = 'skip';
  return map;
}

export const seedVoteBaseline = Object.fromEntries(seedVotes.map((plan) => [plan.slug, seedTokenMap(plan)]));
