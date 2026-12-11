import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const items = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/items' }),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    brand: z.string(),
    /** 型号/规格：只填已采集事实；确无型号标注时写「无型号标注」，不编造 */
    model: z.string().default('无型号标注'),
    /** 规格补充说明：多规格/未确认单一规格时写清采集范围，仅在单品页规格区展示 */
    model_note: z.string().optional(),
    /** 单品页 SEO 标题：逐条手写，不套模板；缺省时回退到构建期拼接 */
    seo_title: z.string().optional(),
    /** 单品页 SEO 描述：逐条手写，写清是什么、适合谁、价格与编辑结论 */
    seo_description: z.string().optional(),
    /** 决策组：同组条目互为同型替代品，单品页只与同组横评；缺省走宽品类对照 */
    decision_group: z.string().optional(),
    category: z.enum([
      'cleaning',
      'laundry',
      'storage',
      'kitchen',
      'fresh',
      'personal',
      'humidity',
      'waste',
      'drink',
      'utility',
      'textiles',
      'cookware',
      'appliance',
      'travel',
      'bath',
      'lighting',
      'clean-appliance',
      'major-appliance',
    ]),
    /** 同规格价格带的采集口径：只覆盖这一个规格，默认与 model 相同 */
    price_scope: z.string().optional(),
    test_duration: z.string(),
    suitable_for: z.string(),
    unsuitable_for: z.string(),
    pros: z.array(z.string()).length(3),
    cons: z.array(z.string()).length(3),
    source: z.enum(['self', 'gifted', 'reader', 'pending']),
    /** 实测状态：pending=未开始实测，testing=实测中，tested=已实测 */
    test_status: z.enum(['pending', 'testing', 'tested']).default('pending'),
    /** 已实测天数，仅当 test_status=tested 时展示 */
    tested_days: z.number().int().nonnegative().default(0),
    votes: z.object({
      up: z.number().int().nonnegative(),
      down: z.number().int().nonnegative(),
      sample: z.number().int().nonnegative(),
    }),
    comparisons: z.array(z.object({
      name: z.string(),
      price_range: z.string(),
      note: z.string(),
    })).min(2),
    aliases: z.array(z.string()).default([]),
    countries: z.array(z.object({
      country: z.string(),
      channel: z.string(),
      as_of: z.string(),
    })).default([]),
    price_refs: z.array(z.object({
      platform: z.string(),
      spec: z.string(),
      /** headline=参与同规格价格带（同规格）；same-spec=同规格但币种/口径不入头条；cross-spec=跨规格混合，不合成区间；other-model=非同型号 */
      scope: z.enum(['headline', 'same-spec', 'other-pack', 'cross-spec', 'other-model']).default('same-spec'),
      price_min: z.number().nonnegative(),
      price_max: z.number().nonnegative(),
      checked_at: z.coerce.date(),
      note: z.string().optional(),
    })).default([]),
    /** 已知在售但未采集到公开价的规格：只写「未采集」，不估算、不留空 */
    price_gaps: z.array(z.object({
      spec: z.string(),
      note: z.string().optional(),
    })).default([]),
    reputation: z.object({
      score: z.number().optional(),
      review_count: z.number().int().nonnegative().optional(),
      sources: z.array(z.object({
        platform: z.string(),
        url: z.string().url().optional(),
        /** 新字段；collected_at 保留以兼容旧数据 */
        checked_at: z.coerce.date().optional(),
        collected_at: z.coerce.date().optional(),
        score: z.number().min(0).max(5).optional(),
        review_count: z.number().int().nonnegative().optional(),
        sample_basis: z.string(),
        /** unclear=采集到页面但无法判定方向，仅作旁证 */
        stance: z.enum(['pro', 'con', 'mixed', 'unclear']).optional(),
        /** 独立性：independent=不同运营方/生态；same-group=同一运营方或转载同源数据 */
        independence: z.enum(['independent', 'same-group']).optional(),
        /** 运营方/生态标识，同组多站点只算 1 个独立来源 */
        group: z.string().optional(),
        /** 规格/型号，用于避免跨规格合并评分 */
        spec: z.string().optional(),
        /** 来源层级 T1–T4（见 launch/来源披露规范.md）；缺省时按平台映射推断 */
        tier: z.enum(['T1', 'T2', 'T3', 'T4']).optional(),
        /** 是否激励评价：yes/no/unknown；缺省时页面显示「未标注」 */
        incentivized: z.enum(['yes', 'no', 'unknown']).optional(),
        /** 样本口径补充说明；缺省时页面显示「未采集」 */
        sample_note: z.string().min(1).optional(),
        confidence: z.enum(['high', 'medium', 'low']).optional(),
        key_points: z.array(z.string()).default([]),
        note: z.string().optional(),
      })).default([]),
      /** 人工核对过的分歧条目：逐侧写清谁说什么、依据与可能原因，不判定谁对 */
      divergences: z.array(z.object({
        topic: z.string(),
        why: z.string(),
        confidence: z.enum(['high', 'medium', 'low']).optional(),
        sides: z.array(z.object({
          platform: z.string(),
          claim: z.string(),
          basis: z.string(),
        })).min(2),
      })).default([]),
      summary: z.array(z.string()).default([]),
      method: z.enum(['编辑摘要', '官方接口', '读者反馈']),
    }).optional(),
    editor_pick: z.object({
      tier: z.enum(['primary', 'alternative', 'none']),
      category_rank: z.number().int().positive(),
      decided_at: z.coerce.date(),
      score: z.number().int().min(0).max(100),
      score_breakdown: z.object({
        price_value: z.object({ score: z.number().int().min(0).max(25), basis: z.string().min(10).max(120) }),
        durability: z.object({ score: z.number().int().min(0).max(25), basis: z.string().min(10).max(120) }),
        repurchase: z.object({ score: z.number().int().min(0).max(25), basis: z.string().min(10).max(120) }),
        evidence: z.object({ score: z.number().int().min(0).max(25), basis: z.string().min(10).max(120) }),
      }),
      reasons: z.array(z.string()).min(1).max(3),
      caveats: z.array(z.string()).max(2).default([]),
    }).optional(),
    /** 商品图：只收许可明确的图，src 指向本地 public/images/，不引外链热链 */
    image: z.object({
      src: z.string(),
      alt: z.string(),
      credit: z.string(),
      license: z.string(),
      source_url: z.string().url(),
      checked_at: z.coerce.date(),
      /** 固有尺寸，渲染时写死 width/height 防抖动 */
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    }).optional(),
    /** 上次复评时间 */
    last_reviewed_at: z.coerce.date().optional(),
    /** 复评记录：只写真发生过的动作 */
    review_log: z.array(z.object({
      date: z.coerce.date(),
      note: z.string(),
    })).default([]),
    updated_at: z.coerce.date(),
  }),
});

export const collections = { items };
