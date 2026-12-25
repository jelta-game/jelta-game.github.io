// Обсидиан и золото. Порядок печатей и номера моделей постоянны для сохранений.
(() => {
  const BASE_NFT_ID = 'obsidian_gold';
  const UPGRADE_COST = 10000;
  // Каждый ряд содержит 10 печатей с одной вероятностью на модель.
  const tiers = [
    [240, 4500], [190, 8000], [155, 13000], [125, 19500], [100, 28000],
    [75, 41000], [55, 61000], [35, 100000], [20, 205000], [5, 590000]
  ];
  // Блик, эмаль, тень, подходящие оттенки фона.
  const palettes = [
    ['#fff8c0','#f4ac27','#75420c',[1,8,9,10,11,13,14]],
    ['#ffdcc2','#ff4837','#711420',[12,15,16,17,18,19]],
    ['#9dfbff','#1aabcd','#0a365a',[31,34,35,36,37,38,49]],
    ['#f4dbff','#ae6bff','#41156c',[23,24,25,26,27,28,29]],
    ['#c5ffcf','#20cc88','#06473a',[36,39,40,41,42,46,48,49]],
    ['#ffdee9','#fa639a','#721741',[19,20,21,22,23,24]],
    ['#e1ebff','#5075ff','#182572',[25,28,29,30,31,32,33,34]],
    ['#ffffff','#b7cde5','#364157',[1,2,3,4,5,6,7,34]],
    ['#fffaa2','#b1d34e','#455419',[43,44,45,46,47]],
    ['#ffedbc','#927862','#211927',[4,5,6,7,8,11,13,14]]
  ];
  // Золотая инкрустация и прорези по тёмной эмали, в координатах 40×40.
  const seals = [
    ['Искра кузни'],
    ['Огниво'],
    ['Слеза вулкана','M20 1Q36 21 34 27A14 13 0 0 1 6 27Q4 21 20 1Z','M20 11L13 26L20 34L27 26Z'],
    ['Золотая кирка','M2 14Q16 -3 32 11L37 27Q29 19 24 18L9 38L4 33L19 15Q13 11 2 14Z','M19 15L24 18M26 10L32 18'],
    ['Пепельный лист','M4 35Q-2 8 36 3Q36 39 4 35Z','M3 37L30 10M13 27V16M13 27L25 26M21 19V12'],
    ['Медный шип','M20 1L32 27L20 39L8 27Z','M20 1V39M8 27L20 22L32 27'],
    ['Ночной серп'],
    ['Горное эхо'],
    ['Кремнёвый нож','M4 36L12 20L34 2L30 19L14 29L11 38Z','M7 25L16 31M13 23L28 12'],
    ['Угольный куб','M20 1L37 10V30L20 39L3 30V10Z','M3 10L20 20L37 10M20 20V39M12 6L29 16V33'],
    ['Перо ворона','M3 38L8 16L21 4L37 2L32 16L24 20L28 21L18 29L9 30Z','M3 38L29 10M13 27V17M19 21H26'],
    ['Грозовой разлом','M20 1H35L23 16H36L9 40L16 23H5Z','M24 7L15 19H25L17 27'],
    ['Клык хищника','M5 6Q24 -2 35 10Q33 32 8 39Q21 23 5 6Z','M9 13Q23 8 33 16M24 16L20 28'],
    ['Красный гриб','M1 22Q5 -4 25 4Q36 7 39 22H26L30 37H10L14 22Z','M12 22H28M12 15L15 11M22 9L25 11M29 15L31 18M19 25V32'],
    ['Вьюнок','M4 37Q-4 18 17 20Q16 3 35 2Q40 21 23 22Q23 40 4 37Z','M5 36L33 6M9 27L14 29L15 35M23 10L26 15L32 16'],
    ['Коралловый рог','M6 38L16 22L5 16L3 5L10 6L12 13L18 15L19 1L25 4L24 16L33 10L38 15L24 24L18 38Z','M11 37L21 20'],
    ['Крыло стрижа','M1 6L23 11L38 2L31 21L11 38L17 25L5 26L14 17Z','M5 26L25 17L36 5M17 25L30 20'],
    ['Костяной ключ','M23 3A11 11 0 1 1 22 24L16 30L19 34L15 38L11 34L6 39L2 35L17 19Q12 8 23 3Z','M27 8L32 13L27 18L22 13Z'],
    ['Око змеи','M0 20Q20 -7 40 20Q20 47 0 20Z','M20 8Q9 20 20 32Q31 20 20 8ZM20 16V24'],
    ['Лапа рыси','M7 32Q20 6 33 32Q35 40 20 36Q5 40 7 32ZM4 11Q12 12 10 21Q2 22 4 11ZM12 3Q20 3 18 15Q10 15 12 3ZM28 3Q20 3 22 15Q30 15 28 3ZM36 11Q28 12 30 21Q38 22 36 11Z'],
    ['Корабль теней','M1 27H39L31 36H10ZM18 3V24H3ZM22 5L36 23H22Z','M10 30H30'],
    ['Капитанский якорь','M17 2H23V12H33V17H23V31L33 25L30 22H40L37 33L34 30L20 39L6 30L3 33L0 22H10L7 25L17 31V17H7V12H17Z','M20 5V9'],
    ['Чёрный парус','M4 30Q17 16 16 1L36 28ZM3 33H38L26 39H12Z','M17 10L27 26L12 26Z'],
    ['Глубинный скат','M1 13L16 9L20 3L24 9L39 13L28 26L22 23L20 40L18 23L12 26Z','M7 14L15 19L20 11L25 19L33 14'],
    ['Жемчужная раковина','M16 38L2 18Q1 6 11 8Q20 -3 29 8Q39 6 38 18L24 38Z','M20 7V33M9 11L17 32M31 11L23 32M13 31H27'],
    ['Песнь кита','M1 11Q12 2 21 15Q29 5 39 9Q30 14 29 23Q28 33 12 38Q21 28 14 21Z','M7 12L19 20L32 12M19 20L21 28'],
    ['Водоворот'],
    ['Рыба-меч','M0 19L12 15Q21 4 31 16L39 9L36 21L39 30L30 24Q22 34 13 25Z','M14 16L15 18M21 13L18 20L22 27M23 20H31'],
    ['Маяк бездны','M10 37L15 19H12V10L20 2L28 10V19H25L30 37ZM1 9L9 13V16L1 19ZM39 9L31 13V16L39 19Z','M15 19H25M18 11H22V15H18ZM14 29L25 23'],
    ['Краб из лавы','M11 16H29L34 24L27 32H13L6 24ZM9 20L1 13L4 3L7 10L13 7L12 15ZM31 20L39 13L36 3L33 10L27 7L28 15ZM2 26L12 29L9 37L6 32ZM38 26L28 29L31 37L34 32Z','M14 21L16 23M26 21L24 23M16 28H24'],
    ['Печать странника','M20 0L38 34H2ZM20 40L2 6H38Z','M20 10L28 25H12ZM20 30L12 15H28Z'],
    ['Клинок дуэлянта','M16 24V10L20 0L24 10V24L34 20V27H23V38H17V27H6V20Z','M20 9V23M17 27H23'],
    ['Шлем центуриона'],
    ['Стальной щит','M3 8L20 1L37 8L34 26L20 39L6 26Z','M20 6V33M9 12L20 8L31 12L28 24L20 31L12 24Z'],
    ['Боевая секира','M17 2H23V9L36 3Q30 14 37 24L23 19V38H17V19L3 24Q10 14 4 3L17 9Z','M17 9V19M23 9V19M11 11V17M29 11V17'],
    ['Фонарь дозора'],
    ['Стрелы ночи','M3 35L16 20L3 8V1L11 4L20 16L30 4L38 1L36 10L24 20L37 35L29 35L20 24L10 35Z','M13 13L27 27M12 28L27 13'],
    ['Ратная башня'],
    ['Лук охотника','M1 20L18 16L27 1Q44 20 27 39L18 24ZM28 8L21 17L32 18ZM28 32L21 23L32 22Z','M9 20H36'],
    ['Боевая лилия','M20 0Q31 10 23 23Q31 8 39 17L33 28Q33 21 26 26H30V31H24L20 40L16 31H10V26H14Q7 21 7 28L1 17Q9 8 17 23Q9 10 20 0Z','M13 27H27M20 11V23'],
    ['Ночной мотылёк'],
    ['Багровая лиса'],
    ['Ледяной олень'],
    ['Крылатый ворон'],
    ['Скарабей'],
    ['Пламя кобры'],
    ['Полярный волк'],
    ['Сова оракула'],
    ['Золотой феникс','M0 5L15 16L17 7L24 1L29 9L23 8L24 16L40 5L33 22L25 24L30 34L22 30L20 40L18 30L10 34L15 24L7 22Z','M6 13L16 21M34 13L24 21M20 12V28'],
    ['Дракон кальдеры'],
  ];
  // Имена моделей 51–100 по уровням.
  const flowers = [
    ['Дикий шафран','Алая камелия','Лотос дождя','Ирис сумерек','Малахитовый клевер','Шиповник','Цветок льда','Эдельвейс','Папоротник','Чёрный георгин'],
    ['Шестерня времени','Печь титана','Турбина прилива','Астролябия','Ротор джунглей','Розовое колесо','Орбиты Нептуна','Механика льда','Солнечный компас','Маховик ночи'],
    ['Стрела зенита','Рубиновая комета','Лазурный пульсар','Северная звезда','Звезда чащи','Розовая туманность','Осколок неба','Белый карлик','Вспышка авроры','Чёрная звезда'],
    ['Медаль рассвета','Кровавый орден','Крест глубин','Руна эфира','Знак хранителя','Сердце розы','Королевская печать','Венец морозов','Талисман леса','Герб империи'],
    ['Золотое затмение','Посланник лавы','Око океана','Портал безвременья','Душа изумруда','Корона зари','Сингулярность','Серебряная вечность','Дыхание мира','Солнце обсидиана']
  ];
  flowers.forEach(names => names.forEach(name => seals.push([name])));
  const CATALOG_ENTRIES = seals.map(([name],i) => {
    const row = Math.floor(i/10), col = i%10;
    const [weight,mean] = tiers[row];
    // Редкая ступень начинается минимум на 10 яиц выше предыдущей.
    const floor = row ? Math.round(tiers[row-1][1]*1.18/10)*10 + 10 : 0;
    const [hi,mid,dark,mono] = palettes[col];
    return {
      id:'ob_'+String(i+1).padStart(3,'0'), name, serialCap:1200,
      upgradeBase:BASE_NFT_ID, upgradedObsidian:true, obsidianNum:i+1, obsidianTier:row+1,
      rarity:row>=8?'mythic':row>=5?'legendary':row>=2?'epic':'rare',
      chanceNum:weight/100, chancePct:weight/100+'%', weight,
      price:Math.max(floor,Math.round(mean*(0.82+col*0.04)/10)*10),
      c1:hi, c2:dark, pat:'filigree', patCol:mid, borderColor:mid, cardBg:dark, cardBg2:'#0b0913',
      monoIds:[...mono,50].map(n=>'bg_'+String(n).padStart(2,'0'))
    };
  });
  function rollModel() {
    let ticket = Math.floor(Math.random()*10000);
    for(const entry of CATALOG_ENTRIES) {
      if(ticket < entry.weight) return entry;
      ticket -= entry.weight;
    }
    throw new Error('Invalid obsidian weights');
  }

  let sequence = 0;
  // Графика в системе координат 120×120. Внешние детали, скорлупа, рисунок и блики.
  function renderSvg(def, size=104) {
    const n=def.obsidianNum, i=n-1, col=i%10, tier=def.obsidianTier;
    const id='obs'+(++sequence)+'_', url=k=>'url(#'+id+k+')';
    const gold=url('gold'), gem=url('gem'), glass=url('glass'), light=url('light');
    const ink='#110e20', pale='#ffe49c', white='#fffbee';
    const a=def.patCol, hi=def.c1, dark=def.c2;
    const accent=['#ff6638','#ffc966','#64ffcd','#ff97c7','#c9fc60','#bd98ff','#43efff','#76dfff','#ffcf4c','#ff9040'][col];
    const rep=(count,fn)=>Array.from({length:count},(_,j)=>fn(j)).join('');
    const g=(t,body,op=1)=>`<g transform="${t}" opacity="${op}">${body}</g>`;
    const at=(x,y,s,body,r=0)=>g(`translate(${x} ${y}) rotate(${r}) scale(${s})`,body);
    const pair=body=>body+g('translate(120 0) scale(-1 1)',body);
    const radial=(count,x,y,body,offset=0)=>rep(count,j=>g(`translate(${x} ${y}) rotate(${360*j/count+offset})`,body));
    const paint=(f,s,w,op)=>`fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${op}"`;
    const p=(d,f=gold,s='none',w=1,op=1)=>`<path d="${d}" ${paint(f,s,w,op)}/>`;
    const l=(d,s=pale,w=1.6,op=1)=>p(d,'none',s,w,op);
    const e=(x,y,rx,ry,f=gold,s='none',w=1,op=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${paint(f,s,w,op)}/>`;
    const c=(x,y,r,...args)=>e(x,y,r,r,...args);
    const star=(x,y,r,f=white)=>at(x,y,r/10,p('M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10',f));
    const stone=(x,y,r,f=gem)=>at(x,y,r/10,p('M0 -12L9 0L0 12L-9 0Z',f,pale,1.3)+p('M0 -10V0H-7Z',white,'none',0,.8)+p('M0 0H7L0 10Z',ink,'none',0,.42));
    const bead=(x,y,r,f=gem)=>c(x,y,r,f,pale,1.1)+c(x-r*.32,y-r*.38,r*.22,white);
    const stars=(count,b=0)=>rep(count,j=>{
      const x=22+(17*j+11*n+b)%77, y=12+(j*j*17+j*3+n*7+b)%93;
      return j%4===0?star(x,y,2+j%5):c(x,y,.6+((j*7)%4)*.26,j%2?white:hi);
    });
    const badge=(x,y,r=1,rot=0,f=gold)=> {
      const [,d,lines]=seals[i];
      return at(x,y,r,g('translate(-20 -20)',p(d,f,ink,1.1)+l(lines||'M0 0',ink,1.5)),rot);
    };
    const petal=(d,f=gem)=>p(d,f,hi,1.1)+l('M0 -5L0 -18',white,1,.6);
    const bloom=(x,y,r,count,kind=0,rot=0)=>at(x,y,r,
      radial(count,0,0,petal([
        'M0 0Q-14 -14 0 -30Q14 -14 0 0Z',
        'M0 0C-22 -15 -9 -34 0 -24C9 -34 22 -15 0 0Z',
        'M0 0Q-10 -25 6 -29Q3 -20 9 -20Z',
        'M0 1L-6 -15L0 -32L6 -15Z'
      ][kind]))+radial(count,0,0,p('M0 0Q-6 -10 0 -16Q6 -10 0 0Z',gold,ink,.65),180/count)+bead(0,0,5),rot);
    const wave=(y,fill,flip=0)=>g(flip?'translate(120 0) scale(-1 1)':'translate(0 0)',p(`M12 ${y}q23 -16 48 0t48 0V120H12Z`,fill,hi,1.25));
    const sea=(y=76)=>wave(y,gem)+wave(y+9,dark,1)+wave(y+17,glass)+l('M26 96Q42 88 60 97T95 97',gold,2);
    const bubbles=()=>rep(8,j=>c(29+(j*17)%64,34+(j*29)%61,1+j%4,'none',hi,1.1,.78));
    const glow=(x,y,r)=>c(x,y,r,light);
    const blades=(count,inner,outer,width,f=gold)=>radial(count,60,62,p(`M0 -${inner}l-${width} -6L0 -${outer}l${width} ${outer-inner-6}Z`,f,pale,.8));
    const wing=(type=0)=>pair(rep(4,j=>{
      const y=type?14:26;
      return g('translate(0 '+j*10+')',p(`M40 43Q13 42 ${3+j*2} ${y}Q20 ${y+13} 43 ${y+12}Z`,j%2?gold:gem,pale,1.35)+l(`M${9+j*2} ${y+8}Q18 ${y+18} 32 ${y+18}`,white,1.3,.75));
    }));
    const crown=(y=0)=>g('translate(0 '+y+')',p('M37 27L30 7L48 18L60 2L72 18L90 7L83 27Q60 18 37 27Z',gold,pale,1.4)+l('M37 26Q60 17 83 26',ink,2)+stone(60,16,6)+pair(c(31,7,3,hi)));
    const plinth=()=>p('M37 98Q60 106 83 98L90 109H30Z',gold,pale,1)+l('M36 105H84',ink,2)+stone(60,104,5);
    const moon=(x,y,s=1)=>at(x,y,s,p('M8 -16A17 17 0 1 0 15 10A16 16 0 0 1 8 -16Z',gold)+star(6,-2,5));
    const ring=(x,y,r,s=gold,w=2)=>c(x,y,r,'none',s,w);
    const gear=(x,y,r,count=10)=>at(x,y,r,radial(count,0,0,p('M-3 -18L-3 -24H3L3 -18Z'))+ring(0,0,17,gold,5)+radial(5,0,0,l('M0 0V-16',pale,2.4))+bead(0,0,6));
    const rays=(x,y,count,r,clr=gold)=>radial(count,x,y,l('M0 -8V-'+r,clr,1.6));
    const flame=(x,y,s,f)=>at(x,y,s,p('M0 0C-22 -4 -18 -21 -7 -35Q-9 -24 -2 -22Q8 -39 1 -53C31 -24 22 -3 0 0Z',f)+p('M0 -2Q-11 -7 -3 -20L1 -14L9 -28Q14 -9 0 -2Z',white,'none',0,.85));
    const leaves=()=>pair(rep(4,j=>at(34+j*4,87+j*5,.57,p('M0 0Q-15 -6 -9 -23Q3 -16 0 0Z',gem,hi,1.3)+l('M0 0L-7 -16'),-15*j)));
    const eyes=(y=61)=>pair(p(`M35 ${y-5}Q49 ${y-6} 53 ${y+6}Q38 ${y+7} 35 ${y-5}Z`,hi,ink,2)+e(46,y,2,4,ink));
    const orbit=(r,rot)=>at(60,62,1,e(0,0,r,13,'none',pale,1.6)+bead(r,0,4),rot);
    const rim=[pale,hi,accent,hi][(i+tier)%4];
    const shell='M60 13C40 13 24 46 24 70C24 95 39 107 60 107C81 107 96 95 96 70C96 46 80 13 60 13Z';
    let body=shell,front='',back='',scene='';
    const facets=p('M18 45L49 2L42 52L19 80ZM42 52L77 13L99 53L64 78ZM19 80L64 78L43 110Z',hi,'none',1,.16)+p('M43 110L64 78L99 53L80 110ZM42 52L77 13L49 2Z',ink,'none',1,.35)+l('M18 45L42 52L77 13M49 2L42 52L64 78L19 80L42 52M43 110L64 78L99 53',hi,1,.33);
    const crack=l('M42 13L51 39L39 55L63 70L57 85L76 110M51 39L72 30L91 41M63 70L78 62L91 71M57 85L34 97',gold,2.5);
    const rocks=pair(p('M10 99L24 72L37 93L46 86L59 109L40 118Z',ink)+l('M22 76L36 94L45 88L55 103',gold,2));
    switch(n){
      case 1: scene=facets+crack+glow(60,61,32)+star(60,61,21)+star(74,38,5); break;
      case 2: scene=facets+crack+flame(60,97,1.12,gem)+rocks; break;
      case 3: scene=bubbles()+glow(60,74,31)+badge(60,66,1.38,0,gem)+star(52,72,5)+wave(93,dark); break;
      case 4: scene=facets+rocks;front=badge(58,62,1.78,-8)+star(39,44,7);break;
      case 5: scene=leaves()+badge(60,58,1.48,-12,gem)+pair(bead(42,84,3));break;
      case 6: scene=facets+pair(at(42,81,.8,stone(0,0,17),-22))+badge(60,59,1.98,0,gem)+star(57,36,6);break;
      case 7: scene=stars(23)+moon(58,57,1.42)+wave(89,ink);break;
      case 8: scene=c(68,45,19,gold)+p('M12 87L45 41L61 65L74 49L104 92V112H12Z',dark,hi,1.4)+p('M31 61L45 41L56 58L45 54L41 61L39 55ZM63 63L74 49L84 64L74 59Z',white)+wave(87,glass);break;
      case 9: scene=facets+pair(l('M26 84L48 98',gold,4));front=badge(59,60,1.7,-19)+star(65,39,6);break;
      case 10: body='M60 13L81 24L95 55L95 86L77 103L45 106L25 87L25 52L39 26Z';scene=facets+badge(60,62,1.45)+star(38,47,5);break;
      case 11: scene=stars(12)+badge(60,59,1.66,-15)+l('M28 86Q58 109 98 72',gold,2);break;
      case 12: scene=facets+l('M25 35L46 59L20 65M89 33L78 44L98 59M68 81L90 94',hi,2)+glow(57,60,38)+badge(58,60,1.84,4)+star(54,56,8);break;
      case 13: scene=pair(l('M19 48L42 77L23 73L44 101',gold,3))+badge(60,60,1.45,0,hi);front=pair(p('M24 49Q8 72 34 94L29 69Z',gold,hi));break;
      case 14: scene=stars(27)+glow(60,59,34)+badge(60,65,1.52,0,gem)+c(50,53,4,white)+c(62,48,3,hi)+c(73,55,5,white)+leaves();break;
      case 15: scene=pair(l('M57 105Q81 82 43 57T60 11',gold,2.5))+badge(58,64,1.55,0,gem)+bloom(57,38,.44,5);break;
      case 16: scene=bubbles()+sea(85)+pair(at(39,86,.75,badge(0,0),-35))+badge(61,62,1.5,0,gem);break;
      case 17: back=wing();scene=stars(18)+badge(60,58,1.38)+wave(88,dark);break;
      case 18: scene=facets+pair(l('M21 57L43 73L33 91',gold,3));front=badge(60,61,1.62,-41)+stone(60,46,5);break;
      case 19: scene=facets+pair(l('M64 37L43 30L25 49M60 89L40 98L20 84',gold,2))+badge(60,63,1.75)+e(60,63,4,14,ink)+star(65,55,5);break;
      case 20: scene=pair(l('M39 11L48 33L25 26M20 79L40 96L22 93',gold,3))+badge(60,61,1.53,0,gem)+stone(60,78,6);break;
      case 21: scene=moon(68,36,.78)+stars(17)+badge(58,58,1.45,0,pale)+sea(78);break;
      case 22: scene=sea(66)+bubbles();front=badge(60,59,1.73)+ring(60,29,6,pale,3);break;
      case 23: scene=c(52,58,24,gold)+badge(61,57,1.45,0,ink)+sea(81)+star(57,33,7);break;
      case 24: scene=wave(39,dark)+bubbles()+badge(60,68,1.8,13,gem)+pair(star(48,64,3));break;
      case 25: scene=sea(86)+bubbles()+badge(60,64,1.7)+bead(60,76,11,hi)+star(55,71,5);break;
      case 26: scene=stars(17)+moon(59,32,.65)+badge(61,58,1.65,-13,gem)+sea(80);break;
      case 27: scene=rep(7,j=>g('rotate('+j*360/7+' 60 65)',p('M62 64Q74 37 51 9Q91 32 62 64',j%2?gem:gold,hi,.8)))+c(60,65,10,ink)+star(60,65,6);break;
      case 28: scene=sea(71)+bubbles()+badge(59,57,1.7,-24)+star(31,67,5);break;
      case 29: scene=stars(13)+p('M60 49L12 21V52L60 50L105 78V46Z',hi,'none',0,.67)+badge(60,63,1.4)+glow(60,51,14)+star(60,51,9)+rocks;break;
      case 30: scene=crack+flame(58,88,1.25,gem);front=badge(60,66,1.96)+pair(bead(52,65,3,ink))+pair(l('M38 81L21 80L13 92M35 74L19 70L9 80',pale,3));break;
      case 31: scene=facets+ring(60,63,29)+badge(60,63,1.35)+bead(60,62,6);front=plinth();break;
      case 32: scene=pair(flame(41,95,.77,gem))+glow(60,57,38);front=badge(60,56,2.1,0,gold)+stone(60,70,6)+plinth();break;
      case 33: back=p('M50 24Q51 -8 19 13Q44 8 31 39Z',gem,hi,2);scene=facets+p('M10 52L60 57L110 52L82 81L60 75L38 81Z',ink)+eyes(64);front=p('M21 46Q60 31 99 46L97 55L67 54L63 88L57 88L53 54L23 55Z',gold,pale)+stone(60,45,8)+pair(p('M25 57L44 77L39 95L26 84Z',gold));break;
      case 34: back=pair(g('rotate(-45 60 60)',p('M56 2L60 -10L64 2V98H73V103H63V121H57V103H47V98H56Z',gold,pale,1.4)+l('M60 2V70',ink)));scene=facets+badge(60,63,1.7,0,gem)+stone(60,60,10);front=plinth();break;
      case 35: scene=facets+pair(l('M35 9L55 52L24 96',hi,2));front=badge(60,60,1.92,-32)+bead(66,51,6);break;
      case 36: back=ring(60,16,12,gold,4);scene=glow(60,69,44)+flame(60,88,.95,gold)+pair(l('M43 32Q28 65 43 94',ink,5));front=p('M21 40L42 18L60 12L78 18L99 40Z',gold,pale)+l('M25 42H95M30 90Q60 95 90 90',pale,4)+stone(60,28,8)+plinth();break;
      case 37: back=pair(g('rotate(-39 60 60)',p('M60 -11L50 9L58 5V105L53 110V124L60 119L67 124V110L62 105V5L70 9Z',gold,pale)));scene=stars(19)+badge(60,61,1.65)+stone(60,61,9);break;
      case 38: body='M28 34Q25 23 43 18Q60 7 77 18Q95 23 92 34L88 89L96 106H24L32 89Z';scene=rep(5,j=>l('M15 '+(41+j*13)+'H106M'+(j%2?40:54)+' '+(41+j*13)+'v13',hi,1,.4))+p('M45 106V78Q60 56 75 78V106Z',ink,gold,3)+pair(p('M37 45Q41 35 45 45V57H37Z',gold));front=p('M23 15H37V25H51V15H69V25H83V15H97L93 36H27Z',gold,pale)+stone(60,30,7)+plinth();break;
      case 39: scene=leaves()+pair(l('M60 26L39 53L60 83',hi,2))+badge(60,61,1.81,-36)+star(37,76,6);break;
      case 40: back=wing(1);scene=facets+badge(60,63,1.56)+stone(60,74,6);front=crown()+plinth();break;
      case 41: scene=stars(23)+glow(60,60,40);front=pair(p('M58 62C22 0 -7 18 19 54L40 63Q5 69 26 94Q48 98 58 62Z',gem,pale,2)+p('M52 56L20 30L30 51ZM52 67L27 81L37 70Z',ink)+bead(28,42,6)+bead(35,81,5)+l('M60 54Q40 28 51 24',pale,2))+e(60,61,5,21,gold)+stone(60,57,6);break;
      case 42: back=pair(p('M30 58L14 3L52 22Z',gem,pale,2)+p('M31 40L21 14L40 27Z',ink));scene=facets+pair(p('M15 30Q46 48 60 93L60 107L20 91Z',hi)+p('M14 78L47 76L26 60Z',white))+eyes(62)+p('M52 85H68L60 93Z',ink)+stone(60,38,7);break;
      case 43: back=pair(l('M44 38Q21 27 17 4M20 15L5 10M32 29L33 8',gold,5));front=pair(p('M35 41Q17 25 7 38Q16 57 32 54Z',gem,pale,2));scene=pair(p('M60 12L42 50L60 93L25 80L16 11Z',gem))+eyes(61)+e(60,85,11,8,ink)+stone(60,40,9);break;
      case 44: back=wing(1);scene=facets+pair(p('M60 43L20 24L28 50L53 72Z',ink,gold,1.4))+eyes(56)+p('M48 72L60 62L72 72L60 99Z',gold,ink)+p('M60 62L72 72L60 99Z',dark);break;
      case 45: back=pair(l('M37 47L14 31L18 12M31 65L10 71L7 83M40 72L19 99L24 111',gold,4));scene=facets+pair(p('M60 54Q30 46 22 67L60 113Z',gem,pale,2)+l('M30 66L55 91',hi,2))+p('M20 42Q60 66 100 42L88 15H32Z',ink,gold,3)+bead(60,37,12);front=stone(60,60,8);break;
      case 46: back=pair(p('M36 29C-6 28 4 85 43 87Z',gem,pale,2)+l('M12 47L32 55M14 65L38 67',gold,3));scene=crack+p('M37 29Q60 52 83 29L72 71L60 87L48 71Z',ink)+eyes(53)+pair(p('M39 71L43 92L51 74Z',white))+l('M60 80V98L52 102M60 98L68 102',a,2.5);break;
      case 47: back=pair(p('M26 50L21 1L52 21Z',glass,hi,2));scene=stars(13)+pair(p('M60 20L45 55L21 43L29 69L18 76L38 81L30 91L54 105L60 84Z',gem,hi,1.3))+eyes(57)+p('M44 93L60 64L76 93L60 114Z',hi)+p('M51 83H69L60 91Z',ink);break;
      case 48: back=pair(p('M54 26L17 6L28 55Z',gold,pale));scene=rep(3,j=>rep(5,k=>l('M'+(14+k*18)+' '+(75+j*10)+'q9 15 18 0',pale,1.4)))+pair(c(42,56,18,gold,ink,2)+c(42,56,14,ink)+bead(43,55,8)+c(43,54,4,ink)+star(40,51,3));front=pair(p('M60 53L17 24L28 45Z',gold))+stone(60,70,8,gold);break;
      case 49: back=wing();scene=stars(16)+pair(flame(42,101,1.35,gem))+flame(60,96,1.5,gold)+badge(60,61,1.43,0,ink)+star(64,43,4);front=stone(60,88,7)+star(58,21,8);break;
      case 50: back=pair(p('M49 32Q29 28 10 2L17 34L5 32L29 58Z',gold,pale,1.7));scene=facets+crack+pair(p('M60 21L53 53L18 44L45 78L31 93L60 104Z',glass,gold,1.6))+eyes(62)+stone(60,41,10)+pair(e(52,85,3,6,ink));front=pair(p('M29 66L5 53L21 84L13 86L40 100Z',gem,pale,1.7))+flame(60,116,.48,gold);break;
      case 51: scene=leaves()+l('M54 102Q66 85 60 59',gold,4)+bloom(59,55,1.05,6);break;
      case 52: scene=leaves()+bloom(53,66,1.15,7,1)+bloom(76,45,.55,6,1)+bloom(80,84,.42,5);break;
      case 53: scene=moon(58,36,.77)+stars(17)+sea(83)+pair(rep(3,j=>at(60,82,1,p('M0 0Q-25 -14 0 -43Q18 -20 0 0Z',gem,hi,1.6),-10-j*30)))+star(60,68,10);break;
      case 54: scene=facets+bloom(60,63,1.28,3,1)+bloom(60,63,.95,3,0,60)+stone(60,63,8);break;
      case 55: scene=stars(19)+l('M53 109Q68 83 60 58',gold,4)+bloom(60,56,1.28,4,1,45);front=pair(at(34,90,.63,bloom(0,0,1,4,1)));break;
      case 56: scene=pair(l('M60 106L34 73L44 77L35 53L40 22',gold,3))+bloom(55,47,.88,5,1)+bloom(72,79,.79,5,1)+bead(39,77,6);break;
      case 57: scene=facets+radial(6,60,62,l('M0 0V-39M-10 -30L0 -20L10 -30',hi,2))+bloom(60,62,.94,6,3,30);front=pair(star(26,38,7));break;
      case 58: back=bloom(60,61,1.87,9,3);scene=stars(16)+bloom(60,63,1.14,8,0)+bloom(60,63,.57,6,1);break;
      case 59: scene=stars(18)+l('M38 109Q71 58 61 26',gold,3)+rep(6,j=>pair(at(60,38+j*11,.5+j*.12,p('M0 0Q-29 -2 -27 -22Q-7 -20 0 0',gem,hi,1.4))))+star(60,25,11);break;
      case 60: back=bloom(60,61,1.94,14,0);scene=facets+bloom(60,61,1.3,12,3,15)+bloom(60,61,.96,10,0)+bloom(60,61,.68,8,2);front=plinth();break;
      case 61: scene=facets+gear(43,75,.76)+gear(68,47,.95)+gear(78,88,.43);front=ring(60,12,9,gold,4)+plinth();break;
      case 62: scene=facets+rep(4,j=>l('M21 '+(39+15*j)+'H97',gold,3))+p('M37 92V61A23 23 0 0 1 83 61V92Z',ink,gold,4)+flame(60,91,.92,gem);front=plinth()+pair(p('M25 67L14 56V23H26V46L33 52Z',gold,hi));break;
      case 63: back=gear(60,62,2.38,16);scene=ring(60,63,31,gold,3)+radial(8,60,63,p('M0 0Q-14 -20 4 -29L15 -22L4 -16Z',gem,hi,1.4))+bead(60,63,10);break;
      case 64: back=ring(60,60,54)+ring(60,60,48,hi,1);scene=stars(28)+glow(60,60,38);front=orbit(52,-38)+orbit(53,25)+bead(60,62,16)+star(53,54,9);break;
      case 65: back=leaves();scene=gear(60,59,1.38,12)+bloom(60,59,.76,5,2)+leaves();front=pair(bloom(28,78,.45,5));break;
      case 66: scene=stars(16)+radial(10,60,64,l('M0 0V-31',pale,2)+bead(0,-29,4))+ring(60,64,28)+bloom(60,64,.77,5,1);front=plinth()+crown(3);break;
      case 67: scene=stars(35)+bead(60,60,22)+pair(l('M40 60Q60 48 80 60',hi,2));front=orbit(53,-21)+orbit(50,60)+star(92,30,7);break;
      case 68: scene=facets+gear(41,42,.7)+gear(64,79,1.14)+star(53,69,10);front=pair(gear(26,81,.57,7))+plinth();break;
      case 69: back=blades(12,38,57,6);scene=ring(60,62,29,gold,4)+radial(8,60,62,p('M0 0L-5 -14L0 -29L5 -14Z',gem,pale));front=at(60,62,1,p('M0 -41L7 0L0 41L-7 0Z',gold,white),26)+bead(60,62,7);break;
      case 70: back=gear(60,61,2.4,18);scene=gear(60,63,1.39,12)+gear(60,63,.83,9)+stone(60,63,9);front=pair(gear(27,87,.58))+crown();break;
      case 71: scene=stars(27)+p('M60 24L87 77L60 64L33 77Z',gold,hi)+p('M60 31L60 61L39 71Z',a)+l('M60 60V105M51 74V93M69 74V93',hi,2);front=star(60,21,11);break;
      case 72: scene=stars(17)+p('M29 70Q70 58 92 8Q90 62 57 87Z',gem)+l('M39 75Q74 53 89 18',gold,4)+glow(44,76,30)+bead(44,76,13,gold)+star(42,73,9);break;
      case 73: scene=stars(27)+glow(60,61,43)+rays(60,61,18,30,hi)+bead(60,61,14)+star(60,61,12);front=at(60,61,1,l('M0 -59V59',white,3)+e(0,0,46,9,'none',a,3),-19);break;
      case 74: scene=stars(24)+wave(89,gem)+radial(4,60,58,p('M0 -30L7 0L0 -6L-7 0Z',gold,pale),45);front=star(60,58,40,hi)+stone(60,58,12);break;
      case 75: scene=stars(19)+glow(60,49,32)+star(60,49,21,gold)+rep(7,j=>at(25+j*12,102,.72+(j%3)*.33,p('M-16 0L-7 -17H-13L-4 -29H-9L0 -44L9 -29H4L13 -17H7L16 0Z',j%2?ink:dark,hi,.72)));break;
      case 76: scene=rep(4,j=>wave(25+17*j,j%2?gem:dark,j%2))+stars(32)+moon(64,53,1.13);front=orbit(52,30);break;
      case 77: back=pair(at(24,62,1,stone(0,0,20),-28));scene=facets+stone(60,61,33)+stone(60,61,19,gold)+star(60,61,13);break;
      case 78: back=rays(60,60,23,56,hi);scene=stars(27)+ring(60,60,26)+glow(60,60,44)+c(60,60,15,white);front=star(60,60,36)+orbit(50,-28);break;
      case 79: scene=stars(20)+rep(4,j=>l('M13 '+(24+15*j)+'q35 32 51 3t41 -6',j%2?accent:a,8,.74))+rocks+star(59,46,15);front=pair(star(27,30,6));break;
      case 80: back=blades(8,29,59,8);scene=stars(25)+radial(8,60,60,p('M0 -42L10 -9L-10 -9Z',gold,hi))+c(60,60,20,ink,pale,2)+stone(60,60,9);front=orbit(54,-27);break;
      case 81: back=rays(60,60,30,54);scene=stars(11)+c(60,77,28,gold)+rays(60,77,13,39)+wave(78,dark)+wave(87,gem,1);front=leaves()+plinth();break;
      case 82: scene=facets+crack+radial(4,60,60,p('M0 0L-12 -27L0 -23L12 -27Z',gem,pale,2))+bead(60,60,11);front=pair(l('M29 38L9 25L27 67M24 50L14 80L36 89',gold,4))+crown();break;
      case 83: scene=sea(79)+bubbles()+p('M53 24H67V48H88V62H67V92H53V62H32V48H53Z',gold,hi,2)+stone(60,55,11);front=pair(at(22,73,.8,stone(0,0,16),-27));break;
      case 84: back=pair(ring(39,61,35,hi));scene=stars(31)+l('M60 19L85 59L60 97L35 59ZM60 19V97M37 46L83 75M83 46L37 75',gold,3)+glow(60,59,29)+star(60,59,16);break;
      case 85: back=wing(1);scene=facets+p('M60 26L89 46L78 80L60 95L42 80L31 46Z',glass,pale,3)+stone(60,59,18)+star(55,54,6);break;
      case 86: scene=stars(23)+p('M60 91C-5 50 46 23 60 48C74 23 125 50 60 91Z',gem,pale,2.6)+p('M60 87L43 55L60 65L78 49Z',hi,'none',1,.5)+star(45,50,8);front=pair(bloom(35,90,.59,6,1))+crown();break;
      case 87: scene=facets+ring(60,64,28,gold,4)+radial(6,60,64,stone(0,-20,6))+star(60,64,17);front=plinth()+crown()+pair(l('M34 28Q0 68 35 89',gold,4));break;
      case 88: back=blades(14,32,55,5,gem);scene=facets+radial(6,60,62,l('M0 0V-33M-8 -25L0 -16L8 -25',white,3))+stone(60,62,12);front=crown()+pair(star(29,91,9));break;
      case 89: scene=pair(l('M60 108Q66 61 39 36M58 67L33 58M54 57L50 23',gold,4))+rep(7,j=>bloom(60+24*Math.cos(j*.88),48+18*Math.sin(j*.88),.41,6,2))+stone(60,63,9);front=leaves();break;
      case 90: back=wing();scene=facets+pair(p('M60 30L36 42L47 53L28 50L51 85L60 97Z',gold,pale,1.5))+stone(60,63,14);front=crown()+plinth();break;
      case 91: back=blades(22,35,55,3);scene=stars(29)+glow(60,60,48)+c(60,60,30,gold)+c(64,56,28,ink)+star(39,80,11);front=orbit(54,-19);break;
      case 92: back=pair(rep(3,j=>at(32-j*4,104-j*6,1.45-j*.13,flame(0,0,1,gem),-3)));scene=facets+crack+flame(60,96,1.54,gold)+stone(60,75,13,ink);front=rocks+star(59,61,8);break;
      case 93: back=pair(rep(4,j=>at(19,28+j*19,1,stone(0,0,8),-25+j*16)));scene=sea(84)+bubbles()+p('M25 61Q60 17 95 61Q60 105 25 61Z',white,gold,3)+bead(60,61,19)+c(60,61,10,ink)+star(55,55,7);front=crown();break;
      case 94: back=ring(60,60,54,hi,2)+radial(12,60,60,stone(0,-53,5));scene=stars(27)+rep(6,j=>at(60,61,1,e(0,0,31-j*4,42-j*6,'none',j%2?gold:hi,2),j*27))+star(60,61,10);break;
      case 95: back=wing(1);scene=facets+stone(60,61,34)+stone(60,61,24,glass)+stone(60,61,14)+star(53,49,10);front=leaves()+crown();break;
      case 96: back=blades(15,35,57,4);scene=stars(17)+wave(84,dark)+p('M24 42L45 62L60 31L75 62L96 42L81 84H39Z',gold,pale,2)+stone(60,68,11)+pair(bead(42,74,4));front=pair(bloom(33,90,.64,5,1))+plinth();break;
      case 97: back=orbit(56,58)+orbit(56,-58);scene=stars(31)+rep(7,j=>g('rotate('+51.43*j+' 60 60)',p('M61 65Q21 39 69 14Q41 35 72 56Z',j%2?gem:gold)))+c(60,60,17,ink,hi,2);front=orbit(56,-16)+star(41,59,7);break;
      case 98: back=wing();scene=stars(21)+p('M40 31H80Q80 49 62 60Q80 71 80 92H40Q40 71 58 60Q40 49 40 31Z',glass,pale,2)+p('M45 42H75L60 60L45 88H75L60 60Z',gold)+star(60,60,9);front=plinth()+crown();break;
      case 99: back=bloom(60,60,1.86,12,3);scene=stars(22)+bead(60,62,29)+e(60,62,14,29,'none',pale,2)+l('M32 62H88M36 47Q60 58 84 47M36 77Q60 66 84 77',hi,2)+star(42,46,9);front=orbit(55,-24)+leaves();break;
      case 100: back=ring(60,60,52,gold,2)+blades(16,30,58,4)+wing(1);scene=facets+stars(14)+radial(12,60,61,p('M0 -15L-6 -19L0 -34L6 -19Z',gold,pale,.8))+c(60,61,18,ink,pale,2)+stone(60,61,14,gold)+star(57,57,5);front=crown()+plinth()+pair(star(21,46,7));break;
    }
    const grad=(key,colors,radial=false)=>{
      const tag=radial?'radialGradient':'linearGradient';
      return `<${tag} id="${id+key}" ${radial?'cx=".32" cy=".24" r=".78"':'x1=".2" y1="0" x2=".64" y2="1"'}>${colors.map((color,j)=>`<stop offset="${j/(colors.length-1)}" stop-color="${color}"/>`).join('')}</${tag}>`;
    };
    const defs=grad('gold',['#fff5b5','#ffcd57','#b65b0f','#fff2a1','#db8624'])+
      grad('gem',[hi,a,dark],true)+grad('glass',[hi,a,dark,ink,'#080914'],true)+
      grad('shell',[[hi,'#afb4d8',hi,hi][n%4],n%3===0?a:dark,n%4===0?dark:ink,'#090815',dark],true)+
      `<radialGradient id="${id}light"><stop stop-color="${hi}"/><stop offset=".47" stop-color="${a}" stop-opacity=".57"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient>
      <clipPath id="${id}cut"><path d="${body}"/></clipPath>`;
    const sheen=at(42,34,1,e(0,0,7,15,white,'none',1,.29)+e(0,-3,3,7,white,'none',1,.52),31)+
      l('M32 48Q40 20 57 18',white,2,.56)+l('M38 94Q60 115 83 92',hi,2.4,.33)+
      p('M22 83Q47 107 99 68V117H22Z',a,'none',1,.1);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 120 120" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <defs>${defs}</defs>
      <g transform="${[47,58,60,80,94,99,100].includes(n)?'translate(3 3) scale(.95)':'translate(0 0)'}">
      ${tier>4?g('translate(0 0)',glow(60,61,59),.34):''}
      ${back}
      ${p(body,url('shell'),ink,4)}
      <g clip-path="url(#${id}cut)">${g('translate(0 0)',facets,.42)}${scene}${sheen}</g>
      ${p(body,'none',rim,2.1)}
      ${front}
      ${tier>=6?pair(star(14,18,4,hi)+star(103,99,5,pale)):''}
      </g>
    </svg>`;
  }
  window.CasinoObsidianUpgrades = { BASE_NFT_ID, UPGRADE_COST, CATALOG_ENTRIES, renderSvg, rollModel };
})();
