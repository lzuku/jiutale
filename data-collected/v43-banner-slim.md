# v43 首页 banner 首选卡（`.kv-pick`）减负验收

日期：2026-11-09　构建：112 页　改动文件：`src/pages/index.astro`、`src/styles/global.css`（仅 `.kv-pick*` 相关规则）

## 1. 改前 / 改后对照（已标注删改块）

- `screenshots-v43/compare-1440.png`：上=改前（红框=删除块），下=改后（绿框=保留项）
- `screenshots-v43/compare-375.png`：同上，375 宽
- 单图：`before-banner-1440-annotated.png`、`after-banner-1440-annotated.png`、`before-banner-375-annotated.png`、`after-banner-375-annotated.png`

### 删掉的块（只在这类卡里）

| # | 块 | 原位置 | 现状 |
|---|---|---|---|
| ① | 型号/规格小字（`pick.model`，`.kv-pick-spec`） | 标题下方 | 不再渲染 |
| ② | 「适合：…」整句（`suitable_for`，`.kv-pick-suitable`） | 型号下方 | 首页首卡不再渲染；列表卡、品类页、单品页保留 |
| ③ | 推荐理由首行（`pick.reasons[0]`，`.kv-pick-reason`） | 适合下方 | 不再渲染 |
| ④ | 编辑打分数字（`pick.score`，第二组 `.kv-decision-num`） | 价格左侧 | 不再渲染；价格那一组保留 |
| ⑤ | 「依据：公开证据与口碑」（`.kv-pick-basis`）与 `EvidenceBar` 证据条 | 打分下方 / 卡片底部 | 不再渲染 |
| ⑥ | 桌面端 64px 品牌标识条 | — | **该卡原本就没有 `.ic-mark`**：改前实测 `icMark = 0`，改后仍为 0；首页首选卡在任何宽度都不显示 logo，与要求一致，无高度残留 |

CSS 同步删除已无引用的 `.kv-pick-spec` / `.kv-pick-suitable` / `.kv-pick-reason` / `.kv-pick-basis` / `.kv-pick .evidence-bar` 规则，并移除 `EvidenceBar` 的 import。

## 2. 保留项与顺序（卡片内自下而上实际渲染顺序）

1. 品类定位标：`清洁 · 本月首选`
2. 品牌＋商品名同一行：`花王 浴室清洁剂`（品牌 `700`、名称 `600`，`.kv-pick-title` 整组 `white-space: nowrap`）
3. 价格：`¥xx` / `未采集` / `不单列` 口径照旧（`getPriceHeadline`，价格块未改）
4. 认可率带人数：`formatVoteCounts`，缺样本仍走 `样本同步中` / `已有 N 人表态`
5. 举牌入口：该类卡原本没有投票按钮，无变化

## 3. 卡片高度与首屏可见数

| 视口 | 首卡高度（改前 → 改后） | 首屏完整首选卡 | 说明 |
|---|---|---|---|
| 1440×900 | 323px → **183px**（−140） | 0 → **3** | 改前首屏只能看到第一行卡的上约 203/323px；改后第一行完整，下一行上边缘进入首屏 |
| 375×812 | 306px → **167px**（−139） | 0 → **1** | 改后首卡完整落在首屏内 |

高度下降来自删除 ①②③④⑤，非留白占位：`.kv-pick` 为 flex column，被删节点不占位；`gap` 仍为 4px。

## 4. 375 最长标题复核

- banner 卡内最长标题实测为「奥妙 三合一洗衣凝珠 54 颗」：`scrollWidth − clientWidth = 0`，文档横向溢出 0。
- 「Scrub Daddy 清洁海绵」属于 `kitchen` 的 `alternative`，不在 banner 首选卡内；实际所在卡片：
  - 首页榜单区 375：标题宽 182px、卡宽 347px，`titleOver = 0`，右侧余量 144px，`.ic-mark` 为 `display:none`
  - `/items/c/kitchen` 375：卡片高 90px，标题 `titleOver = 0`
- 结论：375 不截断、不溢出。

## 5. 价格「同规格」可读性方案

价格未挪行，仍在 `.kv-pick-nums` 内单独一行：

- 价格数字下方保留 `同规格采集价`（≤某断点显示短标签 `采集`，与列表卡一致）；
- 价格块下方保留出处行 `按「{scope}」采集 · MM-DD · 不含其它规格`，即删掉型号小字后，「同规格」的口径由标签＋scope 行共同承担，未丢失。

## 6. 六档宽度与报错

- 320 / 375 / 414 / 768 / 1024 / 1440：**0 横向溢出**
- 首页及抽查页共 20 页：**0 JS 报错**
- 未引入 JS、未新增依赖。

## 7. 其他页面卡片未跟着变（保留项仍在）

| 位置 | 实测 |
|---|---|
| `/items` 1440 | 56 卡 / 56 条 `.ic-mark`（logo、面板、照片三类齐全） |
| `/items` 375 | `.ic-mark` 可见数 0（v42 规则），首卡 90px |
| `/items/c/kitchen` 1440 | 6 卡 / 6 条标识条（4 logo + 1 面板 + 1 照片），`item-spec`、`item-suitable` 均在 |
| `/items/c/kitchen` 375 | 标识条可见 0，首卡 90px，Scrub Daddy 卡 90px / 溢出 0 |
| `/rankings` 375 | 无横向溢出 |
| `/saved`（注入 3 条收藏） | 3 卡，`item-suitable` 3、`item-spec` 3 均保留；1440 首卡 223px，375 首卡 233px |
| `/search?q=清洁` 1440 | 11 卡，结构与标识条数量未变 |
| 首页搜索下拉 | 6 条结果，结构与标识条数量未变 |

代码侧核对：`kv-pick` 仅出现在 `src/pages/index.astro` 与 `src/styles/global.css`，`ItemCard.astro`、`search.astro`、`saved.astro` 等未因本版改动。

## 8. 数据 0 改动

`src/content/items/*.yaml` 最新修改时间仍为 11:49（本版改动开始于 15:26）；商品数据、分数、价格、排序均未改。
