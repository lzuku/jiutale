# 家居好物投票站 — 公开数据采集汇总

- 采集日期：2026-11-04（全部为当日公开页面可见信息）
- 范围：以站内 `src/content/items/*.yaml` 实际商品为准（10 件）。任务书里的 `pilot-juice`、`marvis-toothpaste`、`tesa-tape`、`wd40`、`storage-rack`、`kitchen-gadget` 在站内不存在；对应坑位实际为晨光按动中性笔、舒适达牙膏、3M 胶带、世达螺丝刀、宜家收纳盒、茶花晾衣夹/凡士林润唇膏等，已按站内数据落到具体代表型号，未改动商品本身。
- 方法：仅搜索引擎结果页与公开可访问页面；未登录、未绕验证码、未使用爬虫。凡页面掩码、动态加载、反爬拦截导致看不到价格的，一律标「未采集/未核实」，不估价。
- 交付：`products.csv`（逐平台价格明细）、`items-patch.yaml`（可直接合入 content collection 的补丁，字段对齐 `src/content.config.ts`）。

## 总体结果

- **10 件全部拿到至少一条有效价格**；其中 **9 件有公开页直接显示价**，茶花晾衣夹的全部价格来自比价/爆料页转述。
- **被挡情况**：Amazon 商品页反爬拦截 2 件（Scrub Daddy、舒适达）；京东价格掩码/动态加载挡住 2 件（Scrub Daddy、晨光 K-35）；凡士林京东价未直读到。
- 拼多多几乎所有商品都有反爬/App 内报价限制，多数只能依靠聚合页或爆料转述。
- Amazon 美国站直接采到价格 2 件（3M 胶带、凡士林）；4 件确认无明确在售 Listing（晨光、贝印 KF、花王、世达、宜家、茶花——见各条目）。

## 分商品结论

### 1. scrub-sponge — Scrub Daddy Original（美国）· 核实度 high
- 代表型号：Original 1ct 温感海绵。官网 $3.99/只，美/英/菲/墨均有品牌官网在售，中国经天猫国际自营（3 只装 ¥64）。
- 淘宝单只装 ¥19.90–39.00 列表页直显；京东价格被掩码、Amazon 反爬，均未采集。
- 口碑硬数据充足：Walmart 4.8/5（五星 9673 条）、Lowe's 4.8/5（1096 条、95% 推荐）。
- 好评核心：温感材质（冷硬温软）、不伤涂层、耐用不残留异味；差评集中在仿品与价格。
- 来源：https://scrubdaddy.com/product/scrub-daddy-original/ 、https://www.walmart.com/reviews/product/35849202 、https://mobile-phone.taobao.com/chanpin/108354b08c438b2f749358107914f149.html

### 2. gel-pen — 晨光 K-35（中国）· 核实度 high
- 代表型号：K-35 按动中性笔 0.5mm。中国、美国、新加坡、印尼、泰国均有零售页在售证据。
- 淘宝全球站单支 ¥5.6 直显；京东主力款价格动态加载未采到，但页面显示 200 万+ 条评价。
- 拼多多、Amazon 美国站未核实到公开价/在售 Listing。
- 共性结论：2 元档性价比突出、书写顺滑出墨浓；偶见出墨过猛反馈。
- 来源：https://m.jd.com/brand/6707d337c6b8a528135.html 、https://sg.world.taobao.com/product/%E6%99%A8%E5%85%89agpk.htm 、https://www.lazada.sg/products/i639470425.html

### 3. nail-clipper — 贝印 119 系列（日本）· 核实度 high
- 代表型号：119 系列平口（S=KF-1000 / M=KF-1001），防飞溅收纳壳。日、中、美、台、韩、印尼在售有据。
- 淘宝 ¥28.80–49.90 列表页直显（一款显示 4.9 分、2000+ 评价、已售 1000+）；京东 ¥29.6、拼多多 ¥15.90 为比价/爆料转述。
- Amazon 美国站未见 KF 型号在售。
- 共性结论：锋利省力、防飞溅设计受认可、15–50 元价位物有所值。
- 来源：https://www.taobao.com/list/product/%E6%97%A5%E6%9C%AC%E5%85%B3%E5%B1%B1%E5%85%AD%E6%8C%87%E7%94%B2%E5%88%80.htm 、http://cu.manmanbuy.com/Share_zhijiaqian.aspx 、https://www.walmart.com/c/kp/kai-nail-clipper

### 4. toothpaste — 舒适达多效护理（英国/Haleon）· 核实度 medium
- 代表型号：多效护理 120g。官网称覆盖 75 国；中、英、美、中东多国在售证据充分。
- 京东 ¥14.31（爆料转述活动价）、天猫/淘宝 ¥14.90–15.40、拼多多 ¥16.03（爆料附订单截图）——三条全部来自转述页，非商品页直采。
- Amazon 商品页反爬未采（旁证 Walmart $6.97）。
- 口碑：京东自营 99% 好评度（总数未公开）、Target 4.64/5。共性：抗敏感效果受认可，吐槽集中在单价与膏体偏稀。
- 来源：https://www.sensodyne.cn/About-Sensodyne/index.html 、https://m.smzdm.com/p/185342734/ 、http://yp.jd.com/13166238dcbfed8b1fec.html

### 5. bathroom-foam — 花王浴室魔术灵（日本）· 核实度 medium
- 代表型号：バスマジックリン 泡立ちスプレー 380ml（国内多见 500ml 台版/泰国产）。日、中、台、新、马、泰官网有据，美国经 Walmart 第三方（$13.99）。
- 淘宝 ¥19.99 直显（页面显示 2000+ 人付款）；京东/拼多多 ¥25 为聚合快照价。
- Walmart 页面显示约 4.26/5；评价总数未公开。
- 共性：泡沫挂壁去水垢省力；版本复杂价差大需注意区分；重垢需配合擦拭。
- 来源：https://www.kao-kirei.com/jp/zh/item/khg/magiclean/4901301310224/ 、https://www.walmart.com/ip/781635517 、https://mobile-phone.taobao.com/chanpin/149b5fbd9b6aa6f70a6536dcda7c8e1a11a1f35aa2b48df410a749d815c9bf6e.html

### 6. tape — 3M Scotch 600（美国）· 核实度 high
- 代表型号：600 型 19mm×32.9m。美、中、加、澳、印尼、香港在售有据。
- 四个优先平台中采到三条：京东中采云 ¥10.01 直显、淘宝 ¥6.00–9.09 直显、Amazon $4.92 购买框直显；拼多多未核实。
- 口碑多源：Target 4.7/5（653 条）、BestBuy 聚合 4.6/5（59 条）、京东好评率 99%（转述）。
- 共性：粘性稳定不留残胶；办公版/工业版并存价差大，低价需防假货。
- 来源：https://www.amazon.com/dp/B00006IF5W 、https://www.3m.com.cn/3M/zh_CN/p/d/v100536162/ 、https://www.target.com/s/insulating+tape?Nao=24

### 7. screwdriver — 世达 SATA A 系列（美国/Apex）· 核实度 medium
- 代表型号：62312（PH2×100mm，铬钒钢带磁）。中、印尼、马、英、越零售页在售有据。
- 京东工品汇 ¥18.90 直显；淘宝小规格 ¥7 起；拼多多、Amazon 美国站未核实。
- 公开页未见电商评分，score/review_count 未核实；口碑条目基于官方资料（ANSI/DIN 标准、终身保用）。
- 共性：专业级定位、中端性价比工具、多国铺货广。
- 来源：https://gph.jd.com/product/1573612 、https://www.apextoolgroup.com/brands/sata 、https://mydktools.com/product/sata-62312-acetate-screwdrivers-phillips/

### 8. storage-box — 宜家 SAMLA 5L（瑞典）· 核实度 high
- 代表型号：SAMLA 附盖储物盒 5L（28×20×14cm，货号 094.408.39）。中、美、德、沙特、台、日宜家官网在售有据。
- 宜家中国官网 ¥9.99 直采（全站最硬的一条官方价）；淘宝代购 ¥6.00–29.90；京东/拼多多/Amazon 未核实。
- 口碑：宜家德国站 4.7/5、台湾站 5.0（24 条）。
- 共性：透明易识别、同系可叠放；塑料偏薄不适合重物；低价入门首选。
- 来源：https://www.ikea.cn/cn/zh/cat/samla-sa-mu-la-xi-lie-12553/ 、https://www.ikea.com/de/de/cat/kleinaufbewahrung-organisation-st007/?page=17 、https://www.ikea.com.tw/en/products/boxes-and-organisers/boxes-and-baskets/samla-spr-19440848

### 9. clothespins — 茶花防风晾衣夹（中国）· 核实度 medium
- 代表型号：塑料防风夹成组装（20/24/40 只）。中国京东/拼多多官方在售；美国仅有经销商 iHome-houseware 在售（非 Amazon）。
- **唯一没有任何平台直采价的商品**：京东 ¥6.40–12.40（40 只，爆料转述）、淘宝 ¥10、拼多多 ¥9 均来自聚合/爆料页；PDD 移动页价格被隐藏为「￥?.??」。
- 口碑：京东好评率 99%（转述）、拼多多夹子畅销榜第 3、已拼 5000+ 件；review_count 未公开。
- 共性：夹力强防风、低单价成组卖；塑料日晒老化是少数负面点。
- 来源：https://www.smzdm.com/p/184932121/ 、http://m.shihuo.cn/page/supplierList/393138279 、https://m.pinduoduo.com/m_goods-list?keyword=chahua

### 10. lip-balm — 凡士林 Lip Therapy Original 7g（美国/联合利华）· 核实度 high
- 代表型号：经典原味 7g 小Q罐。中、美、英、马、印尼在售有据。
- 天猫超市 ¥24.90–32.90 直采；Amazon 美国站 Stick 12 支盒装 $15.00 直采；京东价未直读到（聚合旁证约 ¥21，记未核实）；拼多多 ¥40 组合装为聚合页转述。
- 口碑多源高分：Target 4.69/5、Boots 4.6/5、iHerb 4.8/5、京东 99% 好评度。
- 共性：封闭保湿修护干裂受认可、成分温和；偏厚重油腻适合夜敷。
- 来源：https://www.target.com/p/vaseline-lip-therapy-original-0-25oz/-/A-14502702 、https://www.amazon.com/Vaseline-Lip-Original-Pack-Box/dp/B09RXZYWW8 、https://www.boots.com/vaseline-lip-therapy-tin-original-20g-10005072

## 采集过程中的困难

1. **登录墙/反爬**：Amazon 商品页对 Scrub Daddy、舒适达两次抓取被拒；京东移动端价格多次掩码（¥\*\*）或动态加载；拼多多普遍要求 App 内查看价格。
2. **价格波动与渠道分散**：指甲刀、牙膏等低价品在百亿补贴/多人团渠道价差可达一倍以上，快照价时效短（部分爆料页更新于 10-28/11-01）。
3. **版本/规格复杂**：花王魔术灵存在日版 380ml 与台版/泰国产 500ml 并存；世达 A 系列小规格与大规格混列，淘宝列表价无法对应到 62312 单价。
4. **地区限制**：京东中采云 3M 胶带页直显价格但标注"当前区域不可售"；部分比价站价格与商品页实时价存在时间差。
5. **评价数不可见**：京东普遍只显示"好评率 99%"不显示总条数；Walmart/亚马逊部分页面只显示星级不显示计数。

## 确实查不到的清单

| 项目 | 状态 |
|---|---|
| scrub-sponge × 拼多多、Amazon 直采价 | 未核实（未索引/反爬） |
| gel-pen × 京东直采价、拼多多、Amazon 在售 | 未核实 |
| nail-clipper × Amazon 美国站在售 | 未核实（未见 KF 型号 Listing） |
| toothpaste × Amazon 直采价、京东评价总数 | 未核实 |
| bathroom-foam × Amazon 美国站在售、京东/拼多多直采 | 未核实 |
| tape × 拼多多 | 未核实 |
| screwdriver × 拼多多、Amazon、公开评分 | 未核实 |
| storage-box × 京东单价、拼多多、Amazon | 未核实 |
| clothespins × 全平台直采价、Amazon 在售、review_count | 未核实（全部价格来自转述） |
| lip-balm × 京东直采价 | 未核实 |

## 建议

- 想补京东/拼多多的直采价，需要人工浏览器访问商品页（登录态）后手工登记，建议按同样字段补录并标注采集方式。
- Amazon 价格可改用浏览器人工打开商品页核对（本次仅 3M、凡士林两件抓取成功）。
- 茶花的整条价格链建议以京东自营旗舰店页面人工复核一次，它是 10 件里唯一没有直采价支撑的。
- `items-patch.yaml` 中所有转述价均在 note 里注明来源类型，合入前可决定是否只保留"页面直显"的记录。
