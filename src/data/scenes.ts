export type Scene = {
  slug: string;
  title: string;
  question: string;
  budget?: string;
  intro: string;
  whyThese: string;
  whyNot: string;
  slugs: string[];
  related?: string[];
  gaps?: string[];
};

export const scenes: Scene[] = [
  {
    slug: 'rental-first-set',
    title: '租房第一次配齐',
    question: '第一次自己租房，先把哪 10 件买齐最不容易后悔？',
    budget: '约 443–550 元（按渠道）',
    intro: '按「每天都会用到、搬走能带走、坏了不心疼」三条筛，只列站内已收录且同规格价可核的条目。十件按各件同规格价下限合计约 443 元、上限约 550 元：挑低价渠道能压在 500 元内，全挑高价渠道会超。',
    whyThese: '这十件覆盖做饭、吃饭、洗衣、晾晒、垃圾处理和个人清洁六个高频动作。最贵的是菜刀（170–210 元），其余九件都在百元以内，先保证生活能转起来，再考虑升级。',
    whyNot: '没有放锅具套装、收纳柜和大件家电：前者单价高且容易和灶具尺寸冲突，后者搬家成本大于使用收益。床品和桌椅没有合适收录件，暂不列入。',
    slugs: [
      'shibazi-cleaver',
      'supor-stockpot',
      '3m-scrub-sponge',
      'laundry-001',
      'clothespins',
      'waste-001',
      'trash-bags',
      'drink-003',
      'jieliya-towel',
      'dajiang-bath-mat',
    ],
    related: ['solo-cleaning-minimum', 'kitchen-from-zero', 'seasonal-storage'],
    gaps: ['床品、桌椅、锅盖架等品类暂未收录到足够证据的选择。'],
  },
  {
    slug: 'parents-appliances',
    title: '给父母换掉用了十年的小家电',
    question: '父母家的电饭煲、热水器都用了十年以上，先换哪几件、换到什么档位够用？',
    intro: '只选操作简单、面板字大、维修网点多的型号，不追新功能。',
    whyThese: '电饭煲和空气炸锅是每天或每周都会用的两件，换新收益最直接；加湿器解决北方冬季干燥；电热水器涉及安全，超过使用年限优先处理。',
    whyNot: '没有推荐洗碗机、蒸烤箱和扫地机：父母家的厨房尺寸与插座条件不确定，学习成本也高。燃气灶、油烟机暂未收录到足够证据的选择。',
    slugs: ['midea-rice-cooker', 'midea-air-fryer', 'mijia-humidifier', 'major-appliance-001'],
    related: ['kitchen-from-zero', 'rainy-season-damp', 'seasonal-storage'],
    gaps: ['燃气灶、油烟机、电视机暂未收录到足够证据的选择。'],
  },
  {
    slug: 'rainy-season-damp',
    title: '梅雨季防潮',
    question: '南方梅雨季，衣柜发霉、地板返潮，除湿的钱该花在哪一层？',
    intro: '按空间分三层：整屋除湿、局部吸湿、衣物防霉，先判断潮到什么程度再决定花多少钱。',
    whyThese: '除湿机负责整屋湿度，是最有效的一件；除湿盒和挂式除湿袋用于衣柜、鞋柜等封闭小空间；活性炭处理异味，防蛀防霉片处理换季存放。',
    whyNot: '没有堆叠多台除湿机或推荐新风系统：前者重复投入，后者需要装修条件。除湿机只推荐一台，按面积选，不按房间数买。',
    slugs: ['humidity-002', 'humidity-001', 'humidity-003', 'humidity-004', 'humidity-005'],
    related: ['seasonal-storage', 'solo-cleaning-minimum', 'parents-appliances'],
  },
  {
    slug: 'kitchen-from-zero',
    title: '厨房从零开火',
    question: '刚搬进没有厨具的房子，想认真做饭，最少要买哪几件？',
    intro: '按「切、炒、煮、盛、洗」五个动作配，不买套装，避免为用不上的件付费。',
    whyThese: '一把中式菜刀加一块砧板解决备菜，一口炒锅加一口汤锅覆盖绝大多数家常菜，餐具按人数选 28 头套装，清洁只需要百洁布和剪刀。',
    whyNot: '没有推荐不粘锅套装、烘焙模具和咖啡器具：使用频率低，且与灶具、烤箱条件强相关。燃气灶和油烟机暂未收录到足够证据的选择。',
    slugs: ['shibazi-cleaver', 'tangzongkuai-board', 'supor-wok', 'supor-stockpot', 'songfa-tableware', '3m-scrub-sponge', 'kitchen-005'],
    related: ['rental-first-set', 'solo-cleaning-minimum', 'parents-appliances'],
    gaps: ['燃气灶、油烟机、电饭煲以外的嵌入式厨电暂未收录到足够证据的选择。'],
  },
  {
    slug: 'solo-cleaning-minimum',
    title: '一个人住的清洁最低配',
    question: '一个人住、每周打扫一次，清洁用品买到什么程度就够了？',
    intro: '只列「一瓶管一类表面」的基础件，不买多功能合一，也不买需要囤货的大桶装。',
    whyThese: '浴室水垢、马桶、地板、玻璃是独居最常见的四类污渍，各配一瓶专用清洁剂；一把静电拖把处理毛发和灰尘，一次性马桶刷避免刷头滋生细菌。',
    whyNot: '没有推荐蒸汽拖把、洗地机和全套工具箱：独居面积小，收纳成本高于清洁收益。厨房重油污没有合适收录件，暂不列入。',
    slugs: ['kao-bath-cleaner', 'cleaning-006', 'cleaning-007', 'mr-muscle-glass-cleaner', 'electrostatic-mop', 'cleaning-008'],
    related: ['rental-first-set', 'rainy-season-damp', 'seasonal-storage'],
    gaps: ['厨房重油污清洁剂暂未收录到足够证据的选择。'],
  },
  {
    slug: 'seasonal-storage',
    title: '换季收纳',
    question: '换季时被子、羽绒服、零碎杂物怎么收，才能明年找得到、不返潮？',
    intro: '按「压缩、分装、定位」三步配，不追求一次买齐全屋收纳系统。',
    whyThese: '真空压缩袋处理被褥和羽绒服，储物袋装当季不穿的衣服，带盖收纳盒放零碎物品，抽屉分隔件固定小件位置，无痕挂钩解决门后和柜门空间。',
    whyNot: '没有推荐定制衣柜和整墙收纳柜：属于装修决策，不适合按清单采购。洗衣网用于换季清洗后收纳，不算收纳容器，单独列出。',
    slugs: ['fresh-004', 'storage-004', 'storage-box', 'ikea-drawer-divider', 'storage-005', 'muji-laundry-net'],
    related: ['rainy-season-damp', 'rental-first-set', 'parents-appliances'],
  },
];

export const sceneBySlug = new Map(scenes.map((scene) => [scene.slug, scene]));
