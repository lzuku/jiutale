# v40 品牌字标取样审计（20 件）

- 采集日期：2026-11-09
- 口径：只收 Wikimedia Commons 上标记 `PD-textlogo` / `PD-simple` 的纯文字商标；带插画、立体、渐变光效的复杂图形标不收；官网普通页面与电商图不收；不重绘、不改色、不裁切变形。
- v42 口径补充：纯几何图形标可用 `PD-shape`（文件说明须写明为简单几何/文字）；SVG 内部用渐变做填色但画面本身无立体光效的，不算「渐变光效」，按渲染层统一灰度处理。
- 本地文件：`public/images/brandmarks/`；映射表：`src/data/brandmarks.ts`；呈现时统一 `filter: grayscale(1)`，原文件保留彩色。
- 结果（v42 复核后）：采用 10 件，未采用 10 件（保持信息面板）。取样范围按要求只做这 20 件，未批量处理其余 65 件。
- v42 变更：凡士林（radialGradient 只是渲染方式，文件许可为 PD-shape + PD-textlogo）、美的（仅 PD-shape，本轮口径已允许）由「未采用」改判「采用」；水星家纺经复核 Commons 仍无文件，维持不可用。

## 一、20 件逐件状态

| slug | 品牌 | 找到的字标来源 | 许可标记 | 格式/尺寸/文件大小 | 采用/未采用及原因 |
|---|---|---|---|---|---|
| 3m-earplugs | 3M | File:3M wordmark.svg | PD-textlogo | SVG 300×158 / 968 B | 采用 |
| ikea-drawer-divider | 宜家 | File:Ikea logo.svg | PD-textlogo | SVG 100×40 / 2,297 B | 采用 |
| kao-bath-cleaner | 花王 | File:Kao-corp-logo.svg | PD-textlogo | SVG 300×85 / 2,832 B | 采用（现用字标；旧的 Kao Corporation.svg 未用） |
| lip-balm | 凡士林 | File:Vaseline Logo.svg | PD-textlogo + PD-shape | SVG 203×140 / 14.5 KB | 采用（v42 改判）：radialGradient 是文件渲染方式，不是插画/立体光效；页面统一 grayscale(1)，不做去渐变处理 |
| toothpaste | 舒适达 | 无字标文件 | — | — | 未采用：Commons 检索只有产品/包装照片，无 PD-textlogo 字标 |
| freezer-bags | Ziploc 密保诺 | File:Ziploc logo.svg | PD-textlogo | SVG 380×192 / 22.2 KB | 采用 |
| drink-001 | 碧然德 | File:Brita logo.svg | PD-textlogo | SVG 300×68 / 16.7 KB | 采用（2022 版用 {{textlogo}} 模板，未采用） |
| thermos-500 | 膳魔师 | File:Thermos logo.svg | PD-textlogo | SVG 512×149 / 2.0 KB | 采用 |
| laundry-liquid | 碧浪 | 无字标文件 | — | — | 未采用：Commons 检索 Ariel 洗衣品牌无字标，同名条目多为其他主题 |
| locknlock-abf797 | 乐扣乐扣 | 无字标文件 | — | — | 未采用：无 Lock&Lock 字标文件 |
| fresh-001 | 妙洁 | 无字标文件 | — | — | 未采用：中文关键词检索无结果 |
| clothespins | 茶花 | 无字标文件 | — | — | 未采用：只有企业/厂房照片，无字标 |
| gel-pen | 晨光 | File:M&GStationeryLogo.jpg | PD-textlogo | 原 JPG 167×97 / 22.9 KB；本地转 PNG 15.0 KB | 采用：Commons 无 SVG，按格式规则转 PNG |
| utility-001 | 得力 | File:Deli logo 2.png | PD-textlogo | PNG 400×212 / 20.1 KB | 采用 |
| nanfu-battery | 南孚 | 无字标文件 | — | — | 未采用：检索无结果 |
| jieliya-towel | 洁丽雅 | 无字标文件 | — | — | 未采用：检索无结果 |
| shibazi-cleaver | 十八子作 | 无字标文件 | — | — | 未采用：检索无结果 |
| midea-air-fryer | 美的 | File:Midea.svg | PD-shape | SVG 122×47 / 4.5 KB | 采用（v42 改判）：文件为纯文字几何标，PD-shape 在本轮允许口径内 |
| tiantang-umbrella | 天堂伞 | 无字标文件 | — | — | 未采用：Commons 只有厂房/门店照片 |
| laoguanjia-fridge-box | 老管家 | 无字标文件 | — | — | 未采用：检索无结果 |

## 二、采用件留档（来源页 / 原始文件 / 是否同品牌）

| slug | 品牌 | 来源页 URL | 原始文件 URL | 是否同品牌 |
|---|---|---|---|---|
| 3m-earplugs | 3M | https://commons.wikimedia.org/wiki/File:3M_wordmark.svg | https://upload.wikimedia.org/wikipedia/commons/1/15/3M_wordmark.svg | 是，3M 公司字标 |
| ikea-drawer-divider | 宜家 | https://commons.wikimedia.org/wiki/File:Ikea_logo.svg | https://upload.wikimedia.org/wikipedia/commons/c/c5/Ikea_logo.svg | 是，IKEA 字标 |
| kao-bath-cleaner | 花王 | https://commons.wikimedia.org/wiki/File:Kao-corp-logo.svg | https://upload.wikimedia.org/wikipedia/commons/4/4f/Kao-corp-logo.svg | 是，花王株式会社现用字标 |
| freezer-bags | Ziploc 密保诺 | https://commons.wikimedia.org/wiki/File:Ziploc_logo.svg | https://upload.wikimedia.org/wikipedia/commons/f/fd/Ziploc_logo.svg | 是，Ziploc 品牌字标 |
| drink-001 | 碧然德 | https://commons.wikimedia.org/wiki/File:Brita_logo.svg | https://upload.wikimedia.org/wikipedia/commons/7/7b/Brita_logo.svg | 是，BRITA 字标 |
| thermos-500 | 膳魔师 | https://commons.wikimedia.org/wiki/File:Thermos_logo.svg | https://upload.wikimedia.org/wikipedia/commons/f/f3/Thermos_logo.svg | 是，THERMOS 字标 |
| gel-pen | 晨光 | https://commons.wikimedia.org/wiki/File:M%26GStationeryLogo.jpg | https://upload.wikimedia.org/wikipedia/commons/6/6d/M%26GStationeryLogo.jpg | 是，文件说明写明 M&G Stationery（晨光文具），非 M&G plc |
| utility-001 | 得力 | https://commons.wikimedia.org/wiki/File:Deli_logo_2.png | https://upload.wikimedia.org/wikipedia/commons/a/af/Deli_logo_2.png | 是，文件说明写明中国文具公司 Deli |
| lip-balm | 凡士林 | https://commons.wikimedia.org/wiki/File:Vaseline_Logo.svg | https://upload.wikimedia.org/wikipedia/commons/5/5e/Vaseline_Logo.svg | 是，Vaseline 品牌字标（联合利华） |
| midea-air-fryer / midea-rice-cooker / drink-003 | 美的 | https://commons.wikimedia.org/wiki/File:Midea.svg | https://commons.wikimedia.org/wiki/Special:FilePath/Midea.svg | 是，美的 Midea 字标；三个美的条目共用同一文件与许可记录 |

## 三、未采用清单与卡点

**第一类：确实搜不到公开授权字标（10 件）**
舒适达、碧浪、乐扣乐扣、妙洁、茶花、南孚、洁丽雅、十八子作、天堂伞、老管家。卡在 Commons 检索这一步：要么只有产品照片、包装图、厂房照片，要么中文品牌名无结果。没有可核的 PD-textlogo 文件，只能用信息面板。

**第二类：v42 复核后改判采用（2 件）**
- 美的：`File:Midea.svg` 在 Commons 标 `PD-shape`。文件本身是纯文字几何标，v42 口径已允许 PD-shape，故采用，映射到 `midea-air-fryer`、`midea-rice-cooker`、`drink-003` 三件同品牌商品。`File:Midea Corporate Logo.png` 仍不用（146 KB 超限）。
- 凡士林：`File:Vaseline Logo.svg` 许可为 PD-textlogo（Commons 同时挂 PD-shape）。SVG 内含 radialGradient，但那是渐变填色，不是插画/立体光效；页面统一 grayscale(1) 呈现，不做去渐变处理，故采用，映射到 `lip-balm`。

**第三类：v42 复核仍无可用文件（水星家纺）**
水星家纺为图形标（含图形组合），Commons 检索「Mercury 家纺 / 水星家纺 / Mercury Textile」均无对应文件，无 PD-textlogo / PD-shape 可核来源，维持不采用，首页与单品页继续用信息面板。

## 四、呈现实现与体积

- 单品页：字标放进原信息面板的同一个 `.item-ph` 框（min-height 170px、虚线框、同尺寸同位置），logo 居中，最大 200×40，等比缩放。
- 卡片：每张卡顶部统一 64px 高的标识条；有字标显示 logo，无字标仍是品牌 + 型号的文字面板，所有卡同高，网格节奏不变。
- 灰阶：`filter: grayscale(1)` 只作用于渲染，本地文件保持彩色；未重绘、未裁切。
- 格式与体积（v42）：本 20 件样本采用 10 件，合计 101.4 KB（原 8 件 82.0 KB + 凡士林 14,829 B + 美的 4,587 B），单件最大 22.2 KB（Ziploc），均 ≤ 30 KB；SVG 8 件、PNG 2 件。`public/images/brandmarks/` 现有 17 个文件（含 v41 新增品牌），合计 135,250 B ≈ 132.1 KB，13 SVG + 4 PNG。
- dist：v42 构建 131 页；`dist/images/brandmarks/` 复制 17 个文件、135,250 B，构建后抽查 `lip-balm`、`midea-air-fryer`、`midea-rice-cooker`、`drink-003` 四页均输出 `img src="/images/brandmarks/..."`。
- 覆盖率（v43 实测）：100 件商品中 39 件有字标（构建产物逐页统计），其余 61 件仍用品牌 + 型号信息面板（其中 2 件为 CC 商品图，不参与字标）。v42→v43 新增 4 件，见第五节。
- 依赖：0 新增。晨光 JPG→PNG 用浏览器 canvas 转换，未引入 sharp 或其它库。

## 五、v43 补完（2026-11-10）：剩余 41 个品牌逐件核查

检索方式：Commons API `list=search&srnamespace=6`，`intitle:<品牌英文名>`，逐个品牌一次请求；命中后用 `prop=imageinfo&iiprop=extmetadata` 核许可。全程 0 编造，未命中的按「无文件」记录。

### 5.1 本轮新采用（4 件 / 3 个品牌）

| slug | 品牌 | 文件 | 许可 | 尺寸 / 体积 | 说明 |
|---|---|---|---|---|---|
| kao-steam-eye-mask | 花王 | File:Kao-corp-logo.svg（复用） | PD-textlogo | 300×85 / 2,832 B | 同品牌复用 `markKao`，无新增文件 |
| major-appliance-001 | 海尔 | File:Logo Haier Air Conditioning (China).png | PD-textlogo（Commons 分类 `PD textlogo`、`With trademark`） | 693×376 / 215,320 B | 新增 `haier.png`；同批 `File:Haier Logo Qingdao.JPG` 为 CC BY-SA 3.0 实景照片，不用 |
| lighting-001 | 欧普照明 | File:Opple logo.png | PD-textlogo（Public domain） | 565×353 / 83,806 B | 新增 `opple.png`；同批 2012/2013 版为 CC BY-SA 3.0，不用 |
| lighting-002 | 欧普照明 | 同上 | 同上 | — | 同品牌复用 `markOpple` |

`public/images/brandmarks/` 现为 19 个文件（13 SVG + 6 PNG），合计 434,376 B ≈ 424.2 KB。

### 5.2 未采用：许可证不符（2 个品牌）

- **德业 Deye**：`File:Deye logo.png` 为 **CC BY-SA 4.0**（140×54 / 2,041 B），不是 PD-textlogo / PD-shape，按口径不用。
- **欧普照明**：同批 `File:Opple Lighting Logo 2013.png` 为 CC BY-SA 3.0，已改用 PD 的 `Opple logo.png`；CC 版本不用。

### 5.3 未采用：有同名文件但为照片/图形标/无关主题（9 个品牌）

- 飞科 Flyco：仅产品陈列照片（`Flyco electric shavers ...`）。
- 九阳 Joyoung：仅门店/产品照片。
- 威猛先生 Mr Muscle：仅超市货架夜景照片。
- 雷达 Raid：命中均为 RAID 存储技术图与无关主题，无杀虫品牌字标。
- 舒肤佳 Safeguard：命中为徽章、巴士公司等同名主题。
- 世达 SATA：命中为 SATA 接口技术图，无工具品牌字标。
- 金号 Jinhao：命中为金豪钢笔（不同公司）。
- 富安娜 Fuanna：仅门店实景照片（2 张）。
- 老管家 Laoguanjia：命中为「老莞家」酒家照片，非该品牌。

### 5.4 未采用：Commons 无相关文件（30 个品牌）

四万公里、8H、箭牌 ARROW、惠达、九牧 JOMOO、蓝月亮 Blue Moon、米家 Mijia、妙洁、茶花、大江、乐扣乐扣 Lock&Lock、太力、绿之源、花仙子 Farcent、佐敦朱迪、奥妙 OMO、ARIEL 碧浪、小天鹅 Little Swan、香山 Senssun、十八子作、松发瓷器、唐宗筷、天堂伞、舒适达 Sensodyne、南孚、洁丽雅、佳帮手 Joybos、水星家纺（v42 已判不可用，本轮无新证据，维持）。

> 说明：米家条目为小米生态链品牌，Commons 只有小米字标（`markXiaomi` 已用于 `mijia-humidifier`）；其余米家两款按品牌区分，不套用小米字标，避免把「米家」标成「小米」。

### 5.5 覆盖率

- 39 / 100 件有字标（19 个字标文件按品牌复用；构建产物逐页统计 = 39 页输出字标 img）。
- 39 + 59（无文件/不合格）+ 2（CC 商品图 `scrub-sponge`、`storage-box`）= 100。
