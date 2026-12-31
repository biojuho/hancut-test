/* 달빛 떡볶이. 하루 장사 → 장비 사기 → 다음 날 */
/* ───────── 숫자 조절은 여기서 ───────── */
const MENU={tteok:{n:'떡볶이',p:4000},sundae:{n:'순대',p:4500},eomuk:{n:'어묵',p:1000}};
const CHOPS=3, DRY=26, THICK=.45;
const GEAR={ // 이름, 하는 일, 단계별 값(0단계가 처음), 단계별 가격
  pan:{n:'넓은 판',d:v=>`떡볶이 한 판에 ${v}접시`,v:[6,8,10,12],c:[45000,140000,330000]},
  fire:{n:'센 불',d:v=>`떡볶이와 어묵이 ${v}초 만에 익어요`,v:[5,4,3.2,2.4],c:[40000,120000,300000]},
  warm:{n:'보온통',d:v=>`꺼낸 어묵이 ${v}초 동안 따뜻해요`,v:[9,13,18,25],c:[30000,90000,220000]},
  tray:{n:'긴 쟁반',d:v=>`쟁반에 ${v}개까지 올려요`,v:[6,7,8],c:[60000,190000]},
  bench:{n:'나무 의자',d:v=>v===1?'손님이 서서 기다려요':`손님이 ${Math.round(v*100-100)}% 더 오래 기다려요`,v:[1,1.15,1.3,1.5],c:[50000,150000,360000]},
  light:{n:'알전구',d:v=>v===1?'팁은 기본만 받아요':`팁이 ${v}배로 붙어요`,v:[1,1.5,2,3],c:[45000,140000,330000]},
};
const DAYS=[ // len 하루 길이(초), gap 손님 간격(초), goal 목표
  {len:45,gap:7,goal:45000,t:'첫 장사',s:'판을 눌러 떡볶이를 끓이고, 다 되면 다시 눌러 접시에 담아요. 그다음 손님을 누르면 건네요.',i:'tteok'},
  {len:55,gap:6.4,goal:50000,t:'순대 파는 날',s:'오늘부터 순대도 팔아요. 도마를 세 번 누르면 한 접시가 나와요.',i:'sundae'},
  {len:65,gap:6,goal:85000,t:'퇴근길 손님',s:'아저씨 손님이 와요. 많이 시키고 팁도 잘 줘요. 어묵은 금방 식으니 찾을 때 꺼내세요.',i:'eomuk'},
  {len:70,gap:5.6,goal:110000,t:'도깨비 오는 날',s:'밤이 깊으면 도깨비가 들러요. 마음에 들면 음식값을 세 배로 내고 가요.',i:'dokkaebi'},
];
function dayOf(d){if(d<=DAYS.length)return DAYS[d-1];
  const k=d-DAYS.length;const w=SKY[(k*5)%SKY.length];return{len:75,goal:Math.round((110000+10000*k**.7)*(w.goal||1)/1000)*1000,t:w.t,s:w.s,i:w.i,base:1,gap:Math.max(3.4,5.6-k*.22)*(w.gap||1)}}
const TYPES={
  student:{w:p=>5*(1-p)+.8,like:{tteok:5,eomuk:3,sundae:1},kinds:[1,2],pat:32,tip:.8,yay:['내일 친구들 데려올게요!','와, 진짜 맛있어요','한 접시 더 먹고 싶다'],boo:['학원 늦었어요…','그냥 편의점 갈래']},
  uncle:{w:p=>shy(3)?0:.6+5*p,like:{sundae:4,eomuk:4,tteok:2},kinds:[1,3],pat:29,tip:1.5,yay:['하루 피로가 싹 풀리네!','사장님, 잔돈은 됐어요','국물이 끝내주네'],boo:['막차 시간이라…','허허, 다음에 오지 뭐']},
  dog:{w:()=>.9,like:{eomuk:3,sundae:1},kinds:[1,1],pat:34,tip:1,yay:['멍멍! (꼬리 붕붕)','왈! (발도장 쾅)'],boo:['끼잉…']},
  dokkaebi:{w:()=>0,like:{tteok:3,sundae:3,eomuk:3},kinds:[2,3],pat:36,tip:1,yay:['금 나와라 뚝딱!','이 맛에 산에서 내려오지!'],boo:['다음 보름에 다시 오마…']},
};
const NAMES={student:'중학생',uncle:'아저씨',dog:'강아지',dokkaebi:'도깨비'};

/* ───────── 저장 ───────── */
const KEY='dalbit1',HC=()=>window.HC||{};
const S={day:1,coin:0,best:0,miss:0,stars:0,deco:{},daily:{d:'',best:0,run:0},mute:false,story:{student:0,uncle:0,dog:0,dokkaebi:0},up:{pan:0,fire:0,warm:0,tray:0,bench:0,light:0}};
(function load(){try{const o=JSON.parse(localStorage.getItem(KEY));if(!o)return;
  const int=(v,m)=>Number.isFinite(v)?clamp(Math.floor(v),0,m):0;
  S.day=Math.max(1,int(o.day,9999));S.coin=int(o.coin,1e12);S.best=int(o.best,1e12);S.miss=int(o.miss,5);S.stars=int(o.stars,1e6);for(const k in DECO)if(o.deco&&o.deco[k]===true)S.deco[k]=true;if(o.daily&&typeof o.daily.d==='string')S.daily={d:o.daily.d.slice(0,10),best:int(o.daily.best,1e9),run:int(o.daily.run,9999)};S.mute=!!o.mute;
  for(const k in STORY)S.story[k]=int(o.story&&o.story[k],STORY[k].s.length);
  for(const k in GEAR)S.up[k]=int(o.up&&o.up[k],GEAR[k].c.length)}catch(e){}})();
function save(){const t=JSON.stringify(S);try{localStorage.setItem(KEY,t)}catch(e){}if(HC().save)HC().save(KEY,t)}
let DAILY=false,rand=Math.random; // 오늘의 장사: 날짜로 손님 순서를 정하고 장비는 모두 1단계로 맞춘다
const gear=k=>GEAR[k].v[DAILY?1:S.up[k]];
const ymd=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const seedOf=s=>[...s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
const seeded=a=>()=>{a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
const skyOn=s=>SKY[seedOf(s)%SKY.length];
const buzz=t=>{if(HC().buzz)HC().buzz(t)};

/* ───────── 소리 ───────── */
let AC,bgm=null,hush=false; // hush: 휴대폰 무음 모드(원스토어판이 알려 준다)
function audio(){if(S.mute||hush||document.hidden)return null;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume();return AC}catch(e){return null}}
function tone(f,d=.12,type='triangle',v=.12,at=0,to){const a=audio();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d)}
function hiss(d=.4,v=.2,f=3500){const a=audio();if(!a)return;const b=a.createBuffer(1,Math.floor(a.sampleRate*d),a.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length);const s=a.createBufferSource(),q=a.createBiquadFilter(),g=a.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=f;g.gain.value=v;s.connect(q).connect(g).connect(a.destination);s.start()}
const SFX={pour:()=>{tone(280,.16,'sine',.14,0,520);hiss()},chop:()=>{tone(190,.05,'square',.09);hiss(.06,.3,1800)},plop:()=>tone(420,.12,'sine',.16,0,180),ready:()=>tone(1175,.14,'sine',.07),out:()=>{tone(660,.09);tone(880,.12,'triangle',.12,.07)},no:()=>tone(170,.12,'square',.05),coin:(n=0)=>{const k=2**(Math.min(n,8)/12);tone(988*k,.08,'square',.05);tone(1319*k,.25,'square',.05,.08)},bad:()=>tone(300,.4,'sawtooth',.06,0,110),woof:()=>{tone(330,.09,'sawtooth',.08,0,190);tone(360,.1,'sawtooth',.08,.15,190)},warn:()=>{tone(740,.08,'square',.04);tone(740,.08,'square',.04,.14)},bell:()=>[659,784,988,1319].forEach((f,i)=>tone(f,.3,'triangle',.12,i*.13)),magic:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.22,'sine',.12,i*.07)),buy:()=>{tone(523,.1);tone(784,.2,'triangle',.12,.09)}};
// 배경 음악은 장사하는 동안만. 화면이 가려지면 바로 멈춘다
function music(on){if(!bgm){if(!on||S.mute||hush)return;bgm=new Audio('bgm.m4a');bgm.loop=true;bgm.volume=.35}
  if(on&&!S.mute&&!hush&&!document.hidden){const p=bgm.play();if(p)p.catch(()=>{})}else bgm.pause()}

/* ───────── 상태 ───────── */
let mode='title',G,D,W={},seen=false;
const potBox=$('#pot'),sks=[...document.querySelectorAll('.sk')];
// pan.ph: 0 빈 판, 1 끓이는 중, 2 완성, 3 눌어붙음 / pot.ph: 0 빈 자리, 1 데우는 중, 2 완성
function reset(){
  rand=DAILY?seeded(seedOf(ymd()+'떡')):Math.random;
  D=DAILY?{len:75,gap:4.4*(skyOn(ymd()).gap||1),goal:S.daily.d===ymd()&&S.daily.best||9e9}:{...dayOf(S.day)};if(S.miss&&!DAILY)D.goal=Math.round(D.goal*(1-.08*S.miss)/1000)*1000; // 못 채우면 다음 도전은 8%씩, 많아야 40% 낮춘다
  const sk=W=DAILY?skyOn(ymd()):D.base?SKY[((S.day-DAYS.length)*5)%SKY.length]:{};app.classList.toggle('rain',sk.c==='rain');app.classList.toggle('snow',sk.c==='snow');for(const k in DECO)app.classList.toggle('d-'+k,!!S.deco[k]);drawGifts();
  G={time:D.len,sales:0,tips:0,served:0,lost:0,combo:0,top:0,sold:{tteok:0,sundae:0,eomuk:0},next:.6,guest:!shy(4)?W.moon||1:0,fans:new Set(),pan:{ph:0,t:0,left:0,serv:gear('pan'),wet:0,z:''},chop:0,pot:[0,1,2,3].map(()=>({ph:0,t:0,need:gear('fire')})),tray:[],cust:[null,null,null]};
  document.querySelectorAll('.slot').forEach(s=>s.innerHTML='');
  $('#counter').classList.toggle('two',shy(2));$('#sun').hidden=shy(2);
  $('#tray').style.gridTemplateColumns=`repeat(${gear('tray')},1fr)`;
  $('#bulbs').className='b'+S.up.light;
  drawPan();drawSun();G.pot.forEach((_,i)=>drawSk(i));drawTray();money();sky();$('#hint').textContent='';
}
function start(){reset();mode='play';ov.hidden=true;ov.className='';SFX.bell();music(true)}
const shy=n=>!DAILY&&S.day<n;
const quality=f=>f.k==='eomuk'?(f.heat>0?1:.5):f.q;
function money(){$('#money').textContent=won(G.sales);const r=clamp(G.sales/D.goal,0,1);$('#goal i').style.transform=`scaleX(${r})`;$('#goal').classList.toggle('done',r>=1);$('#goalt').textContent=DAILY?D.goal>1e9?'오늘의 장사':r>=1?'내 기록을 넘었어요':'내 기록 '+won(D.goal):r>=1?'목표 달성':'목표 '+won(D.goal)}

function drawPan(){
  const p=G.pan,b=$('#bpan'),txt=['눌러서 떡볶이 끓이기','보글보글 끓는 중','','눌어붙었어요! 눌러서 치우기'][p.ph];
  b.innerHTML=panSVG(p)+`<span class="name">떡볶이${p.ph===2?` ${p.left}접시`:''}</span><span class="act" ${txt?'':'hidden'}>${txt}</span><span class="gauge"><i></i></span>`;
  b.setAttribute('aria-label',p.ph===2?`떡볶이 담기, ${p.left}접시 남음`:txt);
  p.sauce=b.querySelector('.sauce');p.bits=[...b.querySelectorAll('.rc,.ek')];p.bar=b.querySelector('.gauge i');p.act=b.querySelector('.act');p.z='';p.c0='';paintPan();
}
function paintPan(){
  const p=G.pan,box=$('#pan'),z=p.ph===3?'burnt':p.ph===2&&p.wet<THICK?'thick':'';
  if(z!==p.z||!z){box.classList.toggle('thick',z==='thick');box.classList.toggle('burnt',z==='burnt');if(z==='thick'){p.act.hidden=false;p.act.textContent='졸아붙어요! 육수!'}else if(p.ph===2)p.act.hidden=true;p.z=z}
  if(p.sauce){const w=p.ph===1?1:p.ph===3?0:p.wet,s=(1-w)*9;
    p.sauce.setAttribute('fill',mix(SAUCE,w));p.sauce.setAttribute('x',16+s);p.sauce.setAttribute('y',16+s);p.sauce.setAttribute('width',268-2*s);p.sauce.setAttribute('height',86-2*s);
    const c=p.ph===1?mix([[0,[255,246,232]],[1,[245,104,62]]],p.t/gear('fire')):mix([[0,[66,28,20]],[.2,[130,46,24]],[.45,[196,66,34]],[.65,[245,104,62]],[1,[247,118,76]]],w);
    if(c!==p.c0){p.bits.forEach(e=>e.setAttribute('fill',c));p.c0=c}}
  p.bar.style.transform=`scaleX(${p.ph===1?p.t/gear('fire'):p.ph===2?p.wet:0})`;
}
function drawSun(){$('#bsun').innerHTML=sunSVG(G.chop)+`<span class="act">${G.chop?`썰기 ${G.chop}/${CHOPS}`:'톡톡 썰기'}</span>`;$('#bsun').setAttribute('aria-label',`순대 썰기 ${G.chop}/${CHOPS}`)}
function drawSk(i){const s=G.pot[i],e=sks[i];e.classList.toggle('ready',s.ph===2);e.innerHTML=s.ph?skSVG():'<span class="plus">+</span>';e.setAttribute('aria-label',['어묵 넣기','어묵 데우는 중','어묵 꺼내기'][s.ph]);s.fk=e.querySelector('.fk');if(s.fk)s.fk.setAttribute('fill',mix(RAW,s.ph===2?1:s.t/s.need))}
function drawTray(){
  let h='';for(let i=0;i<gear('tray');i++){const f=G.tray[i];if(!f){h+='<span class="ts"></span>';continue}
    const q=quality(f);h+=`<button class="ts ${f.k==='eomuk'&&q<1?'cold':''}" data-t="${i}" aria-label="${MENU[f.k].n} 건네기">${icon(f.k,q)}${f.k==='eomuk'?(q<1?'<span class="tagc">식음</span>':'<span class="heat"><i></i></span>'):''}</button>`}
  $('#tray').innerHTML=h;[...$('#tray').children].forEach((e,i)=>{if(G.tray[i])G.tray[i].bar=e.querySelector('.heat i')})}
function float(el,txt,cls=''){const r=el.getBoundingClientRect(),a=app.getBoundingClientRect(),e=document.createElement('div');e.className='fl '+cls;e.textContent=txt;app.append(e);const h=e.offsetWidth/2+6;e.style.left=clamp(r.left-a.left+r.width/2,h,Math.max(h,a.width-h))+'px';e.style.top=r.top-a.top+r.height*.4+'px';setTimeout(()=>e.remove(),1200)}
function full(el){if(G.tray.length<gear('tray'))return false;float(el,'쟁반이 꽉 찼어요','r');SFX.no();return true}

/* ───────── 조작 ───────── */
function tapPan(){
  if(mode!=='play')return;const p=G.pan,b=$('#bpan');
  if(p.ph===0){p.ph=1;p.t=0;SFX.pour();drawPan()}
  else if(p.ph===1)float(b,'조금만 더 끓여요');
  else if(p.ph===3){p.ph=0;const c=Math.min(1000,G.sales);G.sales-=c;money();float(b,c?'재료비 -'+won(c):'판을 치웠어요','r');SFX.no();drawPan()}
  else{if(full(b))return;const q=p.wet<THICK?.7:1;G.tray.push({k:'tteok',q});if(q<1)float(b,'너무 졸았어요 (30% 할인)','r');SFX.out();if(--p.left===0)p.ph=0;drawPan();drawTray()}
}
function tapBroth(){
  if(mode!=='play')return;const p=G.pan,b=$('#bbroth');
  if(p.ph!==2){float(b,p.ph===3?'이미 늦었어요':p.ph===1?'아직 끓는 중이에요':'판이 비었어요');SFX.no();return}
  if(p.wet>.7){float(b,'국물이 넉넉해요');SFX.no();return}
  p.wet=Math.min(1,p.wet+.6);SFX.pour();paintPan();float(b,'촉촉!','g')}
function tapSun(){
  if(mode!=='play'||shy(2)||full($('#bsun')))return;SFX.chop();buzz('tickWeak');
  if(++G.chop>=CHOPS){G.chop=0;G.tray.push({k:'sundae',q:1});drawTray();SFX.out()}drawSun()}
function tapSk(i){
  if(mode!=='play')return;const s=G.pot[i];
  if(s.ph===0){s.ph=1;s.t=0;s.need=gear('fire');SFX.plop()}
  else if(s.ph===1){float(sks[i],'데우는 중');return}
  else{if(full(sks[i]))return;s.ph=0;G.tray.push({k:'eomuk',heat:1});drawTray();SFX.out()}
  drawSk(i)}
function serve(i,only){
  if(mode!=='play')return;const c=G.cust[i];if(!c||c.bye)return;let gave=0;
  for(const o of c.order)while(o.got<o.n){
    let j=-1;
    if(only!=null){if(!gave&&G.tray[only]&&G.tray[only].k===o.k)j=only}
    else G.tray.forEach((f,x)=>{if(f.k===o.k&&(j<0||quality(f)*2+(f.heat||0)>quality(G.tray[j])*2+(G.tray[j].heat||0)))j=x});
    if(j<0)break;const f=G.tray.splice(j,1)[0],q=quality(f);o.got++;gave++;if(q<1)c.good=false;c.sum+=MENU[f.k].p*q;G.sold[f.k]++}
  if(!gave){const o=c.order.find(o=>o.got<o.n);float(c.el,`${MENU[o.k].n} 주세요!`);SFX.no();return}
  drawTray();drawOrder(c);
  if(c.order.every(o=>o.got===o.n)){
    const T=TYPES[c.type],dk=c.type==='dokkaebi';
    if(c.good&&c.p/c.max>.4){G.combo++;G.top=Math.max(G.top,G.combo)}else G.combo=0;
    let tip=c.good?(c.sum*.15*T.tip+(c.p/c.max>.5?500:0))*gear('light')*(W.tip||1):0;
    if(G.combo>1)tip+=Math.min(G.combo-1,6)*300;          // 빠르게 이어 대접하면 덤
    if(dk&&c.good)tip+=c.sum*2; // 세 배는 제대로 만든 음식에만
    tip=Math.round(tip/100)*100;const all=Math.round(c.sum/100)*100+tip,before=G.sales;
    G.sales+=all;G.tips+=tip;G.served++;if(c.good)G.fans.add(c.type);money();float(c.el,'+'+won(all),'g');SFX.coin(G.combo);buzz('tap');
    if(G.combo>1)float($('#sign'),`${G.combo}명 연속 만족!`,'c');
    if(dk)SFX.magic();if(c.type==='dog')SFX.woof();
    if(before<D.goal&&G.sales>=D.goal){SFX.bell();buzz('success');float($('#hint'),DAILY?'기록을 넘었어요!':'오늘 목표 달성!','g')}
    leave(c,c.good?'happy':'ok',pick(c.good?S.story[c.type]===STORY[c.type].s.length?AFTER[c.type]:T.yay:COLD));
  }else{c.p=Math.min(c.max,c.p+4);SFX.out()}
}
function tapTray(j){
  if(mode!=='play'||!G.tray[j])return;const f=G.tray[j];
  const w=G.cust.map((c,i)=>({c,i})).filter(({c})=>c&&!c.bye&&c.order.some(o=>o.k===f.k&&o.got<o.n)).sort((a,b)=>a.c.p-b.c.p)[0];
  const cold=f.k==='eomuk'&&f.heat<=0,s=cold?G.pot.findIndex(x=>x.ph===0):-1;
  if(s>=0){G.tray.splice(j,1);Object.assign(G.pot[s],{ph:1,t:0,need:gear('fire')/2});drawSk(s);drawTray();SFX.plop();float(potBox,'다시 데워요')}
  else if(w)serve(w.i,j);
  else if(G.tray.length>=gear('tray')){G.tray.splice(j,1);drawTray();float($('#tray'),'사장님이 냠!');SFX.plop()}
  else float($('#tray'),`지금 ${MENU[f.k].n} 찾는 손님이 없어요`)}
function leave(c,m,say){c.bye=1.15;c.el.classList.remove('mad','meh');c.el.classList.add('bye');face(c,m);c.el.querySelector('.bub').textContent=say}
function face(c,m){const p=c.el.querySelector('.mouth');p.setAttribute('d',MOUTH[m]);p.setAttribute('fill',m==='happy'?'#d8364a':'none')}
function drawOrder(c){c.el.querySelector('.ord').innerHTML=c.order.map(o=>`<span class="chip ${o.got===o.n?'done':''}">${icon(o.k)}${MENU[o.k].n} ${o.n-o.got||o.n}</span>`).join('')}
function weighted(o){let r=rand()*Object.values(o).reduce((a,b)=>a+b,0),k;for(k in o){r-=o[k];if(r<=0)break}return k}
function spawn(){
  const free=[0,1,2].filter(i=>!G.cust[i]);if(!free.length)return false;
  const i=pick(free),p=1-G.time/D.len,ws={};for(const t in TYPES)ws[t]=TYPES[t].w(p)*(W.w&&W.w[t]||1);
  let type=weighted(ws);if(G.guest&&p>(G.guest>1?.25:W.moon?.65:.45)){type='dokkaebi';G.guest--}
  if(shy(2)&&!G.served&&!G.cust.some(Boolean))type='student';
  const T=TYPES[type],like={...T.like},order=[];if(shy(2))delete like.sundae;for(const k in W.like||{})if(like[k])like[k]*=W.like[k];
  const first=shy(2)&&G.time>D.len-12,max0=Object.keys(like).length;
  const kinds=first?1:Math.min(max0,shy(3)?Math.min(2,T.kinds[1]):T.kinds[0]+Math.floor(rand()*(T.kinds[1]-T.kinds[0]+1)));
  for(let n=0;n<kinds;n++){const k=first?'tteok':weighted(like);delete like[k];order.push({k,got:0,n:type==='dog'||first?1:k==='eomuk'?1+Math.floor(rand()*3):rand()<.12+.15*p?2:1})}
  const max=(T.pat+kinds*3-5*p)*gear('bench')*(shy(2)?1.6:1)*(W.pat||1),c={type,order,p:max,max,sum:0,good:true,bye:0,mood:'ok'};
  c.el=document.createElement('button');c.el.className='cust '+type;c.el.dataset.c=i;c.el.setAttribute('aria-label',NAMES[type]+' 손님에게 건네기');
  c.el.innerHTML=`<div class="bub"><div class="ord"></div><div class="pat"><i></i></div></div>${personSVG(type)}`;
  c.bar=c.el.querySelector('.pat i');drawOrder(c);$('#queue').children[i].replaceChildren(c.el);G.cust[i]=c;
  if(type==='dog')SFX.woof();else if(type==='dokkaebi'){SFX.magic();float($('#sign'),'도깨비가 왔어요!','c')}else tone(740,.08,'sine',.07);return true}

// 손가락이 닿는 순간 반응한다. 키보드·보조기기는 click으로 받는다
let held=false;for(const n of ["pointerup","pointercancel"])addEventListener(n,()=>setTimeout(()=>{held=false},60));
function press(el,fn){el.addEventListener("pointerdown",e=>{if(e.button)return;held=true;fn(e)});el.addEventListener("click",e=>{if(!held)fn(e)})}
press($('#bpan'),tapPan);press($('#bbroth'),tapBroth);press($('#bsun'),tapSun);
sks.forEach((e,i)=>press(e,()=>tapSk(i)));
press($('#tray'),e=>{const b=e.target.closest('[data-t]');if(b)tapTray(+b.dataset.t)});
press($('#queue'),e=>{const b=e.target.closest('.cust');if(b)serve(+b.dataset.c)});
const muteIcon=()=>{$('#bmute').innerHTML=`<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10z"/>${S.mute||hush?'<path d="M17 10l4 4M21 10l-4 4"/>':'<path d="M17 9q3 3 0 6"/>'}</svg>`;$('#bmute').setAttribute('aria-label',S.mute||hush?'소리 켜기':'소리 끄기')};
$('#bmute').onclick=()=>{if(hush)hush=false;else S.mute=!S.mute;save();muteIcon();music(mode==='play')};
$('#bpause').onclick=()=>pause();
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();music(false);if(AC)AC.suspend()}else{if(AC&&!S.mute)AC.resume();music(mode==='play')}});

/* ───────── 진행 ───────── */
function sky(){
  const p=1-G.time/D.len;$('#dusk').style.opacity=clamp(1-p*1.7,0,1);
  const m=$('#moon').style;m.left=18+p*50+'%';m.top=88-Math.sin(p*Math.PI/2)*52+'%';
  const t=960+Math.floor(p*36)*10,h=Math.floor(t/60),s=G.time>0?`오후 ${h-12}:${String(t%60).padStart(2,'0')}`:'영업 마감';
  if($('#clock').textContent!==s)$('#clock').textContent=s}
function hint(){
  const p=G.pan;
  if(p.ph===3)return'떡볶이가 눌어붙었어요. 판을 눌러 치우세요';
  if(p.ph===2&&p.wet<THICK)return'떡볶이가 졸아붙어요! 육수를 부으세요';
  if(G.tray.some(f=>f.k==='eomuk'&&f.heat<=0))return'식은 어묵은 반값이에요. 누르면 냄비에 다시 넣어요';
  if(G.time<=0)return'영업 마감! 남은 손님까지만 받아요';
  if(S.day>2)return'';
  if(G.cust.some(c=>c&&!c.bye&&c.order.some(o=>o.got<o.n&&G.tray.some(f=>f.k===o.k))))return'손님을 눌러 음식을 건네세요';
  const want=k=>G.cust.some(c=>c&&!c.bye&&c.order.some(o=>o.k===k&&o.got<o.n));
  if(p.ph===0)return'떡볶이 판을 눌러 한 판 끓여 두세요';
  if(p.ph===2&&want('tteok'))return'판을 눌러 한 접시 담으세요';
  if(want('sundae'))return'도마를 세 번 눌러 순대를 써세요';
  if(G.pot.every(s=>s.ph===0))return'어묵 냄비의 +를 눌러 꼬치를 담가 두세요';
  if(want('eomuk')&&G.pot.some(s=>s.ph===2))return'다 익은 어묵을 눌러 꺼내세요';
  return''}
function tick(dt){
  G.time=Math.max(0,G.time-dt);sky();
  if(G.time>0){G.next-=dt;if(G.next<=0||(G.next>1.5&&!G.cust.some(c=>c&&!c.bye)))G.next=spawn()?D.gap*(1.15-.4*(1-G.time/D.len))*rnd(.8,1.2):.5}
  const p=G.pan;
  if(p.ph===1){p.t+=dt;if(p.t>=gear('fire')){p.ph=2;p.left=p.serv;p.wet=1;SFX.ready();drawPan()}else paintPan()}
  else if(p.ph===2){const was=p.wet;p.wet-=dt/DRY;if(p.wet<=0){p.ph=3;SFX.bad();buzz('error');drawPan()}else{if(was>=THICK&&p.wet<THICK)SFX.warn();paintPan()}}
  G.pot.forEach((s,i)=>{if(s.ph!==1)return;s.t+=dt;if(s.t>=s.need){s.ph=2;SFX.ready();drawSk(i)}else s.fk.setAttribute('fill',mix(RAW,s.t/s.need))});
  let cooled=false;for(const f of G.tray)if(f.k==='eomuk'&&f.heat>0){f.heat-=dt*(W.cool||1)/gear('warm');if(f.heat<=0){f.heat=0;cooled=true}else if(f.bar)f.bar.style.transform=`scaleX(${f.heat})`}
  if(cooled){drawTray();SFX.no()}
  G.cust.forEach((c,i)=>{if(!c)return;
    if(c.bye){c.bye-=dt;if(c.bye<=0){c.el.remove();G.cust[i]=null}return}
    c.p-=dt;const r=c.p/c.max;c.bar.style.transform=`scaleX(${clamp(r,0,1)})`;
    const md=r>.5?'ok':r>.22?'meh':'mad';if(md!==c.mood){c.mood=md;c.el.classList.toggle('meh',md==='meh');c.el.classList.toggle('mad',md==='mad');face(c,md)}
    if(c.p<=0){G.lost++;G.combo=0;G.sales+=Math.round(c.sum/100)*100;money();SFX.bad();leave(c,'mad',pick(TYPES[c.type].boo))}});
  const h=hint();if($('#hint').textContent!==h)$('#hint').textContent=h;
  if(G.time<=0&&!G.cust.some(Boolean))finish()}
let last=0;
function loop(t){const dt=Math.min(.1,(t-last)/1000||0);last=t;if(mode==='play')tick(dt);requestAnimationFrame(loop)}

/* ───────── 화면들 ───────── */
function card(top,body){ov.className='';ov.innerHTML=`<div class="card"><div class="top">${top}</div><div class="in">${body}</div></div>`;ov.hidden=false;ov.scrollTop=0}
function title(){mode="title";DAILY=false;music(false);reset();app.classList.add("home");$("#dusk").style.opacity=.45;$("#moon").style.cssText="left:76%;top:20%";ov.className="title";
  ov.innerHTML=`<div class="fin"><h1>달빛<br>떡볶이</h1><p>해 지면 여는 분홍 포장마차</p><div class="duo">${personSVG('dokkaebi')}${personSVG('dog')}</div>
  <button class="big" id="go">${S.day>1?S.day+'일째 장사하기':'포장마차 열기'}</button>${S.day>3?`<button class="line" id="daily">오늘의 장사 · ${skyOn(ymd()).t}</button>`:''}<div class="two">${S.day>1?'<button class="line" id="shop">장비 가게</button>':''}${Object.values(S.story).some(Boolean)?'<button class="line" id="book">단골 수첩</button>':''}${HC().board&&S.best?'<button class="line" id="rank">순위</button>':''}</div></div>`;
  ov.hidden=false;$('#go').onclick=ready;if($('#shop'))$('#shop').onclick=shop;if($('#daily'))$('#daily').onclick=daily;if($('#book'))$('#book').onclick=book;if($('#rank'))$('#rank').onclick=()=>HC().board()}
function ready(){mode="ready";app.classList.remove("home");reset();
  card(`<p>${S.day}일째</p><h2>${D.t||'오늘도 문 엽니다'}</h2>`,`<div class="news">${D.i==='dokkaebi'?personSVG('dokkaebi'):icon(D.i)}<p>${D.s}</p></div><p class="goalp">오늘 목표 <b>${won(D.goal)}</b></p><button class="big" id="go">장사 시작</button>`);$('#go').onclick=start}
function pause(){if(mode!=='play')return;mode='pause';music(false);
  card('<h2>잠깐 쉬는 중</h2>','<button class="big" id="go">계속하기</button><button class="sub" id="quit">'+(G.sales&&!DAILY?won(G.sales)+' 챙기고 그만하기':'오늘 장사 그만하기')+'</button>');
  $('#go').onclick=resume;$('#quit').onclick=()=>{if(!DAILY){S.coin+=G.sales;save()}title()}}
function resume(){mode='play';ov.hidden=true;music(true)}
function finish(){
  mode='end';music(false);SFX.bell();if(DAILY)return dailyEnd();
  const v=G.sales,ok=v>=D.goal,rec=v>S.best,day=S.day,stars=v>=D.goal*1.9?3:v>=D.goal*1.4?2:ok?1:0,bonus=[0,0,10000,25000][stars];S.stars+=stars;S.coin+=bonus;
  const tale=openTale();S.coin+=v;if(rec){S.best=v;if(HC().score)HC().score(v)}if(ok){S.day++;S.miss=0}else S.miss=Math.min(5,S.miss+1);save();
  ov.className='end';
  ov.innerHTML=`<div class="fin"><div class="full"><span>${day}일째 번 돈</span><span id="total">0원</span><span>${rec&&day>1?'최고 기록!':ok?'목표 달성':'목표 '+won(D.goal)}</span></div>
  <p class="stars" role="img" aria-label="별 ${stars}개">${[1,2,3].map(i=>`<i class="${i<=stars?'on':''}">★</i>`).join('')}${bonus?` <b>덤 ${won(bonus)}</b>`:stars===1?` <b>${won(Math.ceil(D.goal*1.4/1000)*1000)}이면 별 두 개</b>`:''}</p>
  <h2>${ok?pick(['오늘도 잘 팔았어요!','달도 쉬어 간 든든한 하루!','골목이 들썩였어요!']):`목표까지 ${won(D.goal-v)} 모자랐어요`}</h2>
  <div class="rows"><span>만족한 손님 ${G.served}명</span><span>그냥 간 손님 ${G.lost}명</span>${G.top>1?`<span>연속 만족 ${G.top}명</span>`:''}<span>팁과 덤 ${won(G.tips)}</span></div>
  ${ok?'':'<p>번 돈은 그대로 모였어요. 다음 장사는 목표가 조금 낮아져요.</p>'}
  ${tale?taleHTML(tale):''}
  <button class="big" id="go">장비 가게로</button><button class="line" id="brag">친구에게 자랑하기</button><p class="note" id="note" role="status"></p></div>`;
  ov.hidden=false;ov.scrollTop=0;$('#go').onclick=shop;$('#brag').onclick=()=>brag(`달빛 떡볶이 ${day}일째, ${won(v)} 벌었어요.${tale?`\n오늘 만난 ${NAMES[tale.k]}: ${STORY[tale.k].s[tale.n]}`:' 나보다 많이 팔 수 있어요?'}`);
  const el=$('#total'),t0=performance.now();
  if(calm){el.textContent=won(v);return}
  (function up(){const k=Math.min(1,(performance.now()-t0)/1100);el.textContent=won(k===1?v:Math.round(v*(1-(1-k)**3)/100)*100);if(k<1&&el.isConnected)requestAnimationFrame(up)})()}
// 만족하고 간 손님 가운데 사연이 가장 덜 열린 사람 것을 하나 연다
function openTale(){
  const k=[...G.fans].filter(k=>S.story[k]<STORY[k].s.length).sort((a,b)=>S.story[a]-S.story[b])[0];if(!k)return null;
  const n=S.story[k]++,end=S.story[k]===STORY[k].s.length;if(end)S.coin+=GIFT;return{k,n,end}}
function taleHTML(o){return`<div class="tale"><span class="who">${personSVG(o.k)}</span><div><b>${NAMES[o.k]} 이야기 ${o.n+1}/${STORY[o.k].s.length}</b><p>${STORY[o.k].s[o.n]}</p>${o.end?`<p class="got">선물로 ${STORY[o.k].gift}${josa(STORY[o.k].gift)} ${won(GIFT)}을 받았어요</p>`:''}</div></div>`}
const josa=w=>(w.charCodeAt(w.length-1)-44032)%28?'과':'와';
function drawGifts(){$('#gifts').innerHTML=Object.keys(STORY).filter(k=>S.story[k]===STORY[k].s.length).map(k=>`<svg viewBox="0 0 32 32" role="img" aria-label="${STORY[k].gift}">${GIFTS[k]}</svg>`).join('')}
function book(){mode='book';app.classList.remove('home');
  card('<p>단골 수첩</p><h2>손님 이야기</h2>',Object.keys(STORY).map(k=>{const n=S.story[k],a=STORY[k].s;
    return`<section class="page"><div class="tale"><span class="who ${n?'':'dark'}">${personSVG(k)}</span><div><b>${n?NAMES[k]:'아직 모르는 손님'} ${n}/${a.length}</b><p>${n?a[0]:'만족하고 가면 이야기를 들을 수 있어요.'}</p></div></div>${n>1?`<ol start="2">${a.slice(1,n).map(x=>`<li>${x}</li>`).join('')}</ol>`:''}${n===a.length?`<p class="got">받은 선물: ${STORY[k].gift}</p>`:''}</section>`}).join('')+'<button class="big" id="go">덮기</button>');
  $('#go').onclick=title}
function brag(text){
  const url=location.href.split(/[?#]/)[0],n=$('#note'),bad=e=>{if(!e||e.name!=='AbortError')n.textContent='보내는 창이 열리지 않았어요. 다시 눌러 주세요.'};
  if(HC().share)HC().share(text).then(null,bad);else if(navigator.share)navigator.share({text,url}).then(null,bad);
  else if(navigator.clipboard)navigator.clipboard.writeText(text+'\n'+url).then(()=>{n.textContent='자랑할 글을 복사했어요.'},bad);else bad()}
// 오늘의 장사: 하루 한 판이 모두에게 같다. 처음 하는 날마다 돈을 준다
function daily(){mode='ready';app.classList.remove('home');DAILY=true;reset();const w=skyOn(ymd()),again=S.daily.d===ymd();
  card(`<p>${ymd().slice(5).replace('-','월 ')}일</p><h2>오늘의 장사</h2>`,`<div class="news">${w.i==='dokkaebi'?personSVG('dokkaebi'):icon(w.i)}<p><b>${w.t}</b><br>${w.s}</p></div><p>오늘은 누가 열어도 같은 손님이 와요. 장비도 똑같아요.</p><p class="goalp">${again?'오늘 내 기록 <b>'+won(S.daily.best)+'</b>':'처음 열면 <b>20,000원</b>을 드려요'}</p><button class="big" id="go">장사 시작</button><button class="sub" id="home">처음 화면</button>`);$('#go').onclick=start;$('#home').onclick=title}
function dailyEnd(){const v=G.sales,first=S.daily.d!==ymd();
  if(first){S.daily.run=S.daily.d===ymd(-1)?S.daily.run+1:1;S.daily.best=0;S.daily.d=ymd();S.coin+=20000}
  const rec=v>S.daily.best;S.daily.best=Math.max(v,S.daily.best);save();const next=skyOn(ymd(1));
  ov.className='end';ov.innerHTML=`<div class="fin"><div class="full"><span>오늘의 장사</span><span id="total">${won(v)}</span><span>${rec?'오늘 내 최고 기록':'내 기록 '+won(S.daily.best)}</span></div><h2>${S.daily.run>1?S.daily.run+'일 이어서 열었어요':'오늘도 문을 열었어요'}</h2>${first?'<p>문 연 값으로 20,000원을 받았어요.</p>':''}<div class="tale"><span class="who">${next.i==='dokkaebi'?personSVG('dokkaebi'):icon(next.i)}</span><div><b>내일은 ${next.t}</b><p>${next.s}</p></div></div><button class="big" id="go">한 번 더</button><button class="line" id="brag">친구에게 자랑하기</button><button class="line" id="home">처음 화면</button><p class="note" id="note" role="status"></p></div>`;
  ov.hidden=false;ov.scrollTop=0;$('#go').onclick=daily;$('#home').onclick=title;$('#brag').onclick=()=>brag(`달빛 떡볶이 오늘의 장사(${skyOn(ymd()).t})에서 ${won(S.daily.best)} 벌었어요. 손님은 똑같아요. 해 볼래요?`)}
function shop(){mode="shop";app.classList.remove("home");
  const row=k=>{const g=GEAR[k],l=S.up[k],max=l>=g.c.length,c=g.c[l];
    return`<li><div><b>${g.n}</b><span class="lv" aria-label="${l}단계">${g.c.map((_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</span><p>${max?g.d(g.v[l]):g.d(g.v[l+1])}</p></div>${max?'<span class="maxed">다 갖췄어요</span>':`<button data-k="${k}" ${S.coin<c?'disabled':''}>${won(c)}</button>`}</li>`};
  card(`<p>장비 가게</p><h2 id="coin">${won(S.coin)}</h2>`,`<ul class="shop">${Object.keys(GEAR).map(row).join('')}</ul><h3>포장마차 꾸미기</h3><ul class="shop">${Object.keys(DECO).map(k=>`<li><div><b>${DECO[k].n}</b></div>${S.deco[k]?'<span class="maxed">걸어 뒀어요</span>':`<button data-d="${k}" ${S.coin<DECO[k].c?'disabled':''}>${won(DECO[k].c)}</button>`}</li>`).join('')}</ul><button class="big" id="go">${S.day}일째 준비하기</button><button class="sub" id="home">처음 화면</button>`);
  $('#go').onclick=ready;$('#home').onclick=title;
  ov.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const k=b.dataset.d;if(S.coin<DECO[k].c)return;S.coin-=DECO[k].c;S.deco[k]=true;save();SFX.buy();buzz('success');const y=ov.scrollTop;reset();shop();ov.scrollTop=y});
  ov.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,c=GEAR[k].c[S.up[k]];if(S.coin<c)return;S.coin-=c;S.up[k]++;save();SFX.buy();buzz('success');const y=ov.scrollTop;shop();ov.scrollTop=y})}
// 뒤로가기: 장사 중이면 멈추고, 다른 화면이면 처음으로, 처음 화면이면 나갈지 묻는다
window.GAME_BACK=()=>{if(mode==='play'){pause();return true}if(mode==='pause'){resume();return true}if(mode==="title"){bye();return true}if(mode==="bye"){title();return true}title();return true};
function bye(){mode="bye";app.classList.remove("home");card("<h2>포장마차를 닫을까요?</h2>","<p>번 돈과 장비는 그대로 남아 있어요.</p><button class=\"big\" id=\"go\">더 놀기</button><button class=\"sub\" id=\"out\">나가기</button>");$("#go").onclick=title;$("#out").onclick=()=>{if(HC().close)HC().close()}}

window.hostSilent=v=>{hush=v;muteIcon();music(mode==='play')};
muteIcon();title();requestAnimationFrame(loop);
