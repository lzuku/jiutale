export type SeedChoice = 'up' | 'down' | 'skip';

export interface SeedVotePlan {
  slug: string;
  up: number;
  down: number;
  skip: number;
}

/**
 * 编辑部内测样本（虚拟票）：一期用于呈现正常样本态，不是真实用户表态。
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
  // v39 阶段 C：家纺布艺
  { slug: 'jieliya-towel', up: 44, down: 11, skip: 4 }, // 80.0%，纯棉毛巾首选
  { slug: 'jieliya-bath-towel', up: 40, down: 12, skip: 3 }, // 76.9%，浴巾克重更高
  { slug: 'mercury-bedding', up: 36, down: 12, skip: 3 }, // 75.0%，四件套
  { slug: 'fuanna-pillow', up: 34, down: 13, skip: 4 }, // 72.3%，枕芯偏软
  { slug: 'mercury-summer-quilt', up: 30, down: 12, skip: 3 }, // 71.4%，夏凉被
  { slug: 'dajiang-bath-mat', up: 27, down: 12, skip: 2 }, // 69.2%，吸水地垫
  // v39 阶段 C：餐厨具
  { slug: 'shibazi-cleaver', up: 42, down: 11, skip: 5 }, // 79.2%，切片刀首选
  { slug: 'supor-stockpot', up: 38, down: 12, skip: 4 }, // 76.0%，汤锅
  { slug: 'supor-wok', up: 33, down: 11, skip: 3 }, // 75.0%，不粘炒锅
  { slug: 'songfa-tableware', up: 31, down: 12, skip: 2 }, // 72.1%，陶瓷餐具
  { slug: 'ikea-korken-jar', up: 24, down: 10, skip: 2 }, // 70.6%，密封罐
  { slug: 'tangzongkuai-board', up: 19, down: 9, skip: 2 }, // 67.9%，整竹砧板
  // v39 阶段 C：小家电
  { slug: 'midea-air-fryer', up: 45, down: 13, skip: 5 }, // 77.6%，空气炸锅首选
  { slug: 'feike-hair-dryer', up: 36, down: 11, skip: 3 }, // 76.6%，大功率吹风机
  { slug: 'midea-rice-cooker', up: 38, down: 13, skip: 4 }, // 74.5%，电饭煲
  { slug: 'mijia-humidifier', up: 30, down: 11, skip: 3 }, // 73.2%，加湿器
  { slug: 'raid-mosquito-liquid', up: 25, down: 11, skip: 2 }, // 69.4%，电蚊香液
  { slug: 'philips-garment-steamer', up: 20, down: 10, skip: 2 }, // 66.7%，挂烫机
  // v39 阶段 C：出行用品
  { slug: 'tiantang-umbrella', up: 43, down: 11, skip: 4 }, // 79.6%，晴雨伞首选
  { slug: '3m-earplugs', up: 37, down: 12, skip: 3 }, // 75.5%，隔音耳塞
  { slug: '8h-neck-pillow', up: 29, down: 11, skip: 3 }, // 72.5%，U 型枕
  { slug: '40000km-packing-cubes', up: 27, down: 11, skip: 2 }, // 71.1%，旅行分装袋
  { slug: 'senssun-luggage-scale', up: 24, down: 10, skip: 2 }, // 70.6%，行李秤
  { slug: 'jordan-judy-bottles', up: 21, down: 10, skip: 2 }, // 67.7%，分装瓶
  // v39 阶段 C：现有品类补充
  { slug: 'kao-bath-cleaner', up: 30, down: 11, skip: 3 }, // 73.2%，浴室清洁剂
  { slug: 'mr-muscle-glass-cleaner', up: 26, down: 11, skip: 2 }, // 70.3%，玻璃清洁剂
  { slug: 'muji-laundry-net', up: 17, down: 9, skip: 2 }, // 65.4%，洗衣网
  { slug: 'ikea-drawer-divider', up: 19, down: 10, skip: 2 }, // 65.5%，抽屉分隔
  { slug: '3m-scrub-sponge', up: 35, down: 12, skip: 3 }, // 74.5%，百洁布
  { slug: 'miaojie-cling-wrap', up: 27, down: 11, skip: 2 }, // 71.1%，保鲜罩
  { slug: 'lion-toothbrush', up: 32, down: 11, skip: 3 }, // 74.4%，软毛牙刷
  { slug: 'laoguanjia-fridge-box', up: 37, down: 12, skip: 4 }, // 75.5%，冰箱除味盒
  { slug: 'joybos-step-trash-can', up: 21, down: 10, skip: 2 }, // 67.7%，脚踏垃圾桶
  { slug: 'locknlock-abf797', up: 34, down: 13, skip: 3 }, // 72.3%，运动水杯
  { slug: 'nanfu-battery', up: 41, down: 12, skip: 4 }, // 77.4%，碱性电池
  // 100 件阶段 C 第 1 批
  { slug: 'kao-steam-eye-mask', up: 42, down: 17, skip: 4 }, // 71.2%，蒸汽眼罩
  { slug: 'bluemoon-laundry-3kg', up: 58, down: 21, skip: 5 }, // 73.4%，3kg 洗衣液
  { slug: 'joyoung-k15-f626', up: 47, down: 16, skip: 4 }, // 74.6%，基础电水壶
  { slug: 'miaojie-cloth-5p', up: 66, down: 14, skip: 5 }, // 82.5%，棉柔抹布
  { slug: 'safeguard-body-wash', up: 52, down: 19, skip: 4 }, // 73.2%，大瓶沐浴露
  // v40 阶段 C：卫浴 / 照明 / 清洁电器 / 大家电
  { slug: 'bath-001', up: 24, down: 12, skip: 3 }, // 66.7%，明装花洒
  { slug: 'bath-002', up: 31, down: 13, skip: 4 }, // 70.5%，轻智能马桶
  { slug: 'bath-003', up: 22, down: 10, skip: 2 }, // 68.8%，一进二出角阀
  { slug: 'lighting-001', up: 26, down: 9, skip: 2 }, // 74.3%，Ra90 筒灯
  { slug: 'clean-appliance-001', up: 38, down: 12, skip: 4 }, // 76.0%，扫拖机器人
  { slug: 'clean-appliance-002', up: 30, down: 12, skip: 3 }, // 71.4%，洗地机
  { slug: 'major-appliance-001', up: 27, down: 11, skip: 3 }, // 71.1%，60L 电热水器
  { slug: 'major-appliance-002', up: 33, down: 12, skip: 4 }, // 73.3%，洗烘套装
  // v41 阶段 C 收尾：照明补整灯、家纺补毛巾
  { slug: 'lighting-002', up: 25, down: 9, skip: 3 }, // 73.5%，21–30W 吸顶灯
  { slug: 'textiles-007', up: 27, down: 11, skip: 2 }, // 71.1%，95g 提锻毛巾
  // v42 扩品第 1 批：卫浴 / 清洁电器 / 照明
  { slug: 'bath-004', up: 28, down: 12, skip: 3 }, // 70.0%，单孔面盆龙头
  { slug: 'bath-005', up: 24, down: 10, skip: 2 }, // 70.6%，不锈钢地漏
  { slug: 'bath-006', up: 22, down: 11, skip: 3 }, // 66.7%，风暖浴霸
  { slug: 'clean-appliance-003', up: 36, down: 12, skip: 4 }, // 75.0%，无线吸尘器
  { slug: 'clean-appliance-004', up: 29, down: 11, skip: 3 }, // 72.5%，除螨仪
  { slug: 'clean-appliance-005', up: 21, down: 10, skip: 2 }, // 67.7%，蒸汽拖把
  { slug: 'clean-appliance-006', up: 33, down: 12, skip: 4 }, // 73.3%，空气净化器
  // 横评组新条目：种子票已关闭（seedSample=false），只登记零基线，不造票
  { slug: 'clean-appliance-007', up: 0, down: 0, skip: 0 }, // 科沃斯 N20
  { slug: 'clean-appliance-008', up: 0, down: 0, skip: 0 }, // MOVA P60 甄选版
  { slug: 'clean-appliance-009', up: 0, down: 0, skip: 0 }, // 石头 P20 水箱版
  { slug: 'drink-009', up: 0, down: 0, skip: 0 }, // 苏泊尔 SW-15T81A
  { slug: 'drink-010', up: 0, down: 0, skip: 0 }, // 米家电水壶 N1
  { slug: 'appliance-007', up: 0, down: 0, skip: 0 }, // 小熊 QZG-H15U8
  { slug: 'appliance-008', up: 0, down: 0, skip: 0 }, // 九阳 KL45-VF531
  { slug: 'appliance-009', up: 0, down: 0, skip: 0 }, // 飞利浦 HD9252/51
  { slug: 'personal-012', up: 0, down: 0, skip: 0 }, // 米家扫振电动牙刷 2
  { slug: 'personal-013', up: 0, down: 0, skip: 0 }, // 徕芬扫振电动牙刷 SE
  { slug: 'personal-014', up: 0, down: 0, skip: 0 }, // 欧乐B D12
  { slug: 'appliance-010', up: 0, down: 0, skip: 0 }, // 苏泊尔 SF30FC0187
  { slug: 'appliance-011', up: 0, down: 0, skip: 0 }, // 米家电饭煲 N1
  { slug: 'appliance-012', up: 0, down: 0, skip: 0 }, // 九阳 F-30F335L
  { slug: 'lighting-003', up: 31, down: 10, skip: 3 }, // 75.6%，护眼台灯
  { slug: 'lighting-004', up: 26, down: 11, skip: 2 }, // 70.3%，感应夜灯
  { slug: 'lighting-005', up: 23, down: 10, skip: 2 }, // 69.7%，LED 球泡
  // v43 扩品第 2 批：大家电 / 照明 / 厨房 / 用电 / 衣物护理
  { slug: 'major-appliance-003', up: 34, down: 12, skip: 3 }, // 73.9%，1.5 匹挂机空调
  { slug: 'major-appliance-004', up: 29, down: 10, skip: 2 }, // 74.4%，218 升三门冰箱
  { slug: 'major-appliance-005', up: 24, down: 10, skip: 3 }, // 70.6%，10 公斤滚筒洗衣机
  { slug: 'major-appliance-006', up: 22, down: 10, skip: 2 }, // 68.8%，16 升燃气热水器
  { slug: 'lighting-006', up: 32, down: 11, skip: 3 }, // 74.4%，立式学习灯
  { slug: 'kitchen-008', up: 38, down: 12, skip: 4 }, // 76.0%，3 层 100 抽 24 包抽纸
  { slug: 'kitchen-009', up: 27, down: 10, skip: 2 }, // 73.0%，1kg 洗洁精
  { slug: 'utility-007', up: 23, down: 10, skip: 2 }, // 69.7%，6 位 3 米插排
  { slug: 'laundry-008', up: 25, down: 10, skip: 3 }, // 71.4%，5.2 斤柔顺剂
  { slug: 'laundry-009', up: 24, down: 9, skip: 2 }, // 72.7%，20 个装不锈钢衣架
  // v44 扩品第 3 批：个护 / 清洁 / 餐厨 / 饮水 / 出行 / 厨房 / 衣物护理
  { slug: 'personal-008', up: 30, down: 12, skip: 3 }, // 71.4%，300g 抑菌洗手液
  { slug: 'personal-009', up: 27, down: 11, skip: 2 }, // 71.1%，750ml 去屑洗发露
  { slug: 'personal-010', up: 36, down: 13, skip: 4 }, // 73.5%，入门声波电动牙刷
  { slug: 'personal-011', up: 22, down: 11, skip: 2 }, // 66.7%，三刀头电动剃须刀
  { slug: 'cleaning-011', up: 33, down: 12, skip: 3 }, // 73.3%，旋转拖把带桶
  { slug: 'cookware-007', up: 28, down: 11, skip: 2 }, // 71.8%，26cm 不粘煎锅
  { slug: 'drink-008', up: 25, down: 10, skip: 3 }, // 71.4%，2.5L 气压保温壶
  { slug: 'travel-008', up: 34, down: 12, skip: 3 }, // 73.9%，20 英寸登机箱
  { slug: 'kitchen-010', up: 38, down: 13, skip: 4 }, // 74.5%，75 节厨房卷纸
  { slug: 'laundry-010', up: 31, down: 12, skip: 3 }, // 72.1%，206g 透明皂
  { slug: 'lighting-007', up: 0, down: 0, skip: 0 },
  { slug: 'lighting-008', up: 0, down: 0, skip: 0 },
  { slug: 'personal-015', up: 0, down: 0, skip: 0 },
  { slug: 'personal-016', up: 0, down: 0, skip: 0 },
  { slug: 'humidity-007', up: 0, down: 0, skip: 0 },
  { slug: 'humidity-008', up: 0, down: 0, skip: 0 },
  { slug: 'humidity-009', up: 0, down: 0, skip: 0 },
  { slug: 'clean-appliance-010', up: 0, down: 0, skip: 0 },
  { slug: 'clean-appliance-011', up: 0, down: 0, skip: 0 },
  { slug: 'clean-appliance-012', up: 0, down: 0, skip: 0 },
  { slug: 'appliance-013', up: 0, down: 0, skip: 0 },
  { slug: 'appliance-014', up: 0, down: 0, skip: 0 },
  { slug: 'appliance-015', up: 0, down: 0, skip: 0 },
  { slug: 'personal-017', up: 0, down: 0, skip: 0 },
  { slug: 'personal-018', up: 0, down: 0, skip: 0 },
  { slug: 'personal-019', up: 0, down: 0, skip: 0 },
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
