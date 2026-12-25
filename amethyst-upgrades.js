// JELTA — 100 Detailed Original Amethyst Egg Upgrades for «Аметистовый витраж»
// Zero overlap with Bronze models: Stained Glass, Epoxy Resin, Jelly/Candy, Geodes, Murano Glass, Kintsugi, Plasma, Frosted Crystal, Cosmic Prisms — ALL in Egg silhouette!
// Exact weighted probabilities summing to 100.00%, Base EV = 21 205.80 🥚, Total EV (with Black ×3 & Monochrome +25%) = 22 372.12 🥚
// Upgrade cost: 1 «Аметистовый витраж» (12 500 🥚) + 10 000 🥚 = 22 500 🥚 (99.43% Gross RTP / 98.44% Net RTP after 1% Bank fee)
(function () {
  const UPGRADE_COST = 10000;
  const BASE_NFT_ID = 'amethyst_glass';
  let svgUidCounter = 0;

  const PALETTES = {
    classic:  { hi: '#F3E8FF', mid: '#9333EA', dark: '#3B0764', rim: '#E9D5FF', acc: '#C084FC', sec: '#38BDF8', lead: '#1E0836' },
    lavender: { hi: '#FAF5FF', mid: '#A78BFA', dark: '#4C1D95', rim: '#EDE9FE', acc: '#DDD6FE', sec: '#F9A8D4', lead: '#2E1065' },
    royal:    { hi: '#E9D5FF', mid: '#7E22CE', dark: '#240548', rim: '#FDE047', acc: '#A855F7', sec: '#F59E0B', lead: '#1A0433' },
    orchid:   { hi: '#FCE7F3', mid: '#C026D3', dark: '#581C87', rim: '#FBCFE8', acc: '#F472B6', sec: '#FDE047', lead: '#3B0764' },
    plum:     { hi: '#F5D0FE', mid: '#86198F', dark: '#2E0638', rim: '#F0ABFC', acc: '#E879F9', sec: '#FB7185', lead: '#1F0426' },
    indigo:   { hi: '#E0E7FF', mid: '#4F46E5', dark: '#1E1B4B', rim: '#C7D2FE', acc: '#818CF8', sec: '#38BDF8', lead: '#110E30' },
    smoky:    { hi: '#E5DCF0', mid: '#6B4C8A', dark: '#1C1326', rim: '#D4C5E8', acc: '#A78BFA', sec: '#FDE68A', lead: '#0F0A14' },
    stained:  { hi: '#FEF08A', mid: '#9333EA', dark: '#2E1065', rim: '#FDE047', acc: '#F472B6', sec: '#22D3EE', lead: '#140821' },
    astral:   { hi: '#E0F2FE', mid: '#7C3AED', dark: '#140B33', rim: '#BAE6FD', acc: '#38BDF8', sec: '#F472B6', lead: '#09061C' },
    imperial: { hi: '#FEF9C3', mid: '#7E22CE', dark: '#1E0538', rim: '#FDE047', acc: '#F5C518', sec: '#E879F9', lead: '#150326' }
  };

  const AMETHYST_MONOCHROME_MAP = {
    am_classic:  ['bg_23', 'bg_24', 'bg_25', 'bg_26', 'bg_27', 'bg_28', 'bg_29'],
    am_lavender: ['bg_02', 'bg_03', 'bg_23', 'bg_24', 'bg_25', 'bg_26', 'bg_27', 'bg_28', 'bg_29'],
    am_royal:    ['bg_23', 'bg_24', 'bg_25', 'bg_26', 'bg_27', 'bg_28', 'bg_29', 'bg_30'],
    am_orchid:   ['bg_20', 'bg_21', 'bg_22', 'bg_23', 'bg_24', 'bg_25', 'bg_26', 'bg_27'],
    am_plum:     ['bg_19', 'bg_20', 'bg_21', 'bg_22', 'bg_23', 'bg_24', 'bg_25', 'bg_26', 'bg_27', 'bg_28'],
    am_indigo:   ['bg_24', 'bg_25', 'bg_26', 'bg_28', 'bg_29', 'bg_30', 'bg_31', 'bg_32', 'bg_33'],
    am_smoky:    ['bg_03', 'bg_04', 'bg_05', 'bg_06', 'bg_07', 'bg_24', 'bg_25', 'bg_26', 'bg_27', 'bg_28', 'bg_29', 'bg_50'],
    am_stained:  ['bg_23', 'bg_24', 'bg_25', 'bg_26', 'bg_27', 'bg_28', 'bg_29', 'bg_30'],
    am_astral:   ['bg_24', 'bg_25', 'bg_26', 'bg_28', 'bg_29', 'bg_30', 'bg_31', 'bg_32', 'bg_33', 'bg_34', 'bg_50'],
    am_imperial: ['bg_23', 'bg_24', 'bg_25', 'bg_26', 'bg_27', 'bg_28', 'bg_29', 'bg_30', 'bg_50']
  };

  if (window.CasinoNftBackdrops && window.CasinoNftBackdrops.PALETTE_MONOCHROME_MAP) {
    Object.assign(window.CasinoNftBackdrops.PALETTE_MONOCHROME_MAP, AMETHYST_MONOCHROME_MAP);
  }

  // 100 COMPLETELY ORIGINAL AMETHYST / GLASS / RESIN / JELLY / CRYSTAL EGG MODELS (ZERO OVERLAP WITH BRONZE!)
  // [num, name, chancePct, chanceNum, price, tier, paletteKey, materialType, detailKey, accentCol]
  const RAW_MODELS = [
    // Tier 1: 2.1% (20 models = 42.0%) | 1 600 .. 2 740 (step 60)
    [1,  "Виноградное желе",          "2.1%", 2.1,  1600, 1, "plum",     "jelly",   "grape_bubbles",  "#F0ABFC"],
    [2,  "Сахарный леденец",          "2.1%", 2.1,  1660, 1, "orchid",   "jelly",   "sugar_crust",    "#FFFFFF"],
    [3,  "Ежевичный мармелад",        "2.1%", 2.1,  1720, 1, "plum",     "jelly",   "berry_seeds",    "#FB7185"],
    [4,  "Смола с одуванчиком",       "2.1%", 2.1,  1780, 1, "lavender", "resin",   "dandelion",      "#FFFFFF"],
    [5,  "Стеклянный витражик",       "2.1%", 2.1,  1840, 1, "stained",  "stained", "tiffany_grid",   "#FDE047"],
    [6,  "Сиреневый ледок",           "2.1%", 2.1,  1900, 1, "lavender", "frost",   "ice_cracks",     "#E0F2FE"],
    [7,  "Кварцевая долька",          "2.1%", 2.1,  1960, 1, "classic",  "facet",   "emerald_cut",    "#F5D0FE"],
    [8,  "Муранская завитушка",       "2.1%", 2.1,  2020, 1, "orchid",   "murano",  "ribbon_swirl",   "#F9A8D4"],
    [9,  "Черничный сироп",           "2.1%", 2.1,  2080, 1, "indigo",   "jelly",   "glaze_drip",     "#E0E7FF"],
    [10, "Смола с золотой фольгой",   "2.1%", 2.1,  2140, 1, "royal",    "resin",   "gold_flakes",    "#FDE047"],
    [11, "Срез аметист-агата",        "2.1%", 2.1,  2200, 1, "smoky",    "geode",   "agate_rings",    "#DDD6FE"],
    [12, "Фиалковый кисель",          "2.1%", 2.1,  2260, 1, "classic",  "jelly",   "boba_pearls",    "#3B0764"],
    [13, "Мозаика-чешуя",             "2.1%", 2.1,  2320, 1, "stained",  "stained", "fish_scales",    "#38BDF8"],
    [14, "Смола с листом папоротника","2.1%", 2.1,  2380, 1, "smoky",    "resin",   "fern_leaf",      "#6EE7B7"],
    [15, "Лавандовый щербет",         "2.1%", 2.1,  2440, 1, "lavender", "frost",   "frost_swirl",    "#FFFFFF"],
    [16, "Сливовая карамель",         "2.1%", 2.1,  2500, 1, "plum",     "murano",  "candy_stripes",  "#FDE68A"],
    [17, "Кристальный кубик-лёд",     "2.1%", 2.1,  2560, 1, "astral",   "frost",   "ice_cubes",      "#BAE6FD"],
    [18, "Трещинки кинцуги",          "2.1%", 2.1,  2620, 1, "smoky",    "kintsugi","gold_veins",     "#FDE047"],
    [19, "Витражный калейдоскоп",     "2.1%", 2.1,  2680, 1, "stained",  "stained", "kaleidoscope",   "#F472B6"],
    [20, "Искра плазмы",              "2.1%", 2.1,  2740, 1, "astral",   "plasma",  "mini_spark",     "#38BDF8"],

    // Tier 2: 1.5% (15 models = 22.5%) | 3 200 .. 5 720 (step 180)
    [21, "Смола с лепестками сакуры", "1.5%", 1.5,  3200, 2, "orchid",   "resin",   "sakura_petals",  "#FBCFE8"],
    [22, "Аметистовый мармелад-долька","1.5%",1.5,  3380, 2, "plum",     "jelly",   "citrus_jelly",   "#F5D0FE"],
    [23, "Венецианское стекло",       "1.5%", 1.5,  3560, 2, "stained",  "murano",  "venetian_wave",  "#38BDF8"],
    [24, "Смола с лесным мхом",       "1.5%", 1.5,  3740, 2, "smoky",    "resin",   "moss_terrarium", "#4ADE80"],
    [25, "Жеода с зубцами",           "1.5%", 1.5,  3920, 2, "classic",  "geode",   "crystal_mouth",  "#FFFFFF"],
    [26, "Неоновый пудинг",           "1.5%", 1.5,  4100, 2, "orchid",   "jelly",   "neon_pudding",   "#FDE047"],
    [27, "Витражная паутина",         "1.5%", 1.5,  4280, 2, "indigo",   "stained", "glass_web",      "#C7D2FE"],
    [28, "Смола со светлячками",      "1.5%", 1.5,  4460, 2, "indigo",   "resin",   "fireflies",      "#FDE047"],
    [29, "Огранка «Принцесса»",       "1.5%", 1.5,  4640, 2, "lavender", "facet",   "princess_cut",   "#FFFFFF"],
    [30, "Аметистовый поп-лёд",       "1.5%", 1.5,  4820, 2, "astral",   "frost",   "crystal_frost",  "#38BDF8"],
    [31, "Кинцуги-раскол",            "1.5%", 1.5,  5000, 2, "royal",    "kintsugi","split_gold",     "#FDE047"],
    [32, "Муранский вихрь",           "1.5%", 1.5,  5180, 2, "plum",     "murano",  "galaxy_swirl",   "#F472B6"],
    [33, "Смола с грибочками",        "1.5%", 1.5,  5360, 2, "classic",  "resin",   "glow_shrooms",   "#38BDF8"],
    [34, "Желейная глазурь",          "1.5%", 1.5,  5540, 2, "orchid",   "jelly",   "berry_glaze",    "#FFFFFF"],
    [35, "Витражные соты",            "1.5%", 1.5,  5720, 2, "stained",  "stained", "honeycomb",      "#FDE047"],

    // Tier 3: 1.0% (15 models = 15.0%) | 6 400 .. 11 300 (step 350)
    [36, "Смола с медузой",           "1.0%", 1.0,  6400, 3, "astral",   "resin",   "resin_jellyfish","#38BDF8"],
    [37, "Витражная стрекоза",        "1.0%", 1.0,  6750, 3, "stained",  "stained", "dragonfly_glass","#22D3EE"],
    [38, "Желейный аксолотль",        "1.0%", 1.0,  7100, 3, "orchid",   "jelly",   "axolotl_jelly",  "#F9A8D4"],
    [39, "Смола с карпом кои",        "1.0%", 1.0,  7450, 3, "indigo",   "resin",   "koi_pond",       "#FB923C"],
    [40, "Кристальный мотылёк",       "1.0%", 1.0,  7800, 3, "lavender", "facet",   "luna_moth",      "#BAE6FD"],
    [41, "Стеклянный фламинго",       "1.0%", 1.0,  8150, 3, "orchid",   "murano",  "flamingo_glass", "#F472B6"],
    [42, "Смола с колибри",           "1.0%", 1.0,  8500, 3, "astral",   "resin",   "hummingbird",    "#34D399"],
    [43, "Аметистовый морской конёк", "1.0%", 1.0,  8850, 3, "indigo",   "facet",   "seahorse_gem",   "#38BDF8"],
    [44, "Витражный хамелеон",        "1.0%", 1.0,  9200, 3, "stained",  "stained", "chameleon_tail", "#4ADE80"],
    [45, "Ледяная лисичка-дух",       "1.0%", 1.0,  9550, 3, "lavender", "frost",   "kitsune_tails",  "#FFFFFF"],
    [46, "Желейный скат",             "1.0%", 1.0,  9900, 3, "astral",   "jelly",   "manta_ray",      "#BAE6FD"],
    [47, "Кристальный богомол",       "1.0%", 1.0, 10250, 3, "classic",  "facet",   "mantis_gem",     "#A7F3D0"],
    [48, "Муранский лебедь",          "1.0%", 1.0, 10600, 3, "lavender", "murano",  "swan_neck",      "#FFFFFF"],
    [49, "Смола со светящимся китом", "1.0%", 1.0, 10950, 3, "indigo",   "resin",   "star_whale",     "#38BDF8"],
    [50, "Витражная пантера",         "1.0%", 1.0, 11300, 3, "plum",     "kintsugi","panther_eyes",   "#FDE047"],

    // Tier 4: 0.7% (14 models = 9.8%) | 13 000 .. 28 600 (step 1 200)
    [51, "Смола с бонсаем",           "0.7%", 0.7, 13000, 4, "orchid",   "resin",   "bonsai_tree",    "#F9A8D4"],
    [52, "Плазменная лампа Теслы",    "0.7%", 0.7, 14200, 4, "astral",   "plasma",  "tesla_arcs",     "#38BDF8"],
    [53, "Витражная роза Готики",     "0.7%", 0.7, 15400, 4, "stained",  "stained", "gothic_rose",    "#FDE047"],
    [54, "Смола с тонущим кораблём",  "0.7%", 0.7, 16600, 4, "indigo",   "resin",   "bottle_ship",    "#BAE6FD"],
    [55, "Друза «Сердце пещеры»",     "0.7%", 0.7, 17800, 4, "classic",  "geode",   "heart_geode",    "#F472B6"],
    [56, "Оригами из хрусталя",       "0.7%", 0.7, 19000, 4, "lavender", "facet",   "origami_crane",  "#FFFFFF"],
    [57, "Желейная лава-лампа",       "0.7%", 0.7, 20200, 4, "orchid",   "jelly",   "lava_lamp",      "#FDE047"],
    [58, "Смола с хрустальным лотосом","0.7%",0.7, 21400, 4, "lavender", "resin",   "lotus_resin",    "#FBCFE8"],
    [59, "Кинцуги-луна",              "0.7%", 0.7, 22600, 4, "smoky",    "kintsugi","crescent_gold",  "#FDE047"],
    [60, "Призма радужного луча",     "0.7%", 0.7, 23800, 4, "astral",   "facet",   "rainbow_prism",  "#FFFFFF"],
    [61, "Муранский коралл",          "0.7%", 0.7, 25000, 4, "plum",     "murano",  "coral_branch",   "#FB7185"],
    [62, "Морозный ловец снов",       "0.7%", 0.7, 26200, 4, "lavender", "frost",   "frost_catcher",  "#BAE6FD"],
    [63, "Смола с кубиком D20",       "0.7%", 0.7, 27400, 4, "royal",    "resin",   "d20_crystal",    "#FDE047"],
    [64, "Витражный сад Тиффани",     "0.7%", 0.7, 28600, 4, "stained",  "stained", "tiffany_iris",   "#4ADE80"],

    // Tier 5: 0.5% (11 models = 5.5%) | 33 000 .. 73 000 (step 4 000)
    [65, "Аметистовый висмут",        "0.5%", 0.5, 33000, 5, "stained",  "facet",   "bismuth_steps",  "#22D3EE"],
    [66, "Смола с грозовым облаком",  "0.5%", 0.5, 37000, 5, "indigo",   "resin",   "storm_cloud",    "#FDE047"],
    [67, "Плазменный кристалл-ядро",  "0.5%", 0.5, 41000, 5, "astral",   "plasma",  "plasma_core",    "#F472B6"],
    [68, "Хрустальная люстра-капля",  "0.5%", 0.5, 45000, 5, "imperial", "facet",   "crystal_drop",   "#FDE047"],
    [69, "Смола с ледяной горой",     "0.5%", 0.5, 49000, 5, "astral",   "resin",   "aurora_peak",    "#34D399"],
    [70, "Разбитая жеода-магнит",     "0.5%", 0.5, 53000, 5, "classic",  "geode",   "floating_shards","#FDE047"],
    [71, "Жидкий аметист в стекле",   "0.5%", 0.5, 57000, 5, "plum",     "jelly",   "mercury_wave",   "#E879F9"],
    [72, "Витражный павлиний хвост",  "0.5%", 0.5, 61000, 5, "stained",  "stained", "peacock_glass",  "#22D3EE"],
    [73, "Смола с мини-галактикой",   "0.5%", 0.5, 65000, 5, "indigo",   "cosmic",  "spiral_galaxy",  "#FDE047"],
    [74, "Кинцуги-калейдоскоп",       "0.5%", 0.5, 69000, 5, "royal",    "kintsugi","kintsugi_star",  "#FDE047"],
    [75, "Хрустальный единорог-рог",  "0.5%", 0.5, 73000, 5, "lavender", "frost",   "unicorn_spiral", "#F9A8D4"],

    // Tier 6: 0.3% (9 models = 2.7%) | 82 000 .. 138 000 (step 7 000)
    [76, "Кристальный сад-террариум", "0.3%", 0.3, 82000, 6, "classic",  "resin",   "crystal_garden", "#6EE7B7"],
    [77, "Плазменная корона-дуга",    "0.3%", 0.3, 89000, 6, "astral",   "plasma",  "plasma_crown",   "#38BDF8"],
    [78, "Аметистовый квазар",        "0.3%", 0.3, 96000, 6, "cosmic",   "cosmic",  "quasar_jet",     "#FDE047"],
    [79, "Витражный замок в облаках", "0.3%", 0.3,103000, 6, "stained",  "stained", "cloud_citadel",  "#FDE047"],
    [80, "Жеода «Королевский разлом»","0.3%", 0.3,110000, 6, "royal",    "geode",   "royal_rift",     "#FDE047"],
    [81, "Смола с полярным сиянием",  "0.3%", 0.3,117000, 6, "astral",   "resin",   "northern_lights","#34D399"],
    [82, "Муранский феникс-перо",     "0.3%", 0.3,124000, 6, "orchid",   "murano",  "phoenix_plume",  "#FDE047"],
    [83, "Ледяной витраж-снежинка",   "0.3%", 0.3,131000, 6, "lavender", "frost",   "grand_snowflake","#FFFFFF"],
    [84, "Кинцуги «Золотой разлом»",  "0.3%", 0.3,138000, 6, "imperial", "kintsugi","golden_fissure", "#FDE047"],

    // Tier 7: 0.2% (7 models = 1.4%) | 160 000 .. 310 000 (step 25 000)
    [85, "Астральный Сатурн в смоле", "0.2%", 0.2,160000, 7, "indigo",   "cosmic",  "saturn_resin",   "#FDE047"],
    [86, "Кристальная арфа света",    "0.2%", 0.2,185000, 7, "imperial", "facet",   "light_harp",     "#FDE047"],
    [87, "Плазменный портал Бездны",  "0.2%", 0.2,210000, 7, "astral",   "plasma",  "void_portal",    "#E879F9"],
    [88, "Витражный дворец Нотр-Дам", "0.2%", 0.2,235000, 7, "stained",  "stained", "notre_dame",     "#FDE047"],
    [89, "Желейная туманность",       "0.2%", 0.2,260000, 7, "orchid",   "jelly",   "nebula_jelly",   "#38BDF8"],
    [90, "Кристальный калейдо-лотос", "0.2%", 0.2,285000, 7, "royal",    "facet",   "kaleido_lotus",  "#F9A8D4"],
    [91, "Муранская комета",          "0.2%", 0.2,310000, 7, "astral",   "murano",  "comet_trail",    "#FDE047"],

    // Tier 8: 0.15% (5 models = 0.75%) | 360 000 .. 600 000 (step 60 000)
    [92, "Чёрная дыра в смоле",       "0.15%",0.15,360000, 8, "cosmic",   "cosmic",  "black_hole",     "#F59E0B"],
    [93, "Хрустальный Серафим-свет",  "0.15%",0.15,420000, 8, "lavender", "frost",   "seraph_wings",   "#FFFFFF"],
    [94, "Императорская жеода-корона","0.15%",0.15,480000, 8, "imperial", "geode",   "imperial_geode", "#FDE047"],
    [95, "Живая плазма галактики",    "0.15%",0.15,540000, 8, "astral",   "plasma",  "galaxy_plasma",  "#38BDF8"],
    [96, "Золотой витраж Вечности",   "0.15%",0.15,600000, 8, "stained",  "stained", "eternity_glass", "#FDE047"],

    // Tier 9: 0.1% (3 models = 0.30%) | 750 000 .. 950 000
    [97, "Осколок Сверхновой",        "0.1%", 0.1, 750000, 9, "cosmic",   "cosmic",  "supernova_egg",  "#FDE047"],
    [98, "Кристальный Хроно-призма",  "0.1%", 0.1, 850000, 9, "imperial", "facet",   "chrono_prism",   "#38BDF8"],
    [99, "Сердце Туманности Ориона",  "0.1%", 0.1, 950000, 9, "astral",   "resin",   "orion_heart",    "#F472B6"],

    // Tier 10: 0.05% (1 model = 0.05%) | 1 200 000 (×3 = 3 600 000 on Black!)
    [100,"Абсолютный Витраж Мироздания","0.05%",0.05,1200000,10,"imperial","stained","grand_universe", "#FDE047"]
  ];

  // Classic crisp egg path (every model is unmistakably egg-shaped!)
  const EGG_D = 'M60,14 C83,14 95,43 95,69 C95,93 80,107 60,107 C40,107 25,93 25,69 C25,43 37,14 60,14 Z';

  function sparkle(x, y, r, col = '#FFFFFF') {
    return `<path d="M${x},${y - r} L${x + r * 0.25},${y - r * 0.25} L${x + r},${y} L${x + r * 0.25},${y + r * 0.25} L${x},${y + r} L${x - r * 0.25},${y + r * 0.25} L${x - r},${y} L${x - r * 0.25},${y - r * 0.25} Z" fill="${col}" opacity="0.92"/>`;
  }

  function crystalTooth(x, y, w, h, ang, fill1, fill2, rim) {
    return `<g transform="translate(${x},${y}) rotate(${ang})">
      <polygon points="0,${-h} ${w},${-h * 0.24} ${w * 0.72},0 ${-w * 0.72},0 ${-w},${-h * 0.24}" fill="${fill1}" stroke="${rim}" stroke-width="1" stroke-linejoin="round"/>
      <polygon points="0,${-h} ${w * 0.15},${-h * 0.24} ${-w * 0.72},0 ${-w},${-h * 0.24}" fill="${fill2}" opacity="0.65"/>
    </g>`;
  }

  // 10 DISTINCT MATERIAL SHELLS (Stained Glass / Resin / Jelly / Geode / Faceted / Murano / Kintsugi / Plasma / Frost / Cosmic)
  function renderMaterialShell(mat, uid, p, acc) {
    switch (mat) {
      case 'stained':
        // Tiffany multi-pane stained glass egg with rich jewel-tone panes & lead cames
        return `
          <path d="${EGG_D}" fill="url(#${uid}_bg)"/>
          <g clip-path="url(#${uid}_clip)">
            <polygon points="60,14 95,42 60,52 25,42" fill="${p.hi}" opacity="0.35"/>
            <polygon points="25,42 60,52 46,84 22,74" fill="${p.sec}" opacity="0.48"/>
            <polygon points="95,42 98,74 74,84 60,52" fill="${acc}" opacity="0.45"/>
            <polygon points="46,84 60,52 74,84 60,108" fill="${p.mid}" opacity="0.65"/>
            <polygon points="22,74 46,84 60,108 24,106" fill="${p.dark}" opacity="0.7"/>
            <polygon points="98,74 74,84 60,108 96,106" fill="${p.dark}" opacity="0.55"/>
            <g stroke="${p.lead}" stroke-width="2.1" fill="none">
              <path d="M60,14 L60,108 M25,42 L60,52 L95,42 M22,74 L46,84 L60,52 L74,84 L98,74 M46,84 L60,108 L74,84"/>
            </g>
            <g stroke="${p.rim}" stroke-width="0.65" opacity="0.45" fill="none">
              <path d="M26,43 L60,53 L94,43 M47,84 L60,53 L73,84"/>
            </g>
          </g>`;

      case 'resin':
        // Crystal-clear thick epoxy resin egg: transparent glass wall, internal depth, floating micro-bubbles
        return `
          <path d="${EGG_D}" fill="url(#${uid}_bg)" opacity="0.78"/>
          <g clip-path="url(#${uid}_clip)">
            <ellipse cx="60" cy="72" rx="34" ry="38" fill="${p.dark}" opacity="0.32"/>
            <path d="M31,68 C31,42 44,21 60,21 C76,21 89,42 89,68 C89,88 76,100 60,100 C44,100 31,88 31,68 Z" fill="none" stroke="#FFFFFF" stroke-width="3.2" opacity="0.22"/>
            <circle cx="38" cy="48" r="2.2" fill="#FFF" opacity="0.55"/>
            <circle cx="80" cy="42" r="1.6" fill="#FFF" opacity="0.5"/>
            <circle cx="42" cy="86" r="1.8" fill="#FFF" opacity="0.45"/>
            <circle cx="77" cy="82" r="2.5" fill="#FFF" opacity="0.4"/>
            <circle cx="68" cy="30" r="1.4" fill="#FFF" opacity="0.6"/>
          </g>`;

      case 'jelly':
        // Glossy bouncy translucent jelly / gummy / berry jam egg with wet specular shine & subsurface glow
        return `
          <path d="${EGG_D}" fill="url(#${uid}_bg)"/>
          <g clip-path="url(#${uid}_clip)">
            <ellipse cx="60" cy="84" rx="32" ry="22" fill="${acc}" opacity="0.42"/>
            <ellipse cx="60" cy="96" rx="26" ry="11" fill="#FFFFFF" opacity="0.22"/>
            <path d="M33,44 C37,26 48,18 60,18 C72,18 82,25 86,39 C78,30 68,26 56,28 C44,30 37,37 33,44 Z" fill="#FFFFFF" opacity="0.48"/>
            <ellipse cx="43" cy="38" rx="6.5" ry="15" transform="rotate(-18 43 38)" fill="#FFFFFF" opacity="0.62"/>
            <ellipse cx="78" cy="76" rx="4" ry="10" transform="rotate(14 78 76)" fill="#FFFFFF" opacity="0.34"/>
          </g>`;

      case 'geode':
        // Raw stone/agate outer crust egg cracked open to reveal a deep sparkling crystal cavity
        return `
          <path d="${EGG_D}" fill="#23192E"/>
          <g clip-path="url(#${uid}_clip)">
            <path d="M60,19 C79,19 90,44 90,69 C90,90 77,102 60,102 C43,102 30,90 30,69 C30,44 41,19 60,19 Z" fill="none" stroke="${p.hi}" stroke-width="4" opacity="0.55"/>
            <path d="M60,24 C76,24 85,46 85,69 C85,87 74,97 60,97 C46,97 35,87 35,69 C35,46 44,24 60,24 Z" fill="url(#${uid}_bg)" stroke="${acc}" stroke-width="2.2"/>
            <ellipse cx="60" cy="66" rx="20" ry="27" fill="#120422" opacity="0.78"/>
          </g>`;

      case 'facet':
        // Jewelry diamond-cut faceted gemstone egg with sharp polygonal light planes
        return `
          <path d="${EGG_D}" fill="url(#${uid}_bg)"/>
          <g clip-path="url(#${uid}_clip)">
            <polygon points="60,14 78,36 60,52 42,36" fill="#FFFFFF" opacity="0.32"/>
            <polygon points="42,36 60,52 38,76 24,58" fill="${p.hi}" opacity="0.22"/>
            <polygon points="78,36 96,58 82,76 60,52" fill="${p.dark}" opacity="0.32"/>
            <polygon points="60,52 82,76 60,106 38,76" fill="${acc}" opacity="0.28"/>
            <polygon points="38,76 60,106 26,96" fill="${p.dark}" opacity="0.48"/>
            <polygon points="82,76 94,96 60,106" fill="${p.dark}" opacity="0.55"/>
            <g stroke="#FFFFFF" stroke-width="1" opacity="0.45" fill="none">
              <polygon points="60,14 78,36 60,52 42,36"/>
              <polygon points="60,52 82,76 60,106 38,76"/>
              <line x1="42" y1="36" x2="24" y2="58"/><line x1="78" y1="36" x2="96" y2="58"/>
              <line x1="24" y1="58" x2="38" y2="76"/><line x1="96" y1="58" x2="82" y2="76"/>
            </g>
          </g>`;

      case 'murano':
        // Blown Venetian Murano glass egg with silky swirling colored glass ribbons inside clear shell
        return `
          <path d="${EGG_D}" fill="url(#${uid}_bg)"/>
          <g clip-path="url(#${uid}_clip)">
            <path d="M18,36 Q48,22 66,52 T104,76" fill="none" stroke="${p.hi}" stroke-width="10" opacity="0.45" stroke-linecap="round"/>
            <path d="M16,58 Q46,42 64,74 T106,94" fill="none" stroke="${acc}" stroke-width="8" opacity="0.58" stroke-linecap="round"/>
            <path d="M22,82 Q52,66 72,94 T104,54" fill="none" stroke="${p.sec}" stroke-width="6" opacity="0.5" stroke-linecap="round"/>
            <path d="M18,36 Q48,22 66,52 T104,76" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.55"/>
          </g>`;

      case 'kintsugi':
        // Dark smoked amethyst repaired with gleaming liquid-gold kintsugi cracks
        return `
          <path d="${EGG_D}" fill="url(#${uid}_bg)"/>
          <g clip-path="url(#${uid}_clip)">
            <path d="M60,14 L52,38 L67,56 L46,78 L58,108" fill="none" stroke="#F59E0B" stroke-width="3.6" stroke-linejoin="round"/>
            <path d="M60,14 L52,38 L67,56 L46,78 L58,108" fill="none" stroke="#FEF08A" stroke-width="1.6" stroke-linejoin="round"/>
            <path d="M52,38 L26,48 M67,56 L94,48 M46,78 L26,84 M67,56 L86,88" fill="none" stroke="#FDE047" stroke-width="2.1" stroke-linejoin="round"/>
          </g>`;

      case 'plasma':
        // Dark vacuum glass sphere-egg with glowing plasma core & branching electric arcs
        return `
          <path d="${EGG_D}" fill="#0B061A"/>
          <g clip-path="url(#${uid}_clip)">
            <circle cx="60" cy="64" r="38" fill="url(#${uid}_bg)" opacity="0.5"/>
            <g fill="none" stroke="${acc}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.9">
              <path d="M60,64 L48,48 L36,44 L26,38"/>
              <path d="M60,64 L74,50 L84,42 L94,46"/>
              <path d="M60,64 L44,74 L32,82 L26,76"/>
              <path d="M60,64 L76,76 L86,86 L94,80"/>
              <path d="M60,64 L58,42 L64,28 L60,16"/>
            </g>
            <g fill="none" stroke="#FFFFFF" stroke-width="0.9" opacity="0.85">
              <path d="M60,64 L48,48 L36,44 M60,64 L74,50 L84,42 M60,64 L58,42 L64,28"/>
            </g>
            <circle cx="60" cy="64" r="10" fill="${acc}" opacity="0.85"/>
            <circle cx="60" cy="64" r="5" fill="#FFFFFF"/>
          </g>`;

      case 'frost':
        // Frosted crystalline ice-amethyst egg with icy rim & crystalline frost needles
        return `
          <path d="${EGG_D}" fill="url(#${uid}_bg)"/>
          <g clip-path="url(#${uid}_clip)">
            <path d="M25,68 Q60,52 95,68 L95,108 L25,108 Z" fill="#FFFFFF" opacity="0.16"/>
            <g stroke="#FFFFFF" stroke-width="1.2" opacity="0.5" fill="none">
              <path d="M30,42 L44,48 L36,56 M90,46 L76,52 L84,62 M34,88 L46,80 L42,96 M86,86 L74,78 L78,94"/>
            </g>
          </g>`;

      case 'cosmic':
      default:
        // Deep space nebula egg with swirling stardust & constellation glow
        return `
          <path d="${EGG_D}" fill="#090418"/>
          <g clip-path="url(#${uid}_clip)">
            <ellipse cx="48" cy="54" rx="34" ry="26" transform="rotate(-24 48 54)" fill="${p.mid}" opacity="0.62"/>
            <ellipse cx="72" cy="76" rx="28" ry="20" transform="rotate(18 72 76)" fill="${p.sec}" opacity="0.45"/>
            <circle cx="40" cy="36" r="1.4" fill="#FFF"/><circle cx="76" cy="34" r="1.6" fill="#FFF"/>
            <circle cx="34" cy="72" r="1.2" fill="#FFF"/><circle cx="82" cy="68" r="1.5" fill="#FFF"/>
            <circle cx="52" cy="92" r="1.3" fill="#FFF"/><circle cx="70" cy="90" r="1.1" fill="#FFF"/>
          </g>`;
    }
  }

  // 100 UNIQUE DETAILED CENTERPIECES / INCLUSIONS / SCULPTURES
  function renderDetail(key, p, acc, uid) {
    switch (key) {
      // --- TIER 1 (Jellies, Resins, Stained Glass, Frost, Facets) ---
      case 'grape_bubbles':
        return `<g fill="${p.dark}" opacity="0.62" stroke="${acc}" stroke-width="1.2">
          <circle cx="52" cy="62" r="9"/><circle cx="68" cy="62" r="9"/><circle cx="60" cy="75" r="9"/>
          <circle cx="60" cy="51" r="8"/>
        </g><g fill="#FFF" opacity="0.6"><circle cx="49" cy="59" r="2.2"/><circle cx="65" cy="59" r="2.2"/><circle cx="57" cy="72" r="2.2"/></g>`;
      case 'sugar_crust':
        return `<g fill="#FFFFFF" opacity="0.82">
          <rect x="42" y="42" width="4" height="4" transform="rotate(15 44 44)"/><rect x="66" y="38" width="4.5" height="4.5" transform="rotate(35 68 40)"/>
          <rect x="52" y="58" width="5" height="5" transform="rotate(22 54 60)"/><rect x="74" y="64" width="4" height="4" transform="rotate(42 76 66)"/>
          <rect x="38" y="74" width="4.5" height="4.5" transform="rotate(12 40 76)"/><rect x="60" y="82" width="5" height="5" transform="rotate(30 62 84)"/>
          <rect x="70" y="86" width="3.5" height="3.5" transform="rotate(50 72 88)"/><rect x="48" y="90" width="4" height="4" transform="rotate(20 50 92)"/>
        </g>`;
      case 'berry_seeds':
        return `<g fill="${acc}" opacity="0.85">
          <ellipse cx="48" cy="52" rx="3" ry="5" transform="rotate(-20 48 52)"/><ellipse cx="70" cy="50" rx="3" ry="5" transform="rotate(22 70 50)"/>
          <ellipse cx="60" cy="66" rx="3.2" ry="5.5"/><ellipse cx="44" cy="76" rx="3" ry="5" transform="rotate(15 44 76)"/>
          <ellipse cx="74" cy="78" rx="3" ry="5" transform="rotate(-18 74 78)"/><ellipse cx="58" cy="88" rx="3" ry="5" transform="rotate(8 58 88)"/>
        </g>`;
      case 'dandelion':
        return `<line x1="60" y1="98" x2="60" y2="58" stroke="#E2E8F0" stroke-width="1.8" opacity="0.8"/>
          <circle cx="60" cy="56" r="18" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-dasharray="2 3" opacity="0.85"/>
          <g stroke="#FFFFFF" stroke-width="1" opacity="0.75">
            <line x1="60" y1="56" x2="60" y2="38"/><line x1="60" y1="56" x2="76" y2="48"/><line x1="60" y1="56" x2="74" y2="68"/>
            <line x1="60" y1="56" x2="44" y2="48"/><line x1="60" y1="56" x2="46" y2="68"/><line x1="60" y1="56" x2="60" y2="74"/>
          </g><circle cx="60" cy="56" r="4.5" fill="#FDE68A"/>`;
      case 'tiffany_grid':
        return `<polygon points="60,36 76,62 60,88 44,62" fill="${acc}" opacity="0.55" stroke="${p.lead}" stroke-width="2"/>
          <circle cx="60" cy="62" r="7" fill="#FFFFFF" opacity="0.85"/>`;
      case 'ice_cracks':
        return `<path d="M60,28 L54,48 L66,62 L50,82 M54,48 L38,56 M66,62 L82,58 M66,62 L76,84" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/>
          ${sparkle(60, 62, 6, '#E0F2FE')}`;
      case 'emerald_cut':
        return `<rect x="44" y="40" width="32" height="44" rx="4" fill="${acc}" opacity="0.35" stroke="#FFFFFF" stroke-width="1.6"/>
          <rect x="50" y="48" width="20" height="28" rx="2" fill="#FFFFFF" opacity="0.28" stroke="#FFFFFF" stroke-width="1.1"/>
          <line x1="44" y1="40" x2="50" y2="48" stroke="#FFF" stroke-width="1"/><line x1="76" y1="40" x2="70" y2="48" stroke="#FFF" stroke-width="1"/>
          <line x1="44" y1="84" x2="50" y2="76" stroke="#FFF" stroke-width="1"/><line x1="76" y1="84" x2="70" y2="76" stroke="#FFF" stroke-width="1"/>`;
      case 'ribbon_swirl':
        return `<path d="M40,34 C72,44 38,70 76,84" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity="0.85"/>
          <circle cx="48" cy="54" r="3" fill="${acc}"/><circle cx="72" cy="70" r="3" fill="#FFF"/>`;
      case 'glaze_drip':
        return `<path d="M32,42 C36,22 48,14 60,14 C72,14 84,22 88,42 L84,56 C80,62 76,50 72,54 C68,68 62,68 58,52 C54,46 50,64 44,58 C38,52 36,48 32,42 Z" fill="#FFFFFF" opacity="0.78"/>`;
      case 'gold_flakes':
        return `<g fill="#FDE047" opacity="0.92">
          <polygon points="44,44 54,40 50,52"/><polygon points="68,36 78,44 66,48"/>
          <polygon points="54,60 66,56 62,70 50,66"/><polygon points="38,72 48,68 44,82"/>
          <polygon points="72,72 82,78 70,84"/><polygon points="56,86 66,84 62,94"/>
        </g>`;
      case 'agate_rings':
        return `<ellipse cx="60" cy="64" rx="22" ry="30" fill="none" stroke="#FFFFFF" stroke-width="1.6" opacity="0.65"/>
          <ellipse cx="60" cy="64" rx="15" ry="21" fill="none" stroke="${acc}" stroke-width="2.2" opacity="0.85"/>
          <ellipse cx="60" cy="64" rx="8" ry="12" fill="${p.hi}" opacity="0.5"/>`;
      case 'boba_pearls':
        return `<g fill="#1E0836" stroke="#C084FC" stroke-width="1">
          <circle cx="44" cy="86" r="6"/><circle cx="56" cy="92" r="6.5"/><circle cx="69" cy="89" r="6"/>
          <circle cx="78" cy="80" r="5.5"/><circle cx="50" cy="76" r="5.5"/><circle cx="64" cy="78" r="6"/>
        </g><g fill="#FFF" opacity="0.55"><circle cx="42" cy="84" r="1.6"/><circle cx="54" cy="90" r="1.8"/><circle cx="67" cy="87" r="1.6"/></g>`;
      case 'fish_scales':
        return `<g fill="none" stroke="${acc}" stroke-width="1.8" opacity="0.82">
          <path d="M34,50 A13,13 0 0,0 60,50 A13,13 0 0,0 86,50"/>
          <path d="M28,66 A13,13 0 0,0 54,66 A13,13 0 0,0 80,66"/>
          <path d="M36,82 A13,13 0 0,0 62,82 A13,13 0 0,0 88,82"/>
        </g>`;
      case 'fern_leaf':
        return `<path d="M60,94 Q56,64 62,32" fill="none" stroke="${acc}" stroke-width="2.2" stroke-linecap="round"/>
          <g stroke="${acc}" stroke-width="2" stroke-linecap="round">
            <line x1="60" y1="80" x2="44" y2="72"/><line x1="60" y1="80" x2="76" y2="72"/>
            <line x1="59" y1="68" x2="42" y2="60"/><line x1="59" y1="68" x2="76" y2="60"/>
            <line x1="60" y1="56" x2="45" y2="48"/><line x1="60" y1="56" x2="74" y2="48"/>
            <line x1="61" y1="44" x2="50" y2="38"/><line x1="61" y1="44" x2="71" y2="38"/>
          </g>`;
      case 'frost_swirl':
        return `<path d="M60,34 C76,42 78,66 62,76 C48,84 38,72 44,58 C49,47 64,48 65,58" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.82"/>
          ${sparkle(60, 62, 7, '#FFF')}`;
      case 'candy_stripes':
        return `<g clip-path="url(#${uid}_clip)" stroke="${acc}" stroke-width="6" opacity="0.55">
          <line x1="20" y1="30" x2="100" y2="54"/><line x1="20" y1="54" x2="100" y2="78"/><line x1="20" y1="78" x2="100" y2="102"/>
        </g>`;
      case 'ice_cubes':
        return `<rect x="44" y="42" width="18" height="18" rx="3" transform="rotate(-12 53 51)" fill="#FFFFFF" opacity="0.34" stroke="#E0F2FE" stroke-width="1.5"/>
          <rect x="58" y="60" width="20" height="20" rx="3" transform="rotate(14 68 70)" fill="#BAE6FD" opacity="0.36" stroke="#FFFFFF" stroke-width="1.5"/>
          <rect x="40" y="72" width="15" height="15" rx="3" transform="rotate(8 47 79)" fill="#FFFFFF" opacity="0.28" stroke="#E0F2FE" stroke-width="1.2"/>`;
      case 'gold_veins':
        return sparkle(52, 38, 5, '#FEF08A') + sparkle(67, 56, 6, '#FFF') + sparkle(46, 78, 5, '#FEF08A');
      case 'kaleidoscope':
        return `<circle cx="60" cy="62" r="22" fill="${p.dark}" opacity="0.45" stroke="${acc}" stroke-width="2"/>
          <polygon points="60,40 78,72 42,72" fill="${p.sec}" opacity="0.55" stroke="#FFF" stroke-width="1.1"/>
          <polygon points="60,84 78,52 42,52" fill="${acc}" opacity="0.55" stroke="#FFF" stroke-width="1.1"/>`;
      case 'mini_spark':
        return sparkle(60, 64, 12, '#FFFFFF') + sparkle(44, 46, 5, acc) + sparkle(76, 80, 5, acc);

      // --- TIER 2 ---
      case 'sakura_petals':
        return `<g fill="${acc}" stroke="#FFFFFF" stroke-width="0.9">
          <path d="M46,42 C52,36 58,42 52,50 C46,50 42,46 46,42 Z"/>
          <path d="M68,48 C76,44 80,52 72,58 C66,56 64,52 68,48 Z"/>
          <path d="M52,68 C60,64 64,72 56,78 C50,76 48,72 52,68 Z"/>
          <path d="M70,76 C76,72 82,78 76,84 C70,84 66,80 70,76 Z"/>
          <path d="M40,78 C46,74 52,80 46,86 C40,86 38,82 40,78 Z"/>
        </g>`;
      case 'citrus_jelly':
        return `<circle cx="60" cy="64" r="22" fill="${p.hi}" opacity="0.32" stroke="#FFFFFF" stroke-width="2"/>
          <g stroke="#FFFFFF" stroke-width="1.4" opacity="0.7">
            <line x1="60" y1="42" x2="60" y2="86"/><line x1="38" y1="64" x2="82" y2="64"/>
            <line x1="44" y1="48" x2="76" y2="80"/><line x1="76" y1="48" x2="44" y2="80"/>
          </g><circle cx="60" cy="64" r="4" fill="#FFF"/>`;
      case 'venetian_wave':
        return `<path d="M30,52 Q45,38 60,52 T90,52 M28,68 Q44,54 60,68 T92,68 M32,84 Q46,70 60,84 T88,84" fill="none" stroke="#FDE047" stroke-width="2" opacity="0.8"/>`;
      case 'moss_terrarium':
        return `<path d="M30,84 Q46,72 60,80 T90,82 C85,98 74,105 60,105 C46,105 35,98 30,84 Z" fill="#166534" opacity="0.88"/>
          <circle cx="46" cy="80" r="6" fill="#4ADE80" opacity="0.85"/><circle cx="62" cy="76" r="8" fill="#22C55E" opacity="0.9"/>
          <circle cx="74" cy="82" r="5" fill="#86EFAC" opacity="0.8"/>
          ${crystalTooth(60, 78, 6, 22, 0, p.hi, '#FFF', acc)}`;
      case 'crystal_mouth':
        return crystalTooth(47, 78, 6, 20, -18, p.mid, p.hi, '#FFF') +
               crystalTooth(56, 82, 7, 26, -4, p.hi, '#FFF', acc) +
               crystalTooth(66, 82, 7, 24, 6, p.mid, p.hi, '#FFF') +
               crystalTooth(74, 76, 5, 18, 20, p.hi, '#FFF', acc);
      case 'neon_pudding':
        return `<path d="M31,40 Q46,52 60,42 T89,40 C86,22 74,14 60,14 C46,14 34,22 31,40 Z" fill="${acc}" opacity="0.85"/>
          <circle cx="50" cy="68" r="5" fill="#FFF" opacity="0.45"/><circle cx="72" cy="78" r="7" fill="#FFF" opacity="0.3"/>`;
      case 'glass_web':
        return `<g stroke="#FFFFFF" stroke-width="1.2" opacity="0.72" fill="none">
          <line x1="60" y1="20" x2="60" y2="104"/><line x1="28" y1="62" x2="92" y2="62"/>
          <line x1="36" y1="38" x2="84" y2="86"/><line x1="84" y1="38" x2="36" y2="86"/>
          <circle cx="60" cy="62" r="12"/><circle cx="60" cy="62" r="24"/>
        </g>`;
      case 'fireflies':
        return `<g>
          <circle cx="46" cy="48" r="5" fill="${acc}" opacity="0.35"/><circle cx="46" cy="48" r="2.2" fill="#FFF"/>
          <circle cx="72" cy="44" r="6" fill="${acc}" opacity="0.38"/><circle cx="72" cy="44" r="2.5" fill="#FFF"/>
          <circle cx="58" cy="66" r="7" fill="${acc}" opacity="0.42"/><circle cx="58" cy="66" r="2.8" fill="#FFF"/>
          <circle cx="42" cy="78" r="5" fill="${acc}" opacity="0.35"/><circle cx="42" cy="78" r="2" fill="#FFF"/>
          <circle cx="74" cy="76" r="6" fill="${acc}" opacity="0.38"/><circle cx="74" cy="76" r="2.4" fill="#FFF"/>
        </g>`;
      case 'princess_cut':
        return `<polygon points="60,30 84,62 60,94 36,62" fill="#FFFFFF" opacity="0.22" stroke="#FFFFFF" stroke-width="1.8"/>
          <polygon points="60,44 74,62 60,80 46,62" fill="${p.hi}" opacity="0.45" stroke="#FFF" stroke-width="1.2"/>
          ${sparkle(60, 62, 8, '#FFF')}`;
      case 'crystal_frost':
        return `<g stroke="#FFFFFF" stroke-width="2" stroke-linecap="round">
          <line x1="60" y1="36" x2="60" y2="88"/><line x1="38" y1="49" x2="82" y2="75"/><line x1="82" y1="49" x2="38" y2="75"/>
          <path d="M54,42 L60,48 L66,42 M54,82 L60,76 L66,82"/>
        </g><circle cx="60" cy="62" r="6" fill="${acc}" stroke="#FFF" stroke-width="1.4"/>`;
      case 'split_gold':
        return `<path d="M30,52 L54,60 L66,54 L92,66" fill="none" stroke="#FDE047" stroke-width="4" stroke-linejoin="round"/>
          <path d="M30,52 L54,60 L66,54 L92,66" fill="none" stroke="#FFF" stroke-width="1.4"/>${sparkle(60, 58, 7, '#FEF08A')}`;
      case 'galaxy_swirl':
        return `<ellipse cx="60" cy="62" rx="28" ry="11" transform="rotate(-28 60 62)" fill="none" stroke="#FFFFFF" stroke-width="2.2" opacity="0.85"/>
          <ellipse cx="60" cy="62" rx="18" ry="7" transform="rotate(-28 60 62)" fill="none" stroke="${acc}" stroke-width="2"/>
          <circle cx="60" cy="62" r="5" fill="#FFF"/>`;
      case 'glow_shrooms':
        return `<path d="M46,86 L46,72 M64,88 L64,62 M76,86 L76,74" stroke="#E9D5FF" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M36,74 C36,64 56,64 56,74 Z" fill="${acc}" stroke="#FFF" stroke-width="1"/>
          <path d="M50,64 C50,48 78,48 78,64 Z" fill="#F472B6" stroke="#FFF" stroke-width="1.2"/>
          <path d="M68,76 C68,68 84,68 84,76 Z" fill="#C084FC" stroke="#FFF" stroke-width="1"/>
          <circle cx="60" cy="56" r="2" fill="#FFF"/><circle cx="68" cy="58" r="1.8" fill="#FFF"/>`;
      case 'berry_glaze':
        return `<path d="M30,44 C36,22 48,14 60,14 C72,14 84,22 90,44 Q82,56 76,46 Q70,66 62,50 Q54,62 46,48 Q38,56 30,44 Z" fill="#F472B6" opacity="0.88"/>
          <circle cx="48" cy="30" r="3" fill="#FFF"/><circle cx="64" cy="24" r="3.5" fill="#FDE047"/><circle cx="74" cy="34" r="2.8" fill="#38BDF8"/>`;
      case 'honeycomb':
        return `<g fill="${acc}" fill-opacity="0.32" stroke="${acc}" stroke-width="1.6">
          <polygon points="60,40 70,46 70,58 60,64 50,58 50,46"/>
          <polygon points="48,60 58,66 58,78 48,84 38,78 38,66"/>
          <polygon points="72,60 82,66 82,78 72,84 62,78 62,66"/>
        </g>`;

      // --- TIER 3 (ORIGINAL CREATURES IN RESIN/GLASS/JELLY — ZERO BRONZE OVERLAP!) ---
      case 'resin_jellyfish':
        return `<path d="M40,56 C40,36 80,36 80,56 Q70,52 60,56 Q50,52 40,56 Z" fill="${acc}" opacity="0.85" stroke="#FFFFFF" stroke-width="1.4"/>
          <path d="M46,56 Q42,74 48,92 M56,57 Q60,76 54,96 M64,57 Q60,76 66,94 M74,56 Q78,72 72,90" fill="none" stroke="#BAE6FD" stroke-width="1.8" stroke-linecap="round"/>`;
      case 'dragonfly_glass':
        return `<ellipse cx="44" cy="52" rx="14" ry="5" transform="rotate(-16 44 52)" fill="${acc}" opacity="0.72" stroke="#FFF" stroke-width="1.2"/>
          <ellipse cx="76" cy="52" rx="14" ry="5" transform="rotate(16 76 52)" fill="${acc}" opacity="0.72" stroke="#FFF" stroke-width="1.2"/>
          <ellipse cx="46" cy="64" rx="11" ry="4" transform="rotate(12 46 64)" fill="#FDE047" opacity="0.65" stroke="#FFF" stroke-width="1"/>
          <ellipse cx="74" cy="64" rx="11" ry="4" transform="rotate(-12 74 64)" fill="#FDE047" opacity="0.65" stroke="#FFF" stroke-width="1"/>
          <line x1="60" y1="42" x2="60" y2="88" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="60" cy="40" r="4.5" fill="${p.dark}" stroke="#FFF" stroke-width="1.2"/>`;
      case 'axolotl_jelly':
        return `<g stroke="#F472B6" stroke-width="3" stroke-linecap="round">
          <line x1="38" y1="50" x2="26" y2="42"/><line x1="36" y1="58" x2="24" y2="58"/><line x1="38" y1="66" x2="27" y2="72"/>
          <line x1="82" y1="50" x2="94" y2="42"/><line x1="84" y1="58" x2="96" y2="58"/><line x1="82" y1="66" x2="93" y2="72"/>
        </g>
        <ellipse cx="60" cy="60" rx="22" ry="18" fill="${acc}" opacity="0.72" stroke="#FFF" stroke-width="1.4"/>
        <circle cx="51" cy="58" r="2.8" fill="#1E0836"/><circle cx="69" cy="58" r="2.8" fill="#1E0836"/>
        <path d="M54,66 Q60,71 66,66" fill="none" stroke="#1E0836" stroke-width="2" stroke-linecap="round"/>`;
      case 'koi_pond':
        return `<path d="M52,36 C68,46 68,68 54,84 C48,72 48,48 52,36 Z" fill="${acc}" stroke="#FFFFFF" stroke-width="1.3"/>
          <path d="M54,84 L44,94 L58,92 L64,96 Z" fill="#FFFFFF" opacity="0.85"/>
          <circle cx="56" cy="44" r="2" fill="#1E1B4B"/>
          <circle cx="66" cy="62" r="14" fill="none" stroke="#BAE6FD" stroke-width="1.2" opacity="0.65"/>`;
      case 'luna_moth':
        return `<path d="M60,54 C42,34 26,44 34,64 C40,74 52,72 60,64 C68,72 80,74 86,64 C94,44 78,34 60,54 Z" fill="${acc}" opacity="0.72" stroke="#FFFFFF" stroke-width="1.4"/>
          <path d="M44,70 L38,90 M76,70 L82,90" stroke="${acc}" stroke-width="3" stroke-linecap="round"/>
          <circle cx="44" cy="56" r="3.5" fill="#FDE047"/><circle cx="76" cy="56" r="3.5" fill="#FDE047"/>`;
      case 'flamingo_glass':
        return `<path d="M56,42 C56,30 68,30 68,42 C68,54 52,58 54,72 C56,82 74,80 74,70" fill="none" stroke="${acc}" stroke-width="4.5" stroke-linecap="round"/>
          <ellipse cx="60" cy="74" rx="16" ry="11" fill="${acc}" opacity="0.78" stroke="#FFF" stroke-width="1.2"/>
          <polygon points="56,36 46,40 56,42" fill="#1E0836"/>`;
      case 'hummingbird':
        return `<path d="M40,56 C52,44 68,48 76,62 C64,72 48,70 40,56 Z" fill="${acc}" stroke="#FFF" stroke-width="1.3"/>
          <path d="M56,50 C48,30 64,24 68,48" fill="#38BDF8" opacity="0.8" stroke="#FFF" stroke-width="1.1"/>
          <line x1="74" y1="58" x2="90" y2="52" stroke="#FDE047" stroke-width="2.2" stroke-linecap="round"/>`;
      case 'seahorse_gem':
        return `<path d="M56,34 C68,34 72,46 64,56 C56,64 68,74 62,86 C56,94 46,88 50,80" fill="none" stroke="${acc}" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M56,34 C68,34 72,46 64,56 C56,64 68,74 62,86 C56,94 46,88 50,80" fill="none" stroke="#FFF" stroke-width="1.5" stroke-linecap="round"/>
          <circle cx="62" cy="40" r="2.2" fill="#1E1B4B"/>`;
      case 'chameleon_tail':
        return `<path d="M42,58 C42,42 74,40 76,58 C78,74 66,86 54,84 C44,82 44,70 52,70 C58,70 58,76 54,76" fill="none" stroke="${acc}" stroke-width="5" stroke-linecap="round"/>
          <circle cx="52" cy="52" r="4" fill="#FDE047" stroke="#1E0836" stroke-width="1.2"/>`;
      case 'kitsune_tails':
        return `<path d="M60,84 C40,78 32,56 42,40 C48,54 52,66 60,84 Z" fill="#FFFFFF" opacity="0.72" stroke="${p.acc}" stroke-width="1.2"/>
          <path d="M60,84 C80,78 88,56 78,40 C72,54 68,66 60,84 Z" fill="#FFFFFF" opacity="0.72" stroke="${p.acc}" stroke-width="1.2"/>
          <path d="M60,84 C52,64 52,44 60,30 C68,44 68,64 60,84 Z" fill="#FFFFFF" opacity="0.9" stroke="${p.acc}" stroke-width="1.3"/>`;
      case 'manta_ray':
        return `<path d="M60,38 C76,52 90,56 88,64 C78,66 68,72 60,82 C52,72 42,66 32,64 C30,56 44,52 60,38 Z" fill="${acc}" opacity="0.82" stroke="#FFFFFF" stroke-width="1.4"/>
          <line x1="60" y1="82" x2="60" y2="98" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>`;
      case 'mantis_gem':
        return `<polygon points="60,40 72,52 60,64 48,52" fill="${acc}" stroke="#FFF" stroke-width="1.3"/>
          <path d="M52,60 L38,76 L46,84 M68,60 L82,76 L74,84" fill="none" stroke="${acc}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="52" cy="50" r="2.5" fill="#1E0836"/><circle cx="68" cy="50" r="2.5" fill="#1E0836"/>`;
      case 'swan_neck':
        return `<path d="M58,82 C42,82 40,66 56,66 C68,66 72,50 62,40 C56,34 48,38 48,44" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
          <ellipse cx="62" cy="76" rx="18" ry="10" fill="#FFFFFF" opacity="0.85"/>
          <polygon points="46,42 39,46 47,47" fill="#F59E0B"/>`;
      case 'star_whale':
        return `<path d="M34,64 C38,48 64,46 78,60 C84,66 86,58 90,54 C88,66 84,72 74,72 C58,76 38,74 34,64 Z" fill="${acc}" opacity="0.85" stroke="#FFFFFF" stroke-width="1.4"/>
          <circle cx="46" cy="60" r="2" fill="#1E1B4B"/>${sparkle(60, 42, 6, '#FDE047')}`;
      case 'panther_eyes':
        return `<polygon points="38,54 54,58 46,66" fill="${acc}" stroke="#FFF" stroke-width="1"/>
          <polygon points="82,54 66,58 74,66" fill="${acc}" stroke="#FFF" stroke-width="1"/>
          <line x1="46" y1="56" x2="46" y2="65" stroke="#1E0836" stroke-width="2"/>
          <line x1="74" y1="56" x2="74" y2="65" stroke="#1E0836" stroke-width="2"/>`;

      // --- TIER 4..10 (RICH RESIN SCENES, TIFFANY ROSE WINDOWS, PLASMA, BISMUTH, COSMOS) ---
      case 'bonsai_tree':
        return `<path d="M60,94 C58,78 50,70 58,56 C64,48 60,42 60,42 M56,66 L44,58 M60,58 L74,52" fill="none" stroke="#581C87" stroke-width="4.5" stroke-linecap="round"/>
          <ellipse cx="44" cy="54" rx="12" ry="7" fill="${acc}" opacity="0.9"/><ellipse cx="74" cy="48" rx="13" ry="8" fill="${acc}" opacity="0.9"/>
          <ellipse cx="60" cy="38" rx="15" ry="9" fill="#FBCFE8" opacity="0.95"/>`;
      case 'tesla_arcs':
        return `<circle cx="60" cy="64" r="14" fill="${acc}" opacity="0.85" stroke="#FFF" stroke-width="2"/>
          <circle cx="60" cy="64" r="24" fill="none" stroke="${acc}" stroke-width="1.5" stroke-dasharray="5 4"/>
          ${sparkle(60, 64, 10, '#FFF')}`;
      case 'gothic_rose':
        return `<circle cx="60" cy="62" r="25" fill="${p.dark}" opacity="0.65" stroke="${acc}" stroke-width="2.4"/>
          <circle cx="60" cy="62" r="15" fill="none" stroke="${p.sec}" stroke-width="1.8"/>
          <circle cx="60" cy="62" r="7" fill="${acc}"/>
          <g stroke="${acc}" stroke-width="1.4"><line x1="60" y1="37" x2="60" y2="87"/><line x1="35" y1="62" x2="85" y2="62"/><line x1="42" y1="44" x2="78" y2="80"/><line x1="78" y1="44" x2="42" y2="80"/></g>`;
      case 'bottle_ship':
        return `<path d="M32,76 Q46,70 60,76 T88,76 L84,96 Q60,104 36,96 Z" fill="#1D4ED8" opacity="0.65"/>
          <path d="M44,74 L76,74 L70,82 L50,82 Z" fill="#78350F" stroke="#FDE047" stroke-width="1"/>
          <line x1="60" y1="74" x2="60" y2="42" stroke="#FEF08A" stroke-width="2"/>
          <polygon points="60,44 76,66 60,68" fill="#FFFFFF" opacity="0.9"/>
          <polygon points="58,48 44,66 58,68" fill="#E0E7FF" opacity="0.85"/>`;
      case 'heart_geode':
        return `<path d="M60,86 C38,70 36,48 49,44 C55,42 58,48 60,52 C62,48 65,42 71,44 C84,48 82,70 60,86 Z" fill="${acc}" opacity="0.85" stroke="#FFFFFF" stroke-width="1.8"/>
          ${sparkle(52, 54, 6, '#FFF')}`;
      case 'origami_crane':
        return `<polygon points="60,36 74,60 60,72 46,60" fill="#FFFFFF" opacity="0.88" stroke="${p.mid}" stroke-width="1.2"/>
          <polygon points="46,60 28,46 42,72" fill="${p.hi}" stroke="${p.mid}" stroke-width="1.2"/>
          <polygon points="74,60 92,46 78,72" fill="${p.hi}" stroke="${p.mid}" stroke-width="1.2"/>
          <polygon points="60,72 54,88 66,88" fill="${p.acc}" stroke="#FFF" stroke-width="1"/>`;
      case 'lava_lamp':
        return `<ellipse cx="52" cy="48" rx="11" ry="13" fill="${acc}" opacity="0.82"/>
          <ellipse cx="68" cy="70" rx="13" ry="11" fill="#F472B6" opacity="0.82"/>
          <circle cx="48" cy="84" r="7" fill="${acc}" opacity="0.75"/>
          <circle cx="70" cy="42" r="5" fill="#FDE047" opacity="0.8"/>`;
      case 'lotus_resin':
        return `<path d="M60,36 C68,50 68,72 60,84 C52,72 52,50 60,36 Z" fill="#FFFFFF" opacity="0.88"/>
          <path d="M60,82 C44,74 36,56 44,44 C52,52 56,68 60,82 Z" fill="${acc}" opacity="0.78" stroke="#FFF" stroke-width="1"/>
          <path d="M60,82 C76,74 84,56 76,44 C68,52 64,68 60,82 Z" fill="${acc}" opacity="0.78" stroke="#FFF" stroke-width="1"/>`;
      case 'crescent_gold':
        return `<path d="M66,40 A20,20 0 1,0 66,84 A15,15 0 1,1 66,40 Z" fill="${acc}" stroke="#FFF" stroke-width="1.3"/>
          ${sparkle(72, 54, 7, '#FFF')}`;
      case 'rainbow_prism':
        return `<polygon points="60,34 82,78 38,78" fill="#FFFFFF" opacity="0.28" stroke="#FFFFFF" stroke-width="2"/>
          <line x1="25" y1="56" x2="49" y2="58" stroke="#FFFFFF" stroke-width="2.2"/>
          <line x1="71" y1="56" x2="95" y2="46" stroke="#EF4444" stroke-width="2.2"/>
          <line x1="71" y1="60" x2="95" y2="58" stroke="#FDE047" stroke-width="2.2"/>
          <line x1="71" y1="64" x2="95" y2="70" stroke="#38BDF8" stroke-width="2.2"/>
          <line x1="71" y1="68" x2="95" y2="82" stroke="#E879F9" stroke-width="2.2"/>`;
      case 'coral_branch':
        return `<path d="M60,96 L60,64 M60,76 L44,60 L38,46 M60,72 L76,56 L82,44 M60,64 L52,44 M60,64 L68,42" fill="none" stroke="${acc}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="38" cy="46" r="3" fill="#FFF"/><circle cx="82" cy="44" r="3" fill="#FFF"/><circle cx="68" cy="42" r="3" fill="#FFF"/>`;
      case 'frost_catcher':
        return `<circle cx="60" cy="54" r="20" fill="none" stroke="#FFFFFF" stroke-width="2.2"/>
          <polygon points="60,34 77,64 43,64" fill="none" stroke="${acc}" stroke-width="1.3"/>
          <polygon points="60,74 77,44 43,44" fill="none" stroke="${acc}" stroke-width="1.3"/>
          <line x1="50" y1="74" x2="46" y2="94" stroke="#FFF" stroke-width="1.8"/><line x1="60" y1="74" x2="60" y2="98" stroke="${acc}" stroke-width="2"/><line x1="70" y1="74" x2="74" y2="94" stroke="#FFF" stroke-width="1.8"/>`;
      case 'd20_crystal':
        return `<polygon points="60,36 82,49 82,75 60,88 38,75 38,49" fill="${p.dark}" opacity="0.65" stroke="${acc}" stroke-width="2"/>
          <polygon points="60,42 76,72 44,72" fill="none" stroke="#FFFFFF" stroke-width="1.3"/>
          <text x="60" y="66" text-anchor="middle" fill="${acc}" font-family="Segoe UI, sans-serif" font-weight="900" font-size="13">20</text>`;
      case 'tiffany_iris':
        return `<path d="M60,94 L60,60" stroke="${acc}" stroke-width="3"/>
          <path d="M60,62 C44,54 42,36 60,34 C78,36 76,54 60,62 Z" fill="#F472B6" stroke="${p.lead}" stroke-width="1.8"/>
          <path d="M60,62 C42,62 34,76 46,84 M60,62 C78,62 86,76 74,84" fill="none" stroke="${acc}" stroke-width="2.8" stroke-linecap="round"/>`;
      case 'bismuth_steps':
        return `<g fill="none" stroke-width="2.4">
          <rect x="38" y="40" width="44" height="44" stroke="${acc}"/>
          <rect x="44" y="46" width="32" height="32" stroke="#F472B6"/>
          <rect x="50" y="52" width="20" height="20" stroke="#FDE047"/>
          <rect x="56" y="58" width="8" height="8" fill="#FFFFFF" stroke="#FFFFFF"/>
        </g>`;
      case 'storm_cloud':
        return `<path d="M38,58 C34,58 34,46 44,46 C46,36 66,34 72,44 C82,44 84,58 76,58 Z" fill="#E2E8F0" opacity="0.9"/>
          <polygon points="62,58 52,74 60,74 54,92 70,70 62,70" fill="${acc}" stroke="#FFF" stroke-width="1"/>`;
      case 'plasma_core':
        return `<circle cx="60" cy="64" r="18" fill="none" stroke="${acc}" stroke-width="2.5"/>
          <ellipse cx="60" cy="64" rx="28" ry="10" transform="rotate(30 60 64)" fill="none" stroke="#38BDF8" stroke-width="1.8"/>
          <ellipse cx="60" cy="64" rx="28" ry="10" transform="rotate(-30 60 64)" fill="none" stroke="#FFF" stroke-width="1.4"/>`;
      case 'crystal_drop':
        return `<polygon points="60,26 78,62 60,94 42,62" fill="${acc}" opacity="0.45" stroke="#FFF" stroke-width="1.8"/>
          <polygon points="60,38 70,62 60,82 50,62" fill="#FFF" opacity="0.55"/>${sparkle(60, 26, 7, '#FFF')}`;
      case 'aurora_peak':
        return `<polygon points="30,92 54,48 76,92" fill="#1E1B4B" stroke="#BAE6FD" stroke-width="1.4"/>
          <polygon points="56,92 74,56 92,92" fill="#312E81" stroke="#BAE6FD" stroke-width="1.2"/>
          <path d="M32,42 Q50,28 66,40 T90,34" fill="none" stroke="${acc}" stroke-width="5" opacity="0.78" stroke-linecap="round"/>
          <path d="M36,34 Q54,22 72,34" fill="none" stroke="#38BDF8" stroke-width="3" opacity="0.7" stroke-linecap="round"/>`;
      case 'floating_shards':
        return crystalTooth(60, 74, 9, 30, 0, p.hi, '#FFF', acc) +
               crystalTooth(42, 54, 6, 16, -28, acc, '#FFF', p.rim) +
               crystalTooth(78, 54, 6, 16, 28, acc, '#FFF', p.rim) +
               sparkle(60, 36, 7, '#FFF');
      case 'mercury_wave':
        return `<path d="M26,64 Q44,50 60,64 T94,64 L94,106 L26,106 Z" fill="${acc}" opacity="0.65"/>
          <path d="M26,64 Q44,50 60,64 T94,64" fill="none" stroke="#FFFFFF" stroke-width="2.6"/>
          <circle cx="48" cy="44" r="5" fill="#FFF" opacity="0.75"/><circle cx="70" cy="50" r="3.5" fill="${acc}"/>`;
      case 'peacock_glass':
        return `<ellipse cx="60" cy="60" rx="22" ry="30" fill="${acc}" opacity="0.38" stroke="#FDE047" stroke-width="2"/>
          <ellipse cx="60" cy="60" rx="13" ry="18" fill="#7E22CE" stroke="#FFFFFF" stroke-width="1.4"/>
          <circle cx="60" cy="58" r="6" fill="#0F172A" stroke="#FDE047" stroke-width="1.5"/>`;
      case 'spiral_galaxy':
      case 'quasar_jet':
      case 'saturn_resin':
      case 'black_hole':
      case 'supernova_egg':
      case 'orion_heart': {
        const ringCol = key === 'black_hole' ? '#F59E0B' : acc;
        const core = key === 'black_hole'
          ? `<circle cx="60" cy="62" r="14" fill="#000000" stroke="#FDE047" stroke-width="2.6"/>`
          : `<circle cx="60" cy="62" r="11" fill="${ringCol}" stroke="#FFFFFF" stroke-width="1.6"/>`;
        const jet = (key === 'quasar_jet' || key === 'supernova_egg')
          ? `<line x1="60" y1="18" x2="60" y2="104" stroke="#FFFFFF" stroke-width="2.8" opacity="0.85"/>`
          : '';
        return `${jet}
          <ellipse cx="60" cy="62" rx="34" ry="11" transform="rotate(-24 60 62)" fill="none" stroke="${ringCol}" stroke-width="3"/>
          <ellipse cx="60" cy="62" rx="26" ry="8" transform="rotate(-24 60 62)" fill="none" stroke="#FFFFFF" stroke-width="1.3" opacity="0.8"/>
          ${core}${sparkle(42, 40, 6, '#FFF')}${sparkle(78, 84, 6, ringCol)}`;
      }
      case 'kintsugi_star':
      case 'golden_fissure':
        return `<polygon points="60,34 66,54 86,62 66,70 60,90 54,70 34,62 54,54" fill="${acc}" stroke="#FFFFFF" stroke-width="1.6"/>
          <circle cx="60" cy="62" r="6" fill="#FFFFFF"/>`;
      case 'unicorn_spiral':
        return `<polygon points="50,82 60,24 70,82" fill="${acc}" stroke="#FFFFFF" stroke-width="1.5"/>
          <path d="M52,70 L68,64 M54,56 L66,51 M56,42 L64,38" stroke="#FFFFFF" stroke-width="2"/>${sparkle(60, 22, 7, '#FFF')}`;
      case 'crystal_garden':
        return `<path d="M30,86 Q60,76 90,86 L84,102 Q60,108 36,102 Z" fill="#166534" opacity="0.85"/>
          ${crystalTooth(46, 84, 7, 26, -14, '#A855F7', '#F3E8FF', '#FFF')}
          ${crystalTooth(60, 84, 9, 38, 0, '#C084FC', '#FFFFFF', '#FDE047')}
          ${crystalTooth(74, 84, 7, 24, 14, '#818CF8', '#E0E7FF', '#FFF')}`;
      case 'plasma_crown':
      case 'void_portal':
      case 'galaxy_plasma':
        return `<circle cx="60" cy="62" r="22" fill="none" stroke="${acc}" stroke-width="3" stroke-dasharray="8 4"/>
          <circle cx="60" cy="62" r="12" fill="${p.mid}" stroke="#FFFFFF" stroke-width="2"/>
          ${sparkle(60, 62, 10, '#FFF')}${sparkle(60, 24, 7, acc)}`;
      case 'cloud_citadel':
      case 'notre_dame':
      case 'eternity_glass':
      case 'grand_universe':
        return `<polygon points="60,22 72,48 48,48" fill="${acc}" stroke="#FFFFFF" stroke-width="1.4"/>
          <rect x="44" y="48" width="32" height="36" fill="${p.dark}" opacity="0.72" stroke="${acc}" stroke-width="2"/>
          <circle cx="60" cy="62" r="9" fill="${p.sec}" stroke="#FFF" stroke-width="1.4"/>
          <path d="M54,84 L54,74 A6,6 0 0,1 66,74 L66,84 Z" fill="${acc}"/>
          ${sparkle(38, 34, 6, '#FFF')}${sparkle(82, 34, 6, '#FFF')}${sparkle(60, 16, 7, '#FDE047')}`;
      case 'royal_rift':
      case 'imperial_geode':
        return crystalTooth(46, 82, 8, 28, -16, p.mid, '#FDE047', '#FFF') +
               crystalTooth(60, 86, 10, 42, 0, '#A855F7', '#FFFFFF', '#FDE047') +
               crystalTooth(74, 82, 8, 28, 16, p.mid, '#FDE047', '#FFF') +
               sparkle(60, 34, 8, '#FDE047');
      case 'northern_lights':
        return `<path d="M26,48 Q44,28 60,46 T94,40" fill="none" stroke="#34D399" stroke-width="6" opacity="0.82" stroke-linecap="round"/>
          <path d="M26,62 Q48,42 64,60 T94,54" fill="none" stroke="#38BDF8" stroke-width="5" opacity="0.78" stroke-linecap="round"/>
          <path d="M30,76 Q50,60 66,74 T90,70" fill="none" stroke="#F472B6" stroke-width="4" opacity="0.75" stroke-linecap="round"/>`;
      case 'phoenix_plume':
      case 'comet_trail':
        return `<path d="M36,88 C44,62 62,40 84,32 C74,56 58,76 36,88 Z" fill="${acc}" opacity="0.88" stroke="#FFFFFF" stroke-width="1.5"/>
          <line x1="36" y1="88" x2="82" y2="34" stroke="#FFFFFF" stroke-width="1.8"/>${sparkle(82, 34, 8, '#FFF')}`;
      case 'grand_snowflake':
      case 'seraph_wings':
        return `<g stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round">
          <line x1="60" y1="30" x2="60" y2="94"/><line x1="32" y1="46" x2="88" y2="78"/><line x1="88" y1="46" x2="32" y2="78"/>
        </g><polygon points="60,46 72,62 60,78 48,62" fill="${p.hi}" opacity="0.65" stroke="#FFFFFF" stroke-width="1.6"/>
        ${sparkle(60, 62, 10, '#FFF')}`;
      case 'light_harp':
      case 'kaleido_lotus':
      case 'chrono_prism':
        return `<polygon points="60,26 86,62 60,96 34,62" fill="none" stroke="${acc}" stroke-width="2.4"/>
          <polygon points="60,38 76,62 60,84 44,62" fill="${acc}" opacity="0.45" stroke="#FFFFFF" stroke-width="1.5"/>
          <line x1="48" y1="44" x2="48" y2="78" stroke="#FFF" stroke-width="1.2"/><line x1="60" y1="36" x2="60" y2="86" stroke="#FFF" stroke-width="1.4"/><line x1="72" y1="44" x2="72" y2="78" stroke="#FFF" stroke-width="1.2"/>
          ${sparkle(60, 62, 9, '#FFF')}`;
      case 'nebula_jelly':
      default:
        return `<circle cx="52" cy="54" r="14" fill="${acc}" opacity="0.6"/><circle cx="68" cy="70" r="12" fill="#F472B6" opacity="0.6"/>
          ${sparkle(60, 62, 9, '#FFF')}`;
    }
  }

  function renderSvg(def, size = 104) {
    const p = PALETTES[def.amethystPaletteRaw] || PALETTES.classic;
    const acc = def.gemColor || p.acc;
    const tier = def.amethystTier || 1;
    const mat = def.amethystMat || 'stained';
    const uid = `am_${def.amethystNum || 1}_${++svgUidCounter}`;
    const aura = tier >= 6
      ? `<ellipse cx="60" cy="60" rx="54" ry="60" fill="url(#${uid}_halo)"/>`
      : '';
    const shell = renderMaterialShell(mat, uid, p, acc);
    const detail = renderDetail(def.amethystMotif, p, acc, uid);
    const trim = tier >= 7 ? '#ffc454' : '#afbde6';
    const glassRim = `<g clip-path="url(#${uid}_clip)">
      <path d="M25 67 34 31 60 14 45 34Z M35 93 60 107 48 94 27 68Z M78 30 95 69 92 42Z" fill="#fff" opacity=".23"/>
      <path d="M60 14 80 37 96 65 91 23Z M60 107 84 80 95 65 93 100Z" fill="${p.sec}" opacity=".28"/>
      <path d="M25 66 40 33 60 14 81 36 95 66 78 94 60 107 41 93Z" fill="none" stroke="#fff" opacity=".36" stroke-width=".8"/>
      <path d="M31 57 Q36 19 63 18 Q43 22 31 57 M36 70 Q37 94 59 102 Q33 96 36 70" fill="white" opacity=".76"/>
      <path d="M84 42 Q96 70 81 90 Q90 68 84 42" fill="${p.hi}" opacity=".67"/>
    </g>
    <path d="${EGG_D}" fill="none" stroke="${p.lead}" stroke-width="4"/>
    <path d="${EGG_D}" fill="none" stroke="url(#${uid}_trim)" stroke-width="${tier >= 7 ? 3 : 2.2}"/>`;
    const glints = tier < 7 ? '' : [[32,35,4],[91,82,3],...(tier >= 9 ? [[75,19,3],[41,102,2]] : [])]
      .map(([x,y,r], i) => `<path transform="translate(${x} ${y}) scale(${r})" fill="#fff9db" d="M0 -1.6 Q.12 -.1 1.15 0 Q.12 .1 0 1.6 Q-.12 .1 -1.15 0 Q-.12 -.1 0 -1.6Z">
        ${size >= 160 && window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches
          ? `<animate attributeName="opacity" values=".4;1;.4" dur="3s" begin="-${i * .65}s" repeatCount="indefinite"/>` : ''}
      </path>`).join('');
    return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" class="nft-egg-svg">
      <defs>
        <radialGradient id="${uid}_bg" cx="34%" cy="26%" r="74%">
          <stop offset="0%" stop-color="${p.hi}"/>
          <stop offset="46%" stop-color="${p.mid}"/>
          <stop offset="100%" stop-color="${p.dark}"/>
        </radialGradient>
        <linearGradient id="${uid}_trim" x1="0" y1="0" x2=".82" y2="1">
          <stop stop-color="${trim}"/><stop offset=".23" stop-color="#fff"/>
          <stop offset=".44" stop-color="${trim}"/><stop offset=".58" stop-color="${p.mid}"/>
          <stop offset=".81" stop-color="#fff6de"/><stop offset="1" stop-color="${trim}"/>
        </linearGradient>
        <radialGradient id="${uid}_halo">
          <stop offset=".48" stop-color="${acc}" stop-opacity=".48"/><stop offset="1" stop-color="${acc}" stop-opacity="0"/>
        </radialGradient>
        <clipPath id="${uid}_clip"><path d="${EGG_D}"/></clipPath>
      </defs>
      ${aura}
      ${shell}
      <g clip-path="url(#${uid}_clip)">${detail}</g>
      ${glassRim}${glints}
    </svg>`;
  }

  function tierToRarity(tier) {
    if (tier >= 9) return 'mythic';
    if (tier >= 6) return 'legendary';
    if (tier >= 3) return 'epic';
    return 'rare';
  }

  const CATALOG_ENTRIES = RAW_MODELS.map(([num, name, chancePct, chanceNum, price, tier, palKey, matType, motif, gemColor]) => {
    const p = PALETTES[palKey] || PALETTES.classic;
    const id = `am_${String(num).padStart(3, '0')}`;
    return {
      id,
      name,
      rarity: tierToRarity(tier),
      price,
      serialCap: 1500,
      c1: p.hi,
      c2: p.dark,
      pat: 'diamond',
      patCol: gemColor || p.acc,
      borderColor: p.rim,
      cardBg: p.dark,
      cardBg2: '#100818',
      upgradedAmethyst: true,
      upgradeBase: BASE_NFT_ID,
      amethystNum: num,
      amethystTier: tier,
      amethystMat: matType,
      amethystPaletteRaw: palKey,
      // Use the same fallback as the SVG renderer for models without a dedicated palette.
      amethystPalette: PALETTES[palKey] ? `am_${palKey}` : 'am_classic',
      amethystMotif: motif,
      gemColor,
      chancePct,
      chanceNum
    };
  });

  const TOTAL_WEIGHT = CATALOG_ENTRIES.reduce((s, m) => s + m.chanceNum, 0);

  function rollModel() {
    let r = Math.random() * TOTAL_WEIGHT;
    for (let i = 0; i < CATALOG_ENTRIES.length; i++) {
      r -= CATALOG_ENTRIES[i].chanceNum;
      if (r <= 0) return CATALOG_ENTRIES[i];
    }
    return CATALOG_ENTRIES[CATALOG_ENTRIES.length - 1];
  }

  window.CasinoAmethystUpgrades = {
    UPGRADE_COST,
    BASE_NFT_ID,
    PALETTES,
    AMETHYST_MONOCHROME_MAP,
    CATALOG_ENTRIES,
    renderSvg,
    rollModel
  };
})();
