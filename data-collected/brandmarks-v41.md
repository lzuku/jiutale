# v41 品牌字标全量补齐（85 件收尾）

口径与 v40 完全相同，未放宽任何一条：
- 只取 Wikimedia Commons 标注 `PD-textlogo` / `PD-simple` 的纯文字商标，或品牌官方 press kit 明确允许媒体使用的标志。
- 带渐变、立体、插画、复杂图形的一律不用；不重绘、不裁切、不改色。
- CSS `filter: grayscale(1)` 统一灰阶，原始文件保留彩色。
- 卡片标识条固定 64px 高，容器尺寸与信息面板一致；单品页 plate 仍为 170px。
- 拿不到合法字标继续用信息面板，不为覆盖率降标准。

检索时间：2026-11-09。检索源：Wikimedia Commons API（`list=search` → `imageinfo` → `revisions` 查 `{{PD-textlogo}}` / `{{PD-simple}}`）。

## 一、最终覆盖

| 呈现形式 | 件数 | 说明 |
|---|---:|---|
| 品牌字标（wordmark） | 31 | 原有 8 件保持不变 + 本次新增 23 件 |
| 合规实拍图 | 2 | `storage-box`（宜家 SAMLA）、`scrub-sponge`（Scrub Daddy），v39 已入库 |
| 信息面板 | 52 | 未取得合规字标 |
| 合计 | 85 | |

按「字标 / 非字标」口径：**85 件中 31 件有字标，54 件非字标**；这 54 件里 2 件是合规实拍图、52 件保持信息面板。

### 本次新增的 23 件

同品牌扩展（13 件，复用 v40 已核验文件）：

| 品牌 | 字标文件 | 新增条目 |
|---|---|---|
| 3M | `3m.svg` | `3m-scrub-sponge`、`storage-005`、`tape` |
| 3M 思高（3M 旗下） | `3m.svg` | `electrostatic-mop` |
| 宜家 IKEA | `ikea.svg` | `drink-004`、`ikea-korken-jar`、`laundry-002`、`storage-004` |
| 花王 Kao | `kao.svg` | `bathroom-foam` |
| 碧然德 BRITA | `brita.svg` | `drink-002` |
| 得力 Deli | `deli.png` | `utility-003`、`utility-004`、`utility-005` |

新取得品牌（10 件，7 个新文件）：

| 品牌 | slug | 文件 | 格式/尺寸 | 大小 | 许可 |
|---|---|---|---:|---:|---|
| 贝印 KAI | `kitchen-004`、`kitchen-005`、`nail-clipper` | `kai.svg` | SVG 64×27 | 567 B | PD-textlogo |
| 滴露 Dettol | `laundry-005` | `dettol.png` | PNG 721×224 | 8,453 B | PD-textlogo |
| 狮王 LION | `lion-toothbrush` | `lion.svg` | SVG 1000×296 | 2,647 B | PD-textlogo |
| 小米 Xiaomi | `mijia-humidifier` | `xiaomi.svg` | SVG 3616×581 | 4,420 B | PD-textlogo |
| 无印良品 MUJI | `muji-laundry-net` | `muji.svg` | SVG 512×333 | 2,693 B | PD-textlogo |
| 飞利浦 Philips | `philips-garment-steamer` | `philips.svg` | SVG 800×160 | 2,935 B | PD-textlogo |
| 苏泊尔 SUPOR | `supor-stockpot`、`supor-wok` | `supor.png` | PNG 682×112 | 10,141 B | PD-textlogo |

已逐件人工复核：均为纯文字商标，无渐变、无立体、无插画，品牌归属正确。小米采用 2021 新字标的印刷版（纯 `xiaomi` 字标，非方形图形标）；苏泊尔为 `SUPOR 苏泊尔` 中英文字标。

### 留档（来源页 / 原始文件 / 同品牌）

| 品牌 | Commons 文件页 | 原始文件 | 同品牌 |
|---|---|---|---|
| 贝印 KAI | https://commons.wikimedia.org/wiki/File:Kai_Corporation_logo.svg | https://upload.wikimedia.org/wikipedia/commons/5/54/Kai_Corporation_logo.svg | 是（Kai Corporation） |
| 滴露 Dettol | https://commons.wikimedia.org/wiki/File:Dettol_brand_wordmark.png | https://upload.wikimedia.org/wikipedia/commons/0/0a/Dettol_brand_wordmark.png | 是（Dettol 字标部分） |
| 狮王 LION | https://commons.wikimedia.org/wiki/File:LION_logo.svg | https://upload.wikimedia.org/wikipedia/commons/3/3d/LION_logo.svg | 是（LION Corporation） |
| 小米 Xiaomi | https://commons.wikimedia.org/wiki/File:Xiaomi_New_Font_wordmark_print_version.svg | https://upload.wikimedia.org/wikipedia/commons/c/c6/Xiaomi_New_Font_wordmark_print_version.svg | 是（Xiaomi 2021 印刷版字标） |
| 无印良品 MUJI | https://commons.wikimedia.org/wiki/File:MUJI_logo.svg | https://upload.wikimedia.org/wikipedia/commons/6/60/MUJI_logo.svg | 是 |
| 飞利浦 Philips | https://commons.wikimedia.org/wiki/File:Philips_logo.svg | https://upload.wikimedia.org/wikipedia/commons/8/8c/Philips_logo.svg | 是 |
| 苏泊尔 SUPOR | https://commons.wikimedia.org/wiki/File:Supor_logo_2.png | https://upload.wikimedia.org/wikipedia/commons/2/27/Supor_logo_2.png | 是 |

## 二、仍未拿到的 52 件（按原因归类）

### A. 搜不到公开授权字标（46 件）

Commons 上没有该品牌的 `PD-textlogo` / `PD-simple` 纯文字商标；部分品牌检索到的同名文件属于其它品牌（如「Blue Lock」漫画、「X」社交平台），不作为候选。

四万公里 1 · 8H 1 · 威猛先生 2 · 蓝月亮 1 · 妙洁 7 · 茶花 1 · 大江 1 · 乐扣乐扣 3 · 飞科 1 · 太力 1 · 富安娜 1 · 老管家 3 · 德业 1 · 绿之源 1 · 花仙子 1 · 洁丽雅 2 · 佐敦朱迪 1 · 佳帮手 5 · 奥妙 1 · ARIEL 碧浪 1 · 南孚 2 · 雷达 1 · 世达 1 · 香山 1 · 十八子作 1 · 松发瓷器 1 · 唐宗筷 1 · 天堂伞 1 · 舒适达 1

### B. 有候选但许可不符（3 件）

美的 3 件（`drink-003`、`midea-air-fryer`、`midea-rice-cooker`）。
按用户要求二次检索：`Midea.svg`、`Midea Corporate Logo.png` 仍是 `PD-shape`；其余 PD 文件只有子品牌 `MDV`、`Comfee'`，不是「美的 Midea」字标。**不降标准，继续留面板。**

### C. 检验不合格（3 件）

| 条目 | 原因 |
|---|---|
| 凡士林 `lip-balm` | 二次检索到的仍只有 `File:Vaseline Logo.svg`（PD-textlogo），但文件内含 `radialGradient`，属带渐变光效，按规则排除。 |
| 水星家纺 `mercury-bedding`、`mercury-summer-quilt` | Commons `File:Logo Mercury.png` 为 PD-Textlogo，但为抽象图形标、非「水星家纺」品牌，且 32.8KB 超单件 30KB 上限。 |

## 三、文件与体积

- 新增图片文件：**7 个**（`kai.svg`、`dettol.png`、`lion.svg`、`xiaomi.svg`、`muji.svg`、`philips.svg`、`supor.png`）。
- 新增总体积：**31,856 B ≈ 31.1 KB**；单件最大 10,141 B（`supor.png`），**≤30KB 守住**。
- 字标目录合计：15 个文件、113.1 KB；单件最大 22,759 B（`ziploc.svg`，v40 既有）。
- 构建：112 个 HTML，dist 154 个文件、4,199.4 KB。
- 新增依赖：0（`package.json` 未改）。

## 四、375 宽度与卡片高度

- 卡片标识条：64px 高，实测 `.ic-mark` 高度 64px。
- 移动端（≤640px）列表卡片：**168px 高**（含 64px 标识条 + 12px 间距）。
- 375×812 视口：品类页从卡片区起点（y≈534）算，**一屏可见 1 张完整卡片，下一张露出约 2/3**；`/items` 页首卡从 y≈698 开始，仅露出上半部分。
- 结论：标识条确实让移动端卡片变高（v40 前约 102px/张），但这是 64px 标识条 + 卡片信息的必然结果；按用户要求未压缩标识条，也未改容器尺寸。
- 本次修正：v40 的移动端网格漏了 `.ic-mark` 的 grid 区域，导致字标落到卡片底部；v41 在 ≤640px 网格补上 `"mark mark"` 首行，字标回到卡片顶部，高度不变。
- 同时修正单品页字标溢出：`max-width` 改为 `min(200px, 100%)` 并清除 `.item-ph img` 继承的深色底/边框，苏泊尔等宽字标在 375 下完整落在 170px plate 内。

## 五、回归结果

- 六档宽度（375 / 414 / 768 / 1024 / 1280 / 1440）× 20 个页面：**无横向溢出**。
- 控制台 / 运行时：**0 JS 报错**。
- 字标文件与 31 个详情页 HTTP 状态：**全部 200，无 4xx/5xx**。

## 六、0 改动确认

- `src/content/items/*.yaml`：最后修改时间均早于 v41 开始（11:49 及以前），本次未写入。
- `src/data/seed-votes.ts`、`src/data/synonyms.ts`、`server/votes.json`：未改动。
- 商品数据、编辑分数、价格、排序、rank：**0 改动**。
- 本次只改：`src/data/brandmarks.ts`（新增映射）、`src/styles/global.css`（移动端标识条归位 + 字标宽度约束）、`public/images/brandmarks/`（7 个新文件）、本审计文件。
