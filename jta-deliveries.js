// Cutscenes use the same Canvas 2D context and drawing primitives as the café.
// The key is the city lot id, independent of delivery order.
const handoffs=(()=>{
  const dark='#211d3c',white='#fffae9',honey='#ffb239',red='#f14962',mint='#62ffe0',gold='#ffd773';
  function at(x,y,size,angle,fn){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);fn();c.restore();
  }
  function oval(x,y,rx,ry,col){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();
  }
  function ring(x,y,r,width,col){
    c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
  }
  function shape(col,...v){
    c.fillStyle=col;c.beginPath();
    for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);
    c.closePath();c.fill();
  }
  function burst(x,y,r,col){
    at(x,y,r,0,()=>shape(col,0,-1,.21,-.23,.86,0,.2,.17,0,1,-.19,.18,-.9,0,-.2,-.18));
  }
  function stripes(x,y,w,n,col){
    const d=w/n;
    for(let i=0;i<n;i++)box(x+i*d,y,d+1,36,i%2?white:col,[1,1,d/2,d/2]);
  }
  function board(x,y,w,title,color){
    box(x-w/2-3,y-20,w+6,44,dark,10);box(x-w/2,y-18,w,38,color,9);
    box(x-w/2+2,y-16,w-4,33,'#202341',8);
    c.save();c.shadowBlur=9;c.shadowColor=color;
    label(title,x,y+7,Math.min(18,w*1.25/title.length),color);c.restore();
  }
  function garland(y,t){
    for(let n=0;n<22;n++){
      const x=-210+n*20,Y=y+23*Math.cos(x/78),color=[red,gold,mint,'#d7a3ff'][n%4];
      pill(x,Y,x+20,y+23*Math.cos((x+20)/78),2,dark);
      glow(x,Y,17+6*Math.sin(3*t+n),color+'95');dot(x,Y,4,color);dot(x-1,Y-1,1.8,white);
    }
  }
  function snow(t){
    for(let i=0;i<64;i++){
      const x=(i*173+18*t)%480-240,y=(i*83+t*(20+11*(i%4)))%510-340;
      dot(x,y,1+i%3*.55,'#ffffffaa');
    }
  }
  function confetti(t,x,y,strength=1){
    if(t<=0||t>=1)return;
    for(let n=0;n<50;n++){
      const a=n*2.39,v=(140+n%9*27)*t*strength;
      at(x+v*Math.cos(a),y+v*Math.sin(a)-180*t+325*t*t,1-t*t,n+9*t,()=>box(-3,-6,6,12,[mint,gold,white,red,'#b191ff'][n%5],2));
    }
  }
  function pack(x,y,size=1,angle=0){
    at(x,y,size,angle,()=>{
      parcel(0,12,0);
      box(-53,-12,106,4,'#ff8368');
      dot(0,1,16,white);dot(0,1,11,honey);dot(-4,0,1.8,dark);dot(4,0,1.8,dark);
      pill(-2,4,2,4,2,dark);
    });
  }
  function mitten(x,y,X,Y,col,r=10){
    pill(x,y,X,Y,r*1.58,dark);pill(x,y,X,Y,r*1.23,col);
    dot(X,Y,r+1.5,dark);dot(X,Y,r,col);dot(X-r*.6,Y-r*.55,r*.42,col);
  }
  function guest(x,y,s,tilt,cap,col,t,mood=0){
    at(x,y,s,tilt,()=>{
      oval(0,2,51,60,dark);oval(0,1,48,57,honey);oval(-6,-5,41,49,'#ffd05a');
      oval(-27,-22,7,5,'#fff5b8');
      box(-33,14,66,34,col,14);
      box(-49,11,98,17,dark,8);box(-47,12,94,12,col,6);
      if(cap==='chef'){
        box(-37,-67,74,40,white,9);
        for(let j=-1;j<2;j++)dot(j*25,-65-Math.cos(j)*17,22,white);
        box(-38,-40,76,8,'#d4e5ee',4);
      }else if(cap==='headset'){
        ring(0,-16,48,7,dark);
        for(let a of [-1,1]){box(a*48-10,-24,20,37,dark,9);box(a*48-7,-20,14,28,col,7)}
      }else if(cap==='bell'||cap==='guard'||cap==='rail'){
        box(-37,-68,74,36,dark,12);box(-35,-66,70,30,col,10);
        box(-37,-48,74,6,gold);dot(0,-55,6,gold);
        if(cap!=='bell')box(-46,-41,92,11,dark,6);
      }else if(cap==='ears'){
        for(let a of [-1,1]){
          at(23*a,-43,1,a*.22,()=>{oval(0,-24,14,33,white);oval(0,-23,7,23,'#ffafbb')});
        }
        box(-38,-47,76,15,col,8);
      }else if(cap==='sport'){
        box(-43,-40,86,12,col,5);box(-43,-36,86,3,white);
        label('7',0,43,20,white);
      }else{
        box(-39,-62,78,35,col,18);dot(4,-66,12,white);box(-44,-43,88,14,white,7);
      }
      for(const a of [-1,1]){
        oval(a*29,1,8,4,'#ff8269');
        if(cap==='director'){
          box(16*a-17,-21,34,21,dark,8);pill(16*a-7,-8,16*a,-17,3,'#6287a7');
        }else if(mood||Math.sin(t*5)>.988){
          pill(a*18-4,-10,a*18,-14,4,dark);pill(a*18,-14,a*18+4,-10,4,dark);
        }else box(a*18-3,-19,7,13,dark,4);
      }
      c.strokeStyle=dark;c.lineWidth=3.5;c.beginPath();c.arc(0,-4,6,0,Math.PI);c.stroke();
    });
  }
  function cup(x,y,col=red){
    box(x-17,y-25,34,47,col,6);box(x-21,y-27,42,8,white,4);
    dot(x,y,11,white);dot(x,y,7,honey);
  }
  function steam(x,y,t){
    for(let i=0;i<6;i++){
      const d=(t*50+i*12)%72;
      c.save();c.globalAlpha=.5*(1-d/72);dot(x+6*Math.sin(i+d*.1),y-d,3+d*.08,white);c.restore();
    }
  }
  function setFloor(y,col){box(-1200,y,2400,600,col)}
  const locations={
    15:{line:'На коньках за завтраком',sky:'#417bab',draw(t,e){
      dot(100,-182,36,'#ffe9b0');glow(100,-182,93,'#fff2b060');
      for(let j=0;j<13;j++){
        const x=-224+j*37;
        at(x,-30,1+j%4*.43,0,()=>{
          for(let k=0;k<4;k++){
            const Y=-k*12;shape('#1e5266',-18,Y+8,0,Y-21,18,Y+8);
            shape('#d2f3ff',-13,Y+1,0,Y-23,13,Y+1);
          }
        });
      }
      garland(-203,t);board(-38,-137,136,'КАТОК',mint);
      setFloor(-25,'#98d9ef');box(-600,-54,1200,36,white);box(-600,-54,1200,8,red);
      for(let j=0;j<14;j++)pill(-210+j*34,7+j*13,-160+j*34,-4+j*13,1.3,'#ffffffaa');
      for(let j=0;j<2;j++){c.beginPath();c.ellipse(70,87+j*9,155,41,0,.2,3.8);c.strokeStyle='#edffff';c.lineWidth=2;c.stroke()}
      const arrive=e(.04,1.36),pass=e(.64,1.63),go=e(2.03,3.7);
      const x=269-272*arrive-173*go,y=33+10*Math.sin(5*t)*(1-arrive);
      oval(x,y+75,67,9,'#375c893d');
      for(const a of [-1,1]){
        const X=x+19*a+14*a*Math.cos(8*t)*(1-arrive+go);
        pill(x+a*16,y+35,X,y+63,12,dark);
        pill(X-17,y+68,X+7,y+68,13,'#fff6f5');pill(X-21,y+75,X+14,y+75,4,'#405069');
      }
      guest(x,y,.95,-.22*(1-arrive+go),'knit','#059596',t,pass>.8);
      const px=-226*(1-pass)+(x-24)*pass,py=75-13*pass;
      mitten(x+35,y+19,x+57-45*pass,y+27,'#059596');
      pack(px,py,.68,-.08);
      mitten(x-26,y+16,x-66,y+32,'#059596');
      if(t<1.92)mitten(-233,121,px-30-185*e(1.48,1.91),py+9,red,13);
      for(let j=0;j<18;j++)dot(x+37+j*4,106-Math.abs(Math.sin(j*8))*25*(1-arrive+go),2,white);
      snow(t);
    }},
    16:{line:'Бургер в призовом автомате',sky:'#682082',draw(t,e){
      const neon='#ef75fc';
      for(let j=-9;j<10;j++)pill(j*55,-320,j*27,155,2,'#ac49ff35');
      board(0,-195,240,'★   J E L T A   •   7   ★',neon);
      box(-164,-153,328,281,'#c953e6',22);box(-158,-148,316,270,'#151834',18);
      for(let j=0;j<8;j++){
        dot(-118+j*33,44+(j%3)*16,25,['#349fc7','#b868bf','#5546b5'][j%3]);
        dot(-126+j*33,37+(j%3)*16,6,'#ffffff99');
      }
      box(-150,70,299,46,'#513670',9);box(-142,79,148,19,'#110e2a',7);
      const grab=e(.63,.94)-e(2.26,2.54),x=-91+156*e(1.34,2.15),y=-93+98*e(.08,.67)-86*e(.97,1.43)+71*e(2.08,2.34)-85*e(2.47,2.9);
      box(-137,-133,274,7,'#6c52a8');pill(x,-130,x,y,6,'#8bd7ff');box(x-24,y-12,48,21,neon,7);
      const py=51-86*e(.97,1.43)+71*e(2.08,2.34)+33*e(2.37,2.67);
      const px=x+32*e(2.5,2.9);
      guest(102,106-68*e(1.53,2.29),.72,-.09,'headset',mint,t,t>2.54);
      pack(px,py,.65,.14*Math.sin(Math.PI*e(1.34,2.15)));
      for(const a of [-1,1]){
        const X=x+a*(61-grab*19);
        pill(x+a*14,y,X,y+25,7,'#c5edfa');pill(X,y+25,X-a*(4+grab*8),y+53,7,'#9b93f2');
        if(t>2.49)mitten(102+a*20,50,px+a*35,py+4,'#56e8d2',8);
      }
      setFloor(125,'#341d5d');
      for(let j=0;j<8;j++)dot(-126+j*36,141,6,(j+Math.floor(t*8))%2?neon:mint);
      if(t>2.4){label('+1',-76,20,36,gold);confetti(e(2.38,3.55),64,0)}
    }},
    23:{line:'Рамен с доставкой в номер',sky:'#6c394d',draw(t,e){
      for(let n=-4;n<=4;n++)box(n*78,-400,4,570,'#d898604f');
      setFloor(100,'#ac6663');
      shape('#781f43',-80,100,80,100,260,300,-260,300);
      box(-135,-190,270,300,gold,15);box(-129,-183,258,283,'#351f3a');
      board(0,-210,115,'▲  07',gold);
      const door=e(0,.66)-e(2.58,3.42),pass=e(.57,1.62),inside=e(1.84,2.61);
      for(const a of [-1,1]){
        glow(163*a,-103,68,'#ffb66185');box(163*a-10,-131,20,50,'#ffe4a8',7);
      }
      at(0,-4-27*inside,1-inside*.25,0,()=>{
        guest(34,-4,.95,0,'bell','#c93752',t,pass>.86);
        for(const a of [-1,1])mitten(30+26*a,15,12+45*a,49,red,10);
        box(-79,72,158,12,gold,5);
        for(const a of [-1,1]){dot(a*62,94,11,dark);dot(a*62,94,5,gold);pill(a*70,70,a*70,-18,5,gold);dot(a*70,-20,7,gold)}
        const x=-228+226*pass,y=54-26*Math.sin(pass*Math.PI);
        if(t<1.94)mitten(-235,75,x-32-140*e(1.57,1.92),y+11,'#57d0c3',12);
        pack(x,y,.78);
      });
      for(const a of [-1,1]){
        const x=a*64*(1+door);
        if(door<1){box(x-64*(1-door),-181,128*(1-door),281,'#b57654');box(a*128*door-2,-181,4,281,'#ffd9a1')}
      }
      if(t>2.96){glow(0,-211,62,'#ffc25155');label('08',13,-203,18,'#fffbc1')}
    }},
    20:{line:'Пицца для зимней ярмарки',sky:'#216164',draw(t,e){
      for(let j=-3;j<4;j++){
        box(86*j,-140,74,210,'#824842',7);box(86*j+9,-124,56,86,'#ffce87',4);
        box(86*j+34,-124,5,86,'#934b46');
      }
      stripes(-264,-196,528,12,red);garland(-221,t);
      board(0,-132,136,'РЫНОК',gold);
      const pass=e(.25,1.57),slide=e(1.78,3.29),x=115-140*slide;
      guest(x,-13,.92,.11*Math.sin(3*t),'knit','#ef5e52',t,pass>.86);
      setFloor(44,'#985440');box(-500,44,1000,12,'#ffc883');
      for(let j=-5;j<6;j++)box(j*55,58,4,119,'#69333a');
      const px=-232+284*pass-140*slide;
      mitten(x-36,4,Math.max(x-85,px-30),29,'#57c6b7');
      pack(px,26,.76);
      if(pass<1)mitten(-236,46,px-33,37,'#d74952',13);
      mitten(x+25,9,px+42+(1-pass)*210,27,'#57c6b7');
      for(const a of [-1,1]){
        const q=131*a;
        for(let j=0;j<9;j++){
          const X=q+((j%3)-1)*31,Y=119-Math.floor(j/3)*21+3*Math.sin(j);
          dot(X,Y,16,a>0?'#ec473e':'#ff9b27');oval(X-4,Y-5,4,3,'#fff3b1');oval(X+5,Y-15,7,3,'#5ca65e');
        }
        box(q-55,113,110,43,'#df9050',5);box(q-55,126,110,4,'#844437');
      }
      const u=e(1.78,3.25);dot(120-173*u,90-139*4*u*(1-u),15,'#ff8722');
      oval(125-173*u,76-139*4*u*(1-u),8,4,'#81d864');snow(t);
    }},
    9:{line:'Кофе для хранителя музея',sky:'#235675',draw(t,e){
      for(const a of [-1,1]){
        box(147*a-19,-260,38,343,'#7994b8');box(147*a-10,-256,6,320,'#fff6d167');
        box(147*a-30,-210,60,14,'#b3cde0',5);box(147*a-32,49,64,22,'#adc7dc',6);
      }
      board(0,-219,144,'М У З Е Й',gold);
      const bone='#edd2a1';
      for(let j=0;j<20;j++){
        const X=-126+j*11,Y=-62-50*Math.sin(j/9);
        dot(X,Y,7,bone);
        if(j>4&&j<13) pill(X,Y,X+6,Y+42-3*Math.abs(j-9),5,bone);
      }
      pill(78,-99,92,-146,11,bone);
      const nod=12*e(1.38,1.8)-12*e(1.8,2.1);
      at(77,-155+nod,1,-.28+nod/36,()=>{
        box(-47,-17,73,30,bone,12);dot(-1,-6,8,'#264160');
        for(let j=0;j<6;j++)shape(bone,-43+7*j,11,-36+7*j,11,-40+7*j,21);
      });
      setFloor(70,'#48627e');
      const p=e(.36,1.64),sip=e(1.7,2.29)-e(2.66,3.31),x=132-107*e(.08,1.2);
      guest(x,21,.99,-.14*sip,'guard','#36588c',t,sip>.5);
      const X=-221+230*p+14*sip,Y=65-34*sip;
      if(t<1.88)mitten(-218,102,X-14-175*e(1.57,1.87),Y+13,red,13);
      mitten(x-36,44,x-67+(X-x+65)*p,Y+6,'#4261a6',10);
      at(X,Y,1.12,-.32*sip,()=>cup(0,0,'#2ba588'));steam(X,Y-25,t);
      for(const a of [-1,1]){
        const X=125*a;dot(X,61,13,gold);pill(X,61,X,158,8,gold);oval(X,158,25,7,gold);
      }
      c.beginPath();c.moveTo(-124,67);c.quadraticCurveTo(0,165,124,67);c.strokeStyle='#c13c61';c.lineWidth=9;c.stroke();
    }},
    8:{line:'Вафли на санях',sky:'#165a6e',draw(t,e){
      for(let j=-16;j<=16;j++){
        const x=14*j,Y=-178+34*Math.sin(x/69+t);
        const aurora=c.createLinearGradient(x,Y-120,x,Y+59);
        aurora.addColorStop(0,'#4ef5bb00');aurora.addColorStop(.74,'#4ef5bb78');aurora.addColorStop(1,'#73ffe000');
        box(x,Y-120,15,179,aurora);
      }
      for(let n=0;n<40;n++)dot((n*83)%467-234,-265+n%7*23,1+(n%3)*.52,white);
      setFloor(-14,'#bed9f0');
      for(const a of [-1,1])for(let n=0;n<3;n++){
        const x=a*(99+n*45);
        for(let j=0;j<4;j++){
          const y=30-j*40-29*n;
          shape('#175163',x-65,y,x,y-79,x+65,y);shape('#e1faff',x-45,y-12,x,y-80,x+45,y-12);
          dot(x-10,y-13,3,gold);dot(x+17,y-13,3,red);
        }
      }
      const p=e(.47,1.56),go=e(1.99,3.47),x=167-167*e(0,.92)-237*go;
      const y=8+4*Math.sin(t*7);
      oval(x,y+93,100,11,'#38527758');
      pill(x-78,y+87,x+92,y+87,7,'#884842');pill(x-78,y+87,x-96,y+69,7,'#884842');
      for(const a of [-1,1])pill(x+a*49,y+86,x+a*49,y+68,6,'#84472e');
      box(x-81,y+50,165,21,'#c0443f',7);box(x-81,y+51,165,6,'#ffb95e');
      guest(x+26,y,.83,-.2*go,'ears','#986ac5',t,p>.9);
      const px=-207*(1-p)+(x-36)*p,py=y+33-48*Math.sin(p*Math.PI);
      if(t<1.71)mitten(-222,99,px-21-163*e(1.44,1.71),py+9,red,12);
      pack(px,py,.67);mitten(x+33,y+18,x+1,y+27,'#ab7fd1',9);
      for(let j=0;j<22;j++)dot(x+62+j*5,y+82-64*go*Math.abs(Math.sin(j*3.4)),j%4+1,white);
      snow(t);
    }},
    13:{line:'Сэндвич в руки вратарю',sky:'#384189',draw(t,e){
      for(const a of [-1,1]){
        glow(145*a,-176,120,'#82caffe0');
        for(let i=0;i<8;i++)box(145*a+(i%4-2)*15,-188+Math.floor(i/4)*16,12,12,white,2);
      }
      board(0,-190,128,t>1.61?'1  :  0':'0  :  0',mint);
      for(let i=0;i<100;i++){
        const y=-101+Math.floor(i/20)*16;
        dot((i%20)*22-211,y-7*Math.abs(Math.sin(t*8+i)),8,[gold,white,mint,red][i%4]);
      }
      setFloor(-25,'#308662');
      for(let k=0;k<8;k++)box(-700,-12+k*44,1400,21,'#ffffff0d');
      box(-400,88,800,4,white);
      box(-150,-91,300,155,'#1120358c');
      for(let j=-9;j<=9;j++)box(j*16,-91,1,152,'#ffffff77');
      for(let j=0;j<10;j++)box(-150,-90+16*j,300,1,'#ffffff77');
      for(const a of [-1,1])pill(150*a,-90,150*a,62,7,white);
      pill(-150,-90,150,-90,7,white);
      const p=e(.34,1.58),dive=e(.87,1.65),rise=e(1.72,2.5),x=58-119*dive+54*rise,y=11-40*Math.sin(Math.PI*dive)+17*(dive-rise);
      oval(x,85,62,9,'#173a5077');guest(x,y,1.02,-.6*(dive-rise),'sport','#156dd0',t,p>.88);
      const px=-230*(1-p)+(x-17)*p,py=75*(1-p)+(y+25)*p-145*4*p*(1-p);
      if(t<.91)mitten(-221,121,-155-70*e(.34,.9),88,red,15);
      pack(px,py,.78,.85*Math.sin(p*Math.PI));
      for(const a of [-1,1])mitten(x+a*35,y+19,x-18+a*42,y+32-24*(1-p),'#eaf6ff',12);
      confetti(e(1.6,3.36),0,-82);
    }},
    24:{line:'Какао к отправлению',sky:'#604877',draw(t,e){
      for(let j=0;j<7;j++){
        const x=-228+j*76;
        box(x,-244,65,215,'#253153');
        for(let k=0;k<8;k++)box(x+9,-237+k*26,44,14,'#ffb96422');
      }
      board(-55,-209,185,'ПУТЬ   02',gold);
      dot(110,-210,32,dark);dot(110,-210,27,white);pill(110,-210,120,-225,3,dark);
      pill(110,-210,94,-213,4,dark);dot(110,-210,3,red);
      const shift=455*(1-e(0,1.04))-488*e(2.44,3.54),p=e(.98,1.96);
      at(shift,0,1,0,()=>{
        box(-490,-148,1050,262,'#5bb1bc',17);box(-490,-135,1050,22,'#fde1a5');
        box(-490,52,1050,18,red);box(-490,74,1050,6,'#265065');
        for(let j=-2;j<=2;j++){
          box(j*195-85,-99,172,140,dark,14);box(j*195-78,-92,158,124,'#ae7661',11);
          glow(j*195,-59,80,'#ffd99188');
        }
        guest(8,-21,.89,-.06,'rail','#3c5d91',t,p>.9);
        box(-86,27,176,11,'#ebebd7',5);
      });
      setFloor(107,'#7c85a8');
      for(let j=-6;j<=6;j++)box(j*38,124,27,8,gold,2);
      const x=-199*(1-p)+(shift-29)*p,y=83-(99*p);
      if(t<2.31)mitten(-218,114,x-11-192*e(1.93,2.31),y+17+99*e(1.93,2.31),red,14);
      mitten(shift+36,10,shift+20-32*p,14-23*p,'#5266ac',11);
      cup(x,y,'#b5354a');steam(x,y-27,t);
      for(let j=0;j<7;j++)glow(-210+j*82,100,26+e(2.4,3.5)*35,'#c7e4ff55');
      snow(t);
    }},
    28:{line:'Перерыв на съёмках',sky:'#6f335a',draw(t,e){
      for(let j=-6;j<=6;j++)box(j*38,-300,15,437,'#330e3b55',7);
      for(const a of [-1,1]){
        const x=a*144;shape('#ffe1992c',x-24,-177,x+17,-174,80*a+160,158,80*a-160,158);
        box(x-18,-236,37,47,dark,5);oval(x,-188,24,7,gold);glow(x,-180,76,'#ffc0756e');
      }
      board(0,-191,143,t>1.91?'ПЕРЕРЫВ':'●  REC',t>1.91?mint:red);
      setFloor(62,'#794551');
      pill(10,36,117,127,10,'#c28d62');pill(117,36,10,127,10,'#c28d62');
      box(-1,-55,129,111,'#be3f4b',12);box(-2,46,132,12,dark);
      const p=e(.51,1.71),x=-219+269*p,y=126-93*p;
      guest(60,-9,1,-.12,'director','#263448',t,p>.85);
      if(t<1.96)mitten(-206,143,x-29-177*e(1.67,1.96),y+12,red,13);
      pack(x,y-27*Math.sin(p*Math.PI),.69);
      mitten(97,10,102-18*p,28,'#ffba47');
      for(const a of [-1,1])pill(-132,-18,-132+42*a,130,6,dark);
      box(-178,-71,83,60,dark,8);box(-95,-58,30,30,'#413558',5);
      for(const a of [-1,1]){dot(-133+19*a,-86,19,dark);dot(-133+19*a,-86,6,'#68577d')}
      dot(-164,-50,5,t>1.91?'#744358':red);
      at(-49,162-74*e(.8,1.66)+136*e(2.3,3.32),.95,-.13,()=>{
        box(-61,-19,122,73,'#151826',5);label('JELTA   09',0,30,16,white);
        box(-60,5,120,2,white);
        for(let j=0;j<6;j++)box(-60+j*20,-18,10,14,white);
        at(-60,-19,1,-.43*(1-e(1.73,1.95)),()=>{
          box(0,-16,122,16,dark);
          for(let j=0;j<6;j++)box(j*20,-15,10,14,white);
        });
      });
      if(t>1.94&&t<2.05)box(-960,-500,1920,1000,'#ffffff82');
    }},
    34:{line:'Торт к празднику',sky:'#98375f',draw(t,e){
      stripes(-240,-215,480,12,'#dc647a');
      garland(-235,t);
      board(0,-138,202,'КОНДИТЕРСКАЯ',gold);
      for(const a of [-1,1]){
        box(138*a-50,-109,100,175,'#703154',8);
        for(let j=0;j<3;j++){
          box(138*a-50,-70+53*j,100,9,'#ffb794');
          for(let k=-1;k<=1;k++){dot(138*a+29*k,-83+53*j,13,j%2?white:'#ffb557');dot(138*a+29*k,-93+53*j,6,red)}
        }
        guest(122*a,40+11*Math.sin(t*7+a),.64,a*.16,'knit',a>0?'#29afab':red,t,1);
      }
      guest(0,-7,.99,0,'chef','#de4958',t,t>1.3);
      setFloor(60,'#fbafb3');box(-540,129,1080,47,'#d96179');
      const p=e(.04,1.24),lift=e(1.31,2.08),x=-241+241*p;
      oval(0,106,108,15,'#af616883');oval(x,95,96,11,white);
      box(x-67,30,134,65,'#8a463c',12);box(x-67,55,134,13,'#ffeabd',4);
      box(x-71,21,142,24,'#fff6dd',11);
      for(let k=-3;k<=3;k++){dot(x+19*k,42,10,white);dot(x+19*k,23,9,red)}
      for(const a of [-1,1]){
        mitten(a*45,7,a*64,46-84*lift,honey,10);
        if(t<1.32)mitten(-240,130,x-85-200*e(1,1.32),93,red);
      }
      box(x-79,9-127*lift,158,24,'#ffaf55',7);
      box(x-15,9-127*lift,30,24,red);
      if(t>1.92){
        box(-6,-17,12,39,'#4fc4bc',4);glow(0,-26,45,'#ffab4299');oval(0,-29,7,10+Math.sin(15*t)*3,gold);
        burst(0,-28,6,white);
      }
      confetti(e(1.85,3.53),0,-72,1.13);
    }}
  };

  function render(t,id){
    const location=locations[id];

    const e=(a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
    const z=Math.min(w/380,h/650),W=w/z,H=h/z;
    c.setTransform(dpr,0,0,dpr,0,0);box(0,0,w,h,'#101427');
    c.save();c.translate(w/2,h/2);c.scale(z,z);
    const sky=c.createLinearGradient(0,-320,0,162);
    sky.addColorStop(0,'#11112c');sky.addColorStop(1,location.sky);
    box(-W/2,-H/2,W,H,sky);
    c.save();const zoom=1+.06*e(0,3.6);c.scale(zoom,zoom);
    location.draw(t,e);c.restore();
    const shade=c.createLinearGradient(0,118,0,205);
    shade.addColorStop(0,'#10142700');shade.addColorStop(1,'#101427');
    box(-W/2,118,W,H/2,shade);
    board(0,-265,196,places[id].toUpperCase(),mint);
    c.globalAlpha=1-e(0,.19)+e(3.43,3.65);box(-W/2,-H/2,W,H,'#101427');
    c.restore();
  }
  function intro(t){
    const scale=Math.min(w/380,h/650), W=w/scale,H=h/scale;
    const ease=(a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
    c.setTransform(dpr,0,0,dpr,0,0);box(0,0,w,h,'#101427');
    c.save();c.translate(w/2,h/2);c.scale(scale,scale);
    const night=c.createLinearGradient(0,-H/2,0,90);
    night.addColorStop(0,'#07162f');night.addColorStop(.68,'#613f73');night.addColorStop(1,'#ff9877');
    box(-W/2,-H/2,W,H,night);
    dot(110,-210,28,'#fff5b7');glow(110,-210,100,'#ffde9766');
    for(let i=0;i<45;i++)burst((i*97)%540-270,-222+63*Math.sin(i),1.6+Math.sin(i+t*2),white);
    const arrive=ease(.1,2.7),pull=ease(.4,8.2);
    for(let i=-11;i<12;i++){
      const x=i*36-18*pull,y=-113+42*Math.sin(i*19);
      box(x,y,34,220,'#2d2850');box(x+7,y-9,24,10,'#2d2850');
      for(let j=0;j<20;j++)box(x+4+j%3*10,y+7+12*(j/3|0),5,7,(i+j)%3?'#ffc88466':'#fe96d133');
    }
    setFloor(26,'#cbc9ee');setFloor(91,'#232040');
    for(let i=0;i<145;i++)box(i*53%516-258,96+i*97%240,5+i%28,2,'#ae83f92b');
    at(-22*pull,9,1+.07*pull,0,()=>{
      box(-148,-111,296,156,'#713849',5);box(-156,-124,312,29,'#3f2a4a',7);
      box(-159,-128,318,15,'#f1f5ff',8);
      for(let i=0;i<23;i++)dot(-150+13*i,-116,5+Math.cos(i*2)*4,'#f1f5ff');
      glow(0,-91,162,'#ffaa486b');board(0,-90,182,'К А Ф Е   J E L T A',mint);
      box(-125,-52,154,83,'#2a2441',7);box(-120,-47,144,72,'#ffb75a',4);
      for(let j=0;j<3;j++){
        const x=-97+j*47;box(x,-50,2,20,dark);oval(x,-29,12,5,'#ba4a41');dot(x,-24,5,white);
      }
      box(42,-54,85,96,dark,5);box(48,-48,73,90,'#ffd392',3);
      c.save();c.beginPath();c.rect(48,-48,73,90);c.clip();
      const open=ease(2,2.79);
      guest(84,17,.47,.03*Math.sin(t*5),'chef','#f9f4dc',t,1);
      mitten(100,26,110+6*Math.sin(t*9),2,'#ffac34',5);
      box(48+open*74,-48,74,90,'#25586a',2);
      box(55+open*74,-42,60,55,'#75b4b1');dot(59+open*74,25,4,gold);
      c.restore();
      stripes(-131,-59,166,10,red);
      box(-126,21,155,8,dark);box(-126,20,155,4,white);
      for(const a of [-1,1])at(159*a,25,1.8,0,()=>tree(0,0));
    });
    garland(-173,t);
    const X=-331+316*arrive,Y=101+Math.sin(t*3);
    at(X,Y,1.15-.12*arrive,0,()=>{
      oval(0,44,106,14,'#110e2dbb');
      glow(87,17,110,'#ffdd7977');shape('#ffeab13d',80,8,325,-5,325,50,80,24);
      box(-61,-37,115,74,dark,30);box(-57,-35,107,67,'#ffc347',25);
      box(-49,-30,92,55,'#253455',21);box(-14,-29,6,46,'#ffbc43');
      guest(13,-6,.36,-.09,'knit',red,t,0);
      box(-96,-3,192,44,dark,13);box(-93,0,186,34,'#ffb125',11);
      box(-87,0,174,6,'#ffe189',3);box(-92,24,184,6,'#f07439');
      box(-97,7,17,12,red,4);box(77,8,20,13,white,5);
      label('JTA 7',1,21,13,dark);
      for(const a of [-1,1])at(57*a,31,1,arrive*20,()=>{
        dot(0,0,19,dark);dot(0,0,12,'#8e98bf');dot(0,0,7,'#3b3d60');pill(-5,0,5,0,3,white);
      });
      for(let i=0;i<5;i++){
        const u=(t*1.1+i*.2)%1;c.save();c.globalAlpha=.48*(1-u);dot(-94-u*48,26-u*24,4+u*12,white);c.restore();
      }
    });
    snow(t);
    const shade=c.createLinearGradient(0,135,0,235);shade.addColorStop(0,'#10142700');shade.addColorStop(1,'#101427');
    box(-W/2,135,W,H/2,shade);
    const reveal=ease(.12,.77);
    c.globalAlpha=reveal;c.save();c.translate(0,-224+14*reveal);c.transform(1,0,-.17,1,0,0);
    for(const [dy,col] of [[5,'#40214a'],[2,'#ef4e86'],[0,white]])label('JTA 7',0,dy,49,col);
    c.restore();label('Н О Ч Н А Я   С М Е Н А',0,-181,11,white);
    c.restore();
  }
  // Each pair is a short exchange timed to the pickup or handoff.
  const conversations=[
    ['Фигуристка Лика','Омлет на каток. Встречают у бортика.','Припаркуюсь прямо у входа.','Кто заказал омлет на льду?','Я! Ещё один круг — и завтрак.'],
    ['Игрок Макс','Бургер в аркаду. Там даже обед надо выиграть.','Интересно, какой у них сегодня приз?','Макс, твой бургер в автомате!','Поймал с первой попытки!'],
    ['Портье Сэм','Рамен в отель. Разгрузка задним ходом.','Бульон под крышкой? Тогда поехали!','Рамен в седьмой номер?','Всё верно. Успели до закрытия лифта!'],
    ['Продавец Рита','Пицца на рынок. Берегись ящиков с фруктами.','Тихо подъеду к прилавку.','Вот пицца, ещё горячая.','Спасибо! Лови мандарин в дорогу.'],
    ['Хранитель Ян','Кофе в музей. Не расплескай на поворотах.','Поеду аккуратно. Знаю, как он любит кофе.','Ян, кофе без сахара, как всегда.','Тише! Наш динозавр только заснул.'],
    ['Заяц Тишка','Вафли в Северный сад. Ищи сани.','Там, где ёлки с фонариками?','Тишка, держи! Сироп в пакете.','Ура! Поделюсь со всей горкой.'],
    ['Вратарь Лев','Сэндвич на арену. У вратаря перерыв.','Остановлюсь у самых ворот.','Лев, лови!','Есть! Вот за это я люблю футбол.'],
    ['Проводница Мира','Какао на вокзал. Поезд уже у платформы.','Успею к отправлению!','Какао во второй вагон!','Как раз вовремя. Счастливого пути!'],
    ['Режиссёр Ким','Яичница в студию. Подай машину задом.','Лишь бы не попасть в кадр.','Ваш завтрак. Камера уже выключена?','Снято! А курьер отлично сыграл.'],
    ['Кондитер Эля','Последний заказ — праздничный торт.','Поставлю ровно. Кому праздник?','Эля, свечи тоже привёз!','А торт для тебя! С первой сменой!']
  ];
  function dialogue(clip){
    const chef='Шеф Желта',player='Ты',d=conversations[clip.job];
    if(clip.kind==='intro')return [
      [chef,'Город весь в снегу, а у нас десять заказов. Поможешь?'],
      [player,'Я за рулём! Куда ехать за первым?'],
      [chef,'К бирюзовой чашке. За каждой новой доставкой возвращайся в кафе.']
    ];
    return clip.kind==='cook'?[[chef,d[1]],[player,d[2]]]:[[player,d[3]],[d[0],d[4]]];
  }
  function show(clip,now){
    const lines=clip.lines??=dialogue(clip);
    const interval=clip.kind==='intro'?3300:2800;
    const runtime=Math.max(0,now-clip.t);
    const index=Math.floor(runtime/interval);
    if(index>=lines.length){endScene();return}
    if(index!==clip.index){
      clip.index=index;
      const [speaker,line]=lines[index];
      $('speaker').textContent=speaker;
      $('speech').textContent=line;
      $('dialogue').classList.toggle('mine',speaker==='Ты');

      $('speech').animate?.([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:150});
    }
    const progress=runtime/(interval*lines.length);
    if(clip.kind==='intro')intro(progress*9);
    else if(clip.kind==='deliver')render(progress*3.59,sim.route[clip.job+1].id);
    else drawKitchen(progress*4.68,clip.job);
  }
  return {show};
})();
