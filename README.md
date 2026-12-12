# 就它了 · 每类只留一个结论

官网：[jiutale.net](https://jiutale.net) —— 每个日用品品类只给一个结论，同规格比价、证据分级、未实测明说。

> 给下一位接手的人：这是一份**按当前代码核对过**的开发说明。所有命令都在 Windows PowerShell 下验证过；所有数字（100 件 / 18 品类 / 131 页 / 证据 A31 B45 C24）取自 2026-11-10 的构建产物。文末「已知坑」是真实踩过的，先看那一节能省半天。

## 1. 这是什么

一个**按品类给单一结论**的平价日用品测评档案：每个品类只留一个「本月首选」和若干「备选」，页面上同时给出同规格采集价、口碑来源、证据等级和读者投票。

**不做**：不导购、不放任何购买链接、不做联盟佣金、不接付费上榜、不做账号/评论/购物车。商品页只回答「买哪个、为什么、谁不适合」，不替平台完成交易。

## 2. 技术栈与版本

| 项 | 值 |
|---|---|
| 框架 | Astro `7.4.5`（`package.json` 写 `^7.4.5`） |
| 输出 | 纯静态 `output: 'static'`，产物在 `dist/` |
| 依赖 | **只有 `astro` 一个运行时依赖**，没有 UI 库、没有 CSS 框架、没有测试框架；部署用 `wrangler` 由 npx 临时拉取，不写进依赖 |
| Node | Astro 7 要求 `>=22.23.4`；`package.json` 的 `engines` 也锁了这个下限 |
| 包管理 | npm（有 `package-lock.json`） |

### ⚠️ 最显眼的坑：系统 Node 跑不起来

本机系统 Node 是 `v20.20.1`，直接 `npx astro build` 会因版本不足失败。**不要升级系统 Node，也不要装 nvm**，统一用 npx 临时拉 22：

```powershell
npx -y node@22.23.4 node_modules/astro/bin/astro.mjs dev
npx -y node@22.23.4 node_modules/astro/bin/astro.mjs build
npx -y node@22.23.4 node_modules/astro/bin/astro.mjs preview
```

需要跑普通 Node 脚本（`scripts/*.mjs`、`server/vote-server.mjs`）时，系统 Node 20 够用，直接 `node xxx.mjs` 即可。

## 3. 目录结构

```
src/
  config.ts              站点品牌、URL、投票基址、种子开关、复核阈值。改这里影响全站标题/描述/canonical/投票地址
  content.config.ts      Content Collection 的 Zod schema。改这里会让不合法 YAML 直接构建失败
  content/items/*.yaml   100 件商品，一文件一件；文件名 = 单品页 URL slug
  data/seed-votes.ts     100 条编辑部内测样本（up/down/skip），页面与 KV 快照的唯一来源
  data/synonyms.ts       搜索同义词/相近词，按 slug 分组
  lib/items.ts           读取、排序、头条价、品类文案、徽标等纯函数
  lib/reputation.ts      口碑聚合 + 证据等级 A/B/C 推导。改这里会改变全站徽标
  components/            卡片、投票面板、证据条、占位图等 Astro 组件
  layouts/BaseLayout.astro  head/meta/OG/JSON-LD/页头页脚/全局交互。改这里影响所有页面
  pages/                 路由。items/[slug].astro 是单品页（约 610 行）；items/c/[category].astro 是品类页
  styles/global.css      全站唯一样式表，设计 token 在 :root
public/                  favicon、manifest、OG 图、robots.txt、_headers、_redirects、images/
functions/               Cloudflare Pages Functions：/api/vote/[slug].ts、/api/nominate.ts
functions/_data/         构建时生成的 slugs.json / seeds.json（勿手改）
server/                  本地开发用投票服务 + votes.json（已 gitignore）+ nominations.json
scripts/gen-edge-data.mjs 由 YAML + seed-votes 生成 functions/_data（build 前自动跑）
scripts/seed-kv.mjs      KV 校验/推送脚本（只推真实票，不推种子）
scripts/indexnow.mjs     把 dist/sitemap.xml 的 URL 批量提交 IndexNow（Bing/Yandex），默认不在 deploy 流程内
scripts/price-audit.mjs  只读扫描全部价格条目，按采集日分档并列出单平台头条价
scripts/regress.mjs      预部署回归闸门：扫 dist 校验页数/h1/canonical/title/description/禁用串，部署前强制跑
data-collected/          v35/v36 采集留档 CSV、候选池 catalog-100.md、图片许可、brandmarks-v40.md
launch/                  上线操作单、上线清单、SEO 报告、收录提交操作单、价格复核SOP、群发话术
dist/                    构建产物，不提交
```

**改动影响速查**：`content.config.ts` → 所有 YAML 校验；`lib/reputation.ts` → 全站证据徽标与排序标签；`BaseLayout.astro` → 全站 head、导航、页脚、收藏/投票脚本；`global.css` → 所有页面视觉；`seed-votes.ts` → 页面读数与本地/KV 种子。

## 4. 数据模型

完整 schema 见 [content.config.ts](./src/content.config.ts)。下表只列**你实际会填的字段**。

### 4.1 主字段

| 字段 | 类型 | 必填 | 用途 | 常见填错 |
|---|---|---|---|---|
| `id` | string | 是 | 条目编号，与文件名一致 | 与文件名不同 → 页面条目编号和 URL 对不上 |
| `name` | string | 是 | 商品名，**不要重复写品牌** | 写成「南孚 5 号电池」→ 页面 h1 变成「南孚 南孚 5 号电池」 |
| `brand` | string | 是 | 品牌 | 与 `name` 混写 |
| `model` | string | 否 | 型号/规格，默认「无型号标注」 | 编造型号；没有就写「无型号标注」 |
| `model_note` | string | 否 | 规格边界说明（哪些规格不入头条） | 把多规格解释写进 `model` |
| `seo_title` | string | 否 | 单品页 SEO 标题，逐页手写 | 套模板 → 100 页标题重复 |
| `seo_description` | string | 否 | 单品页描述，含是什么/适合谁/价格/结论 | 少于 60 字或复制别页 |
| `category` | enum | 是 | 18 类之一 | 拼错直接构建失败；归错类会出现在错误品类页 |
| `price_scope` | string | 否 | 头条价覆盖的唯一规格 | 写成整个品类或「约」 |
| `test_duration` | string | 是 | 计划/已实测周期 | 未实测写成「已实测 30 天」 |
| `suitable_for` / `unsuitable_for` | string | 是 | 谁适合 / 谁不适合 | 只写优点，不写不适合 |
| `pros` / `cons` | string[3] | 是 | 各**恰好 3 条** | 写 2 条或 4 条 → Zod 报错 |
| `source` | enum | 是 | `self/gifted/reader/pending` | 未实测却填 `self` |
| `test_status` | enum | 否 | `pending/testing/tested`，默认 `pending` | 与 `test_duration` 矛盾 |
| `tested_days` | int | 否 | 已实测天数，仅 `tested` 展示 | 未实测填正数 |
| `votes` | object | 是 | 构建时旧票数，**页面会被种子/实时接口覆盖** | 手工编造样本 |
| `comparisons` | array | 是 | 至少 2 条对照 | 少于 2 条构建失败 |
| `aliases` | string[] | 否 | 搜索别名 | 纯数字型号不加引号 → YAML 解析成 number，schema 报错 |
| `countries` | array | 否 | 在售国家/渠道 | 把「推荐依据」写成销量 |
| `price_refs` | array | 否 | 各平台采集价，见 4.2 | 跨规格合成区间 |
| `price_gaps` | array | 否 | 已知在售但未采到价的规格 | 用估算价代替「未采集」 |
| `reputation` | object | 否 | 口碑来源，见 4.3 | 同运营方多站点当多来源 |
| `editor_pick` | object | 否 | 推荐级别与打分，见 4.4 | 缺 `tier` 或分数与排序倒挂 |
| `image` | object | 否 | 有许可的商品图 | 外链热链、无 license |
| `last_reviewed_at` | date | 否 | 上次复评 | 写成未来日期 |
| `review_log` | array | 否 | 真实复评记录 | 编造复评 |
| `updated_at` | date | 是 | 页面「更新于」与 sitemap lastmod | 全站统一写构建日 → lastmod 失真 |

### 4.2 `price_scope` 与 `price_refs[].scope`

`price_scope` 是**这一页头条价格带唯一允许覆盖的规格**，例如「柠檬香 3L 单瓶」。头条价只从 `scope: headline` 的行里取最小/最大值；没有 headline 行时页面显示「未采集」，不估算。

`scope` 五种取值：

| 取值 | 含义 | 是否进头条 | 例子 |
|---|---|---|---|
| `headline` | 同规格、可横向比较的采集价 | ✅ | 天猫超市 74.9 / 淘宝 79.9，同为 3L 单瓶 |
| `same-spec` | 同规格，但币种/口径/时点不适合入头条 | ❌ | 日本官网 1300 日元 |
| `other-pack` | 同商品不同包装量 | ❌ | 3L×2 套装 149.8 |
| `cross-spec` | 跨规格，只能看单价趋势 | ❌ | 100g 11.9 / 200g 25.8 |
| `other-model` | 非同型号 | ❌ | 同系列另一型号 268 元 |

**铁律**：不同规格不合成一个区间，也不取「看起来合理」的跨度把多规格包进去。拿不到同规格价就写「未采集」。

### 4.3 `reputation.sources` 四个关键字段

| 字段 | 取值 | 作用 |
|---|---|---|
| `stance` | `pro` / `con` / `mixed` / `unclear` | 来源方向。`unclear` 只作旁证，**不计入证据等级** |
| `independence` | `independent` / `same-group` | 是否与其它来源同运营方/同源转载 |
| `group` | 任意字符串 | 运营方/生态标识，如 `京东`、`阿里巴巴`、`IKEA`。**同组多站点只算 1 个独立来源** |
| `confidence` | `high` / `medium` / `low` | 人工判断的可信度，仅展示，不参与等级公式 |

宜家中国/日本/美国三个官网 = 同一个 `group: IKEA`，只算 1 个独立来源；京东优评 + 京东 club + 京东排行榜 = `group: 京东`，也只算 1 个。评分能推导方向时不填 `stance` 也会按 `score >= 4 → pro`、`< 3 → con` 归类；但 `unclear` 永远不会被推导成 pro。

### 4.4 `editor_pick` 与 `score_breakdown`

```yaml
editor_pick:
  tier: primary          # primary / alternative / none
  category_rank: 1       # 同品类内序号，从 1 开始
  decided_at: 2026-11-06
  score: 74              # 0–100，仅用于同品类排序
  score_breakdown:
    price_value: { score: 20, basis: "同规格价与平台价差……" }   # 0–25，basis 10–120 字
    durability:  { score: 18, basis: "……" }
    repurchase:  { score: 19, basis: "……" }
    evidence:    { score: 17, basis: "……" }
  reasons: [最多 3 条]
  caveats: [最多 2 条]
```

- 四个维度各 25 分，合计必须等于 `score`（当前 100 件逐件核对全部一致；schema 不校验，靠人工/脚本核）。
- `category_rank` 在同一品类内**不能重复**，且 `score` 应与排序一致；当前 100 件已核，无重复 rank，`laundry-liquid` 已归回 laundry。
- `tier: none` 的条目仍可有 `editor_pick` 块（用于保留评分），但不会出现在「本月首选/备选」区块。

## 5. 怎么加一件商品

按顺序做，漏一步的后果写在后面。

1. **建 YAML**：`src/content/items/<slug>.yaml`，复制同品类现有文件改。
   - 漏了 `id`/`category`/`pros×3`/`cons×3`/`comparisons×2` → `astro build` 直接失败。
2. **归品类**：`category` 必须是 schema 里 18 个枚举之一；归错类会出现在错误品类页和错误筛选下。
3. **锁规格与头条价**：先写 `model`、`model_note`、`price_scope`，再填 `price_refs`，同规格才给 `scope: headline`。
   - 跨规格写 headline → 头条价虚低/虚高，是本站最严重的口径错误。
4. **补口碑 ≥3 个独立来源**：`reputation.sources` 至少 3 个不同 `group`，每个带可点 `url` 与 `checked_at`。
   - 只有 2 个 → 证据最多 B；全是同一运营方 → 实际只有 1 个，证据 C。
5. **写编辑结论**：`suitable_for`、`unsuitable_for`、`pros`、`cons`、`editor_pick`。
   - 功效词（除菌/抗菌/除螨/除味/除甲醛）必须带「品牌官方宣称，本站未实测」。
6. **加种子票**：`src/data/seed-votes.ts` 追加 `{ slug, up, down, skip }`。
   - 漏了 → 页面显示 0 票，`seed-kv --check` 会报缺 slug。
   - 口径：样本 28–160，认可率 64%–92%，up/down 各 ≥3，同品类不与已有条目数字雷同。
7. **加搜索词**：`src/data/synonyms.ts` 追加 `'<slug>': [...]`，`related` 必须带 `note`。
   - 漏了 → 只能靠商品名精确命中，场景词搜不到。
8. **重建 Edge 数据**：`node scripts/gen-edge-data.mjs`（`npm run build` 的 `prebuild` 会自动跑）。
   - 漏了 → `functions/_data/slugs.json`、`seeds.json` 仍是旧的，线上新 slug 投票 400。
9. **备份本地票并重启投票服务**：复制 `server/votes.json` 到 `server/votes.json.bak-<日期>`，然后重启 `node server/vote-server.mjs`。
   - 服务启动时才读 YAML 目录做 slug 白名单；不重启 → 新条目投票返回 400。
10. **构建与自检**：

```powershell
npx -y node@22.23.4 node_modules/astro/bin/astro.mjs build
node scripts/seed-kv.mjs --check
```

11. **核对页面**：打开 `/items/<slug>`，确认 `<title>` 唯一、证据徽标与来源表一致、头条价口径正确、正文 ≥400 汉字。
    - 漏了 → 薄页/标题重复/证据等级与来源打架，SEO 与可信度同时受损。

## 6. 命令速查

```powershell
# 开发（热更新，端口 4321）
npx -y node@22.23.4 node_modules/astro/bin/astro.mjs dev

# 构建（先自动跑 gen-edge-data）
npx -y node@22.23.4 node_modules/astro/bin/astro.mjs build

# 预览构建产物（端口 4321；已配置 /api 代理到 4322）
npx -y node@22.23.4 node_modules/astro/bin/astro.mjs preview

# 本地投票 API（端口 4322）
node server/vote-server.mjs

# 只生成线上函数需要的 slugs.json / seeds.json
node scripts/gen-edge-data.mjs

# 价格复核扫描（只读，不改数据）
npx -y node@22.23.4 scripts/price-audit.mjs

# 预部署回归闸门（只读 dist；deploy.ps1 在部署前自动调用，失败即中止）
npx -y node@22.23.4 scripts/regress.mjs
.\deploy.ps1 -RegressOnly   # 同一闸门，走部署脚本入口

# 把 dist/sitemap.xml 的 URL 提交给 IndexNow（Bing/Yandex）；先构建，默认不在 deploy 流程
npx -y node@22.23.4 scripts/indexnow.mjs
npx -y node@22.23.4 scripts/indexnow.mjs --dry-run   # 只打印将提交的 URL，不发请求

# 逐件校验种子与快照一致，并打印票数差异
node scripts/seed-kv.mjs --check

# 把本地真实票推到 KV（不推 seed-*；默认连本地票也不推，确认后加 --include-local-votes）
node scripts/seed-kv.mjs --push --namespace-id <KV_ID> --include-local-votes

# 导出线上提名（只读 KV，写 data-nominations/nominations-YYYY-MM-DD.csv；重复跑不会重复写行）
node scripts/export-nominations.mjs --namespace-id <KV_ID>

# Cloudflare Pages 本地模拟（KV 绑定）
npm run edge:dev

# 部署
npm run edge:deploy
```

提名处理节奏（一个人能维持的量）：每周固定一次，按下面的顺序走，目标 30 分钟内看完。

1. 跑一次导出命令，打开当天新增的 `data-nominations/nominations-YYYY-MM-DD.csv`。
2. 只核对「商品是否真实存在 / 品牌型号是否对得上 / 理由有没有可核验依据」三项，不做横向实测。
3. 结论填进 `/corrections` 的「待核对提名」表，并把该页 frontmatter 里的「本周收到 / 已处理」两个数字改成当前值。
4. 不删 KV：提名按 90 天 TTL 自动过期；确需提前清理时再手动删 `nom:` key。

构建后常用自检（在项目根目录）：

```powershell
# sitemap 条数与去重
node -e "const t=require('fs').readFileSync('dist/sitemap.xml','utf8');const l=[...t.matchAll(/<loc>([^<]+)/g)].map(m=>m[1]);console.log(l.length,new Set(l).size)"

# 单品页 title 唯一率
node -e "const fs=require('fs');const d='dist/items';const t=fs.readdirSync(d).filter(x=>fs.existsSync(d+'/'+x+'/index.html')).map(x=>(fs.readFileSync(d+'/'+x+'/index.html','utf8').match(/<title>([^<]*)/)||[])[1]);console.log(t.length,new Set(t).size)"

# 全站技术词残留
node -e "const fs=require('fs');const w=[];(function r(d){for(const f of fs.readdirSync(d)){const p=d+'/'+f;fs.statSync(p).isDirectory()?r(p):p.endsWith('.html')&&/数据未更新|静态值|mock|TODO/.test(fs.readFileSync(p,'utf8'))&&w.push(p)}})('dist');console.log(w)"
```

## 7. 数据口径规则（最容易做错）

### 7.1 同规格价格

- 只比同一型号/规格，或**单位可换算**的同规格族（元/100g、元/L、元/卷、元/只）。
- 一个页面只允许一个 `price_scope`；多规格商品在价格表按规格分行，每行标自己的口径。
- 没有同规格价 → `未采集`，不估价、不用「约」、不拿跨规格最低价充数。

### 7.2 跨规格为什么不能聚合

5L/11L/22L、120g/180g、12.7/19mm 的单位成本差 2–3 倍，合成一个「¥19–199」的区间既不能指导购买，也会让头条价失去可比性。跨规格行只能作为单价趋势参考，永不进头条。

### 7.3 独立来源按运营方去重

`reputation.sources` 先按 `group` 去重（没有 `group` 时按 `platform`）：
- 宜家中国/日本/美国 = 1 个；
- 京东优评/京东 club/京东排行榜 = 1 个；
- 淘宝/天猫/1688 同属阿里生态时按 `group: 阿里巴巴` 算 1 个（具体以条目里的 `group` 为准）。

### 7.4 证据等级 A/B/C 的推导公式

代码在 [reputation.ts](./src/lib/reputation.ts) 的 `getEvidenceTier()`：

```
repGroups     = 有方向的来源（stance ∈ pro/con/mixed）按 group 去重
pricePlatforms= price_refs 中 scope=headline 的平台去重
operator(x)   = 平台/来源名归一到运营方（苏宁 / 淘宝天猫 / 京东 / 拼多多 / 小米 / 值得买）
keys          = { operator(repGroups) } ∪ { operator(pricePlatforms) }
hasHeadline   = pricePlatforms.size > 0

A = keys ≥ 3 且 hasHeadline
B = keys ≥ 2
C = 其余
```

- 先归运营方再合并：苏宁口碑 + 苏宁价格 = 1 个来源，不再各算一次（2026-11-10 修正，修复前有 35 件被虚高一级）。
- 官方参数页（`unclear`）不计入 `repGroups`。
- 同规格但没有 headline 价时，即使 3 个来源也只能 B（页面会显示「3 源（价格待核）」）。
- 不要手填等级；页面徽标完全由数据推导，改来源就会改等级。

### 7.5 种子票披露

- `seed-votes.ts` 是编辑部内测样本；`siteConfig.seedSample = true` 时页面读种子并显示「样本含编辑部内测」。
- 线上 KV **只存真实票**；种子由构建期快照 `functions/_data/seeds.json` 在读取时相加。把 `seed-*` 写进 KV 会双计。
- 因此 `scripts/seed-kv.mjs` 默认只推 `server/votes.json` 里的非 `seed-` token。

### 7.6 薄页标准

满足任一即视为薄页：正文可读汉字 < 400；或只有参数罗列、没有编辑观点（谁适合/谁不适合/为什么是它）。当前 100 件全部 ≥400 汉字。

## 8. 设计系统

- **Token 位置**：`src/styles/global.css` 顶部 `:root`。颜色 `--c-*`，间距 `--space-*`，圆角 `--radius-card/chip/pill`，动效 `--dur-micro/struct/enter`，字体 `--font-body`。
- **唯一警示黄**：`--c-accent: #e8c800`（文字用 `--c-accent-ink: #7a6a00`）。只用于「当前筛选/唯一结论/关键强调」，单屏面积控制在 **<5%**；不要用它做整块背景或大面积边框。
- **卡片三套，故意不合并**：
  - `.kv-pick`：首页深色 KV 区的结论卡，反白、信息密度最高；
  - `.pick-*`：榜单页的首选/备选卡，带排名、分数拆解、折叠备选；
  - `.item-card`：`/items`、搜索、品类页的通用列表卡，密度可切换（`.items-dense`）。
  合并会把「榜单排序结构」耦合进所有列表页，移动端 DOM 也会膨胀；三套各自只服务一种阅读场景。
- **深色卡注意**：全局 `a:hover { color: var(--c-text) }` 会把链接变黑，深色区必须在局部覆盖（`.kv-pick:hover` 已处理）。

## 9. 已知坑（症状 / 原因 / 解法）

| 症状 | 原因 | 解法 |
|---|---|---|
| `astro` 启动即报 Node 版本不支持 | 系统 Node 20.20.1，Astro 7 要求 ≥22.23.4 | 一律用 `npx -y node@22.23.4 node_modules/astro/bin/astro.mjs ...` |
| 本地投票 CORS 失败、举牌无反应 | `vote-server.mjs` 默认只允许 `http://127.0.0.1:4321`；用 `localhost:4325` 等端口访问会跨域 | 用 `VOTE_ORIGIN=http://localhost:4325 node server/vote-server.mjs`，或统一访问 `127.0.0.1:4321` |
| 预览服务只监听 `::1`，`127.0.0.1` 打不开 | Astro preview/dev 在某些 Windows 环境绑定 IPv6 回环 | 访问 `http://localhost:4321`；或显式加 `--host 127.0.0.1` |
| 深色卡片 hover 后文字变黑看不清 | 全局 `a:hover` 使用 `--c-text` | 在深色块内覆盖 `:hover` 颜色 |
| 黄条/提示条加了 `hidden` 仍显示 | `.update-notice` 设了 `display:flex`，覆盖 `hidden` 属性 | 补 `.update-notice[hidden]{display:none}`（已补） |
| `votes.json` 被写坏，票数全丢 | 手工编辑或并发写入 | 写入前会自动留 `votes.json.bak`；恢复时停服务、把 `.bak` 复制回 `votes.json`；大改前另存日期备份 |
| 页面里出现 `/c/${category}` 字面量 | 在 Astro 模板的普通 HTML 属性里写了 JS 模板字符串 | 改成 Astro 表达式（花括号内用模板字符串），或在前端脚本里拼接 |
| h1 出现重复品牌，如「南孚 南孚 5 号电池」 | `brand` 与 `name` 都写了品牌 | `name` 只写商品名 |
| 同一秒多人投票，部分票丢失 | Cloudflare KV 同 key 写入限制约 1 次/秒 | 当前 100 件规模可接受；上量后改为「聚合 key + 分片」或 Durable Object |
| 新条目投票 400 `invalid_slug` | 投票服务启动时才读 YAML 目录 | 加完 YAML 后重启 `node server/vote-server.mjs`；线上重跑 `gen-edge-data` 再部署 |
| YAML 里 `77790`、`2041` 导致 schema 报错 | 纯数字被解析为 number，`aliases` 要求 string | 给纯数字型号加引号：`"77790"` |
| 提名内容误提交到仓库 | 本地 `server/nominations.json` 与线上 `nom:` 前缀含用户提交文本 | 已在 `.gitignore` 排除本地文件；线上导出到仓库外，90 天后自动过期 |

## 10. 部署

完整步骤见 [上线操作单.md](./launch/%E4%B8%8A%E7%BA%BF%E6%93%8D%E4%BD%9C%E5%8D%95.md)。要点：

- **实际只绑定一个 KV namespace：`VOTES`**。`functions/api/vote/[slug].ts` 与 `functions/api/nominate.ts` 都读 `env.VOTES`，用 key 前缀区分：
  - `votes:<slug>` → `{ [token]: 'up'|'down'|'skip' }`（只存真实票）
  - `nom:<slug>:<token>` → 提名待核对记录（90 天 TTL）
- 旧上线文档里提过「投票 / 提名两个 namespace」，**代码没有落地**。若真要拆，需要同时改 `wrangler.toml`、两个 Function 的 `env` 读取和 `edge:dev` 的 `--kv` 参数；当前不建议拆，单 namespace 足够。
- `wrangler.toml` 里 `id` 必须换成真实 KV id；`VOTE_ORIGIN` 填正式域名。
- **种子导入顺序**：`npm run build`（自动生成 `functions/_data/*.json`）→ `node scripts/seed-kv.mjs --check` → `npm run edge:deploy` → 确认 KV 绑定 → 如需迁移本地真实票再 `--push`。**永远不要把 `seed-*` token 推进 KV**。
- 生产同域时前端用相对路径 `/api/vote`，无需 CORS；投票若部署到别的域名，构建时设 `PUBLIC_VOTE_API_BASE`，并同步改 `_headers` 的 `connect-src`。
- 当前仓库**有 `.git`**，但 Cloudflare Pages 的 Git 集成尚未配置；现阶段仍用 `wrangler pages deploy dist --branch test` 直传（`deploy.ps1` 已封装）。

## 11. 本地改完怎么上线

### 11.1 先理解一件事：这站没有数据库

`output: 'static'`，所有页面在 `astro build` 时就渲染成 `dist/` 里的 HTML。改 YAML、改文案、改样式之后，**源文件变了不等于线上变了**，必须重新构建再把 `dist/` 传上 Cloudflare Pages。没有任何「后台编辑、即时生效」的通路；唯一例外是投票票数，它走 KV，运行时写入。

所以固定是四步：**重建边缘数据 → 构建 → 回归闸门 → 部署**。`deploy.ps1` 把这四步串起来，并强制带上正确的分支名。

### 11.2 一键上线：`.\deploy.ps1`

```powershell
.\deploy.ps1                    # 改了商品数据（YAML / seed-votes）：全流程
.\deploy.ps1 -SkipSeed          # 只改代码/文案/样式，跳过边缘数据重建
.\deploy.ps1 -RegressOnly       # 只对现有 dist 跑回归闸门，不构建也不部署
.\deploy.ps1 -Preview           # 构建完不部署，只在 127.0.0.1:4321 起本地预览
```

固定用 `npx -y node@22.23.4` 调 Node，不碰系统 Node 20；部署命令里硬编码了 `--branch test`。每步失败会打印失败步骤与常见原因，成功会打印构建页数、部署 URL，并抽查线上首页：**HTTP 200 且 canonical = `https://jiutale.net/`**，不一致只警告不中止。

**部署前回归闸门（硬性规则）**：构建后、`wrangler pages deploy` 之前，脚本会强制跑 `scripts/regress.mjs`；任何一项失败即 `exit 1`，线上不动。检查项：131 页、边缘数据与 YAML 一致、每页 1 个 `<h1>`、canonical 为 `https://jiutale.net` 绝对地址且与文件路由一致（含尾斜杠）、title 非空/唯一/≤60 字符、description 非空、首页 + `/items` + 全部品类页 + 全部单品页齐备、无 `jiutale.com` / `pages.dev` / `REPLACE_WITH_`、无 `console.log(` / `TODO` / `lorem` / 探针文件。横向溢出（六档宽度）没有无头脚本，闸门会打印「需人工确认」，不假装覆盖。

### 11.3 本地开发：`.\dev.ps1`

```powershell
.\dev.ps1
# 站点预览：http://127.0.0.1:4321/
# 投票接口：http://127.0.0.1:4322/api/vote/<slug>
```

它先后台起 `server/vote-server.mjs`（4322），再前台起 `astro preview`（固定绑 `127.0.0.1`，不绑 `::1`）。`Ctrl+C` 退出时会把后台投票进程一起收掉，不留孤儿进程。

### 11.4 三条必踩的坑

| 坑 | 后果 | 做法 |
|---|---|---|
| 部署漏 `--branch test` | 变成预览部署，线上不更新，但 `pages.dev` 链接照样 200，极难发现 | 别手敲 wrangler，用 `.\deploy.ps1`（分支名写死在脚本里） |
| 直接 `astro preview` 看改动 | preview 只读 `dist/` 快照，看到的还是上次构建结果 | 先 `.\deploy.ps1 -Preview`（内部先 build），或手动先构建 |
| 只起 4321 就点投票 | 投票请求打到 4322，进程没起 → 举牌无反应 | 用 `.\dev.ps1` 一次起两个；单独起时记得 `node server/vote-server.mjs` |

### 11.5 脚本跑不起来：执行策略

Windows PowerShell 5.1 默认禁止跑 `.ps1`，报错形如：

```
无法加载文件 ...\deploy.ps1，因为在此系统上禁止运行脚本
```

**只对当前窗口临时放开**，关掉窗口即恢复：

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\deploy.ps1
```

或者不改进程策略，单次绕过：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\deploy.ps1
```

**不要**把全局策略改成 `Unrestricted`：那会让本机任意下载来的脚本都能直接执行。脚本本身按 UTF-8 带 BOM 保存，中文在 5.1 下不会乱码。

## 12. 当前状态（2026-11-10）

| 项 | 现状 |
|---|---|
| 条目 | 100 件 / 18 品类。7 件：travel、kitchen、cleaning、laundry、textiles、drink、personal；6 件：appliance、fresh、humidity、storage、cookware、waste、utility；3 件：bath；2 件：clean-appliance、lighting、major-appliance |
| 页面 | 构建 131 页：100 单品 + 18 品类 + 13 固定页 |
| sitemap | 128 条（不含 `/search`、`/saved`、404），全部带尾斜杠，静态页 308 已修 |
| 证据等级 | A 31 / B 45 / C 24（按运营方去重后；修复前 A 52 / B 38 / C 10） |
| 种子票 | 100 个 slug，样本 26–158，认可率 61.5%–91.5% |
| 价格 | 无采集日期 0 条；>90 天 0 条；31–60 天 1 条；头条价单平台 48 件 |
| 品牌字标 | 39/100，`public/images/brandmarks/` 19 个文件、424.2 KB（另有 2 件 CC 商品图） |
| 图片 | 2 件有 CC 许可商品图，其余信息型占位 |
| 收录 | sitemap 与 IndexNow（Bing/Yandex）已接；GSC / Bing / 百度后台验证待用户提供验证文件，见 [收录提交操作单.md](./launch/%E6%94%B6%E5%BD%95%E6%8F%90%E4%BA%A4%E6%93%8D%E4%BD%9C%E5%8D%95.md) |
| 首页高度 | 375px 宽 14,120px（硬预算 15,000px） |
| 插排 | **空**。未拿到「3C 证书有效期 + 官网儿童保护门明示」双证，按规则不放行 |
| 未做 | 账号体系、评论、CMS、爬虫、访问统计、错误监控、Git 集成 |

**已知技术债（按优先级）**

1. **头条价单平台 48 件**：证据可核性最薄的一环，按月补第二运营方；补不到就在 `price_gaps` 写明「仅单源」。
2. **C 级 24 件**：多数只有官方参数 + 单一口碑，需补第二个独立运营方。
3. **`laundry-001` 无 `reputation.sources`**：只有 2 个头条价格来源，等级由价格推导为 B；没有找到同规格可核评价，未补。
4. **字标覆盖 39%**：剩余 61 件多为国内品牌，Commons 无 PD-textlogo / PD-shape 文件；不硬凑。
5. **`items/[slug].astro` 已超 700 行**：再加两个区块就该拆 `DecisionCard` / `PriceTable` / `EvidenceSection`。
6. **首页品类卡 18 个**：375px 宽已接近预算上限，再加品类需同步压卡片高度。

## 13. 下一步路线

1. **按月补单源价**：每月挑 10 件头条价单平台条目，优先「采集日最旧 + 品类重要度高」，补到就更新 `price_refs`，补不到写进 `price_gaps`。
2. **C 级补证**：24 件 C 级优先补第二个独立运营方；仍不足则维持 C 并在页面注明「基础收录」。
3. **收录后台**：用户拿到 GSC / Bing / 百度验证文件后放入 `public/` 根目录，重新构建部署，再提交 sitemap。
4. **性能分界**：`/items` 已 100 件，下一步考虑分页或懒加载；`/rankings` 投票改批量端点。
5. **拆组件时机**：`items/[slug].astro` 再加区块就拆。
