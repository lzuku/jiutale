/**
 * 品牌字标（wordmark）：只收 Wikimedia Commons 上标记 PD-textlogo / PD-simple 的纯文字商标。
 * 无图商品用字标替代信息面板；颜色统一由 CSS grayscale(1) 处理，原始文件保留彩色。
 * 许可与来源逐条留档见 data-collected/brandmarks-v40.md。
 */
export interface Brandmark {
  src: string;
  alt: string;
  credit: string;
  license: string;
  /** Commons 文件页，可点击核对许可 */
  source_url: string;
  /** 原始文件地址 */
  file_url: string;
  checked_at: string;
  width: number;
  height: number;
}

/** v41：同一品牌的不同条目共用一份字标与许可记录（同品牌、同文件） */
const mark3m: Brandmark = {
  src: '/images/brandmarks/3m.svg',
  alt: '3M 品牌标识',
  credit: 'Wikimedia Commons · 3M',
  license: 'PD-textlogo（纯文字商标，不受版权保护）',
  source_url: 'https://commons.wikimedia.org/wiki/File:3M_wordmark.svg',
  file_url: 'https://upload.wikimedia.org/wikipedia/commons/1/15/3M_wordmark.svg',
  checked_at: '2026-11-09',
  width: 300,
  height: 158,
};
const markIkea: Brandmark = {
  src: '/images/brandmarks/ikea.svg',
  alt: '宜家 品牌标识',
  credit: 'Wikimedia Commons · 宜家 IKEA',
  license: 'PD-textlogo（纯文字商标，不受版权保护）',
  source_url: 'https://commons.wikimedia.org/wiki/File:Ikea_logo.svg',
  file_url: 'https://upload.wikimedia.org/wikipedia/commons/c/c5/Ikea_logo.svg',
  checked_at: '2026-11-09',
  width: 100,
  height: 40,
};
const markKao: Brandmark = {
  src: '/images/brandmarks/kao.svg',
  alt: '花王 品牌标识',
  credit: 'Wikimedia Commons · 花王 Kao',
  license: 'PD-textlogo（纯文字商标，不受版权保护）',
  source_url: 'https://commons.wikimedia.org/wiki/File:Kao-corp-logo.svg',
  file_url: 'https://upload.wikimedia.org/wikipedia/commons/4/4f/Kao-corp-logo.svg',
  checked_at: '2026-11-09',
  width: 300,
  height: 85,
};
const markBrita: Brandmark = {
  src: '/images/brandmarks/brita.svg',
  alt: '碧然德 品牌标识',
  credit: 'Wikimedia Commons · 碧然德 BRITA',
  license: 'PD-textlogo（纯文字商标，不受版权保护）',
  source_url: 'https://commons.wikimedia.org/wiki/File:Brita_logo.svg',
  file_url: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Brita_logo.svg',
  checked_at: '2026-11-09',
  width: 300,
  height: 68,
};
const markDeli: Brandmark = {
  src: '/images/brandmarks/deli.png',
  alt: '得力 品牌标识',
  credit: 'Wikimedia Commons · 得力 Deli',
  license: 'PD-textlogo（纯文字商标，不受版权保护）',
  source_url: 'https://commons.wikimedia.org/wiki/File:Deli_logo_2.png',
  file_url: 'https://upload.wikimedia.org/wikipedia/commons/a/af/Deli_logo_2.png',
  checked_at: '2026-11-09',
  width: 400,
  height: 212,
};
const markKai: Brandmark = {
  src: '/images/brandmarks/kai.svg',
  alt: '贝印 品牌标识',
  credit: 'Wikimedia Commons · 贝印 KAI',
  license: 'PD-textlogo（纯文字商标，不受版权保护）',
  source_url: 'https://commons.wikimedia.org/wiki/File:Kai_Corporation_logo.svg',
  file_url: 'https://upload.wikimedia.org/wikipedia/commons/5/54/Kai_Corporation_logo.svg',
  checked_at: '2026-11-09',
  width: 64,
  height: 27,
};
const markDettol: Brandmark = {
  src: '/images/brandmarks/dettol.png',
  alt: '滴露 品牌标识',
  credit: 'Wikimedia Commons · 滴露 Dettol',
  license: 'PD-textlogo（纯文字商标，不受版权保护）',
  source_url: 'https://commons.wikimedia.org/wiki/File:Dettol_brand_wordmark.png',
  file_url: 'https://upload.wikimedia.org/wikipedia/commons/0/0a/Dettol_brand_wordmark.png',
  checked_at: '2026-11-09',
  width: 721,
  height: 224,
};
const markLion: Brandmark = {
  src: '/images/brandmarks/lion.svg',
  alt: '狮王 品牌标识',
  credit: 'Wikimedia Commons · 狮王 LION',
  license: 'PD-textlogo（纯文字商标，不受版权保护）',
  source_url: 'https://commons.wikimedia.org/wiki/File:LION_logo.svg',
  file_url: 'https://upload.wikimedia.org/wikipedia/commons/3/3d/LION_logo.svg',
  checked_at: '2026-11-09',
  width: 1000,
  height: 296,
};
const markXiaomi: Brandmark = {
  src: '/images/brandmarks/xiaomi.svg',
  alt: '小米 品牌标识',
  credit: 'Wikimedia Commons · 小米 Xiaomi',
  license: 'PD-textlogo（纯文字商标，不受版权保护）',
  source_url: 'https://commons.wikimedia.org/wiki/File:Xiaomi_New_Font_wordmark_print_version.svg',
  file_url: 'https://upload.wikimedia.org/wikipedia/commons/c/c6/Xiaomi_New_Font_wordmark_print_version.svg',
  checked_at: '2026-11-09',
  width: 3616,
  height: 581,
};
const markMuji: Brandmark = {
  src: '/images/brandmarks/muji.svg',
  alt: '无印良品 品牌标识',
  credit: 'Wikimedia Commons · 无印良品 MUJI',
  license: 'PD-textlogo（纯文字商标，不受版权保护）',
  source_url: 'https://commons.wikimedia.org/wiki/File:MUJI_logo.svg',
  file_url: 'https://upload.wikimedia.org/wikipedia/commons/6/60/MUJI_logo.svg',
  checked_at: '2026-11-09',
  width: 512,
  height: 333,
};
const markPhilips: Brandmark = {
  src: '/images/brandmarks/philips.svg',
  alt: '飞利浦 品牌标识',
  credit: 'Wikimedia Commons · 飞利浦 Philips',
  license: 'PD-textlogo（纯文字商标，不受版权保护）',
  source_url: 'https://commons.wikimedia.org/wiki/File:Philips_logo.svg',
  file_url: 'https://upload.wikimedia.org/wikipedia/commons/8/8c/Philips_logo.svg',
  checked_at: '2026-11-09',
  width: 800,
  height: 160,
};
const markSupor: Brandmark = {
  src: '/images/brandmarks/supor.png',
  alt: '苏泊尔 品牌标识',
  credit: 'Wikimedia Commons · 苏泊尔 SUPOR',
  license: 'PD-textlogo（纯文字商标，不受版权保护）',
  source_url: 'https://commons.wikimedia.org/wiki/File:Supor_logo_2.png',
  file_url: 'https://upload.wikimedia.org/wikipedia/commons/2/27/Supor_logo_2.png',
  checked_at: '2026-11-09',
  width: 682,
  height: 112,
};

const markVaseline: Brandmark = {
  src: '/images/brandmarks/vaseline.svg',
  alt: '凡士林 品牌标识',
  credit: 'Wikimedia Commons · 凡士林 Vaseline',
  license: 'PD-shape + PD-textlogo（简单几何图形与文字，不受版权保护；SVG 内含 radialGradient，显示时统一灰度）',
  source_url: 'https://commons.wikimedia.org/wiki/File:Vaseline_Logo.svg',
  file_url: 'https://upload.wikimedia.org/wikipedia/commons/5/5e/Vaseline_Logo.svg',
  checked_at: '2026-11-10',
  width: 203,
  height: 140,
};
const markMidea: Brandmark = {
  src: '/images/brandmarks/midea.svg',
  alt: '美的 品牌标识',
  credit: 'Wikimedia Commons · 美的 Midea',
  license: 'PD-shape（简单几何图形，不受版权保护）',
  source_url: 'https://commons.wikimedia.org/wiki/File:Midea.svg',
  file_url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Midea.svg',
  checked_at: '2026-11-10',
  width: 122,
  height: 47,
};
const markHaier: Brandmark = {
  src: '/images/brandmarks/haier.png',
  alt: '海尔 品牌标识',
  credit: 'Wikimedia Commons · 海尔 Haier',
  license: 'PD-textlogo（纯文字商标，不受版权保护；Commons 标注 With trademark）',
  source_url: 'https://commons.wikimedia.org/wiki/File:Logo_Haier_Air_Conditioning_(China).png',
  file_url: 'https://upload.wikimedia.org/wikipedia/commons/f/f1/Logo_Haier_Air_Conditioning_%28China%29.png',
  checked_at: '2026-11-10',
  width: 693,
  height: 376,
};

const markOpple: Brandmark = {
  src: '/images/brandmarks/opple.png',
  alt: '欧普照明 品牌标识',
  credit: 'Wikimedia Commons · 欧普照明 OPPLE',
  license: 'PD-textlogo（纯文字商标，不受版权保护；Commons 标注 With trademark）',
  source_url: 'https://commons.wikimedia.org/wiki/File:Opple_logo.png',
  file_url: 'https://upload.wikimedia.org/wikipedia/commons/Special:FilePath/Opple_logo.png',
  checked_at: '2026-11-10',
  width: 565,
  height: 353,
};

const markHeadShoulders: Brandmark = {
  src: '/images/brandmarks/head-shoulders.svg',
  alt: '海飞丝 品牌标识',
  credit: 'Wikimedia Commons · 海飞丝 Head & Shoulders',
  license: 'PD-textlogo（纯文字商标，不受版权保护；Commons 标注 Trademark）',
  source_url: 'https://commons.wikimedia.org/wiki/File:Head%26shoulders-Logo.svg',
  file_url: 'https://upload.wikimedia.org/wikipedia/commons/7/74/Head%26shoulders-Logo.svg',
  checked_at: '2026-11-12',
  width: 134,
  height: 60,
};
const markLiby: Brandmark = {
  src: '/images/brandmarks/liby.png',
  alt: '立白 品牌标识',
  credit: 'Wikimedia Commons · 立白 Liby',
  license: 'PD-textlogo（纯文字商标，不受版权保护；Commons 同时标注 CC0）',
  source_url: 'https://commons.wikimedia.org/wiki/File:Liby_logo.png',
  file_url: 'https://upload.wikimedia.org/wikipedia/commons/e/ed/Liby_logo.png',
  checked_at: '2026-11-12',
  width: 91,
  height: 61,
};

export const brandmarks: Record<string, Brandmark> = {
  '3m-earplugs': {
    src: '/images/brandmarks/3m.svg',
    alt: '3M 品牌标识',
    credit: 'Wikimedia Commons · 3M',
    license: 'PD-textlogo（纯文字商标，不受版权保护）',
    source_url: 'https://commons.wikimedia.org/wiki/File:3M_wordmark.svg',
    file_url: 'https://upload.wikimedia.org/wikipedia/commons/1/15/3M_wordmark.svg',
    checked_at: '2026-11-09',
    width: 300,
    height: 158,
  },
  'ikea-drawer-divider': {
    src: '/images/brandmarks/ikea.svg',
    alt: '宜家 品牌标识',
    credit: 'Wikimedia Commons · 宜家 IKEA',
    license: 'PD-textlogo（纯文字商标，不受版权保护）',
    source_url: 'https://commons.wikimedia.org/wiki/File:Ikea_logo.svg',
    file_url: 'https://upload.wikimedia.org/wikipedia/commons/c/c5/Ikea_logo.svg',
    checked_at: '2026-11-09',
    width: 100,
    height: 40,
  },
  'kao-bath-cleaner': {
    src: '/images/brandmarks/kao.svg',
    alt: '花王 品牌标识',
    credit: 'Wikimedia Commons · 花王 Kao',
    license: 'PD-textlogo（纯文字商标，不受版权保护）',
    source_url: 'https://commons.wikimedia.org/wiki/File:Kao-corp-logo.svg',
    file_url: 'https://upload.wikimedia.org/wikipedia/commons/4/4f/Kao-corp-logo.svg',
    checked_at: '2026-11-09',
    width: 300,
    height: 85,
  },
  'freezer-bags': {
    src: '/images/brandmarks/ziploc.svg',
    alt: 'Ziploc 密保诺 品牌标识',
    credit: 'Wikimedia Commons · Ziploc',
    license: 'PD-textlogo（纯文字商标，不受版权保护）',
    source_url: 'https://commons.wikimedia.org/wiki/File:Ziploc_logo.svg',
    file_url: 'https://upload.wikimedia.org/wikipedia/commons/f/fd/Ziploc_logo.svg',
    checked_at: '2026-11-09',
    width: 380,
    height: 192,
  },
  'drink-001': {
    src: '/images/brandmarks/brita.svg',
    alt: '碧然德 品牌标识',
    credit: 'Wikimedia Commons · 碧然德 BRITA',
    license: 'PD-textlogo（纯文字商标，不受版权保护）',
    source_url: 'https://commons.wikimedia.org/wiki/File:Brita_logo.svg',
    file_url: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Brita_logo.svg',
    checked_at: '2026-11-09',
    width: 300,
    height: 68,
  },
  'thermos-500': {
    src: '/images/brandmarks/thermos.svg',
    alt: '膳魔师 品牌标识',
    credit: 'Wikimedia Commons · 膳魔师 THERMOS',
    license: 'PD-textlogo（纯文字商标，不受版权保护）',
    source_url: 'https://commons.wikimedia.org/wiki/File:Thermos_logo.svg',
    file_url: 'https://upload.wikimedia.org/wikipedia/commons/f/f3/Thermos_logo.svg',
    checked_at: '2026-11-09',
    width: 512,
    height: 149,
  },
  'gel-pen': {
    src: '/images/brandmarks/mg.png',
    alt: '晨光 品牌标识',
    credit: 'Wikimedia Commons · 晨光文具 M&G',
    license: 'PD-textlogo（纯文字商标，不受版权保护）',
    source_url: 'https://commons.wikimedia.org/wiki/File:M%26GStationeryLogo.jpg',
    file_url: 'https://upload.wikimedia.org/wikipedia/commons/6/6d/M%26GStationeryLogo.jpg',
    checked_at: '2026-11-09',
    width: 167,
    height: 97,
  },
  'utility-001': {
    src: '/images/brandmarks/deli.png',
    alt: '得力 品牌标识',
    credit: 'Wikimedia Commons · 得力 Deli',
    license: 'PD-textlogo（纯文字商标，不受版权保护）',
    source_url: 'https://commons.wikimedia.org/wiki/File:Deli_logo_2.png',
    file_url: 'https://upload.wikimedia.org/wikipedia/commons/a/af/Deli_logo_2.png',
    checked_at: '2026-11-09',
    width: 400,
    height: 212,
  },

  /* v41：同品牌其它条目 */
  '3m-scrub-sponge': mark3m,
  'storage-005': mark3m,
  tape: mark3m,
  'electrostatic-mop': mark3m,
  'drink-004': markIkea,
  'ikea-korken-jar': markIkea,
  'laundry-002': markIkea,
  'storage-004': markIkea,
  'bathroom-foam': markKao,
  'drink-002': markBrita,
  'utility-003': markDeli,
  'utility-004': markDeli,
  'utility-005': markDeli,

  /* v41：新增品牌字标 */
  'kitchen-004': markKai,
  'kitchen-005': markKai,
  'nail-clipper': markKai,
  'laundry-005': markDettol,
  'lion-toothbrush': markLion,
  'mijia-humidifier': markXiaomi,
  'muji-laundry-net': markMuji,
  'philips-garment-steamer': markPhilips,
  'supor-stockpot': markSupor,
  'supor-wok': markSupor,

  /* v42：复核后新增（PD-shape / PD-textlogo） */
  'lip-balm': markVaseline,
  'drink-003': markMidea,
  'midea-rice-cooker': markMidea,
  'midea-air-fryer': markMidea,

  /* v43：补完剩余品牌（同品牌复用 / 新采用） */
  'kao-steam-eye-mask': markKao,
  'major-appliance-001': markHaier,
  'lighting-001': markOpple,
  'lighting-002': markOpple,

  /* v44/v45：扩品与交互轮补入 */
  'personal-009': markHeadShoulders,
  'kitchen-009': markLiby,
  'major-appliance-003': markXiaomi,
};
