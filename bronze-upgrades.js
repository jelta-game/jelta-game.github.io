// JELTA — 100 Sculpted Bronze Egg Upgrades for «Бронзовая полоска»
// Exact weighted probabilities summing to 100.00%, Base EV = 9 938.55 🥚, Total EV (with Black ×3 & Monochrome +25%) = 10 480.20 🥚
// Upgrade cost: 1 «Бронзовая полоска» (550 🥚) + 10 000 🥚 = 10 550 🥚 (99.34% Gross RTP / 98.35% Net RTP after 1% Bank fee)
(function () {
  const UPGRADE_COST = 10000;
  let svgUidCounter = 0;

  const PALETTES = {
    raw:       { hi: '#D4A574', mid: '#8C5B32', dark: '#422611', rim: '#ECCBA3', acc: '#69401E' },
    copper:    { hi: '#E89B66', mid: '#B05727', dark: '#54220B', rim: '#FFC496', acc: '#D4733B' },
    patina:    { hi: '#7EC4AE', mid: '#448270', dark: '#1D4037', rim: '#BCE8D8', acc: '#B58048' },
    champagne: { hi: '#DFC598', mid: '#A88652', dark: '#523E20', rim: '#F4E1BE', acc: '#C7A36B' },
    rose:      { hi: '#E39786', mid: '#A85243', dark: '#4F1E16', rim: '#F8BFB3', acc: '#D17462' },
    smoked:    { hi: '#7D6A5C', mid: '#45372E', dark: '#1A1310', rim: '#CCA26B', acc: '#B88446' },
    burnished: { hi: '#EBC07A', mid: '#AD7228', dark: '#4A2B0A', rim: '#FCE0A6', acc: '#CC8D3B' },
    corinth:   { hi: '#5C463A', mid: '#2B1E18', dark: '#0F0A08', rim: '#E3B266', acc: '#C48E40' },
    molten:    { hi: '#F2AE52', mid: '#9E4316', dark: '#300E04', rim: '#FFD78A', acc: '#FF6B24' },
    museum:    { hi: '#F0C782', mid: '#A86A22', dark: '#381E07', rim: '#FFE6B0', acc: '#D98B32' }
  };

  // [num, name, chancePct, chanceNum, price, tier, paletteKey, shapeKey, gemColor]
  const RAW_MODELS = [
    // Tier 1: 2.1% (20 models = 42.0%) | 600 .. 1 170
    [1,  "Бронзовая гирька",        "2.1%",  2.1,   600, 1, "raw",       "weight",     null],
    [2,  "Бубенчик ямщика",         "2.1%",  2.1,   630, 1, "champagne", "jingle",     null],
    [3,  "Напёрсток-купол",         "2.1%",  2.1,   660, 1, "copper",    "thimble",    null],
    [4,  "Амбарный замочек",        "2.1%",  2.1,   690, 1, "smoked",    "padlock",    null],
    [5,  "Малая кадильница",        "2.1%",  2.1,   720, 1, "patina",    "censer1",    "#F59E0B"],
    [6,  "Кубышка-копилка",         "2.1%",  2.1,   750, 1, "raw",       "coinpot",    "#D99B38"],
    [7,  "Слиток-капля 999",        "2.1%",  2.1,   780, 1, "burnished", "ingotdrop",  null],
    [8,  "Масляная лампадка",       "2.1%",  2.1,   810, 1, "copper",    "oillamp",    "#F59E0B"],
    [9,  "Кувшинчик-капля",         "2.1%",  2.1,   840, 1, "rose",      "jug",        null],
    [10, "Пушечное ядро",           "2.1%",  2.1,   870, 1, "smoked",    "bomb",       "#F97316"],
    [11, "Колокольчик литой",       "2.1%",  2.1,   900, 1, "champagne", "bell",       null],
    [12, "Солонка кузнеца",         "2.1%",  2.1,   930, 1, "raw",       "shaker",     null],
    [13, "Сургучная печать",        "2.1%",  2.1,   960, 1, "copper",    "seal",       null],
    [14, "Фляга путника",           "2.1%",  2.1,   990, 1, "raw",       "canteen",    null],
    [15, "Шкатулка-жёлудь",         "2.1%",  2.1,  1020, 1, "raw",       "acorn",      null],
    [16, "Котелок на ножках",       "2.1%",  2.1,  1050, 1, "smoked",    "cauldron",   "#34D399"],
    [17, "Отвес зодчего",           "2.1%",  2.1,  1080, 1, "champagne", "plumb",      null],
    [18, "Окарина-свисток",         "2.1%",  2.1,  1110, 1, "patina",    "ocarina",    null],
    [19, "Вазочка с патиной",       "2.1%",  2.1,  1140, 1, "patina",    "vase",       null],
    [20, "Бронзовая матрёшка",      "2.1%",  2.1,  1170, 1, "rose",      "matryoshka", "#E05252"],

    // Tier 2: 1.5% (15 models = 22.5%) | 1 300 .. 2 560
    [21, "Амфора с патиной",        "1.5%",  1.5,  1300, 2, "patina",    "amphora",    null],
    [22, "Корабельный фонарь",      "1.5%",  1.5,  1390, 2, "patina",    "lantern",    "#FBBF24"],
    [23, "Медный самоварчик",       "1.5%",  1.5,  1480, 2, "copper",    "samovar",    null],
    [24, "Компас капитана",         "1.5%",  1.5,  1570, 2, "burnished", "compass",    "#E05252"],
    [25, "Заварной чайник",         "1.5%",  1.5,  1660, 2, "rose",      "teapot",     null],
    [26, "Песочная капсула",        "1.5%",  1.5,  1750, 2, "copper",    "hourglass",  "#F2C97D"],
    [27, "Бронзовый глобус",        "1.5%",  1.5,  1840, 2, "patina",    "globe",      null],
    [28, "Колба алхимика",          "1.5%",  1.5,  1930, 2, "copper",    "alembic",    "#C084FC"],
    [29, "Кубок винодела",          "1.5%",  1.5,  2020, 2, "rose",      "goblet",     "#DC2626"],
    [30, "Античная урна",           "1.5%",  1.5,  2110, 2, "champagne", "urn",        null],
    [31, "Бронзовый флакон",        "1.5%",  1.5,  2200, 2, "rose",      "perfume",    "#F472B6"],
    [32, "Винный бочонок",          "1.5%",  1.5,  2290, 2, "raw",       "barrel",     null],
    [33, "Клетка с птичкой",        "1.5%",  1.5,  2380, 2, "champagne", "birdcage",   "#EAB308"],
    [34, "Часы-луковица",           "1.5%",  1.5,  2470, 2, "burnished", "pocketwatch","#D97706"],
    [35, "Дымящее кадило",          "1.5%",  1.5,  2560, 2, "smoked",    "censer2",    "#F97316"],

    // Tier 3: 1.0% (15 models = 15.0%) | 2 800 .. 5 250
    [36, "Бронзовая сова",          "1.0%",  1.0,  2800, 3, "raw",       "owl",        "#F59E0B"],
    [37, "Бронзовый пингвин",       "1.0%",  1.0,  2975, 3, "smoked",    "penguin",    "#D97706"],
    [38, "Черепаха долголетия",     "1.0%",  1.0,  3150, 3, "patina",    "tortoise",   "#34D399"],
    [39, "Жаба на монете",          "1.0%",  1.0,  3325, 3, "champagne", "frog",       "#EAB308"],
    [40, "Бронзовый ёжик",          "1.0%",  1.0,  3500, 3, "raw",       "hedgehog",   null],
    [41, "Жук-скарабей",            "1.0%",  1.0,  3675, 3, "patina",    "scarab",     "#2DD4BF"],
    [42, "Бронзовая улитка",        "1.0%",  1.0,  3850, 3, "copper",    "snail",      null],
    [43, "Рыбка-фугу",              "1.0%",  1.0,  4025, 3, "champagne", "puffer",     "#60A5FA"],
    [44, "Бронзовый котёнок",       "1.0%",  1.0,  4200, 3, "rose",      "kitten",     "#F472B6"],
    [45, "Таёжный медведь",         "1.0%",  1.0,  4375, 3, "raw",       "bear",       null],
    [46, "Бронзовый лисёнок",       "1.0%",  1.0,  4550, 3, "copper",    "fox",        "#F59E0B"],
    [47, "Птенчик из бронзы",       "1.0%",  1.0,  4725, 3, "burnished", "chick",      "#EA580C"],
    [48, "Бронзовый морж",          "1.0%",  1.0,  4900, 3, "smoked",    "walrus",     null],
    [49, "Бронзовый кролик",        "1.0%",  1.0,  5075, 3, "champagne", "bunny",      "#E87992"],
    [50, "Кот Бастет",              "1.0%",  1.0,  5250, 3, "corinth",   "bastet",     "#10B981"],

    // Tier 4: 0.7% (14 models = 9.8%) | 5 800 .. 13 600
    [51, "Бронзовый спартанец",     "0.7%",  0.7,  5800, 4, "burnished", "spartan",    "#DC2626"],
    [52, "Медно-бронзовый водолаз", "0.7%",  0.7,  6400, 4, "copper",    "diver",      "#38BDF8"],
    [53, "Бронзовый викинг",        "0.7%",  0.7,  7000, 4, "smoked",    "viking",     "#EA580C"],
    [54, "Бронзовый рыцарь",        "0.7%",  0.7,  7600, 4, "champagne", "knighthelm", "#B45309"],
    [55, "Бронзовый гладиатор",     "0.7%",  0.7,  8200, 4, "copper",    "gladiator",  "#D97706"],
    [56, "Бронзовый кабуто",        "0.7%",  0.7,  8800, 4, "corinth",   "kabuto",     "#DC2626"],
    [57, "Бронзовый маяк",          "0.7%",  0.7,  9400, 4, "patina",    "lighthouse", "#FBBF24"],
    [58, "Бронзовый автоматон",     "0.7%",  0.7, 10000, 4, "copper",    "robot",      "#F59E0B"],
    [59, "Кованый голем-тигель",    "0.7%",  0.7, 10600, 4, "smoked",    "golem",      "#F97316"],
    [60, "Бронзовая горгулья",      "0.7%",  0.7, 11200, 4, "patina",    "gargoyle",   "#F59E0B"],
    [61, "Бронзовый батискаф",      "0.7%",  0.7, 11800, 4, "patina",    "sub",        "#38BDF8"],
    [62, "Бронзовый паровоз",       "0.7%",  0.7, 12400, 4, "smoked",    "loco",       "#F97316"],
    [63, "Бронзовый конь-фигура",   "0.7%",  0.7, 13000, 4, "corinth",   "chessking",  "#D99B38"],
    [64, "Заводная бронзовая сова", "0.7%",  0.7, 13600, 4, "burnished", "mechow",     "#F59E0B"],

    // Tier 5: 0.5% (11 models = 5.5%) | 15 500 .. 33 000
    [65, "Бронзовый хронометр",     "0.5%",  0.5, 15500, 5, "burnished", "chronometer","#D97706"],
    [66, "Бронзовая шкатулка",      "0.5%",  0.5, 17250, 5, "rose",      "musicegg",   "#DC2626"],
    [67, "Бронзовый граммофон",     "0.5%",  0.5, 19000, 5, "champagne", "gramophone", "#D97706"],
    [68, "Храмовый бронзовый слон", "0.5%",  0.5, 20750, 5, "corinth",   "elephant",   "#DC2626"],
    [69, "Бронзовый павлин",        "0.5%",  0.5, 22500, 5, "patina",    "peacock",    "#10B981"],
    [70, "Бронзовый сфинкс",        "0.5%",  0.5, 24250, 5, "burnished", "sphinx",     "#2DD4BF"],
    [71, "Бронзовая маска",         "0.5%",  0.5, 26000, 5, "corinth",   "venice",     "#DC2626"],
    [72, "Бронзовая Горгона",       "0.5%",  0.5, 27750, 5, "patina",    "medusa",     "#34D399"],
    [73, "Бронзовая чаша-кубок",    "0.5%",  0.5, 29500, 5, "burnished", "grail",      "#DC2626"],
    [74, "Перегонный куб бронзы",   "0.5%",  0.5, 31250, 5, "copper",    "reactor",    "#F97316"],
    [75, "Бронзовый сундук-сейф",   "0.5%",  0.5, 33000, 5, "smoked",    "chest",      "#D97706"],

    // Tier 6: 0.3% (9 models = 2.7%) | 38 000 .. 62 000
    [76, "Бронзовый фараон",        "0.3%",  0.3, 38000, 6, "corinth",   "pharaoh",    "#2DD4BF"],
    [77, "Бронзовый грифон",        "0.3%",  0.3, 41000, 6, "burnished", "griffin",    "#EA580C"],
    [78, "Бронзовый бык кузни",     "0.3%",  0.3, 44000, 6, "copper",    "bull",       "#F97316"],
    [79, "Бронзовый лев-страж",     "0.3%",  0.3, 47000, 6, "burnished", "lion",       "#DC2626"],
    [80, "Бронзовый Дарума",        "0.3%",  0.3, 50000, 6, "corinth",   "daruma",     "#DC2626"],
    [81, "Бронзовый Минотавр",      "0.3%",  0.3, 53000, 6, "corinth",   "minotaur",   "#F97316"],
    [82, "Бронзовый мех-краб",      "0.3%",  0.3, 56000, 6, "copper",    "crab",       "#38BDF8"],
    [83, "Бронзовый осьминог",      "0.3%",  0.3, 59000, 6, "patina",    "kraken",     "#2DD4BF"],
    [84, "Бронзовый Царь-Колокол",  "0.3%",  0.3, 62000, 6, "patina",    "tsarbell",   "#D99B38"],

    // Tier 7: 0.2% (7 models = 1.4%) | 72 000 .. 144 000
    [85, "Бронзовая держава",       "0.2%",  0.2, 72000, 7, "corinth",   "orb",        "#DC2626"],
    [86, "Бронзовый лев-монарх",    "0.2%",  0.2, 84000, 7, "museum",    "crownlion",  "#DC2626"],
    [87, "Кованый Феникс бронзы",   "0.2%",  0.2, 96000, 7, "molten",    "phoenix",    "#FF6B24"],
    [88, "Бронзовый Дракон кузни",  "0.2%",  0.2,108000, 7, "molten",    "dragon",     "#FF5722"],
    [89, "Бронзовый Нептун",        "0.2%",  0.2,120000, 7, "patina",    "poseidon",   "#2DD4BF"],
    [90, "Расплавленный тигель",    "0.2%",  0.2,132000, 7, "molten",    "vulcan",     "#FF6B24"],
    [91, "Бронзовая армиллярия",    "0.2%",  0.2,144000, 7, "museum",    "armillary",  "#D97706"],

    // Tier 8: 0.15% (5 models = 0.75%) | 175 000 .. 295 000
    [92, "Колосс Родосский",        "0.15%", 0.15,175000, 8, "museum",   "colossus",   "#F59E0B"],
    [93, "Бронзовый всадник",       "0.15%", 0.15,205000, 8, "patina",   "horseman",   "#D99B38"],
    [94, "Бронзовая карета-яйцо",   "0.15%", 0.15,235000, 8, "museum",   "carriage",   "#DC2626"],
    [95, "Бронзовый Фаберже",       "0.15%", 0.15,265000, 8, "corinth",  "fabbronze",  "#10B981"],
    [96, "Бронзовый Левиафан",      "0.15%", 0.15,295000, 8, "corinth",  "leviathan",  "#F97316"],

    // Tier 9: 0.1% (3 models = 0.30%) | 380 000 .. 500 000
    [97, "Трон Бронзового Дракона", "0.1%",  0.1, 380000, 9, "molten",   "impdragon",  "#FF5722"],
    [98, "Бронзовый Астроном-часы", "0.1%",  0.1, 440000, 9, "museum",   "astroclock", "#38BDF8"],
    [99, "Бронзовый Крылатый Страж","0.1%",  0.1, 500000, 9, "museum",   "guardian",   "#F59E0B"],

    // Tier 10: 0.05% (1 model = 0.05%) | 600 000 (×3 = 1 800 000 on Black!)
    [100,"Великий Тигель Бронзы",   "0.05%", 0.05,600000,10,"corinth",  "greatbronze","#FF5722"]
  ];

  const EGG_D = 'M60,20 C80,20 90,46 90,68 C90,89 77,102 60,102 C43,102 30,89 30,68 C30,46 40,20 60,20 Z';

  function gemSvg(cx, cy, r, color) {
    if (!color) return '';
    return `<g transform="translate(${cx} ${cy}) scale(${r/10})">
      <path d="M0 -11 9 0 0 11 -9 0Z" fill="${color}" stroke="#412415" stroke-width="3"/>
      <path d="M0 -11 9 0 0 11 -9 0Z" fill="none" stroke="#ffe8b8" stroke-width="1.6"/>
      <path d="M0 -10 0 10 -8 0Z" fill="#fff" opacity=".34"/>
      <path d="M-8 0 0 10 8 0 0 3Z" fill="#250b20" opacity=".52"/>
      <path d="M-5 -2 0 -8 3 -3 -1 -1Z" fill="#fff" opacity=".78"/></g>`;
  }

  function eggShell(g, p, sw = 2, customD = EGG_D) {
    return `<path d="${customD}" fill="${g}" stroke="${p.rim}" stroke-width="${sw}"/>
      <g transform="translate(60 61) scale(.91 .93) translate(-60 -61)" fill="none">
        <path d="${customD}" stroke="${p.dark}" stroke-width="1.35" opacity=".62"/>
        <path d="${customD}" stroke="${p.rim}" stroke-width="1" stroke-dasharray="1 3" opacity=".8"/>
      </g>
      ${customD === EGG_D ? `<path d="M35 55 Q39 24 61 24 Q45 28 35 55" fill="#fff8d7" opacity=".85"/>
        <path d="M36 77 Q44 97 64 96 Q81 94 87 73 Q82 103 58 100 Q40 97 36 77" fill="${p.rim}" opacity=".36"/>
        <path d="M78 36 Q88 50 86 74" fill="none" stroke="${p.rim}" stroke-width="1.2" opacity=".7"/>` : ''}`;
  }

  function rivets(pts, col) {
    return pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="${col}" stroke="#1a100a" stroke-width="0.6"/>`).join('');
  }

  function plinth(g, r, d) {
    return `<path d="M40,98 L80,98 L84,105 L36,105 Z" fill="${g}" stroke="${r}" stroke-width="1.5"/>
      <path d="M38 104H82L80 101H40Z" fill="${d}" opacity=".72"/>
      <path d="M41 100H79 M46 103H74" stroke="${r}" stroke-width=".85"/>
      <path d="M55 100H65L60 104Z" fill="#fff1bc"/>`;
  }

  function renderSculptedEgg(shape, g, p, gem) {
    const { dark: d, rim: r, acc: a } = p;
    const rad = deg => deg * Math.PI / 180;
    switch (shape) {
      case 'weight':
        return `<path d="M47,26 C47,10 73,10 73,26" fill="none" stroke="${r}" stroke-width="5.5"/><path d="M47,26 C47,10 73,10 73,26" fill="none" stroke="${d}" stroke-width="1.6"/>
          ${eggShell(g, p)}<path d="M35,88 Q60,94 85,88" fill="none" stroke="${r}" stroke-width="2"/>
          <rect x="38" y="96" width="44" height="7" rx="3" fill="${d}" stroke="${r}" stroke-width="1.6"/>
          <circle cx="60" cy="64" r="15" fill="${d}" opacity="0.35" stroke="${r}" stroke-width="1.2"/>
          <text x="60" y="70" text-anchor="middle" fill="${r}" font-size="16" font-weight="800" font-family="serif">1G</text>`;
      case 'jingle':
        return `<circle cx="60" cy="14" r="5.5" fill="none" stroke="${r}" stroke-width="3.2"/>
          ${eggShell(g, p)}<path d="M31,58 Q60,68 89,58" fill="none" stroke="${r}" stroke-width="4"/><path d="M31,58 Q60,68 89,58" fill="none" stroke="${d}" stroke-width="1.2"/>
          <path d="M38,78 Q60,87 82,78" fill="none" stroke="#180e08" stroke-width="5.5" stroke-linecap="round"/>
          <circle cx="38" cy="78" r="4.5" fill="#180e08" stroke="${r}" stroke-width="1.2"/><circle cx="82" cy="78" r="4.5" fill="#180e08" stroke="${r}" stroke-width="1.2"/>
          <circle cx="60" cy="83" r="4.5" fill="${r}" stroke="${d}" stroke-width="1"/>`;
      case 'thimble':
        return `${eggShell(g, p)}<rect x="33" y="90" width="54" height="9" rx="4" fill="${r}" stroke="${d}" stroke-width="1.6"/>
          <line x1="35" y1="94.5" x2="85" y2="94.5" stroke="${d}" stroke-width="1.2"/>
          <g fill="${d}" opacity="0.72">
            <circle cx="51" cy="36" r="2.2"/><circle cx="60" cy="34" r="2.2"/><circle cx="69" cy="36" r="2.2"/>
            <circle cx="44" cy="48" r="2.2"/><circle cx="55" cy="47" r="2.2"/><circle cx="65" cy="47" r="2.2"/><circle cx="76" cy="48" r="2.2"/>
            <circle cx="39" cy="60" r="2.2"/><circle cx="49" cy="60" r="2.2"/><circle cx="60" cy="60" r="2.2"/><circle cx="71" cy="60" r="2.2"/><circle cx="81" cy="60" r="2.2"/>
            <circle cx="42" cy="73" r="2.2"/><circle cx="54" cy="73" r="2.2"/><circle cx="66" cy="73" r="2.2"/><circle cx="78" cy="73" r="2.2"/>
            <circle cx="47" cy="83" r="2"/><circle cx="60" cy="84" r="2"/><circle cx="73" cy="83" r="2"/>
          </g>`;
      case 'padlock':
        return `<path d="M43,36 L43,18 C43,7 77,7 77,18 L77,36" fill="none" stroke="${r}" stroke-width="7"/>
          <path d="M43,36 L43,18 C43,7 77,7 77,18 L77,36" fill="none" stroke="${d}" stroke-width="2"/>
          ${eggShell(g, p)}${rivets([[38,54],[82,54],[42,84],[78,84]], r)}
          <rect x="47" y="47" width="26" height="38" rx="12" fill="none" stroke="${r}" stroke-width="1.5" opacity="0.6"/>
          <circle cx="60" cy="58" r="7" fill="#140c08" stroke="${r}" stroke-width="1.6"/><polygon points="56,63 64,63 67,80 53,80" fill="#140c08" stroke="${r}" stroke-width="1.2"/>`;
      case 'censer1':
        return `<line x1="60" y1="6" x2="60" y2="21" stroke="${r}" stroke-width="3"/><circle cx="60" cy="10" r="4" fill="none" stroke="${r}" stroke-width="2"/>
          <line x1="60" y1="14" x2="36" y2="54" stroke="${r}" stroke-width="1.4" opacity="0.75"/><line x1="60" y1="14" x2="84" y2="54" stroke="${r}" stroke-width="1.4" opacity="0.75"/>
          ${eggShell(g, p)}<path d="M30,58 Q60,65 90,58" fill="none" stroke="${r}" stroke-width="3.2"/>
          <ellipse cx="46" cy="44" rx="3" ry="5" fill="${gem||'#F59E0B'}"/><ellipse cx="60" cy="41" rx="3.5" ry="6" fill="${gem||'#F59E0B'}"/><ellipse cx="74" cy="44" rx="3" ry="5" fill="${gem||'#F59E0B'}"/>
          ${plinth(g, r, d)}`;
      case 'coinpot':
        return `${eggShell(g, p)}<ellipse cx="60" cy="24" rx="16" ry="5" fill="${d}" stroke="${r}" stroke-width="2"/>
          <rect x="51" y="22" width="18" height="3.5" rx="1.5" fill="#120a06"/>
          <circle cx="60" cy="15" r="7" fill="${gem||'#D99B38'}" stroke="${r}" stroke-width="1.6"/>
          <path d="M32,62 Q60,72 88,62 M34,70 Q60,80 86,70" fill="none" stroke="${r}" stroke-width="2"/>`;
      case 'ingotdrop':
        return `${eggShell(g, p)}<polygon points="40,48 80,48 84,78 36,78" fill="${d}" opacity="0.45" stroke="${r}" stroke-width="1.8"/>
          <polygon points="44,52 76,52 79,74 41,74" fill="none" stroke="${r}" stroke-width="1" opacity="0.6"/>
          <text x="60" y="68" text-anchor="middle" fill="${r}" font-size="14" font-weight="800" font-family="monospace">999</text>`;
      case 'oillamp':
        return `<path d="M32,68 C16,64 16,44 34,46" fill="none" stroke="${r}" stroke-width="5"/><path d="M84,54 L104,46 L93,68 Z" fill="${g}" stroke="${r}" stroke-width="2"/>
          <path d="M102,44 C106,30 112,35 106,47 Z" fill="${gem||'#F59E0B'}"/><path d="M103,44 C105,36 108,38 105,45 Z" fill="#FEF3C7"/>
          ${eggShell(g, p)}<path d="M33,62 Q60,70 87,62" fill="none" stroke="${r}" stroke-width="2.2"/>${plinth(g, r, d)}`;
      case 'jug':
        return `<path d="M86,42 C102,42 102,78 84,82" fill="none" stroke="${r}" stroke-width="5"/>
          <path d="M46,24 L40,12 L78,12 L74,24 Z" fill="${g}" stroke="${r}" stroke-width="2"/><path d="M40,12 L34,15 L44,19 Z" fill="${r}"/>
          ${eggShell(g, p)}<path d="M32,66 Q60,76 88,66 M34,74 Q60,84 86,74" fill="none" stroke="${r}" stroke-width="2"/>${plinth(g, r, d)}`;
      case 'bomb':
        return `<path d="M60,18 C64,8 76,6 83,12" fill="none" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="85" cy="12" r="5" fill="${gem||'#F97316'}"/><circle cx="85" cy="12" r="2.2" fill="#FEF08A"/>
          <rect x="51" y="16" width="18" height="7" rx="2" fill="${r}" stroke="${d}" stroke-width="1.5"/>
          ${eggShell(g, p)}<path d="M31,62 Q60,70 89,62" fill="none" stroke="${r}" stroke-width="4.5"/>
          ${rivets([[39,65],[50,67],[60,68],[70,67],[81,65]], d)}`;
      case 'bell':
        return `<circle cx="60" cy="14" r="6" fill="none" stroke="${r}" stroke-width="3.4"/>
          <path d="M60,20 C79,20 87,46 89,76 L97,91 L23,91 L31,76 C33,46 41,20 60,20 Z" fill="${g}" stroke="${r}" stroke-width="2.2"/>
          <path d="M34,58 Q60,64 86,58 M28,82 Q60,88 92,82" fill="none" stroke="${d}" stroke-width="2.6"/>
          <circle cx="60" cy="97" r="7" fill="${r}" stroke="${d}" stroke-width="1.6"/>
          <ellipse cx="47" cy="40" rx="6.5" ry="13" transform="rotate(-14 47 40)" fill="#fff" opacity="0.22"/>`;
      case 'shaker':
        return `${eggShell(g, p)}<path d="M39,34 Q60,41 81,34" fill="none" stroke="${r}" stroke-width="2.8"/>
          <g fill="#180e08"><circle cx="53" cy="26" r="2.1"/><circle cx="60" cy="24" r="2.1"/><circle cx="67" cy="26" r="2.1"/><circle cx="56" cy="31" r="2"/><circle cx="64" cy="31" r="2"/></g>
          <path d="M44,44 L44,92 M60,44 L60,94 M76,44 L76,92" stroke="${d}" stroke-width="1.6" opacity="0.45"/>${plinth(g, r, d)}`;
      case 'seal':
        return `<circle cx="60" cy="14" r="7.5" fill="${r}" stroke="${d}" stroke-width="1.6"/><rect x="54" y="18" width="12" height="6" fill="${d}"/>
          ${eggShell(g, p)}<path d="M34,78 Q60,86 86,78" fill="none" stroke="${r}" stroke-width="2.8"/>
          <ellipse cx="60" cy="99" rx="29" ry="7" fill="${g}" stroke="${r}" stroke-width="2.2"/>
          <ellipse cx="60" cy="99" rx="21" ry="4" fill="none" stroke="${d}" stroke-width="1.4"/>`;
      case 'canteen':
        return `<rect x="52" y="11" width="16" height="11" rx="2" fill="${d}" stroke="${r}" stroke-width="1.8"/>
          <circle cx="32" cy="48" r="4" fill="none" stroke="${r}" stroke-width="2.5"/><circle cx="88" cy="48" r="4" fill="none" stroke="${r}" stroke-width="2.5"/>
          ${eggShell(g, p)}<path d="M38,31 L82,92 M82,31 L38,92" stroke="${d}" stroke-width="5.5" opacity="0.8"/>
          <circle cx="60" cy="61" r="8.5" fill="${r}" stroke="${d}" stroke-width="1.8"/><circle cx="60" cy="61" r="3.5" fill="${d}"/>`;
      case 'acorn':
        return `<path d="M60,20 L60,10 C65,7 70,10 69,14" fill="none" stroke="${r}" stroke-width="3.8" stroke-linecap="round"/>
          ${eggShell(g, p)}<path d="M30,52 C32,23 46,18 60,18 C74,18 88,23 90,52 Q60,61 30,52 Z" fill="${d}" stroke="${r}" stroke-width="2.2"/>
          <path d="M36,36 L50,54 M50,23 L68,55 M66,23 L83,48 M50,23 L35,46 M68,23 L50,55 M82,32 L66,55" stroke="${r}" stroke-width="1.3" opacity="0.65"/>`;
      case 'cauldron':
        return `<ellipse cx="60" cy="24" rx="23" ry="7" fill="${d}" stroke="${r}" stroke-width="2.2"/>
          <circle cx="51" cy="17" r="4.5" fill="${gem||'#34D399'}" opacity="0.9"/><circle cx="64" cy="13" r="5.5" fill="${gem||'#34D399'}" opacity="0.9"/><circle cx="71" cy="20" r="3" fill="${gem||'#34D399'}"/>
          <path d="M30,50 C18,50 18,68 30,70 M90,50 C102,50 102,68 90,70" fill="none" stroke="${r}" stroke-width="3.8"/>
          ${eggShell(g, p)}<path d="M31,58 Q60,66 89,58" fill="none" stroke="${r}" stroke-width="2.5"/>
          <rect x="38" y="96" width="9" height="10" rx="3" fill="${d}" stroke="${r}" stroke-width="1.5"/><rect x="73" y="96" width="9" height="10" rx="3" fill="${d}" stroke="${r}" stroke-width="1.5"/>`;
      case 'plumb':
        return `<circle cx="60" cy="13" r="5.5" fill="none" stroke="${r}" stroke-width="3"/>
          <path d="M60,19 C83,19 89,45 84,68 C78,87 67,99 60,110 C53,99 42,87 36,68 C31,45 37,19 60,19 Z" fill="${g}" stroke="${r}" stroke-width="2.2"/>
          <path d="M36,52 Q60,60 84,52 M40,74 Q60,82 80,74" fill="none" stroke="${r}" stroke-width="2.4"/>
          <ellipse cx="47" cy="39" rx="6" ry="13" transform="rotate(-14 47 39)" fill="#fff" opacity="0.22"/>`;
      case 'ocarina':
        return `<polygon points="84,46 102,42 98,58 84,60" fill="${g}" stroke="${r}" stroke-width="2.2"/>
          ${eggShell(g, p)}<path d="M34,42 Q60,34 86,42" fill="none" stroke="${a}" stroke-width="2.5"/>
          <circle cx="46" cy="52" r="4.5" fill="#140c08" stroke="${r}" stroke-width="1.4"/><circle cx="60" cy="49" r="4.5" fill="#140c08" stroke="${r}" stroke-width="1.4"/>
          <circle cx="74" cy="55" r="3.8" fill="#140c08" stroke="${r}" stroke-width="1.4"/><circle cx="52" cy="69" r="5" fill="#140c08" stroke="${r}" stroke-width="1.4"/>
          <circle cx="67" cy="71" r="3.8" fill="#140c08" stroke="${r}" stroke-width="1.4"/>`;
      case 'vase':
        return `<path d="M45,24 L40,11 L80,11 L75,24 Z" fill="${g}" stroke="${r}" stroke-width="2.2"/>
          ${eggShell(g, p)}<path d="M31,56 Q45,46 60,56 Q75,66 89,56 M32,68 Q46,58 60,68 Q74,78 88,68" fill="none" stroke="${a}" stroke-width="2.6"/>${plinth(g, r, d)}`;
      case 'matryoshka':
        return `${eggShell(g, p)}<path d="M38,48 C38,28 82,28 82,48 C78,60 42,60 38,48 Z" fill="${d}" stroke="${r}" stroke-width="1.8"/>
          <circle cx="60" cy="44" r="14" fill="#FDE6C4" stroke="${r}" stroke-width="1.6"/>
          <circle cx="55" cy="43" r="2" fill="#2a160c"/><circle cx="65" cy="43" r="2" fill="#2a160c"/>
          <circle cx="50" cy="47" r="2.2" fill="#F87171" opacity="0.65"/><circle cx="70" cy="47" r="2.2" fill="#F87171" opacity="0.65"/>
          <path d="M57,49 Q60,52 63,49" fill="none" stroke="#991b1b" stroke-width="1.6"/>
          <circle cx="60" cy="76" r="10" fill="${gem||'#E05252'}" stroke="${r}" stroke-width="1.8"/><circle cx="60" cy="76" r="4" fill="${r}"/>`;
      case 'amphora':
        return `<path d="M46,30 C20,28 18,68 35,74 M74,30 C100,28 102,68 85,74" fill="none" stroke="${r}" stroke-width="5"/>
          <rect x="46" y="11" width="28" height="10" rx="3" fill="${g}" stroke="${r}" stroke-width="2"/>
          ${eggShell(g, p)}<path d="M31,54 L89,54 M31,68 L89,68" stroke="${a}" stroke-width="2.8"/>
          <path d="M34,61 L42,57 L50,61 L58,57 L66,61 L74,57 L82,61" fill="none" stroke="${r}" stroke-width="1.8"/>${plinth(g, r, d)}`;
      case 'lantern':
        return `<path d="M46,22 C46,9 74,9 74,22" fill="none" stroke="${r}" stroke-width="3.5"/>
          ${eggShell(g, p)}<ellipse cx="60" cy="63" rx="22" ry="26" fill="rgba(251,191,36,0.28)" stroke="${r}" stroke-width="2.2"/>
          <ellipse cx="60" cy="63" rx="11" ry="16" fill="${gem||'#FBBF24'}"/><ellipse cx="60" cy="61" rx="5" ry="9" fill="#FEF9C3"/>
          <line x1="60" y1="37" x2="60" y2="89" stroke="${d}" stroke-width="2.5"/><line x1="38" y1="63" x2="82" y2="63" stroke="${d}" stroke-width="2.5"/>${plinth(g, r, d)}`;
      case 'samovar':
        return `<path d="M32,46 C18,46 18,68 32,70 M88,46 C102,46 102,68 88,70" fill="none" stroke="${r}" stroke-width="3.8"/>
          <polygon points="46,22 50,9 70,9 74,22" fill="${r}" stroke="${d}" stroke-width="1.6"/>
          ${eggShell(g, p)}<path d="M34,42 Q60,48 86,42" fill="none" stroke="${r}" stroke-width="2.2"/>
          <circle cx="60" cy="68" r="7" fill="${r}" stroke="${d}" stroke-width="1.6"/><rect x="57" y="74" width="6" height="11" rx="2" fill="${r}"/>${plinth(g, r, d)}`;
      case 'compass':
        return `<circle cx="60" cy="13" r="5.5" fill="none" stroke="${r}" stroke-width="3.2"/>
          ${eggShell(g, p)}<circle cx="60" cy="63" r="23" fill="#18120e" stroke="${r}" stroke-width="2.6"/>
          <circle cx="60" cy="63" r="18" fill="none" stroke="${r}" stroke-width="1" stroke-dasharray="2 3"/>
          <polygon points="60,43 65,63 60,67 55,63" fill="${gem||'#E05252'}"/><polygon points="60,83 65,63 60,59 55,63" fill="${r}"/>
          <circle cx="60" cy="63" r="3.5" fill="${r}"/>`;
      case 'teapot':
        return `<path d="M32,70 C14,68 14,42 26,36" fill="none" stroke="${r}" stroke-width="5.5" stroke-linecap="round"/>
          <path d="M88,46 C104,46 104,78 86,80" fill="none" stroke="${r}" stroke-width="4.8"/>
          <circle cx="60" cy="14" r="5.5" fill="${r}" stroke="${d}" stroke-width="1.6"/>
          ${eggShell(g, p)}<path d="M36,36 Q60,45 84,36 M32,68 Q60,78 88,68" fill="none" stroke="${r}" stroke-width="2.2"/>${plinth(g, r, d)}`;
      case 'hourglass':
        return `<rect x="38" y="15" width="44" height="7" rx="3" fill="${r}" stroke="${d}" stroke-width="1.6"/>
          <rect x="38" y="97" width="44" height="7" rx="3" fill="${r}" stroke="${d}" stroke-width="1.6"/>
          ${eggShell(g, p)}<path d="M43,33 L77,33 C77,52 64,58 60,62 C64,66 77,72 77,89 L43,89 C43,72 56,66 60,62 C56,58 43,52 43,33 Z" fill="#16100c" stroke="${r}" stroke-width="2"/>
          <polygon points="48,39 72,39 60,58" fill="${gem||'#F2C97D'}"/><polygon points="47,87 73,87 60,72" fill="${gem||'#F2C97D'}"/>`;
      case 'globe':
        return `<path d="M60,12 A48,48 0 0,1 60,104" fill="none" stroke="${r}" stroke-width="4.2"/>
          ${eggShell(g, p)}<ellipse cx="60" cy="61" rx="14" ry="40" fill="none" stroke="${r}" stroke-width="1.6"/>
          <ellipse cx="60" cy="61" rx="24" ry="38" fill="none" stroke="${r}" stroke-width="1.1" opacity="0.6"/>
          <line x1="31" y1="61" x2="89" y2="61" stroke="${r}" stroke-width="1.8"/><line x1="35" y1="43" x2="85" y2="43" stroke="${r}" stroke-width="1.2" opacity="0.7"/>
          ${plinth(g, r, d)}`;
      case 'alembic':
        return `<path d="M60,20 C60,7 86,7 98,30" fill="none" stroke="${r}" stroke-width="6" stroke-linecap="round"/>
          <circle cx="100" cy="40" r="4.5" fill="${gem||'#C084FC'}"/>
          ${eggShell(g, p)}<ellipse cx="60" cy="70" rx="22" ry="18" fill="${gem||'#C084FC'}" opacity="0.6" stroke="${r}" stroke-width="2"/>
          <circle cx="53" cy="66" r="3" fill="#fff" opacity="0.5"/><circle cx="66" cy="73" r="4" fill="#fff" opacity="0.4"/>`;
      case 'goblet':
        return `${eggShell(g, p, 2.2, 'M31,24 L89,24 C90,64 78,86 60,86 C42,86 30,64 31,24 Z')}
          <path d="M33,36 L87,36" stroke="${r}" stroke-width="2.4"/><rect x="55" y="85" width="10" height="12" fill="${r}"/>
          <ellipse cx="60" cy="100" rx="23" ry="6" fill="${g}" stroke="${r}" stroke-width="2"/>${gemSvg(60, 56, 8, gem)}`;
      case 'urn':
        return `<polygon points="48,22 60,9 72,22" fill="${r}" stroke="${d}" stroke-width="1.6"/>
          <path d="M32,46 C20,46 20,66 32,68 M88,46 C100,46 100,66 88,68" fill="none" stroke="${r}" stroke-width="3.8"/>
          ${eggShell(g, p)}<path d="M33,52 Q60,62 87,52 M33,72 Q60,82 87,72" fill="none" stroke="${r}" stroke-width="2.2"/>
          <circle cx="60" cy="64" r="6" fill="none" stroke="${r}" stroke-width="2"/>${plinth(g, r, d)}`;
      case 'perfume':
        return `<polygon points="51,22 46,9 74,9 69,22" fill="${gem||'#F472B6'}" stroke="${r}" stroke-width="1.8"/>
          ${eggShell(g, p)}<path d="M43,24 Q37,62 43,98 M60,20 L60,102 M77,24 Q83,62 77,98" fill="none" stroke="${r}" stroke-width="1.6" opacity="0.6"/>
          ${gemSvg(60, 62, 7.5, gem)}${plinth(g, r, d)}`;
      case 'barrel':
        return `${eggShell(g, p)}<path d="M34,40 Q60,47 86,40 M30,62 Q60,69 90,62 M34,82 Q60,89 86,82" fill="none" stroke="${d}" stroke-width="5"/>
          ${rivets([[40,42],[60,44],[80,42],[40,84],[60,86],[80,84]], r)}<circle cx="60" cy="72" r="5.5" fill="${r}" stroke="${d}" stroke-width="1.6"/>`;
      case 'birdcage':
        return `<circle cx="60" cy="13" r="5" fill="none" stroke="${r}" stroke-width="3"/>
          ${eggShell(g, p)}<path d="M43,24 Q37,62 43,98 M60,20 L60,102 M77,24 Q83,62 77,98" fill="none" stroke="${d}" stroke-width="2.6"/>
          <ellipse cx="58" cy="66" rx="10" ry="8" fill="${gem||'#EAB308'}" stroke="${r}" stroke-width="1.6"/><polygon points="68,63 76,66 68,69" fill="${r}"/>${plinth(g, r, d)}`;
      case 'pocketwatch':
        return `<circle cx="60" cy="12" r="6" fill="none" stroke="${r}" stroke-width="3.2"/>
          ${eggShell(g, p)}<circle cx="60" cy="63" r="23" fill="#FFFBEB" stroke="${r}" stroke-width="2.8"/>
          <circle cx="60" cy="63" r="19" fill="none" stroke="${d}" stroke-width="1" stroke-dasharray="1.5 3.5"/>
          <line x1="60" y1="63" x2="60" y2="47" stroke="${d}" stroke-width="2.8" stroke-linecap="round"/>
          <line x1="60" y1="63" x2="73" y2="67" stroke="${d}" stroke-width="2.2" stroke-linecap="round"/><circle cx="60" cy="63" r="3.2" fill="${gem||'#D97706'}"/>`;
      case 'censer2':
        return `<line x1="60" y1="6" x2="60" y2="20" stroke="${r}" stroke-width="3.2"/>
          ${eggShell(g, p)}<path d="M31,56 Q60,66 89,56 M31,64 Q60,74 89,64" fill="none" stroke="${r}" stroke-width="2.4"/>
          <circle cx="46" cy="44" r="4" fill="${gem||'#F97316'}"/><circle cx="60" cy="40" r="4.5" fill="${gem||'#F97316'}"/><circle cx="74" cy="44" r="4" fill="${gem||'#F97316'}"/>
          <circle cx="52" cy="78" r="3.5" fill="${gem||'#F97316'}"/><circle cx="68" cy="78" r="3.5" fill="${gem||'#F97316'}"/>${plinth(g, r, d)}`;
      case 'owl':
        return `<polygon points="35,34 39,12 54,25" fill="${g}" stroke="${r}" stroke-width="2"/><polygon points="85,34 81,12 66,25" fill="${g}" stroke="${r}" stroke-width="2"/>
          <path d="M31,54 C20,64 22,86 35,90 M89,54 C100,64 98,86 85,90" fill="${g}" stroke="${r}" stroke-width="2"/>
          ${eggShell(g, p)}<circle cx="48" cy="47" r="9.5" fill="${d}" stroke="${r}" stroke-width="2.2"/><circle cx="72" cy="47" r="9.5" fill="${d}" stroke="${r}" stroke-width="2.2"/>
          <circle cx="48" cy="47" r="4.5" fill="${gem||'#F59E0B'}"/><circle cx="72" cy="47" r="4.5" fill="${gem||'#F59E0B'}"/>
          <circle cx="49" cy="46" r="1.5" fill="#fff"/><circle cx="73" cy="46" r="1.5" fill="#fff"/>
          <polygon points="55,54 65,54 60,65" fill="${r}" stroke="${d}" stroke-width="1.2"/>
          <path d="M42,72 Q51,78 60,72 Q69,78 78,72 M44,82 Q52,88 60,82 Q68,88 76,82" fill="none" stroke="${r}" stroke-width="1.8"/>`;
      case 'penguin':
        return `<path d="M31,52 C17,64 19,84 32,86 M89,52 C103,64 101,84 88,86" fill="${g}" stroke="${r}" stroke-width="2"/>
          ${eggShell(g, p)}<ellipse cx="60" cy="72" rx="20" ry="24" fill="${r}" opacity="0.48"/>
          <circle cx="49" cy="43" r="3.8" fill="${d}" stroke="${r}" stroke-width="1.2"/><circle cx="71" cy="43" r="3.8" fill="${d}" stroke="${r}" stroke-width="1.2"/>
          <polygon points="53,49 67,49 60,60" fill="${gem||'#D97706'}" stroke="${d}" stroke-width="1.2"/>
          <polygon points="52,64 60,68 68,64 68,71 60,68 52,71" fill="${d}" stroke="${r}" stroke-width="1"/>
          <ellipse cx="47" cy="102" rx="9" ry="4" fill="${r}"/><ellipse cx="73" cy="102" rx="9" ry="4" fill="${r}"/>`;
      case 'tortoise':
        return `<circle cx="60" cy="13" r="9.5" fill="${g}" stroke="${r}" stroke-width="2"/>
          <circle cx="56" cy="12" r="2.2" fill="${gem||'#34D399'}"/><circle cx="64" cy="12" r="2.2" fill="${gem||'#34D399'}"/>
          <ellipse cx="29" cy="48" rx="8" ry="11" fill="${d}" stroke="${r}" stroke-width="1.6"/><ellipse cx="91" cy="48" rx="8" ry="11" fill="${d}" stroke="${r}" stroke-width="1.6"/>
          <ellipse cx="33" cy="90" rx="8" ry="9" fill="${d}" stroke="${r}" stroke-width="1.6"/><ellipse cx="87" cy="90" rx="8" ry="9" fill="${d}" stroke="${r}" stroke-width="1.6"/>
          ${eggShell(g, p)}<polygon points="60,34 76,50 72,78 48,78 44,50" fill="none" stroke="${a}" stroke-width="2.6"/>
          <line x1="60" y1="34" x2="60" y2="20" stroke="${a}" stroke-width="2"/><line x1="44" y1="50" x2="31" y2="54" stroke="${a}" stroke-width="2"/><line x1="76" y1="50" x2="89" y2="54" stroke="${a}" stroke-width="2"/>`;
      case 'frog':
        return `<circle cx="43" cy="23" r="10.5" fill="${g}" stroke="${r}" stroke-width="2"/><circle cx="77" cy="23" r="10.5" fill="${g}" stroke="${r}" stroke-width="2"/>
          <circle cx="43" cy="23" r="4.5" fill="${gem||'#EAB308'}"/><circle cx="77" cy="23" r="4.5" fill="${gem||'#EAB308'}"/>
          <circle cx="43" cy="23" r="2" fill="#140c08"/><circle cx="77" cy="23" r="2" fill="#140c08"/>
          ${eggShell(g, p)}<path d="M38,53 Q60,64 82,53" fill="none" stroke="${d}" stroke-width="2.8"/>
          <circle cx="60" cy="59" r="7" fill="#EAB308" stroke="${d}" stroke-width="1.4"/><rect x="58" y="57" width="4" height="4" fill="${d}"/>
          <ellipse cx="41" cy="100" rx="11" ry="4.5" fill="${r}"/><ellipse cx="79" cy="100" rx="11" ry="4.5" fill="${r}"/>`;
      case 'hedgehog': {
        let sp = '';
        for (let i = 0; i < 11; i++) {
          const ang = rad(-165 + i * 15);
          sp += `<polygon points="${(60+28*Math.cos(ang-0.1)).toFixed(1)},${(58+34*Math.sin(ang-0.1)).toFixed(1)} ${(60+44*Math.cos(ang)).toFixed(1)},${(58+49*Math.sin(ang)).toFixed(1)} ${(60+28*Math.cos(ang+0.1)).toFixed(1)},${(58+34*Math.sin(ang+0.1)).toFixed(1)}" fill="${d}" stroke="${r}" stroke-width="1.2"/>`;
        }
        return `${sp}${eggShell(g, p)}<ellipse cx="60" cy="70" rx="19" ry="21" fill="${r}" opacity="0.48"/>
          <circle cx="51" cy="59" r="3.2" fill="#140c08"/><circle cx="69" cy="59" r="3.2" fill="#140c08"/><ellipse cx="60" cy="68" rx="5.5" ry="4" fill="#140c08"/>`;
      }
      case 'scarab':
        return `<path d="M36,40 L18,28 M30,60 L14,60 M36,84 L20,96 M84,40 L102,28 M90,60 L106,60 M84,84 L100,96" stroke="${r}" stroke-width="3.4" stroke-linecap="round"/>
          <circle cx="60" cy="12" r="8.5" fill="${gem||'#2DD4BF'}" stroke="${r}" stroke-width="1.8"/>
          ${eggShell(g, p)}<path d="M33,46 Q60,55 87,46" fill="none" stroke="${r}" stroke-width="2.6"/><line x1="60" y1="50" x2="60" y2="101" stroke="${d}" stroke-width="2.8"/>
          <path d="M42,64 L54,64 M66,64 L78,64 M44,78 L54,78 M66,78 L76,78" stroke="${r}" stroke-width="1.6" opacity="0.6"/>`;
      case 'snail':
        return `<line x1="49" y1="24" x2="40" y2="9" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/><circle cx="40" cy="9" r="3.5" fill="${r}"/>
          <line x1="71" y1="24" x2="80" y2="9" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/><circle cx="80" cy="9" r="3.5" fill="${r}"/>
          ${eggShell(g, p)}<path d="M60,64 C60,54 74,54 74,66 C74,82 44,85 43,66 C41,44 79,38 83,66" fill="none" stroke="${r}" stroke-width="3.2"/>
          <path d="M34,98 Q60,106 86,98" fill="none" stroke="${r}" stroke-width="3"/>`;
      case 'puffer':
        return `<polygon points="28,58 12,47 14,72" fill="${r}" stroke="${d}" stroke-width="1.4"/><polygon points="92,58 108,47 106,72" fill="${r}" stroke="${d}" stroke-width="1.4"/>
          <polygon points="60,20 52,7 68,7" fill="${r}"/>${eggShell(g, p)}
          <circle cx="47" cy="50" r="5.5" fill="${d}" stroke="${r}" stroke-width="1.6"/><circle cx="73" cy="50" r="5.5" fill="${d}" stroke="${r}" stroke-width="1.6"/>
          <circle cx="47" cy="50" r="2.4" fill="${gem||'#60A5FA'}"/><circle cx="73" cy="50" r="2.4" fill="${gem||'#60A5FA'}"/>
          <ellipse cx="60" cy="64" rx="6" ry="4" fill="#140c08" stroke="${r}" stroke-width="1.2"/>
          ${rivets([[40,74],[52,82],[68,82],[80,74],[60,90]], r)}`;
      case 'kitten':
        return `<polygon points="35,34 37,10 54,23" fill="${g}" stroke="${r}" stroke-width="2"/><polygon points="85,34 83,10 66,23" fill="${g}" stroke="${r}" stroke-width="2"/>
          <path d="M84,88 C104,84 106,62 95,56" fill="none" stroke="${r}" stroke-width="4.8" stroke-linecap="round"/>
          ${eggShell(g, p)}<circle cx="48" cy="47" r="4" fill="${gem||'#F472B6'}"/><circle cx="72" cy="47" r="4" fill="${gem||'#F472B6'}"/>
          <polygon points="56,54 64,54 60,59" fill="${r}"/><path d="M55,62 Q60,66 65,62" fill="none" stroke="${d}" stroke-width="1.8"/>
          <path d="M34,54 L46,56 M34,60 L46,60 M86,54 L74,56 M86,60 L74,60" stroke="${r}" stroke-width="1.6"/>`;
      case 'bear':
        return `<circle cx="37" cy="23" r="10.5" fill="${g}" stroke="${r}" stroke-width="2"/><circle cx="83" cy="23" r="10.5" fill="${g}" stroke="${r}" stroke-width="2"/>
          <circle cx="37" cy="23" r="5" fill="${d}"/><circle cx="83" cy="23" r="5" fill="${d}"/>
          ${eggShell(g, p)}<ellipse cx="60" cy="59" rx="15" ry="12" fill="${r}" opacity="0.52"/>
          <circle cx="48" cy="45" r="3.4" fill="#140c08"/><circle cx="72" cy="45" r="3.4" fill="#140c08"/><ellipse cx="60" cy="55" rx="5.5" ry="4" fill="#140c08"/>
          <path d="M55,63 Q60,67 65,63" fill="none" stroke="#140c08" stroke-width="1.8"/>`;
      case 'fox':
        return `<polygon points="33,34 35,9 54,23" fill="${g}" stroke="${r}" stroke-width="2"/><polygon points="87,34 85,9 66,23" fill="${g}" stroke="${r}" stroke-width="2"/>
          ${eggShell(g, p)}<polygon points="36,54 84,54 60,84" fill="${r}" opacity="0.48"/>
          <circle cx="48" cy="47" r="3.8" fill="${gem||'#F59E0B'}"/><circle cx="72" cy="47" r="3.8" fill="${gem||'#F59E0B'}"/>
          <ellipse cx="60" cy="64" rx="4.5" ry="3.5" fill="#140c08"/>`;
      case 'chick':
        return `<path d="M60,20 C56,9 64,7 67,18" fill="none" stroke="${r}" stroke-width="3.8" stroke-linecap="round"/>
          <path d="M30,60 C16,56 16,74 30,74 M90,60 C104,56 104,74 90,74" fill="${g}" stroke="${r}" stroke-width="2"/>
          ${eggShell(g, p)}<circle cx="48" cy="47" r="3.8" fill="#140c08"/><circle cx="72" cy="47" r="3.8" fill="#140c08"/>
          <polygon points="53,53 67,53 60,64" fill="${gem||'#EA580C'}" stroke="${d}" stroke-width="1.2"/>
          <path d="M34,82 L44,74 L54,84 L66,74 L76,84 L86,78" fill="none" stroke="${r}" stroke-width="2.2"/>`;
      case 'walrus':
        return `${eggShell(g, p)}<circle cx="48" cy="43" r="3.5" fill="#140c08"/><circle cx="72" cy="43" r="3.5" fill="#140c08"/>
          <ellipse cx="51" cy="58" rx="11" ry="7.5" fill="${r}" opacity="0.65"/><ellipse cx="69" cy="58" rx="11" ry="7.5" fill="${r}" opacity="0.65"/>
          <polygon points="47,62 53,62 49,89" fill="#F8E7C8" stroke="${d}" stroke-width="1.4"/><polygon points="67,62 73,62 71,89" fill="#F8E7C8" stroke="${d}" stroke-width="1.4"/>`;
      case 'bunny':
        return `<ellipse cx="47" cy="17" rx="7.5" ry="18" transform="rotate(-10 47 17)" fill="${g}" stroke="${r}" stroke-width="2"/>
          <ellipse cx="73" cy="17" rx="7.5" ry="18" transform="rotate(10 73 17)" fill="${g}" stroke="${r}" stroke-width="2"/>
          <ellipse cx="47" cy="18" rx="3.2" ry="11" transform="rotate(-10 47 18)" fill="${d}" opacity="0.5"/>
          <ellipse cx="73" cy="18" rx="3.2" ry="11" transform="rotate(10 73 18)" fill="${d}" opacity="0.5"/>
          ${eggShell(g, p)}<circle cx="49" cy="52" r="3.5" fill="#140c08"/><circle cx="71" cy="52" r="3.5" fill="#140c08"/>
          <polygon points="56,58 64,58 60,64" fill="${gem||'#E87992'}"/><path d="M55,67 Q60,71 65,67" fill="none" stroke="${d}" stroke-width="1.8"/>`;
      case 'bastet':
        return `<polygon points="37,34 39,7 54,23" fill="${g}" stroke="${r}" stroke-width="2.2"/><polygon points="83,34 81,7 66,23" fill="${g}" stroke="${r}" stroke-width="2.2"/>
          ${eggShell(g, p)}<circle cx="49" cy="48" r="4.5" fill="${gem||'#10B981'}" stroke="${r}" stroke-width="1"/><circle cx="71" cy="48" r="4.5" fill="${gem||'#10B981'}" stroke="${r}" stroke-width="1"/>
          <path d="M34,68 Q60,82 86,68 M36,75 Q60,88 84,75" fill="none" stroke="${r}" stroke-width="3"/>${gemSvg(60, 77, 6, gem)}`;
      case 'spartan':
        return `<path d="M28,32 C32,3 88,3 92,32 L79,32 C74,16 46,16 41,32 Z" fill="${gem||'#DC2626'}" stroke="${r}" stroke-width="2"/>
          <path d="M36,24 C44,12 76,12 84,24" fill="none" stroke="${r}" stroke-width="1.5" stroke-dasharray="3 2"/>
          ${eggShell(g, p)}<path d="M38,50 L82,50 L82,59 L64,59 L64,90 L56,90 L56,59 L38,59 Z" fill="#120a06" stroke="${r}" stroke-width="1.8"/>
          <path d="M34,42 Q60,36 86,42" fill="none" stroke="${r}" stroke-width="2.4"/>`;
      case 'diver':
        return `${eggShell(g, p)}<circle cx="60" cy="56" r="19" fill="${gem||'#38BDF8'}" opacity="0.72" stroke="${r}" stroke-width="4"/>
          <line x1="41" y1="56" x2="79" y2="56" stroke="${d}" stroke-width="2.8"/><line x1="60" y1="37" x2="60" y2="75" stroke="${d}" stroke-width="2.8"/>
          <circle cx="34" cy="56" r="5" fill="${d}" stroke="${r}" stroke-width="1.6"/><circle cx="86" cy="56" r="5" fill="${d}" stroke="${r}" stroke-width="1.6"/>
          <rect x="33" y="91" width="54" height="10" rx="4" fill="${g}" stroke="${r}" stroke-width="2"/>${rivets([[40,96],[50,96],[60,96],[70,96],[80,96]], r)}`;
      case 'viking':
        return `<path d="M34,42 C12,34 10,12 24,8 C22,22 28,28 41,32 Z" fill="#EFE0C6" stroke="${r}" stroke-width="2"/>
          <path d="M86,42 C108,34 110,12 96,8 C98,22 92,28 79,32 Z" fill="#EFE0C6" stroke="${r}" stroke-width="2"/>
          ${eggShell(g, p)}<path d="M31,52 L89,52" stroke="${r}" stroke-width="5"/><rect x="56" y="52" width="8" height="26" rx="2" fill="${r}" stroke="${d}" stroke-width="1.2"/>
          <circle cx="46" cy="63" r="5" fill="#120a06" stroke="${r}" stroke-width="2"/><circle cx="74" cy="63" r="5" fill="#120a06" stroke="${r}" stroke-width="2"/>
          <circle cx="46" cy="63" r="2.2" fill="${gem||'#EA580C'}"/><circle cx="74" cy="63" r="2.2" fill="${gem||'#EA580C'}"/>${rivets([[38,52],[50,52],[70,52],[82,52]], d)}`;
      case 'knighthelm':
        return `<path d="M60,20 C70,4 86,8 90,24 C76,20 68,24 60,24 Z" fill="${gem||'#B45309'}" stroke="${r}" stroke-width="1.6"/>
          ${eggShell(g, p)}<path d="M35,52 L60,44 L85,52 L85,60 L60,52 L35,60 Z" fill="#120a06" stroke="${r}" stroke-width="1.8"/>
          <line x1="42" y1="68" x2="54" y2="71" stroke="${d}" stroke-width="2.6"/><line x1="78" y1="68" x2="66" y2="71" stroke="${d}" stroke-width="2.6"/>
          <line x1="42" y1="77" x2="54" y2="80" stroke="${d}" stroke-width="2.6"/><line x1="78" y1="77" x2="66" y2="80" stroke="${d}" stroke-width="2.6"/>`;
      case 'gladiator':
        return `<ellipse cx="60" cy="86" rx="38" ry="8.5" fill="${g}" stroke="${r}" stroke-width="2.2"/>
          ${eggShell(g, p)}<rect x="39" y="42" width="42" height="28" rx="7" fill="#120a06" stroke="${r}" stroke-width="2.4"/>
          <line x1="49" y1="42" x2="49" y2="70" stroke="${r}" stroke-width="2.2"/><line x1="60" y1="42" x2="60" y2="70" stroke="${r}" stroke-width="2.2"/><line x1="71" y1="42" x2="71" y2="70" stroke="${r}" stroke-width="2.2"/>
          <line x1="39" y1="56" x2="81" y2="56" stroke="${r}" stroke-width="2"/>`;
      case 'kabuto':
        return `<path d="M24,28 C33,4 60,15 60,30 C60,15 87,4 96,28" fill="none" stroke="${r}" stroke-width="5.5" stroke-linecap="round"/>
          <path d="M24,78 L34,58 L86,58 L96,78 Z" fill="${d}" stroke="${r}" stroke-width="2"/>
          ${eggShell(g, p)}<rect x="37" y="52" width="46" height="24" rx="5" fill="${d}" stroke="${r}" stroke-width="2.2"/>
          <circle cx="48" cy="62" r="3.5" fill="${gem||'#DC2626'}"/><circle cx="72" cy="62" r="3.5" fill="${gem||'#DC2626'}"/>${gemSvg(60, 32, 6.5, gem)}`;
      case 'lighthouse':
        return `<polygon points="46,23 74,23 60,8" fill="${r}" stroke="${d}" stroke-width="1.6"/>
          ${eggShell(g, p)}<rect x="42" y="32" width="36" height="15" rx="3" fill="${gem||'#FBBF24'}" stroke="${r}" stroke-width="2.2"/>
          <line x1="54" y1="32" x2="54" y2="47" stroke="${d}" stroke-width="2"/><line x1="66" y1="32" x2="66" y2="47" stroke="${d}" stroke-width="2"/>
          <path d="M32,62 L88,62 M34,78 L86,78" stroke="${d}" stroke-width="4.5"/>${plinth(g, r, d)}`;
      case 'robot':
        return `<line x1="60" y1="20" x2="60" y2="8" stroke="${r}" stroke-width="3.2"/><circle cx="60" cy="8" r="4.5" fill="${gem||'#F59E0B'}" stroke="${r}" stroke-width="1.2"/>
          <rect x="24" y="50" width="8" height="16" rx="3" fill="${r}" stroke="${d}" stroke-width="1.4"/><rect x="88" y="50" width="8" height="16" rx="3" fill="${r}" stroke="${d}" stroke-width="1.4"/>
          ${eggShell(g, p)}<rect x="37" y="42" width="46" height="20" rx="6" fill="#120a06" stroke="${r}" stroke-width="2.2"/>
          <circle cx="49" cy="52" r="5" fill="${gem||'#F59E0B'}"/><circle cx="71" cy="52" r="5" fill="${gem||'#F59E0B'}"/>
          <rect x="44" y="72" width="32" height="13" rx="3" fill="${d}" stroke="${r}" stroke-width="1.6"/><line x1="52" y1="72" x2="52" y2="85" stroke="${r}" stroke-width="1.5"/><line x1="60" y1="72" x2="60" y2="85" stroke="${r}" stroke-width="1.5"/><line x1="68" y1="72" x2="68" y2="85" stroke="${r}" stroke-width="1.5"/>`;
      case 'golem':
        return `${eggShell(g, p)}<path d="M38,34 L52,52 L42,74 L50,92 M80,32 L68,54 L78,78 L68,94" fill="none" stroke="${gem||'#F97316'}" stroke-width="2.8"/>
          <polygon points="40,48 55,53 42,58" fill="${gem||'#F97316'}"/><polygon points="80,48 65,53 78,58" fill="${gem||'#F97316'}"/>
          ${rivets([[36,42],[84,42],[36,80],[84,80]], r)}`;
      case 'gargoyle':
        return `<path d="M32,54 L8,28 L16,72 L30,68 Z" fill="${g}" stroke="${r}" stroke-width="2"/><path d="M88,54 L112,28 L104,72 L90,68 Z" fill="${g}" stroke="${r}" stroke-width="2"/>
          <polygon points="41,26 45,10 54,22" fill="${r}"/><polygon points="79,26 75,10 66,22" fill="${r}"/>
          ${eggShell(g, p)}<circle cx="48" cy="50" r="4.2" fill="${gem||'#F59E0B'}"/><circle cx="72" cy="50" r="4.2" fill="${gem||'#F59E0B'}"/>
          <path d="M46,72 L52,66 L60,72 L68,66 L74,72" fill="none" stroke="${r}" stroke-width="2"/>${plinth(g, r, d)}`;
      case 'sub':
        return `<rect x="50" y="9" width="20" height="13" rx="3" fill="${g}" stroke="${r}" stroke-width="2"/>
          <polygon points="28,62 14,54 14,70" fill="${r}"/><polygon points="92,62 106,54 106,70" fill="${r}"/>
          ${eggShell(g, p)}<circle cx="60" cy="56" r="17" fill="${gem||'#38BDF8'}" opacity="0.75" stroke="${r}" stroke-width="4"/>
          ${rivets([[38,80],[49,83],[60,84],[71,83],[82,80]], r)}`;
      case 'loco':
        return `<rect x="52" y="7" width="16" height="15" rx="2" fill="${d}" stroke="${r}" stroke-width="2"/><rect x="48" y="6" width="24" height="5" rx="2" fill="${r}"/>
          ${eggShell(g, p)}<circle cx="60" cy="48" r="12" fill="${gem||'#F97316'}" stroke="${r}" stroke-width="3"/><circle cx="60" cy="48" r="5" fill="#FEF08A"/>
          <polygon points="36,96 84,96 90,105 30,105" fill="${d}" stroke="${r}" stroke-width="1.8"/>
          <line x1="45" y1="96" x2="42" y2="105" stroke="${r}" stroke-width="1.8"/><line x1="60" y1="96" x2="60" y2="105" stroke="${r}" stroke-width="1.8"/><line x1="75" y1="96" x2="78" y2="105" stroke="${r}" stroke-width="1.8"/>`;
      case 'chessking':
        return `<line x1="60" y1="5" x2="60" y2="22" stroke="${r}" stroke-width="4.5"/><line x1="51" y1="12" x2="69" y2="12" stroke="${r}" stroke-width="4.5"/>
          ${eggShell(g, p)}<path d="M33,42 Q60,51 87,42 M32,76 Q60,86 88,76" fill="none" stroke="${r}" stroke-width="3.2"/>${gemSvg(60, 60, 7, gem)}${plinth(g, r, d)}`;
      case 'mechow':
        return `<polygon points="35,34 39,12 54,25" fill="${g}" stroke="${r}" stroke-width="2"/><polygon points="85,34 81,12 66,25" fill="${g}" stroke="${r}" stroke-width="2"/>
          ${eggShell(g, p)}<circle cx="48" cy="47" r="9.5" fill="#120a06" stroke="${r}" stroke-width="2.2" stroke-dasharray="3 2"/>
          <circle cx="72" cy="47" r="9.5" fill="#120a06" stroke="${r}" stroke-width="2.2"/><circle cx="48" cy="47" r="4.2" fill="${gem||'#F59E0B'}"/><circle cx="72" cy="47" r="4.2" fill="${gem||'#F59E0B'}"/>
          <circle cx="60" cy="76" r="10" fill="none" stroke="${r}" stroke-width="2.4" stroke-dasharray="4 2"/><circle cx="60" cy="76" r="4" fill="${r}"/>`;
      case 'chronometer':
        return `<circle cx="60" cy="12" r="6" fill="none" stroke="${r}" stroke-width="3.2"/>
          ${eggShell(g, p, 2.2)}<circle cx="60" cy="60" r="23" fill="#140c08" stroke="${r}" stroke-width="2.8"/>
          <circle cx="52" cy="65" r="8" fill="none" stroke="${r}" stroke-width="2" stroke-dasharray="3 2"/>
          <line x1="60" y1="60" x2="60" y2="43" stroke="${r}" stroke-width="2.8"/><line x1="60" y1="60" x2="74" y2="63" stroke="${gem||'#D97706'}" stroke-width="2.4"/>${plinth(g, r, d)}`;
      case 'musicegg':
        return `<rect x="88" y="55" width="12" height="5.5" fill="${r}"/><circle cx="103" cy="58" r="6.5" fill="none" stroke="${r}" stroke-width="2.6"/>
          ${eggShell(g, p, 2.2)}<path d="M30,60 Q60,72 90,60" fill="none" stroke="${r}" stroke-width="3.6"/>
          <path d="M36,42 Q60,30 84,42 M36,78 Q60,90 84,78" fill="none" stroke="${r}" stroke-width="1.8"/>${gemSvg(60, 48, 7.5, gem)}${plinth(g, r, d)}`;
      case 'gramophone':
        return `<path d="M50,26 C50,6 84,2 99,18 C94,32 74,36 60,31 Z" fill="${g}" stroke="${r}" stroke-width="2.4"/>
          <ellipse cx="92" cy="18" rx="6" ry="12" transform="rotate(24 92 18)" fill="${d}" stroke="${r}" stroke-width="1.8"/>
          ${eggShell(g, p, 2.2)}<ellipse cx="60" cy="64" rx="21" ry="13" fill="${d}" stroke="${r}" stroke-width="2.2"/><circle cx="60" cy="64" r="5.5" fill="${gem||'#D97706'}"/>${plinth(g, r, d)}`;
      case 'elephant':
        return `<ellipse cx="24" cy="52" rx="13" ry="19" fill="${g}" stroke="${r}" stroke-width="2.2"/><ellipse cx="96" cy="52" rx="13" ry="19" fill="${g}" stroke="${r}" stroke-width="2.2"/>
          ${eggShell(g, p, 2.2)}<path d="M60,55 C60,77 73,83 70,94" fill="none" stroke="${r}" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M46,66 L34,80 M74,66 L86,80" stroke="#F8E7C8" stroke-width="3.8" stroke-linecap="round"/>
          <circle cx="48" cy="45" r="3.8" fill="${gem||'#DC2626'}"/><circle cx="72" cy="45" r="3.8" fill="${gem||'#DC2626'}"/>${gemSvg(60, 31, 6.5, gem)}${plinth(g, r, d)}`;
      case 'peacock': {
        let fan = '';
        for (let i = 0; i < 9; i++) {
          const ang = rad(-168 + i * 19.5);
          const cx = (60 + 45 * Math.cos(ang)).toFixed(1), cy = (58 + 45 * Math.sin(ang)).toFixed(1);
          fan += `<line x1="60" y1="60" x2="${cx}" y2="${cy}" stroke="${r}" stroke-width="1.4" opacity="0.65"/>
            <circle cx="${cx}" cy="${cy}" r="6.2" fill="${g}" stroke="${r}" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="2.8" fill="${gem||'#10B981'}"/>`;
        }
        return `${fan}${eggShell(g, p, 2.2)}<circle cx="50" cy="45" r="3.2" fill="${gem||'#10B981'}"/><circle cx="70" cy="45" r="3.2" fill="${gem||'#10B981'}"/>
          <polygon points="55,51 65,51 60,61" fill="${r}"/>${gemSvg(60, 75, 7.5, gem)}${plinth(g, r, d)}`;
      }
      case 'sphinx':
        return `<polygon points="30,36 90,36 98,88 22,88" fill="${g}" stroke="${r}" stroke-width="2.2"/>
          <path d="M28,50 L92,50 M26,64 L94,64 M24,78 L96,78" stroke="${d}" stroke-width="2.2"/>
          ${eggShell(g, p, 2.2)}<path d="M36,44 L84,44 M34,54 L86,54" stroke="${gem||'#2DD4BF'}" stroke-width="2.5"/>
          <circle cx="50" cy="61" r="3.2" fill="#140c08"/><circle cx="70" cy="61" r="3.2" fill="#140c08"/>${gemSvg(60, 31, 6.5, gem)}${plinth(g, r, d)}`;
      case 'venice':
        return `<path d="M60,20 C42,3 26,9 32,26 M60,20 C78,3 94,9 88,26" fill="none" stroke="${r}" stroke-width="3.8"/>
          ${eggShell(g, p, 2.2)}<ellipse cx="47" cy="54" rx="9.5" ry="5" fill="#100a08" stroke="${r}" stroke-width="2"/>
          <ellipse cx="73" cy="54" rx="9.5" ry="5" fill="#100a08" stroke="${r}" stroke-width="2"/>
          <path d="M36,72 Q60,84 84,72" fill="none" stroke="${r}" stroke-width="2"/>${gemSvg(60, 37, 7, gem)}`;
      case 'medusa': {
        let sn = '';
        for (let i = 0; i < 10; i++) {
          const ang = rad(-180 + i * 20);
          sn += `<path d="M${(60+27*Math.cos(ang)).toFixed(1)},${(45+23*Math.sin(ang)).toFixed(1)} Q${(60+37*Math.cos(ang+0.15)).toFixed(1)},${(45+30*Math.sin(ang+0.15)).toFixed(1)} ${(60+45*Math.cos(ang)).toFixed(1)},${(45+38*Math.sin(ang)).toFixed(1)}" fill="none" stroke="${r}" stroke-width="3.4" stroke-linecap="round"/>`;
        }
        return `${sn}${eggShell(g, p, 2.2)}<circle cx="48" cy="53" r="4.2" fill="${gem||'#34D399'}"/><circle cx="72" cy="53" r="4.2" fill="${gem||'#34D399'}"/>
          <path d="M49,72 Q60,65 71,72" fill="none" stroke="${r}" stroke-width="2.2"/>${plinth(g, r, d)}`;
      }
      case 'grail':
        return `<polygon points="47,22 60,8 73,22" fill="${r}" stroke="${d}" stroke-width="1.4"/>
          ${eggShell(g, p, 2.2)}<path d="M31,54 L89,54 M31,68 L89,68" stroke="${r}" stroke-width="2.8"/>
          <path d="M36,42 Q60,30 84,42 M36,80 Q60,92 84,80" fill="none" stroke="${r}" stroke-width="1.8"/>${gemSvg(60, 61, 8, gem)}${plinth(g, r, d)}`;
      case 'reactor':
        return `<path d="M60,20 C60,7 84,8 95,28" fill="none" stroke="${r}" stroke-width="5" stroke-linecap="round"/>
          ${eggShell(g, p, 2.2)}<circle cx="60" cy="60" r="20" fill="${gem||'#F97316'}" opacity="0.8" stroke="${r}" stroke-width="3.5"/>
          <circle cx="60" cy="60" r="9" fill="#FEF08A" opacity="0.7"/><path d="M30,60 L40,60 M80,60 L90,60" stroke="${r}" stroke-width="4"/>${plinth(g, r, d)}`;
      case 'chest':
        return `${eggShell(g, p, 2.2)}<path d="M30,57 L90,57" stroke="${d}" stroke-width="6"/>
          <path d="M43,23 L43,99 M77,23 L77,99" stroke="${r}" stroke-width="3.5" opacity="0.78"/>
          ${rivets([[43,36],[43,82],[77,36],[77,82]], d)}<rect x="51" y="49" width="18" height="19" rx="4" fill="${r}" stroke="${d}" stroke-width="1.8"/>${gemSvg(60, 58, 5.5, gem)}`;
      case 'pharaoh':
        return `<path d="M24,42 C24,16 96,16 96,42 L100,90 L20,90 Z" fill="${g}" stroke="${r}" stroke-width="2.4"/>
          <path d="M24,54 L96,54 M22,68 L98,68 M21,82 L99,82" stroke="${r}" stroke-width="2"/>
          ${eggShell(g, p, 2.4)}<path d="M32,44 L88,44 M31,56 L89,56" stroke="${gem||'#2DD4BF'}" stroke-width="2.8"/>
          <rect x="56" y="88" width="8" height="17" rx="2" fill="${gem||'#2DD4BF'}" stroke="${r}" stroke-width="1.5"/>${gemSvg(60, 30, 7, gem)}`;
      case 'griffin':
        return `<path d="M32,56 L8,24 L18,74 Z" fill="${g}" stroke="${r}" stroke-width="2"/><path d="M88,56 L112,24 L102,74 Z" fill="${g}" stroke="${r}" stroke-width="2"/>
          <path d="M16,42 L32,52 M18,56 L32,62 M104,42 L88,52 M102,56 L88,62" stroke="${r}" stroke-width="1.6"/>
          ${eggShell(g, p, 2.4)}<circle cx="48" cy="46" r="4" fill="${gem||'#EA580C'}"/><circle cx="72" cy="46" r="4" fill="${gem||'#EA580C'}"/>
          <polygon points="52,53 68,53 60,68" fill="${r}" stroke="${d}" stroke-width="1.4"/>${gemSvg(60, 79, 7, gem)}${plinth(g, r, d)}`;
      case 'bull':
        return `<path d="M34,36 C10,26 10,6 26,6 C22,18 28,24 42,28 Z" fill="${r}" stroke="${d}" stroke-width="1.8"/>
          <path d="M86,36 C110,26 110,6 94,6 C98,18 92,24 78,28 Z" fill="${r}" stroke="${d}" stroke-width="1.8"/>
          ${eggShell(g, p, 2.4)}<path d="M36,42 L54,48 M84,42 L66,48" stroke="${d}" stroke-width="3.2"/>
          <circle cx="47" cy="52" r="4" fill="${gem||'#F97316'}"/><circle cx="73" cy="52" r="4" fill="${gem||'#F97316'}"/>
          <circle cx="60" cy="76" r="10" fill="none" stroke="${r}" stroke-width="4"/>${plinth(g, r, d)}`;
      case 'lion': {
        let mane = '';
        for (let i = 0; i < 12; i++) {
          const ang = i * Math.PI / 6;
          mane += `<circle cx="${(60+34*Math.cos(ang)).toFixed(1)}" cy="${(60+41*Math.sin(ang)).toFixed(1)}" r="8.5" fill="${a}" stroke="${r}" stroke-width="1.6"/>`;
        }
        return `${mane}${eggShell(g, p, 2.4)}<circle cx="48" cy="49" r="4" fill="${gem||'#DC2626'}"/><circle cx="72" cy="49" r="4" fill="${gem||'#DC2626'}"/>
          <polygon points="54,57 66,57 60,65" fill="${d}"/><path d="M46,72 Q60,80 74,72" fill="none" stroke="${r}" stroke-width="2.4"/>`;
      }
      case 'daruma':
        return `${eggShell(g, p, 2.4)}<ellipse cx="60" cy="47" rx="23" ry="15" fill="#F2DEC0" stroke="${r}" stroke-width="2.2"/>
          <path d="M42,42 L55,47 M78,42 L65,47" stroke="#120a06" stroke-width="3.5"/><circle cx="49" cy="50" r="3.6" fill="${gem||'#DC2626'}"/><circle cx="71" cy="50" r="3.6" fill="${gem||'#DC2626'}"/>
          <path d="M34,74 Q60,86 86,74 M38,82 Q60,92 82,82" fill="none" stroke="${r}" stroke-width="2.6"/>${gemSvg(60, 77, 6.5, gem)}`;
      case 'minotaur':
        return `<path d="M34,36 C8,26 8,6 26,4 C22,18 28,24 42,28 Z" fill="${r}" stroke="${d}" stroke-width="1.6"/>
          <path d="M86,36 C112,26 112,6 94,4 C98,18 92,24 78,28 Z" fill="${r}" stroke="${d}" stroke-width="1.6"/>
          ${eggShell(g, p, 2.4)}<path d="M32,46 L88,46" stroke="${r}" stroke-width="3.5"/>
          <circle cx="47" cy="54" r="4.2" fill="${gem||'#F97316'}"/><circle cx="73" cy="54" r="4.2" fill="${gem||'#F97316'}"/>
          <circle cx="60" cy="76" r="10" fill="none" stroke="${r}" stroke-width="4"/>${plinth(g, r, d)}`;
      case 'crab':
        return `<path d="M30,44 C12,32 10,16 24,16 C22,25 28,28 32,21 C36,28 34,38 34,44 Z" fill="${g}" stroke="${r}" stroke-width="2"/>
          <path d="M90,44 C108,32 110,16 96,16 C98,25 92,28 88,21 C84,28 86,38 86,44 Z" fill="${g}" stroke="${r}" stroke-width="2"/>
          <path d="M28,66 L14,72 M30,78 L16,88 M92,66 L106,72 M90,78 L104,88" stroke="${r}" stroke-width="3.2" stroke-linecap="round"/>
          ${eggShell(g, p, 2.4)}<circle cx="49" cy="44" r="4.2" fill="${gem||'#38BDF8'}"/><circle cx="71" cy="44" r="4.2" fill="${gem||'#38BDF8'}"/>
          <path d="M34,68 Q60,78 86,68" fill="none" stroke="${r}" stroke-width="2.6"/>`;
      case 'kraken':
        return `<path d="M34,88 C14,96 12,76 24,72 M86,88 C106,96 108,76 96,72 M46,98 C36,112 24,106 32,96 M74,98 C84,112 96,106 88,96" fill="none" stroke="${r}" stroke-width="4.4" stroke-linecap="round"/>
          ${eggShell(g, p, 2.4)}<circle cx="47" cy="53" r="4.8" fill="${gem||'#2DD4BF'}"/><circle cx="73" cy="53" r="4.8" fill="${gem||'#2DD4BF'}"/>
          <path d="M36,72 Q60,84 84,72" fill="none" stroke="${r}" stroke-width="2.2"/>${gemSvg(60, 74, 7.5, gem)}`;
      case 'tsarbell':
        return `<path d="M46,24 C46,10 74,10 74,24" fill="none" stroke="${r}" stroke-width="4.5"/><circle cx="60" cy="11" r="4.5" fill="${r}"/>
          <path d="M60,20 C80,20 88,46 90,78 L98,94 L22,94 L30,78 C32,46 40,20 60,20 Z" fill="${g}" stroke="${r}" stroke-width="2.4"/>
          <path d="M32,54 Q60,62 88,54 M28,74 Q60,82 92,74" fill="none" stroke="${r}" stroke-width="2.4"/>
          <polygon points="74,94 82,78 90,94" fill="#120a06" stroke="${r}" stroke-width="1.8"/>${gemSvg(60, 64, 6.5, gem)}`;
      case 'orb':
        return `<line x1="60" y1="4" x2="60" y2="22" stroke="${r}" stroke-width="4.5"/><line x1="50" y1="12" x2="70" y2="12" stroke="${r}" stroke-width="4.5"/>
          ${eggShell(g, p, 2.6)}<path d="M30,60 L90,60 M60,20 L60,102" stroke="${r}" stroke-width="4.2"/>
          ${gemSvg(60, 60, 9.5, gem)}${gemSvg(40, 60, 4.5, '#E3B266')}${gemSvg(80, 60, 4.5, '#E3B266')}${plinth(g, r, d)}`;
      case 'crownlion':
        return `<polygon points="43,24 48,8 60,17 72,8 77,24" fill="${r}" stroke="${d}" stroke-width="1.6"/>
          ${eggShell(g, p, 2.6)}<circle cx="48" cy="49" r="4.2" fill="${gem||'#DC2626'}"/><circle cx="72" cy="49" r="4.2" fill="${gem||'#DC2626'}"/>
          <path d="M34,68 Q60,84 86,68 M38,78 Q60,92 82,78" fill="none" stroke="${r}" stroke-width="3"/>${gemSvg(60, 73, 8, gem)}${plinth(g, r, d)}`;
      case 'phoenix':
        return `<path d="M32,58 C8,34 6,14 18,12 C24,26 30,36 38,44 Z" fill="${gem||'#FF6B24'}" stroke="${r}" stroke-width="2"/>
          <path d="M88,58 C112,34 114,14 102,12 C96,26 90,36 82,44 Z" fill="${gem||'#FF6B24'}" stroke="${r}" stroke-width="2"/>
          <polygon points="50,22 60,5 70,22" fill="${gem||'#FF6B24'}" stroke="${r}" stroke-width="1.6"/>
          ${eggShell(g, p, 2.6)}<path d="M34,62 Q60,76 86,62" fill="none" stroke="${r}" stroke-width="2.4"/>${gemSvg(60, 58, 9.5, gem)}${plinth(g, r, d)}`;
      case 'dragon':
        return `<path d="M35,30 L18,8 L46,24 Z" fill="${r}"/><path d="M85,30 L102,8 L74,24 Z" fill="${r}"/>
          <path d="M30,60 L8,38 L16,78 Z" fill="${g}" stroke="${r}" stroke-width="2"/><path d="M90,60 L112,38 L104,78 Z" fill="${g}" stroke="${r}" stroke-width="2"/>
          ${eggShell(g, p, 2.6)}<polygon points="43,47 56,52 45,57" fill="${gem||'#FF5722'}"/><polygon points="77,47 64,52 75,57" fill="${gem||'#FF5722'}"/>
          <path d="M38,70 Q60,82 82,70 M42,83 Q60,93 78,83" fill="none" stroke="${gem||'#FF6B24'}" stroke-width="2.8"/>${plinth(g, r, d)}`;
      case 'poseidon':
        return `<polygon points="45,22 49,7 60,16 71,7 75,22" fill="${r}" stroke="${d}" stroke-width="1.6"/>
          ${eggShell(g, p, 2.6)}<path d="M43,42 L43,58 C43,66 77,66 77,58 L77,42 M60,34 L60,90" fill="none" stroke="${r}" stroke-width="3.8"/>
          <polygon points="60,28 65,38 55,38" fill="${r}"/>${gemSvg(60, 62, 8.5, gem)}${plinth(g, r, d)}`;
      case 'vulcan':
        return `${eggShell(g, p, 2.6)}<path d="M33,40 L54,58 L39,82 M87,38 L66,58 L81,84 M47,25 L60,48 L73,25" fill="none" stroke="${gem||'#FF6B24'}" stroke-width="3.4"/>
          <path d="M33,40 L54,58 L39,82 M87,38 L66,58 L81,84" fill="none" stroke="#FEF08A" stroke-width="1.2"/>${gemSvg(60, 60, 10.5, gem)}${plinth(g, r, d)}`;
      case 'armillary':
        return `<ellipse cx="60" cy="60" rx="48" ry="18" transform="rotate(-24 60 60)" fill="none" stroke="${r}" stroke-width="2.8"/>
          <ellipse cx="60" cy="60" rx="48" ry="18" transform="rotate(24 60 60)" fill="none" stroke="${r}" stroke-width="2.8"/>
          ${eggShell(g, p, 2.6)}<path d="M32,60 L88,60 M60,20 L60,102" stroke="${r}" stroke-width="1.8" opacity="0.7"/>${gemSvg(60, 60, 10, gem)}${plinth(g, r, d)}`;
      case 'colossus': {
        let rays = '';
        for (let i = 0; i < 7; i++) {
          const ang = rad(-165 + i * 25);
          rays += `<line x1="60" y1="24" x2="${(60+32*Math.cos(ang)).toFixed(1)}" y2="${(24+25*Math.sin(ang)).toFixed(1)}" stroke="${r}" stroke-width="2.8" stroke-linecap="round"/>`;
        }
        return `${rays}${eggShell(g, p, 2.8)}<path d="M33,52 L87,52 M33,76 L87,76" stroke="${r}" stroke-width="3"/>
          <path d="M40,52 L40,76 M80,52 L80,76" stroke="${r}" stroke-width="2"/>${gemSvg(60, 64, 9.5, gem)}${plinth(g, r, d)}`;
      }
      case 'horseman':
        return `<path d="M44,24 C46,8 62,6 74,16 L80,28 L44,28 Z" fill="${g}" stroke="${r}" stroke-width="2"/>
          <line x1="88" y1="14" x2="88" y2="96" stroke="${r}" stroke-width="3.6"/><polygon points="88,14 104,21 88,28" fill="${gem||'#D99B38'}"/>
          ${eggShell(g, p, 2.8)}<path d="M32,62 Q60,74 88,62" fill="none" stroke="${r}" stroke-width="3"/>${gemSvg(60, 52, 8.5, gem)}${plinth(g, r, d)}`;
      case 'carriage':
        return `<polygon points="46,22 52,7 60,16 68,7 74,22" fill="${r}" stroke="${d}" stroke-width="1.5"/>
          <circle cx="34" cy="96" r="10" fill="none" stroke="${r}" stroke-width="3"/><circle cx="86" cy="96" r="10" fill="none" stroke="${r}" stroke-width="3"/>
          ${eggShell(g, p, 2.8)}<rect x="44" y="42" width="32" height="28" rx="6" fill="#140c08" stroke="${r}" stroke-width="2.4"/>${gemSvg(60, 56, 8.5, gem)}`;
      case 'fabbronze':
        return `<polygon points="46,22 52,7 60,16 68,7 74,22" fill="${r}" stroke="${d}" stroke-width="1.6"/>
          ${eggShell(g, p, 2.8)}<path d="M33,48 L60,33 L87,48 L60,64 Z M33,74 L60,59 L87,74 L60,90 Z" fill="none" stroke="${r}" stroke-width="2.2"/>
          ${gemSvg(60, 50, 9, gem)}${gemSvg(60, 76, 6.5, '#E3B266')}${plinth(g, r, d)}`;
      case 'leviathan':
        return `<path d="M30,58 L8,38 L15,76 Z M90,58 L112,38 L105,76 Z" fill="${r}" stroke="${d}" stroke-width="1.6"/>
          ${eggShell(g, p, 2.8)}<circle cx="60" cy="60" r="20" fill="none" stroke="${r}" stroke-width="2.8" stroke-dasharray="5 3"/>
          <circle cx="60" cy="60" r="12" fill="#140c08" stroke="${r}" stroke-width="1.8"/>${gemSvg(60, 60, 9.5, gem)}${plinth(g, r, d)}`;
      case 'impdragon':
        return `<polygon points="45,22 52,6 60,16 68,6 75,22" fill="${r}" stroke="${d}" stroke-width="1.6"/>
          <path d="M30,58 C8,34 6,14 18,12 C24,26 30,36 38,44 Z M90,58 C112,34 114,14 102,12 C96,26 90,36 82,44 Z" fill="${g}" stroke="${r}" stroke-width="2.2"/>
          ${eggShell(g, p, 3)}<path d="M34,54 Q60,38 86,54 M34,74 Q60,90 86,74" fill="none" stroke="${r}" stroke-width="3"/>${gemSvg(60, 62, 11.5, gem)}${plinth(g, r, d)}`;
      case 'astroclock':
        return `<circle cx="60" cy="60" r="46" fill="none" stroke="${r}" stroke-width="2.6" stroke-dasharray="7 4"/>
          <polygon points="48,21 60,6 72,21" fill="${r}"/>
          ${eggShell(g, p, 3)}<circle cx="60" cy="60" r="22" fill="#120c0a" stroke="${r}" stroke-width="2.6"/>
          <line x1="60" y1="60" x2="60" y2="42" stroke="${r}" stroke-width="3"/><line x1="60" y1="60" x2="74" y2="66" stroke="${gem||'#38BDF8'}" stroke-width="2.4"/>${gemSvg(60, 60, 7.5, gem)}${plinth(g, r, d)}`;
      case 'guardian':
        return `<ellipse cx="60" cy="10" rx="18" ry="4.5" fill="none" stroke="${r}" stroke-width="2.8"/>
          <path d="M32,52 C6,24 6,10 18,12 C26,24 32,36 38,44 Z M88,52 C114,24 114,10 102,12 C94,24 88,36 82,44 Z" fill="${g}" stroke="${r}" stroke-width="2"/>
          <path d="M32,70 C10,76 10,94 22,94 C28,86 34,80 38,76 Z M88,70 C110,76 110,94 98,94 C92,86 86,80 82,76 Z" fill="${g}" stroke="${r}" stroke-width="1.8"/>
          ${eggShell(g, p, 3)}<path d="M34,58 Q60,44 86,58 Q60,74 34,58 Z" fill="none" stroke="${r}" stroke-width="2.4"/>${gemSvg(60, 58, 11, gem)}${plinth(g, r, d)}`;
      case 'greatbronze': {
        let rays = '';
        for (let i = 0; i < 12; i++) {
          const ang = i * Math.PI / 6;
          rays += `<line x1="${(60+35*Math.cos(ang)).toFixed(1)}" y1="${(60+35*Math.sin(ang)).toFixed(1)}" x2="${(60+52*Math.cos(ang)).toFixed(1)}" y2="${(60+52*Math.sin(ang)).toFixed(1)}" stroke="${r}" stroke-width="2.2" opacity="0.8"/>`;
        }
        return `${rays}<circle cx="60" cy="60" r="46" fill="none" stroke="${r}" stroke-width="2.4" stroke-dasharray="9 4"/>
          <path d="M32,56 C8,30 8,12 18,12 C26,24 32,36 38,46 Z M88,56 C112,30 112,12 102,12 C94,24 88,36 82,46 Z" fill="${g}" stroke="${r}" stroke-width="2.2"/>
          <polygon points="44,23 51,6 60,16 69,6 76,23" fill="${r}" stroke="${d}" stroke-width="1.6"/>
          ${eggShell(g, p, 3.2)}
          <path d="M33,56 Q60,40 87,56 Q60,76 33,56 Z" fill="none" stroke="${r}" stroke-width="2.8"/>
          <path d="M40,40 L54,54 M80,40 L66,54 M40,80 L54,66 M80,80 L66,66" stroke="${gem||'#FF5722'}" stroke-width="2"/>
          ${gemSvg(60, 58, 13, gem)}${gemSvg(44, 82, 5, '#F59E0B')}${gemSvg(76, 82, 5, '#F59E0B')}${plinth(g, r, d)}`;
      }
      default:
        return eggShell(g, p);
    }
  }

  const CATALOG_ENTRIES = RAW_MODELS.map(([num, name, chancePct, chanceNum, price, tier, pkey, shape, gem]) => {
    const p = PALETTES[pkey];
    return {
      id: `bz_${String(num).padStart(3, '0')}`,
      name,
      rarity: 'bronze_upg',
      upgradedBronze: true,
      bronzeNum: num,
      chancePct,
      chanceNum,
      bronzeTier: tier,
      bronzePalette: pkey,
      bronzeShape: shape,
      bronzeGem: gem,
      price,
      c1: p.hi,
      c2: p.dark,
      pat: 'bronze_upg',
      borderColor: tier >= 7 ? p.rim : (tier >= 5 ? p.hi : ''),
      cardBg: tier >= 9 ? '#382010' : (tier >= 7 ? '#2c1c11' : (tier >= 5 ? '#241a12' : '#1b1511')),
      cardBg2: '#110d0a'
    };
  });

  function renderSvg(def, size = 72) {
    if (!def || !def.upgradedBronze) return '';
    const tier = def.bronzeTier || 1;
    const metal = PALETTES[def.bronzePalette] || PALETTES.raw;
    const p = tier >= 8 ? { ...metal, rim: '#ffda86' } : metal;
    const gid = `bzu${def.bronzeNum}_${++svgUidCounter}`;
    let aura = '';
    if (tier >= 5) {
      const op = Math.min(0.58, 0.14 + (tier - 4) * 0.075).toFixed(2);
      aura += `<circle cx="60" cy="60" r="${44 + tier}" fill="url(#${gid}A)" opacity="${op}"/>`;
    }
    let sp = '';
    if (tier >= 6) {
      const pts = tier >= 8 ? [[14,18],[106,20],[14,98],[106,96]] : [[16,22],[104,24]];
      pts.forEach(([sx, sy]) => {
        sp += `<path d="M${sx},${sy-5} L${sx+1.6},${sy-1.6} L${sx+5},${sy} L${sx+1.6},${sy+1.6} L${sx},${sy+5} L${sx-1.6},${sy+1.6} L${sx-5},${sy} L${sx-1.6},${sy-1.6} Z" fill="${p.rim}" opacity="0.9"/>`;
      });
    }
    const art = renderSculptedEgg(def.bronzeShape, `url(#${gid})`, p, def.bronzeGem);
    return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <radialGradient id="${gid}" cx="50%" cy="48%" fx="29%" fy="19%" r="58%">
          <stop stop-color="${p.rim}"/><stop offset=".2" stop-color="${p.hi}"/>
          <stop offset=".5" stop-color="${p.mid}"/><stop offset=".8" stop-color="${p.dark}"/>
          <stop offset=".94" stop-color="${p.mid}"/><stop offset="1" stop-color="${p.hi}"/>
        </radialGradient>
        <radialGradient id="${gid}A" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${p.rim}" stop-opacity="0.9"/><stop offset="100%" stop-color="${p.mid}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      ${aura}<ellipse cx="60" cy="107" rx="28" ry="3" fill="#10080a" opacity=".32"/>${art}${sp}
    </svg>`;
  }

  function rollModel() {
    const total = CATALOG_ENTRIES.reduce((s, m) => s + m.chanceNum, 0);
    let r = Math.random() * total;
    for (let i = 0; i < CATALOG_ENTRIES.length; i++) {
      r -= CATALOG_ENTRIES[i].chanceNum;
      if (r <= 0) return CATALOG_ENTRIES[i];
    }
    return CATALOG_ENTRIES[0];
  }

  // ==================== 50 EQUAL-RARITY (2.0% EACH) COLLECTIBLE NFT BACKDROPS ====================
  const RAW_BACKDROPS = [
    ['bg_01', 'Слоновая кость',      '#F6F0E4', '#C9BCA6', '#EFE6D5', false],
    ['bg_02', 'Лунный фарфор',       '#ECEFF4', '#AEB7C4', '#DCE3EC', false],
    ['bg_03', 'Жемчужный туман',     '#E5E0E8', '#A59BAD', '#D4CCD9', false],
    ['bg_04', 'Пепел Везувия',       '#9CA3AF', '#4B5563', '#CBD5E1', true],
    ['bg_05', 'Мокрый сланец',       '#64748B', '#263140', '#94A3B8', true],
    ['bg_06', 'Холодный графит',     '#4A4E57', '#1D2026', '#7A808D', true],
    ['bg_07', 'Оружейная сталь',     '#5A6670', '#222A30', '#8A99A6', true],
    ['bg_08', 'Пустынный шёлк',      '#DFC7A0', '#9B7B4F', '#F2DEC0', false],
    ['bg_09', 'Шафран',              '#E6A835', '#8F5910', '#FAD078', true],
    ['bg_10', 'Янтарный мёд',        '#D98324', '#753A08', '#F5B263', true],
    ['bg_11', 'Обожжённая охра',     '#B86B35', '#5C2C0E', '#E39B68', true],
    ['bg_12', 'Терракота',           '#C85D44', '#692517', '#EB8E78', true],
    ['bg_13', 'Тёплое какао',        '#7C533D', '#361F14', '#B3846B', true],
    ['bg_14', 'Кофейный бархат',     '#593A2E', '#21120D', '#8F6656', true],
    ['bg_15', 'Персиковый закат',    '#F09C7E', '#A64F38', '#FFC2AB', false],
    ['bg_16', 'Коралловый риф',      '#EB645B', '#8F221C', '#FF9A94', true],
    ['bg_17', 'Киноварь',            '#DC352E', '#75100C', '#FA736E', true],
    ['bg_18', 'Кармин',              '#B81D3A', '#570818', '#E85B76', true],
    ['bg_19', 'Выдержанное бордо',   '#7A1B2E', '#330812', '#B54A60', true],
    ['bg_20', 'Пыльная роза',        '#C98996', '#78414D', '#E8B5BF', true],
    ['bg_21', 'Малиновый шёлк',      '#CC3B78', '#6B1239', '#F279AC', true],
    ['bg_22', 'Пион на рассвете',    '#E678A8', '#8F2F5A', '#FFA8CE', false],
    ['bg_23', 'Дикая фуксия',        '#B8329E', '#59104C', '#E672CF', true],
    ['bg_24', 'Орхидея',             '#9E5CC4', '#4D2269', '#CA96E8', true],
    ['bg_25', 'Прованская лаванда',  '#A499D9', '#524885', '#CFC7F5', false],
    ['bg_26', 'Аметистовая дымка',   '#7345B0', '#311659', '#A87FE0', true],
    ['bg_27', 'Спелая слива',        '#632854', '#290C22', '#9E598C', true],
    ['bg_28', 'Ночной ирис',         '#48398A', '#1C1442', '#7C6DC2', true],
    ['bg_29', 'Черничный сумрак',    '#382D5E', '#140F29', '#6B5E99', true],
    ['bg_30', 'Глубокий индиго',     '#31468C', '#121C42', '#657CC7', true],
    ['bg_31', 'Берлинская лазурь',   '#22589C', '#0B244A', '#578ED1', true],
    ['bg_32', 'Королевский сапфир',  '#1D4ED8', '#0B2163', '#608EF5', true],
    ['bg_33', 'Горный василёк',      '#4F83D9', '#1E407A', '#8CB3F2', true],
    ['bg_34', 'Ледяной небосвод',    '#8AC7E8', '#3B7799', '#BDE4FA', false],
    ['bg_35', 'Морской туман',       '#5E9AA8', '#254E59', '#94C8D4', true],
    ['bg_36', 'Бирюза Нила',         '#2DA8A8', '#0E4F52', '#68D9D9', true],
    ['bg_37', 'Северная лагуна',     '#1F7A8C', '#0B3842', '#54B0C2', true],
    ['bg_38', 'Океанская бездна',    '#1B4D5C', '#081E26', '#457D8F', true],
    ['bg_39', 'Мятный иней',         '#7CD1B2', '#30785F', '#B0EDDA', false],
    ['bg_40', 'Нефрит',              '#319B72', '#114A34', '#66CC9F', true],
    ['bg_41', 'Уральский малахит',   '#187A56', '#083826', '#4BB38B', true],
    ['bg_42', 'Королевский изумруд', '#15803D', '#063618', '#4ADE80', true],
    ['bg_43', 'Шалфейный лист',      '#7FA17B', '#3B5439', '#B0CCA9', true],
    ['bg_44', 'Фисташковый крем',    '#A9C478', '#586E34', '#D0E6A8', false],
    ['bg_45', 'Оливковая роща',      '#7E873F', '#383D16', '#B0BA6A', true],
    ['bg_46', 'Хвойный мох',         '#3C593A', '#162615', '#6E916B', true],
    ['bg_47', 'Болотный бархат',     '#4B5738', '#1F2614', '#7D8C65', true],
    ['bg_48', 'Тёмный кипарис',      '#1F3B34', '#0A1714', '#4A7368', true],
    ['bg_49', 'Полярная бирюза',     '#2B6E6B', '#0E2E2C', '#5CA6A2', true],
    ['bg_50', 'Чёрный',          '#141416', '#020203', '#52525B', true]
  ];

  const BACKDROPS = RAW_BACKDROPS.map(([id, name, c1, c2, border, lightText]) => ({
    id, name, c1, c2, border, lightText, chancePct: '2.0%'
  }));

  function getBackdrop(id) {
    if (!id) return null;
    return BACKDROPS.find(b => b.id === id) || null;
  }

  function rollBackdrop() {
    return BACKDROPS[Math.floor(Math.random() * BACKDROPS.length)];
  }

  function getBackdropGradient(bg) {
    if (!bg) return '';
    return `radial-gradient(circle at 28% 18%, rgba(255, 255, 255, ${bg.lightText ? '0.22' : '0.45'}) 0%, transparent 52%), linear-gradient(145deg, ${bg.c1} 0%, ${bg.c2} 100%)`;
  }

  function applyBackdropToElement(el, backdropId) {
    if (!el) return null;
    const bg = getBackdrop(backdropId);
    if (!bg) return null;
    el.style.setProperty('background', getBackdropGradient(bg), 'important');
    el.style.setProperty('border-color', bg.border, 'important');
    el.classList.add('has-nft-backdrop');
    el.classList.toggle('light-backdrop', !bg.lightText);
    return bg;
  }

  const BLACK_BACKDROP_IDS = new Set(['bg_50']);

  // Monochrome = backdrop color visually matches the NFT model's metal/color palette!
  // Match the metal's body and reflected shades. Black stacks only on eligible models.
  const PALETTE_MONOCHROME_MAP = {
    raw:       ['bg_08', 'bg_09', 'bg_10', 'bg_11', 'bg_12', 'bg_13', 'bg_14', 'bg_15'],
    copper:    ['bg_08', 'bg_09', 'bg_10', 'bg_11', 'bg_12', 'bg_13', 'bg_14', 'bg_15', 'bg_16'],
    patina:    ['bg_35', 'bg_36', 'bg_37', 'bg_38', 'bg_39', 'bg_40', 'bg_41', 'bg_42', 'bg_43', 'bg_46', 'bg_48', 'bg_49'],
    champagne: ['bg_01', 'bg_08', 'bg_09', 'bg_10', 'bg_11', 'bg_13'],
    rose:      ['bg_11', 'bg_12', 'bg_13', 'bg_15', 'bg_16', 'bg_17', 'bg_18', 'bg_19', 'bg_20', 'bg_21', 'bg_22'],
    smoked:    ['bg_04', 'bg_05', 'bg_06', 'bg_07', 'bg_08', 'bg_11', 'bg_12', 'bg_13', 'bg_14', 'bg_50'],
    burnished: ['bg_01', 'bg_08', 'bg_09', 'bg_10', 'bg_11', 'bg_13', 'bg_14'],
    corinth:   ['bg_04', 'bg_05', 'bg_06', 'bg_07', 'bg_11', 'bg_12', 'bg_13', 'bg_14', 'bg_50'],
    molten:    ['bg_09', 'bg_10', 'bg_11', 'bg_12', 'bg_13', 'bg_15', 'bg_16', 'bg_17'],
    museum:    ['bg_01', 'bg_08', 'bg_09', 'bg_10', 'bg_11', 'bg_13', 'bg_14']
  };

  // Large colored motifs can match a second family independently of the shell.
  const motifMatches = new Map([
    ['am_013', ['bg_31', 'bg_32', 'bg_33', 'bg_34']],
    ['am_055', ['bg_20', 'bg_21', 'bg_22']],
    ['ob_063', ['bg_09', 'bg_10']],
    ['ob_070', ['bg_09', 'bg_10']],
    ['ob_075', ['bg_37', 'bg_38']]
  ]);
  function getBackdropSellBonus(backdropId, nftDef = null) {
    if (!backdropId) return { pct: 0, label: '', tag: '', isBlack: false, isMonochrome: false };
    const isBlack = BLACK_BACKDROP_IDS.has(backdropId);
    const palKey = nftDef && (nftDef.amethystPalette || nftDef.bronzePalette);
    const matches = nftDef?.monoIds || (palKey ? PALETTE_MONOCHROME_MAP[palKey] : null);
    const isDarkMat = Boolean(nftDef && (nftDef.amethystMat === 'plasma' || nftDef.amethystMat === 'cosmic' || nftDef.amethystMat === 'geode' || nftDef.amethystMat === 'kintsugi'));
    const isMonochrome = Boolean(
      (matches && matches.includes(backdropId)) ||
      motifMatches.get(nftDef?.id)?.includes(backdropId) ||
      (isBlack && isDarkMat)
    );

    if (isBlack && isMonochrome) {
      return { pct: 225, label: 'Блэк Монохром', tag: '×3.25', isBlack: true, isMonochrome: true };
    }
    if (isBlack) {
      return { pct: 200, label: 'Блэк', tag: '×3', isBlack: true, isMonochrome: false };
    }
    if (isMonochrome) {
      return { pct: 25, label: 'Монохром', tag: '+25%', isBlack: false, isMonochrome: true };
    }
    return { pct: 0, label: '', tag: '', isBlack: false, isMonochrome: false };
  }

  window.CasinoNftBackdrops = {
    BACKDROPS,
    PALETTE_MONOCHROME_MAP,
    getBackdrop,
    getBackdropGradient,
    rollBackdrop,
    applyBackdropToElement,
    getBackdropSellBonus
  };

  window.CasinoBronzeUpgrades = {
    UPGRADE_COST,
    CATALOG_ENTRIES,
    renderSvg,
    rollModel
  };
})();
