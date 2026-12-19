/**
 * 同型横评页元数据。成员与顺位来自条目的 decision_group + category_rank，
 * 这里只登记每组的选购维度与预算口径，不写结论——结论由数据生成，避免两处维护。
 */
export interface CompareGroupMeta {
  slug: string;
  /** 选购时真正要看的维度，按重要性排 */
  dimensions: string[];
  /** 预算变化时的选择口径 */
  budgetNote: string;
}

export const compareGroups: CompareGroupMeta[] = [
  {
    slug: 'robot-vacuum',
    dimensions: ['有没有基站（自动洗拖布/集尘/上下水）', '导航与避障方式', '吸力与拖地方式', '安装条件与机身厚度'],
    budgetNote: '千元出头能买到带基站的机型时，单机款的性价比就被吃掉；预算翻倍买的是避障和品牌售后，不是清洁效果翻倍。上下水版先确认家里能改水路。',
  },
  {
    slug: 'rice-cooker',
    dimensions: ['容量与人数匹配', '内胆材质与涂层', '加热方式（底盘/ IH）', '预约与保温'],
    budgetNote: '3L 档位里底盘加热和 IH 的米饭差距小于价格差距；先看内胆和容量，智能功能是最后才加钱的项。',
  },
  {
    slug: 'air-fryer',
    dimensions: ['容量（实际可用炸篮）', '是否可视窗口', '功率与温控', '清洗难度'],
    budgetNote: '同容量下贵的主要是品牌和可视窗；先定容量（2 人 4L 起、3 人以上 5L），再在同容量里比价。',
  },
  {
    slug: 'kettle',
    dimensions: ['容量', '双层防烫与壶身材质', '烧水速度与噪音', '开盖与倒水手感'],
    budgetNote: '电水壶是成熟品类，几十元差价主要买防烫结构和品牌；容量选错（人多买小）比品牌选错更难受。',
  },
  {
    slug: 'electric-toothbrush',
    dimensions: ['振动方式（声波/扫振/旋转）', '刷头单价与更换成本', '续航', '档位与压力提醒'],
    budgetNote: '本体价只是一次性支出，刷头是长期成本：先算一年刷头钱，再比本体。旋转式刷头更贵但清洁逻辑不同，牙龈敏感的人慎选。',
  },
  {
    slug: 'laundry-liquid',
    dimensions: ['每公斤价格（同规格比价）', '除菌/除螨宣称的证据', '香型与残留', '适用面料'],
    budgetNote: '洗衣液只比每公斤价和实际去污证据，促销装的大瓶规格常常比正装便宜，先算单价再下单。',
  },
  {
    slug: 'towel',
    dimensions: ['克重与厚度', '棉质（长绒棉/普通棉）', '尺寸', '掉毛与吸水口碑'],
    budgetNote: '毛巾贵在棉质和克重，太薄的用几次就发硬；浴巾和面巾是两个尺寸需求，别用一条浴巾代替全套。',
  },
  {
    slug: 'trash-can',
    dimensions: ['容量与摆放位置', '开盖方式（脚踏/壁挂/桌面）', '密封与防臭', '适配垃圾袋规格'],
    budgetNote: '垃圾桶先看放哪儿：厨房壁挂省地、卫生间脚踏密封、桌面小桶只适合干垃圾；容量买大不买小，袋子规格要对得上。',
  },
  {
    slug: 'desk-lamp',
    dimensions: ['照度等级（国AA级/国A级）', '显色指数 Ra', '色温档位与调光方式', '定时休息与感应功能'],
    budgetNote: '护眼台灯先看照度等级和显色：AA 级 Ra90 以上是底线，百元内能买到时，三四百的全光谱款贵的是定时、感应和品牌，不是亮度翻倍。',
  },
  {
    slug: 'electric-shaver',
    dimensions: ['刀头结构（旋转/往复）', '防水等级与干湿双剃', '续航与快充', '刀头更换成本'],
    budgetNote: '剃须刀先分旋转和往复两种刀头，别跨型比价；同型里百元档已能完成基本剃须，贵的是动力自适应和湿剃体验。刀头是长期成本，下单前先查替换刀头价。',
  },
  {
    slug: 'dehumidifier',
    dimensions: ['日除湿量与适用面积', '水箱容量与排水方式', '噪音', '干衣与净化附加功能'],
    budgetNote: '除湿机先按房间面积选日除湿量：20L 档覆盖 30–40㎡，买小了梅雨季压不住湿度。水箱太小要频繁倒水，能接排水管的优先。',
  },
];

export function getCompareGroup(slug: string) {
  return compareGroups.find((group) => group.slug === slug);
}
