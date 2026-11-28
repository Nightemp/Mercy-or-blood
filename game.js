const T=window.Telegram&&Telegram.WebApp;if(T){T.ready();T.expand();try{T.disableVerticalSwipes()}catch(e){}}
const $=id=>document.getElementById(id),cv=$('c'),g=cv.getContext('2d');
let W,H,sc=1;function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight;sc=Math.max(.7,Math.min(1.3,Math.min(W,H)/520))}rs();onresize=rs;
const touch=matchMedia('(pointer:coarse)').matches;
let S=JSON.parse(localStorage.wick||'{"coins":0,"dmg":0,"mag":0,"hp":0,"kills":0,"arr":0,"lvl":0}');
const save=()=>localStorage.wick=JSON.stringify(S);
const WP={fist:{n:'Кулаки',mag:0},pistol:{n:'Пистолет',d:25,mag:12,rate:.28,spr:.05,pel:1,sp:600},shotgun:{n:'Дробовик',d:16,mag:6,rate:.85,spr:.25,pel:6,sp:520},smg:{n:'ПП',d:14,mag:30,rate:.09,spr:.12,pel:1,sp:620}};
let pl,en=[],bu=[],dr=[],bl=[],mode='menu',lvl=0,ts=1,slow=0,msg='',msgT=0,combo=0,comboT=0,hurt=0,alarm=0,fl=0,gain=0,lk=0,la=0,K={},mouse={x:0,y:0,down:0},joy=null;
const mg=w=>Math.round(WP[w].mag*(1+S.mag*.25)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const say=(t,s)=>{msg=t;msgT=s};
let AC;function snd(f,d){try{AC=AC||new(window.AudioContext||webkitAudioContext)();const o=AC.createOscillator(),v=AC.createGain();o.type='square';o.frequency.value=f;v.gain.value=.04;o.connect(v);v.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
const wall=(x,y,r)=>{if(x<r||y<r||x>L[lvl].w-r||y>L[lvl].h-r)return 1;for(const b of L[lvl].walls)if(x>b[0]-r&&x<b[0]+b[2]+r&&y>b[1]-r&&y<b[1]+b[3]+r)return 1;return 0};
const los=(a,b)=>{const n=dist(a,b)/12|0;for(let i=1;i<n;i++)if(wall(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,0))return 0;return 1};
const mv=(o,dx,dy,r)=>{if(!wall(o.x+dx,o.y,r))o.x+=dx;if(!wall(o.x,o.y+dy,r))o.y+=dy};
const showBtns=v=>['bF','bP','bE','bS'].forEach(i=>$(i).style.display=(v&&touch)?'flex':'none');
const M=h=>{$('menu').innerHTML=h;$('menu').style.display='flex';showBtns(0)};

function title(){M('<h1>JOHN WICK<br>LAST NIGHT</h1><p>Убей или арестуй — выбор определит финал.</p><button onclick="go()">'+(S.lvl?'Продолжить':'Начать')+'</button><button onclick="reset()">Новая игра</button><p style="font-size:12px;opacity:.7">WASD — ходьба, мышь+ЛКМ — стрельба, Пробел/F — удар,<br>E (держать) — арест лежащего / подобрать оружие, Shift — красться.<br>Удар сзади по ничего не подозревающему — тихое вырубание.<br>На телефоне: стик слева, кнопки справа, автоприцел.</p>')}
const go=()=>start(S.lvl);
function reset(){S={coins:0,dmg:0,mag:0,hp:0,kills:0,arr:0,lvl:0};save();start(0)}
function start(i){lvl=i;const D=L[i],h=100+15*S.hp;
 pl={x:D.p[0],y:D.p[1],a:0,hp:h,mhp:h,w:'pistol',ammo:mg('pistol')*3,cd:0,pc:0,pa:0,sn:0,h:0};
 en=D.en.map(e=>({x:e[0],y:e[1],a:Math.random()*6.28,hp:e[3]?220:60,boss:e[3]||0,w:e[2],ammo:WP[e[2]].mag*(e[3]?3:1),st:'idle',cd:1,tx:e[0],ty:e[1],t:0,leg:0,arm:0,bleed:0,ko:0}));
 bu=[];dr=[];bl=[];combo=0;hurt=0;alarm=0;slow=0;ts=1;gain=0;lk=0;la=0;mode='play';$('menu').style.display='none';showBtns(1);say('Уровень '+(i+1)+' — в конце босс',3)}
function bump(){combo++;comboT=4}
function down(e,b){e.st='down';e.bleed=e.boss?0:b;bump();if(e.boss)say('БОСС ПАЛ: держи E — арест, ОГОНЬ — убить',4)}
function kill(e){e.st='dead';lk++;gain+=e.boss?50:10;bump();if(e.ammo>0)dr.push({x:e.x,y:e.y,w:e.w,ammo:e.ammo});chk()}
function take(w,a){if(w==pl.w)pl.ammo+=a;else{pl.w=w;pl.ammo=a+Math.ceil(mg(w)/2)}say('Взял: '+WP[w].n,1.2)}
function chk(){if(mode!='play'||en.some(e=>e.st=='idle'||e.st=='alert'||e.st=='down'))return;
 mode='won';showBtns(0);if(combo>=3||!hurt){slow=1.8;say('ПРЕВОСХОДНО!',2.5)}setTimeout(win,slow?2200:700)}
function die(){mode='dead';M('<h2>Тебя убили</h2><button onclick="go()">Заново</button>')}
function win(){const tot=gain+(alarm?0:25);S.coins+=tot;S.kills+=lk;S.arr+=la;
 if(lvl>=2){save();return end()}
 S.lvl=lvl+1;save();shop('Уровень пройден! +'+tot+' монет'+(alarm?'':' (стелс-бонус)'))}
function shop(t){M('<h2>'+t+'</h2><p>Монеты: '+S.coins+'</p>'+[['dmg','Урон оружия'],['mag','Патроны/магазин'],['hp','Здоровье']].map(([k,n])=>'<button onclick="buy(\''+k+'\')">'+n+' ур.'+S[k]+' — '+40*(S[k]+1)+'</button>').join('')+'<button onclick="go()">Дальше</button>')}
function buy(k){const c=40*(S[k]+1);if(S.coins>=c&&S[k]<5){S.coins-=c;S[k]++;save()}shop('Магазин')}
function end(){const good=S.kills==0;M(good?'<h1>ХОРОШАЯ КОНЦОВКА</h1><p>Ты никого не убил. Все '+S.arr+' злодеев, включая боссов, сданы полиции. Джон наконец может уйти в тишину.</p>':'<h1>ПЛОХАЯ КОНЦОВКА</h1><p>На твоих руках '+S.kills+' жизней. Город запомнит кровь, а Джон — никогда не сможет остановиться.</p>');$('menu').innerHTML+='<button onclick="reset()">Играть заново</button>'}

function shoot(o,own,w,aim,spr){const P=WP[w];for(let i=0;i<P.pel;i++){const a=aim+(Math.random()-.5)*spr*2;bu.push({x:o.x+Math.cos(a)*18,y:o.y+Math.sin(a)*18,vx:Math.cos(a)*P.sp,vy:Math.sin(a)*P.sp,own,d:own=='p'?P.d*(1+S.dmg*.2):P.d*.5,l:1})}
 snd(own=='p'?200:130,.06);const R=own=='p'&&pl.sn?200:400;
 for(const e of en)if(e.st=='idle'&&dist(e,o)<R){e.st='alert';alarm=1}}
function hit(e,b){const r=Math.random();if(e.st=='idle'){e.st='alert';alarm=1}
 bl.push({x:e.x,y:e.y,r:4+Math.random()*6});if(bl.length>150)bl.shift();
 if(e.st=='down'||(r<.12&&!e.boss)){kill(e);return}
 e.hp-=b.d;
 if(r<.6){if(e.hp<=0)down(e,7)}
 else if(r<.8){e.leg=1;if(e.boss){e.hp-=b.d*.7;if(e.hp<=0)down(e,0)}else down(e,10)}
 else{e.arm=1;e.hp-=b.d*.3;if(e.hp<=0)down(e,6)}}
const angd=(a,b)=>Math.abs(((a-b+9.4248)%6.2832)-3.1416);

function upd(rd){const dt=rd*ts,live=mode=='play';
 if(slow>0){slow-=rd;ts=.2;if(slow<=0)ts=1}
 if(msgT>0)msgT-=rd;if(fl>0)fl-=rd;
 if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
 if(live){
  let mx=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),my=(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0);
  if(joy){mx=joy.dx;my=joy.dy}
  const m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m}
  pl.sn=K.shift||K.sn?1:0;const sp=(pl.sn?70:140)*dt;mv(pl,mx*sp,my*sp,12);
  if(touch){let b=null,bd=330;for(const e of en)if(e.st!='dead'&&e.st!='cuff'){const d=dist(e,pl);if(d<bd&&los(pl,e)){bd=d;b=e}}
   if(b)pl.a=Math.atan2(b.y-pl.y,b.x-pl.x);else if(m>.2)pl.a=Math.atan2(my,mx)}
  else pl.a=Math.atan2((mouse.y-H/2)/sc,(mouse.x-W/2)/sc);
  if(pl.w!='fist'&&pl.ammo<=0){pl.w='fist';say('Патроны кончились!',1)}
  pl.cd-=dt;pl.pc-=dt;pl.pa-=dt;
  if((K.fire||mouse.down)&&pl.cd<=0&&pl.w!='fist'){shoot(pl,'p',pl.w,pl.a,WP[pl.w].spr);pl.ammo--;pl.cd=WP[pl.w].rate}
  if(K.p&&pl.pc<=0){pl.pc=.35;pl.pa=.15;snd(90,.05);
   for(const e of en){if((e.st!='idle'&&e.st!='alert')||dist(e,pl)>52)continue;
    if(angd(Math.atan2(e.y-pl.y,e.x-pl.x),pl.a)>1.2)continue;
    if(e.st=='idle'&&!e.boss&&angd(e.a,pl.a)<1.3){down(e,0);e.ko=1;say('Тихое вырубание',1);continue}
    e.hp-=(22+combo*3)*(1+S.dmg*.2);e.st='alert';alarm=1;e.cd=.6;mv(e,Math.cos(pl.a)*16,Math.sin(pl.a)*16,10);bl.push({x:e.x,y:e.y,r:3});
    if(e.hp<=0)down(e,0)}}
  if(K.e){let t=null;for(const e of en)if(e.st=='down'&&dist(e,pl)<45)t=e;
   if(t){pl.hb=t.boss?1.6:.7;pl.h+=dt;if(pl.h>pl.hb){pl.h=0;t.st='cuff';la++;gain+=t.boss?80:15;bump();if(t.ammo>0)take(t.w,t.ammo);chk()}}
   else{pl.h=0;for(let i=dr.length-1;i>=0;i--)if(dist(dr[i],pl)<40){take(dr[i].w,dr[i].ammo);dr.splice(i,1);K.e=0;break}}}else pl.h=0}
 for(const e of en){if(e.st=='dead'||e.st=='cuff')continue;
  const dp=dist(e,pl),sees=los(e,pl),ap=Math.atan2(pl.y-e.y,pl.x-e.x);e.cd-=dt;
  if(e.st=='down'){
   if(e.bleed>0){e.bleed-=dt;if(e.bleed<=0){kill(e);continue}}
   if(!e.ko){e.a=ap;mv(e,Math.cos(ap)*25*dt,Math.sin(ap)*25*dt,10);
    if(e.ammo>0&&sees&&dp<350&&e.cd<=0&&mode=='play'){shoot(e,'e',e.w,ap,.3);e.ammo--;e.cd=1.4}}
   continue}
  if(e.st=='idle'){e.t-=dt;if(e.t<=0){e.t=2+Math.random()*2;e.tx=e.x+(Math.random()-.5)*160;e.ty=e.y+(Math.random()-.5)*160}
   const a=Math.atan2(e.ty-e.y,e.tx-e.x);if(Math.hypot(e.tx-e.x,e.ty-e.y)>6){mv(e,Math.cos(a)*30*dt,Math.sin(a)*30*dt,12);e.a=a}
   if(mode=='play'&&((dp<(pl.sn?110:220)&&angd(ap,e.a)<.6&&sees)||dp<28)){e.st='alert';alarm=1;say('Тебя заметили!',1)}}
  else{e.a=ap;const sp=(e.boss?85:70)*(e.leg?.4:1)*dt;
   if(e.cd<=0||dp>60){if(!(sees&&dp<230&&e.ammo>0))mv(e,Math.cos(ap)*sp,Math.sin(ap)*sp,12)}
   if(mode=='play'){
    if(sees&&dp<350&&e.cd<=0&&e.ammo>0){shoot(e,'e',e.w,ap,e.arm?.3:.1);e.ammo--;e.cd=(e.boss?.45:.8)+Math.random()*.6}
    else if(e.ammo<=0&&dp<30&&e.cd<=0){pl.hp-=8;hurt=1;fl=.2;e.cd=.9;if(pl.hp<=0)return die()}}}}
 for(let i=bu.length-1;i>=0;i--){const b=bu[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;
  if(b.l<=0||wall(b.x,b.y,0)){bu.splice(i,1);continue}
  if(b.own=='p'){for(const e of en){if(e.st=='dead'||e.st=='cuff')continue;if(dist(b,e)<14){hit(e,b);bu.splice(i,1);break}}}
  else if(mode=='play'&&dist(b,pl)<12){pl.hp-=b.d;hurt=1;fl=.2;bu.splice(i,1);if(pl.hp<=0)return die()}}}

function drawE(e){const dn=e.st=='down'||e.st=='dead'||e.st=='cuff';
 g.save();g.translate(e.x,e.y);g.fillStyle='#0006';g.beginPath();g.ellipse(0,4,14,6,0,0,7);g.fill();
 if(e.st=='idle'){g.fillStyle='#ff000016';g.beginPath();g.moveTo(0,0);g.arc(0,0,220,e.a-.6,e.a+.6);g.fill()}
 if(e.boss)g.scale(1.35,1.35);if(dn){g.fillStyle=e.st=='cuff'?'#557':'#633';g.beginPath();g.ellipse(0,0,18,9,e.a,0,7);g.fill();g.fillStyle='#d9b99b';g.beginPath();g.arc(Math.cos(e.a)*14,Math.sin(e.a)*14,6,0,7);g.fill();
  if(e.st=='down'&&!e.ko&&e.ammo>0){g.strokeStyle='#ccc';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(e.a)*20,Math.sin(e.a)*20);g.stroke()}
  if(e.st=='cuff'){g.fillStyle='#fff';g.font='12px sans-serif';g.fillText('⛓',-5,-8)}}
 else{g.strokeStyle='#999';g.lineWidth=3;g.beginPath();g.moveTo(0,-6);g.lineTo(Math.cos(e.a)*18,-6+Math.sin(e.a)*18);g.stroke();
  g.fillStyle=e.boss?'#b8962e':'#7a2a2a';g.beginPath();g.ellipse(0,-5,11,13,0,0,7);g.fill();g.fillStyle='#d9b99b';g.beginPath();g.arc(0,-19,7,0,7);g.fill();
  if(e.boss){g.fillStyle='#fc3';g.font='bold 9px sans-serif';g.fillText('БОСС',-12,-30)}if(e.st=='alert'){g.fillStyle='#f33';g.font='bold 16px sans-serif';g.fillText('!',-3,-32)}}
 g.restore()}
function draw(){g.setTransform(1,0,0,1,0,0);g.fillStyle='#14141c';g.fillRect(0,0,W,H);
 g.setTransform(sc,0,0,sc,W/2-pl.x*sc,H/2-pl.y*sc);const D=L[lvl];
 g.fillStyle='#262633';g.fillRect(0,0,D.w,D.h);g.strokeStyle='#ffffff0d';g.lineWidth=1;g.beginPath();for(let x=0;x<D.w;x+=50){g.moveTo(x,0);g.lineTo(x,D.h)}for(let y=0;y<D.h;y+=50){g.moveTo(0,y);g.lineTo(D.w,y)}g.stroke();
 g.fillStyle='#5a0a0a';for(const b of bl){g.beginPath();g.arc(b.x,b.y,b.r,0,7);g.fill()}
 for(const d of dr){g.fillStyle='#fc3';g.fillRect(d.x-9,d.y-3,18,6);g.fillStyle='#fff';g.font='10px sans-serif';g.fillText(WP[d.w].n,d.x-14,d.y-8)}
 for(const e of en)if(e.st=='down'||e.st=='dead'||e.st=='cuff')drawE(e);
 for(const e of en)if(e.st=='idle'||e.st=='alert')drawE(e);
 g.save();g.translate(pl.x,pl.y);g.globalAlpha=pl.sn?.6:1;g.fillStyle='#0006';g.beginPath();g.ellipse(0,4,14,6,0,0,7);g.fill();
 g.strokeStyle='#222';g.lineWidth=4;g.beginPath();g.moveTo(0,-6);g.lineTo(Math.cos(pl.a)*(pl.w=='fist'?10:22),-6+Math.sin(pl.a)*(pl.w=='fist'?10:22));g.stroke();
 g.fillStyle='#111';g.beginPath();g.ellipse(0,-5,11,13,0,0,7);g.fill();g.fillStyle='#eee';g.fillRect(-2,-12,4,8);g.fillStyle='#e0c0a0';g.beginPath();g.arc(0,-19,7,0,7);g.fill();g.fillStyle='#111';g.beginPath();g.arc(0,-21,7,3.3,6.1);g.fill();
 if(pl.pa>0){g.fillStyle='#e0c0a0';g.beginPath();g.arc(Math.cos(pl.a)*30,-6+Math.sin(pl.a)*30,6,0,7);g.fill()}g.restore();
 g.fillStyle='#ff6';for(const b of bu)g.fillRect(b.x-2,b.y-2,4,4);
 for(const b of D.walls){g.fillStyle='#14141e';g.fillRect(b[0],b[1]-18,b[2],b[3]+18);g.fillStyle='#3d3d55';g.fillRect(b[0],b[1]-18,b[2],b[3])}
 g.setTransform(1,0,0,1,0,0);
 if(fl>0){g.fillStyle='#f003';g.fillRect(0,0,W,H)}
 g.fillStyle='#000a';g.fillRect(10,10,160,12);g.fillStyle='#d33';g.fillRect(10,10,160*Math.max(0,pl.hp)/pl.mhp,12);
 g.fillStyle='#fff';g.font='14px sans-serif';g.fillText(WP[pl.w].n+(pl.w=='fist'?'':' '+pl.ammo),10,40);g.fillText('Монеты '+S.coins+'  Комбо x'+combo+(pl.sn?'  [крадусь]':''),10,58);
 if(pl.h>0)g.fillText('Арест... '+Math.round(pl.h/pl.hb*100)+'%',10,76);
 if(msgT>0){g.textAlign='center';g.font='bold 28px sans-serif';g.fillText(msg,W/2,H/3);g.textAlign='left'}}

addEventListener('keydown',e=>{const k=e.key.toLowerCase();K[k]=1;if(k==' '||k=='f')K.p=1;if(k==' ')e.preventDefault()});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();K[k]=0;if(k==' '||k=='f')K.p=0});
cv.onpointerdown=e=>{if(e.pointerType=='mouse')mouse.down=1;else if(e.clientX<innerWidth/2&&!joy)joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}};
cv.onpointermove=e=>{mouse.x=e.clientX;mouse.y=e.clientY;if(joy&&joy.id==e.pointerId){let dx=(e.clientX-joy.x)/50,dy=(e.clientY-joy.y)/50;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}joy.dx=dx;joy.dy=dy}};
cv.onpointerup=cv.onpointercancel=e=>{mouse.down=0;if(joy&&joy.id==e.pointerId)joy=null};
[['bF','fire'],['bP','p'],['bE','e']].forEach(([i,k])=>{const b=$(i);b.onpointerdown=ev=>{ev.preventDefault();K[k]=1};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>K[k]=0});
$('bS').onpointerdown=ev=>{ev.preventDefault();K.sn=!K.sn;$('bS').style.background=K.sn?'#3c3a':'#ffffff22'};
let last=0;function loop(t){const rd=Math.min(.05,(t-last)/1000);last=t;if(mode=='play'||mode=='won'){upd(rd);if(pl)draw()}requestAnimationFrame(loop)}
title();requestAnimationFrame(loop);
