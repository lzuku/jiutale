export const siteConfig = {
  brand: '就它了',
  name: '就它了 · 每类只留一个结论',
  slogan: '每类只留一个结论',
  mark: 'JIU TA LE',
  description: '每个品类只给一个结论：本站已替你选好，你只需确认认不认可。',
  url: 'https://jiutale.net',
  titleTemplate: '就它了 · {page}',
  contactEmail: 'hello@jiutale.net',
  voteUrl: '',
  voteNote: '表态在单品页内完成，无需跳转；统计口径见选品标准页。',
  /** 表态 API 基址：优先环境变量 PUBLIC_VOTE_API_BASE，未设置时回退同域相对路径 */
  voteApiBase: (import.meta.env.PUBLIC_VOTE_API_BASE || '').trim() || '/api/vote',
  demoMode: false,
  /** 编辑部内测样本：false 时前端不再读取 seed 票，也不渲染标注 */
  seedSample: false,
  seedLabel: '样本含编辑部内测',
} as const;

export const reviewRules = {
  minSample: 10, // 表态人数满 10 才展示认可率百分比
  rateBelow: 40, // 样本满 10 且认可率低于该值 → 自动进入复核
} as const;
