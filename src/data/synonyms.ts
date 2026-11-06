/**
 * 搜索同义词 / 场景说法表
 * 维护方式：每件商品一条记录，值为用户可能的口语说法、功能词、场景问题。
 * 新增商品时在下方补一行即可；错别字与口语说法也写在这里，不写进商品 YAML。
 *
 * kind 语义：
 * - exact：查询词与本站商品同品类、同用途，可直接视为命中；
 * - related：用户可能实际想找另一件东西，只能作为「相近条目」提示，
 *   必须带 note 说明用途差异，不得计入「命中 N 件」。
 */
export type ScenarioKind = 'exact' | 'related';

export interface ScenarioTerm {
  term: string;
  kind: ScenarioKind;
  note?: string;
}

export const itemScenarios: Record<string, ScenarioTerm[]> = {
  'scrub-sponge': [
    { term: '洗碗', kind: 'exact' },
    { term: '去污', kind: 'exact' },
    { term: '油渍', kind: 'related', note: '百洁海绵用于擦洗，油渍较重时通常还需配合清洁剂。' },
    { term: '去油', kind: 'related', note: '本站收录的是擦洗用的百洁海绵，不是液体去油剂。' },
    { term: '重油污', kind: 'related', note: '重油污场景更接近清洁剂，海绵只负责擦洗。' },
    { term: '锅底焦渍', kind: 'related', note: '焦渍通常需要清洁剂配合，海绵负责擦洗。' },
    { term: '擦不掉的油', kind: 'related', note: '顽固油污的处理以清洁剂为主，海绵负责擦洗。' },
  ],
  'bathroom-foam': [
    { term: '发霉', kind: 'exact' },
    { term: '瓷砖缝发霉', kind: 'exact' },
    { term: '水垢', kind: 'exact' },
    { term: '马桶边缝', kind: 'exact' },
    { term: '除霉', kind: 'related', note: '除霉剂是专门产品，本站收录的是浴室泡沫清洁剂。' },
    { term: '浴室异味', kind: 'related', note: '异味可能来自地漏或管道，清洁剂只能处理表面污垢。' },
  ],
  'gel-pen': [
    { term: '不耐摔', kind: 'exact' },
    { term: '断墨', kind: 'exact' },
    { term: '写字顺滑', kind: 'exact' },
    { term: '办公用笔', kind: 'exact' },
    { term: '刷题', kind: 'exact' },
  ],
  'lip-balm': [
    { term: '嘴唇干裂', kind: 'exact' },
    { term: '嘴唇干', kind: 'exact' },
    { term: '嘴角裂', kind: 'exact' },
    { term: '起皮', kind: 'related', note: '皮肤起皮原因多样，润唇膏只解决唇部干燥。' },
  ],
  'nail-clipper': [
    { term: '剪指甲', kind: 'exact' },
    { term: '指甲长', kind: 'exact' },
    { term: '倒刺', kind: 'exact' },
    { term: '指甲崩', kind: 'exact' },
  ],
  'screwdriver': [
    { term: '拧螺丝', kind: 'exact' },
    { term: '螺丝松了', kind: 'exact' },
    { term: '柜门组装', kind: 'exact' },
    { term: '眼镜腿松', kind: 'related', note: '眼镜腿松动通常需要专用小螺丝刀，本站收录的是家用螺丝刀。' },
  ],
  'storage-box': [
    { term: '抽屉乱', kind: 'exact' },
    { term: '桌面乱', kind: 'exact' },
    { term: '杂物收纳', kind: 'exact' },
    { term: '整理', kind: 'related', note: '收纳方式不只有收纳盒，也可能是置物架或挂袋。' },
    { term: '归置', kind: 'related', note: '归置物品不一定需要收纳盒，先看尺寸与使用位置。' },
  ],
  'clothespins': [
    { term: '晾衣服', kind: 'exact' },
    { term: '防风', kind: 'exact' },
    { term: '衣服被风吹掉', kind: 'exact' },
    { term: '挂不住的东西', kind: 'related', note: '衣夹只适用于衣物与织物，硬质物品需其他固定方式。' },
  ],
  'tape': [
    { term: '封箱', kind: 'exact' },
    { term: '打包', kind: 'exact' },
    { term: '粘东西', kind: 'exact' },
    { term: '搬家打包', kind: 'exact' },
    { term: '固定', kind: 'related', note: '胶带适合轻量固定，承重或长期固定需其他方式。' },
  ],
  'toothpaste': [
    { term: '刷牙', kind: 'exact' },
    { term: '牙渍', kind: 'exact' },
    { term: '口气', kind: 'exact' },
    { term: '牙黄', kind: 'related', note: '美白牙膏只改善外源性牙渍，不改变牙齿本色。' },
  ],
  'laundry-liquid': [
    { term: '洗衣液', kind: 'exact' },
    { term: '洗衣服', kind: 'exact' },
    { term: '除菌洗衣液', kind: 'exact' },
    { term: '机洗', kind: 'exact' },
    { term: '洗衣凝珠', kind: 'related', note: '凝珠是定量单次装，本条是大瓶液体，按次成本不同。' },
    { term: '洗衣粉', kind: 'related', note: '粉剂同重量更便宜，冷水溶解与残留表现与本条不同。' },
    { term: '衣服有味道', kind: 'related', note: '异味可能来自洗衣机内筒，洗衣液只能减少衣物侧残留。' },
  ],
  'freezer-bags': [
    { term: '保鲜袋', kind: 'exact' },
    { term: '密封袋', kind: 'exact' },
    { term: '冷冻袋', kind: 'exact' },
    { term: '密实袋', kind: 'exact' },
    { term: '自封袋', kind: 'exact' },
    { term: '保鲜膜', kind: 'related', note: '保鲜膜负责覆盖包裹，没有拉链封口和直立性。' },
    { term: '食物分装', kind: 'exact' },
  ],
  'trash-bags': [
    { term: '垃圾袋', kind: 'exact' },
    { term: '塑料袋', kind: 'exact' },
    { term: '垃圾袋加厚', kind: 'exact' },
    { term: '厨房垃圾袋', kind: 'exact' },
    { term: '平口垃圾袋', kind: 'exact' },
    { term: '抽绳垃圾袋', kind: 'related', note: '抽绳款收口更省事，本条为平口打结，尺寸与单价也不同。' },
    { term: '背心袋', kind: 'related', note: '背心式可当提手，袋体通常更薄，适合小桶。' },
  ],
  'electrostatic-mop': [
    { term: '拖把', kind: 'exact' },
    { term: '平板拖把', kind: 'exact' },
    { term: '静电除尘拖把', kind: 'exact' },
    { term: '除尘纸拖把', kind: 'exact' },
    { term: '懒人拖把', kind: 'exact' },
    { term: '洗地机', kind: 'related', note: '洗地机是带电清洁电器，本条是一次性除尘纸拖把，不用电。' },
    { term: '拖布', kind: 'related', note: '可水洗拖布需反复清洗，本条用一次性除尘纸，按片计成本。' },
  ],
  'thermos-500': [
    { term: '保温杯', kind: 'exact' },
    { term: '保温瓶', kind: 'exact' },
    { term: '车载杯', kind: 'exact' },
    { term: '水杯', kind: 'related', note: '水杯范围更广，本条是带保温层的 500ml 弹盖杯。' },
    { term: '焖烧杯', kind: 'related', note: '焖烧杯以保温焖煮为主，容量与口径与本品不同。' },
  ],
  'drink-002': [
    { term: '滤芯', kind: 'exact' },
    { term: '换滤芯', kind: 'exact' },
    { term: '滤水壶滤芯', kind: 'exact' },
    { term: '碧然德滤芯', kind: 'exact' },
    { term: '水垢', kind: 'related', note: '滤芯可减少水垢，已生成的水垢仍需清洁剂处理。' },
  ],
  'drink-003': [
    { term: '电水壶', kind: 'exact' },
    { term: '烧水壶', kind: 'exact' },
    { term: '烧开水', kind: 'exact' },
    { term: '304内胆', kind: 'exact' },
    { term: '恒温壶', kind: 'related', note: '本条不带恒温，需要保温或定温的应看恒温款。' },
  ],
  'drink-004': [
    { term: '冷水壶', kind: 'exact' },
    { term: '凉水壶', kind: 'exact' },
    { term: '玻璃壶', kind: 'exact' },
    { term: '冷泡壶', kind: 'exact' },
    { term: '保温壶', kind: 'related', note: '本条不保温，只适合常温冷水与冷泡。' },
  ],
  'humidity-002': [
    { term: '除湿机', kind: 'exact' },
    { term: '抽湿机', kind: 'exact' },
    { term: '回南天', kind: 'exact' },
    { term: '房间潮湿', kind: 'exact' },
    { term: '地下室除湿', kind: 'exact' },
    { term: '空调除湿', kind: 'related', note: '空调除湿覆盖小、降温明显，整屋除湿仍以除湿机为主。' },
  ],
  'humidity-003': [
    { term: '除湿袋', kind: 'exact' },
    { term: '防潮袋', kind: 'exact' },
    { term: '挂式干燥剂', kind: 'exact' },
    { term: '衣柜潮湿', kind: 'exact' },
    { term: '衣服发霉', kind: 'related', note: '除湿袋降低柜内湿度，已发霉的衣物仍需清洗处理。' },
  ],
  'humidity-004': [
    { term: '活性炭', kind: 'exact' },
    { term: '炭包', kind: 'exact' },
    { term: '除甲醛', kind: 'exact' },
    { term: '新房除味', kind: 'exact' },
    { term: '装修除味', kind: 'exact' },
    { term: '甲醛检测', kind: 'related', note: '炭包只作辅助吸附，判断是否超标仍需专业检测。' },
  ],
  'fresh-002': [
    { term: '保鲜盒', kind: 'exact' },
    { term: '饭盒', kind: 'exact' },
    { term: '微波炉饭盒', kind: 'exact' },
    { term: '密封盒', kind: 'exact' },
    { term: '带饭', kind: 'exact' },
  ],
  'fresh-003': [
    { term: '保鲜膜', kind: 'exact' },
    { term: '厨房保鲜膜', kind: 'exact' },
    { term: '微波炉保鲜膜', kind: 'exact' },
    { term: 'PE保鲜膜', kind: 'exact' },
    { term: '保鲜袋', kind: 'related', note: '袋装与膜装用途不同，装固体更适合袋。' },
  ],
  'fresh-004': [
    { term: '真空压缩袋', kind: 'exact' },
    { term: '压缩袋', kind: 'exact' },
    { term: '被子收纳', kind: 'exact' },
    { term: '搬家收纳', kind: 'exact' },
    { term: '抽气泵', kind: 'related', note: '本条免抽气，不需要另买泵。' },
  ],
  'utility-002': [
    { term: '5号电池', kind: 'exact' },
    { term: '五号电池', kind: 'exact' },
    { term: '碱性电池', kind: 'exact' },
    { term: '南孚电池', kind: 'exact' },
    { term: '充电电池', kind: 'related', note: '高耗电设备更适合充电电池，本条为一次性碱性。' },
  ],
  // v36 新增 15 件
  'cleaning-008': [
    { term: '马桶刷', kind: 'exact' },
    { term: '刷马桶', kind: 'exact' },
    { term: '一次性马桶刷', kind: 'exact' },
    { term: '马桶刷头', kind: 'exact' },
    { term: '洁厕刷', kind: 'exact' },
    { term: '洁厕液', kind: 'related', note: '洁厕液负责去污除垢，本条是刷头耗材，两者常配合使用。' },
    { term: '马桶堵塞', kind: 'related', note: '堵塞需要疏通工具，刷头只做表面清洁。' },
  ],
  'laundry-005': [
    { term: '衣物除菌液', kind: 'exact' },
    { term: '衣服除菌', kind: 'exact' },
    { term: '除菌液', kind: 'exact' },
    { term: '滴露', kind: 'exact' },
    { term: '混洗', kind: 'exact' },
    { term: '消毒液', kind: 'related', note: '消毒液成分与配比要求不同，不能按本条用量直接替代。' },
    { term: '除螨', kind: 'related', note: '除螨为品牌官方宣称，本站未实测，不能当作除螨服务替代。' },
  ],
  'fresh-005': [
    { term: '密封袋', kind: 'exact' },
    { term: '站立密封袋', kind: 'exact' },
    { term: '分装袋', kind: 'exact' },
    { term: '冰箱收纳袋', kind: 'exact' },
    { term: '食品密封袋', kind: 'exact' },
    { term: '真空袋', kind: 'related', note: '真空袋需要抽气设备，本条是自封夹链袋，不抽真空。' },
  ],
  'humidity-005': [
    { term: '防蛀片', kind: 'exact' },
    { term: '防霉片', kind: 'exact' },
    { term: '衣柜防虫', kind: 'exact' },
    { term: '防蛀', kind: 'exact' },
    { term: '樟脑丸', kind: 'related', note: '樟脑丸成分与气味不同，有婴幼儿或宠物的家庭需先看成分。' },
    { term: '除湿盒', kind: 'related', note: '本条主防蛀防霉，不负责吸湿，潮气重仍需除湿产品。' },
  ],
  'drink-005': [
    { term: '冷水壶', kind: 'exact' },
    { term: '凉水壶', kind: 'exact' },
    { term: '玻璃壶', kind: 'exact' },
    { term: '冷泡壶', kind: 'exact' },
    { term: '大容量水壶', kind: 'exact' },
    { term: '保温壶', kind: 'related', note: '本条不保温，只适合常温水与冷泡。' },
  ],
  'kitchen-004': [
    { term: '削皮刀', kind: 'exact' },
    { term: '刨皮刀', kind: 'exact' },
    { term: '削皮器', kind: 'exact' },
    { term: '刮皮刀', kind: 'exact' },
    { term: '削土豆', kind: 'exact' },
    { term: '菜刀', kind: 'related', note: '菜刀负责切配，削皮仍需专用削皮刀，效率与损耗不同。' },
  ],
  'kitchen-005': [
    { term: '厨房剪刀', kind: 'exact' },
    { term: '厨剪', kind: 'exact' },
    { term: '食物剪', kind: 'exact' },
    { term: '剪鸡骨', kind: 'exact' },
    { term: '剪刀', kind: 'related', note: '本条为可拆洗厨房剪，普通文具剪不适合接触生食。' },
  ],
  'storage-004': [
    { term: '储物袋', kind: 'exact' },
    { term: '收纳袋', kind: 'exact' },
    { term: '床下收纳', kind: 'exact' },
    { term: '换季收纳', kind: 'exact' },
    { term: '衣物收纳袋', kind: 'exact' },
    { term: '真空压缩袋', kind: 'related', note: '本条不抽真空，只做分类与防尘，省空间幅度小于压缩袋。' },
  ],
  'storage-005': [
    { term: '挂钩', kind: 'exact' },
    { term: '无痕挂钩', kind: 'exact' },
    { term: '免打孔挂钩', kind: 'exact' },
    { term: '粘钩', kind: 'exact' },
    { term: '承重挂钩', kind: 'exact' },
    { term: '钉子', kind: 'related', note: '需要上墙承重或长期固定时仍要打孔，粘钩有承重上限。' },
  ],
  'waste-002': [
    { term: '垃圾桶', kind: 'exact' },
    { term: '厨房垃圾桶', kind: 'exact' },
    { term: '壁挂垃圾桶', kind: 'exact' },
    { term: '橱柜垃圾桶', kind: 'exact' },
    { term: '免弯腰垃圾桶', kind: 'exact' },
    { term: '垃圾袋', kind: 'related', note: '本条是桶体，垃圾袋需另配，尺寸按桶口径选。' },
  ],
  'waste-003': [
    { term: '桌面垃圾桶', kind: 'exact' },
    { term: '小垃圾桶', kind: 'exact' },
    { term: '迷你垃圾桶', kind: 'exact' },
    { term: '床头垃圾桶', kind: 'exact' },
    { term: '垃圾袋', kind: 'related', note: '2L 小桶需用小号袋，普通厨房袋会大出很多。' },
  ],
  'waste-004': [
    { term: '脚踏垃圾桶', kind: 'exact' },
    { term: '带盖垃圾桶', kind: 'exact' },
    { term: '脚踩垃圾桶', kind: 'exact' },
    { term: '卫生间垃圾桶', kind: 'exact' },
    { term: '感应垃圾桶', kind: 'related', note: '感应款要充电或换电池，本条为纯机械脚踏，无电路。' },
  ],
  'utility-003': [
    { term: '剪刀', kind: 'exact' },
    { term: '家用剪刀', kind: 'exact' },
    { term: '办公剪刀', kind: 'exact' },
    { term: '剪快递', kind: 'exact' },
    { term: '剪布料', kind: 'related', note: '本条是通用家用剪，长期剪厚布建议选裁缝剪。' },
  ],
  'utility-004': [
    { term: '美工刀', kind: 'exact' },
    { term: '开箱刀', kind: 'exact' },
    { term: '裁纸刀', kind: 'exact' },
    { term: '壁纸刀', kind: 'exact' },
    { term: '拆快递', kind: 'exact' },
    { term: '剪刀', kind: 'related', note: '剪刀更适合剪软材，直线裁切与换刃仍是美工刀更方便。' },
  ],
  'utility-005': [
    { term: '工具箱', kind: 'exact' },
    { term: '五金工具', kind: 'exact' },
    { term: '家用工具套装', kind: 'exact' },
    { term: '螺丝刀套装', kind: 'exact' },
    { term: '出租屋工具', kind: 'exact' },
    { term: '电钻', kind: 'related', note: '本条不含电动工具，打孔与拧硬螺丝仍需另配电钻。' },
  ],
  // 预留扩写位：新商品按 'slug': [说法...] 追加
};

/** 零命中时推荐的相近品类（按收录数量排序后取前 3 在页面层处理） */
export const categoryFallbackNote = '没有找到直接匹配的收录商品，可以从这些分类继续浏览，或提名这件好物。';
