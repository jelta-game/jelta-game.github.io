// Императорский Фаберже. Номер в ряду и порядок рядов сохраняют ID моделей.
(()=>{
const BASE_NFT_ID='faberge_royal', UPGRADE_COST=10000;
const names=[
'Медовая роза|Бутон Марии|Роса на Неве|Сирень Гатчины|Розы Ораниенбаума|Розовый шёлк|Сумерки в саду|Фарфоровая роза|Майский бутон|Чайная роза',
'Золотая капель|Ландыши на бархате|Ручей в Павловске|Сиреневый звон|Лесной ландыш|Весна Александры|Вечерний звон|Жемчужный май|Липовая аллея|Цветы вдовы',
'Янтарный циферблат|Полдень в Кремле|Часы на яхте|Лиловый час|Куранты Гатчины|Утро императрицы|Полночь на Неве|Серебряный ход|Солнечные часы|Минута истории',
'Медовый Спас|Красное крыльцо|Невская лазурь|Сумерки собора|Купола Углича|Заря над Москвой|Звёзды Кремля|Белокаменная|Верхний сад|Звонница',
'Золотое перо|Рубиновая птица|Зимородок|Павлин Павловска|Певчий сад|Райская птица|Сапфировый хвост|Белый павлин|Соловьиная роща|Фазан охоты',
'Солнечный вензель|Печать Николая|Лазурный шифр|Вензель Ольги|Шифр Александры|Лента Татьяны|Монограмма Марии|Печать Анастасии|Шифр Алексея|Тайна архива',
'Янтарная звезда|Орден Екатерины|Полярная звезда|Звезда Востока|Малахитовый луч|Розовый орден|Андреевская звезда|Алмазный крест|Звезда рассвета|Георгиевская лента',
'Солнечный экипаж|Карета Екатерины|Зимняя карета|Сиреневое купе|Дорога в Петергоф|Свадебная карета|Выезд на бал|Хрустальная карета|Летний выезд|Бричка цесаревича',
'Золото Балтики|Алые паруса|Яхта Штандарт|Закат на рейде|Флот Петра|Рассвет в Крыму|Царская флотилия|Ледовый поход|Берега Ливадии|Адмиралтейство',
'Венец империи|Коронация|Венец Балтики|Диадема вдовы|Изумруды двора|Венец невесты|Регалии Романовых|Большая корона|Венец весны|Последний император'
].flatMap(row=>row.split('|'));
const tiers=[[240,14000],[190,23000],[155,35000],[125,49000],[100,72000],[75,105000],[55,161000],[35,248000],[20,520000],[5,1500000]];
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
const CATALOG_ENTRIES=names.map((name,i)=>{
  const row=Math.floor(i/10),col=i%10,[hi,mid,dark,mono]=palettes[col],[weight,price]=tiers[row];
  return {id:'fb_'+String(i+1).padStart(3,'0'),name,serialCap:500,upgradeBase:BASE_NFT_ID,
    fabergeNum:i+1,fabergeTier:row+1,rarity:row>8?'immortal':row>6?'mythic':row>3?'legendary':'epic',
    price:Math.round(price*(.865+.03*col)/10)*10,weight,chanceNum:weight/100,chancePct:weight/100+'%',
    c1:hi,c2:dark,pat:'filigree',patCol:mid,borderColor:mid,cardBg:dark,cardBg2:'#160e18',
    monoIds:[...mono,50].map(n=>'bg_'+String(n).padStart(2,'0'))};
});
let seq=0;
function renderSvg(def,size=104){
 const i=def.fabergeNum-1,r=Math.floor(i/10),c=i%10,k=(c+3*r)%10;
 const [hi,mid,lo]=palettes[c],id='royal'+(++seq)+'_',url=x=>'url(#'+id+x+')';
 const G=url('gold'),P=url('pearl'),E=url('egg'),S=url('stone'),ink='#542506',ivory='#fff9de';
 const rep=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join('');
 const group=(t,v,o=1)=>'<g transform="'+t+'" opacity="'+o+'">'+v+'</g>';
 const rot=(a,v)=>group('rotate('+a+' 60 60)',v);
 const path=(d,f='none',s=G,w=1.5)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const dot=(x,y,a,f=P,b=a,s=ink,w=.35)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const pair=v=>v+group('translate(120 0) scale(-1 1)',v);
 const jewel=(x,y,a)=>dot(x,y,a,G,a*1.14)+dot(x,y,a*.72,S,a*.88)+dot(x-a*.2,y-a*.4,a*.2,'white',a*.25,'none');
 const golds=k===3||k===7?['#6b6a78','#fff','#acabb6','#fff','#777181']:['#8e480b','#fff5a2','#db8a20','#fffbd3','#a4510d'];
 const gradient=(name,colors,radial=false)=>{
   const tag=radial?'radialGradient':'linearGradient';
   return '<'+tag+' id="'+id+name+'" '+(radial?'cx="32%" cy="24%" r="77%"':'x2="92%" y2="38%"')+'>'+colors.map((v,j)=>'<stop offset="'+j/(colors.length-1)+'" stop-color="'+v+'"/>').join('')+'</'+tag+'>';
 };
 const body='M60 10C39 10 21 47 21 70C21 96 39 108 60 108S99 96 99 70C99 47 81 10 60 10Z';
 const defs=gradient('gold',golds)+gradient('egg',[hi,mid,lo,'#180f20'],true)+gradient('stone',['#fff',mid,lo,'#180b18'],true)+gradient('pearl',['#fff','#fffde9','#baa9aa','#f9d895'],true)+'<clipPath id="'+id+'cut">'+path(body,'white','none')+'</clipPath>';
 const pearlArc=(y,h,n=13)=>rep(n,j=>dot(24+72*j/(n-1),y+h*Math.sin(Math.PI*j/(n-1)),1.42));
 const wave=(y,h)=>'M18 '+y+' Q60 '+(y+h)+' 102 '+y;
 const shell=rep(22,j=>rot(360*j/22,path('M60 60Q72 31 60 6Q48 31 60 60','none',hi,.7)));
 const band=(y,h)=>path(wave(y,h),'none',ink,5)+path(wave(y,h),'none',G,4)+path(wave(y-1,h),'none',ivory,.6);
 let trim='';
 switch(k){
 case 0:trim=rep(9,j=>pair(path('M0 '+(j*18-70)+'l120 120','none',G,1.3)));break;
 case 1:trim=rep(7,j=>path('M60 8 Q'+(j*31-33)+' 62 60 110','none',G,2));break;
 case 2:trim=rep(6,j=>band(5+j*18,16));break;
 case 3:trim=rep(12,j=>rot(j*30,path('M60 60L48 7L60 23L72 7Z',lo,G,1)));break;
 case 4:trim=rep(6,j=>pair(path('M60 '+(j*18-8)+'q-24 34 -46 6','none',G,2)));break;
 case 5:trim=rep(6,j=>path('M14 '+(j*18)+'q20 16 46 0t46 0','none',G,2)+pearlArc(j*18+2,6,9));break;
 case 6:trim=pair(path('M60 10C-25 66 138 65 60 109','none',G,5)+path('M54 10C-31 66 132 65 54 109','none',ivory,1));break;
 case 7:trim=rep(5,j=>rep(5,x=>group('translate('+(x*19+21)+' '+(j*21+15)+')',path('M0 -10L9 0L0 10L-9 0Z','none',G,1)+dot(0,0,2))));break;
 case 8:trim=rep(7,j=>path('M16 '+(j*16)+'l14 7 15 -7 15 7 15 -7 15 7 15 -7','none',G,2));break;
 case 9:trim=rep(9,j=>rot(40*j,path('M60 60Q21 39 60 3Q79 28 60 60Z',lo,G,1.4)));break;
 }
 const foot=k%3===1?dot(60,108,22,G,4)+dot(60,105,14,lo,4)+dot(60,103,17,G,3):k%3===2?pair(path("M55 100Q27 118 26 96Q40 108 49 95Z",G,ink,1)+dot(42,110,4))+dot(60,107,6,G):pair(path('M52 99Q39 105 36 114H46L57 102Z',G,ink,1)+dot(42,112,4,G,2))+dot(60,106,16,G,4)+dot(60,104,10,lo,2);
 const crown=path('M46 15L42 4L53 10L60 1L67 10L78 4L74 15Q60 20 46 15Z',G,ink,1)+jewel(60,11,4)+pair(dot(44,5,2));
 const cap=k%3===0||r===9?crown:dot(60,12,10,G,3)+jewel(60,8,k%3===1?5:3.5);
 const ornament=k%4===0?pair(path("M30 36Q10 46 20 80Q16 52 26 52Q10 62 22 86","none",G,3)+jewel(21,83,4)):k%4===1?pair(path("M34 33Q17 61 24 83","none",G,2)+rep(6,j=>dot(30-j*1.6,38+7*j,2.4))):k%4===2?pair(path("M30 37Q8 54 28 88Q18 57 33 46",G,ink,1)+jewel(23,61,4)):pair(path('M52 103Q13 88 34 39Q22 73 43 88','none',G,2.4)+rep(6,j=>group('translate('+(30+Math.pow(j-2,2)*1.35)+' '+(49+j*8)+') rotate('+(-30+j*13)+')',path('M0 0Q-10 -1 -9 -10Q0 -9 0 0',G,ink,.5)+dot(0,0,1.7))));
 const ring=dot(60,60,25,G,27)+dot(60,60,22,lo,24)+dot(60,60,20,E,22,ivory,.6);
 const frame=k%3===0?path("M60 28L88 60L60 92L32 60Z",G,ink,1)+dot(60,60,21,lo,22,ivory,1):k%3===1?rep(10,j=>rot(j*36,dot(60,40,7,mid,9,G,1.8)))+dot(60,60,21,lo,22,G,2):ring+rep(12+k,j=>rot(j*360/(12+k),dot(60,36,1.55)));
 let art='';
 switch(r){
 case 0:art=rep(6,j=>rot(j*60,dot(60,51,8,'#be1d40',10,G,1.3)))+rep(5,j=>rot(72*j+12,path('M60 60Q44 48 59 49Q70 50 60 60','#ff5574',G,1)))+dot(60,60,5,G);break;
 case 1:art=pair(path('M60 78Q41 44 58 43Q66 46 55 67','none',G,1.8)+path('M60 78Q40 77 43 57Q55 65 60 78','#28b673',G,1)+rep(3,j=>dot(53+j*1.6,50+7*j,3.8,P,4.4)))+jewel(60,76,3);break;
 case 2:art=dot(60,60,18,ivory,18,G,2)+rep(12,j=>rot(j*30,path('M60 44V48','none',ink,1.6)))+path('M52 54L60 60L69 49','none',ink,2)+jewel(60,60,2.6);break;
 case 3:art=pair(path('M46 73V57H55V73Z',ivory)+path('M50 46Q39 57 50 57Q60 57 50 46',G,ink,.6))+path('M54 75V54H66V75Z',ivory)+path('M60 40Q44 55 60 55Q76 55 60 40',G,ink,.8)+path('M57 75V66Q60 59 63 66V75',lo)+path('M44 74H76','none',G,3);break;
 case 4:art=rep(7,j=>rot(j*31-93,dot(60,51,4.8,'#009b94',11,G,1)+jewel(60,47,3)))+dot(60,66,7,'#1840a3',10,G,1.5)+path('M60 64Q53 49 66 54L70 57L63 58L64 66',G)+dot(63,55,1,ink);break;
 case 5:art=path(['M49 73V48L71 73V48','M47 73L60 46L73 73M54 63H66','M49 48V73M71 48V73M49 60H71','M45 73V48L60 66L75 48V73','M47 49Q73 42 71 55Q72 65 50 62M51 48V73','M46 48H74M60 48V73','M60 46Q37 60 60 74Q83 60 60 46','M72 48H48V73H72M48 60H66','M47 72L60 48L73 72M53 63H67','M49 47L71 73M49 73L71 47'][c],'none',G,3.6)+pair(dot(49,75,2));break;
 case 6:art=rep(8,j=>rot(j*45,path('M60 39L65 56L60 64L55 56Z',j%2?G:ivory,ink,.6)))+jewel(60,60,8);break;
 case 7:art=path('M45 51Q60 42 75 51L70 65Q60 70 50 65Z','#bb243a',G,2)+path('M50 52H70L68 59H52Z',ivory)+path('M60 51V61M42 66H78','none',G,2)+pair(dot(50,69,6,lo,6,G,2)+dot(50,69,2,G))+jewel(60,46,3);break;
 case 8:art=path('M42 64H78L69 72H51Z',G,ink,1)+path('M60 42V65M57 47L45 61H57ZM64 49L74 61H64Z',ivory,G,1)+path('M43 74Q51 70 60 74T77 74','none',hi,2);break;
 case 9:art=group('translate(-4 47) scale(1.07)',crown)+path('M45 65Q60 71 75 65L73 72Q60 77 47 72Z',G,ink,1)+rep(5,j=>dot(50+j*5,70,1.7));break;
 }
 const shine=group('rotate(28 43 31)',dot(43,31,4,'white',10,'none')+dot(43,45,2,'white',2,'none'),.45);
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 120 120" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+foot+path(body,E,ink,4)+'<g clip-path="url(#'+id+'cut)">'+group('',shell,.36)+trim+band(33,8)+band(83,12)+pearlArc(86,6)+'</g>'+path(body,'none',G,2.2)+ornament+cap+frame+art+shine+jewel(60,94,4)+'</svg>';
}
window.CasinoFabergeUpgrades={BASE_NFT_ID,UPGRADE_COST,CATALOG_ENTRIES,renderSvg,rollModel(){
 let n=Math.random()*10000;
 return CATALOG_ENTRIES.find(x=>(n-=x.weight)<0);
}};
})();
