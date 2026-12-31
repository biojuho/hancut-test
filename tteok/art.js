// 그림. 원본(원본_1226.html)의 그림 코드에 도깨비 손님을 더했다
const $=s=>document.querySelector(s), app=$('#app'), ov=$('#ov');
const won=n=>Math.round(n).toLocaleString('ko-KR')+'원';
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)], clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mix=(st,t)=>{t=clamp(t,0,1);for(let i=1;i<st.length;i++){const[a,A]=st[i-1],[b,B]=st[i];if(t<=b){const k=(t-a)/(b-a);return`rgb(${A.map((v,j)=>Math.round(v+(B[j]-v)*k))})`}}};
const SAUCE=[[0,[52,20,16]],[.12,[96,26,16]],[.45,[168,34,18]],[.6,[222,52,28]],[1,[238,78,44]]]; // 국물 0→1
const DISH='<ellipse cx="30" cy="30" rx="28" ry="13" fill="#e0487c"/><ellipse cx="30" cy="27" rx="28" ry="13" fill="#ffc2d5"/>';
const cap=(x,y,r,c,w=17)=>`<rect x="${x-w/2}" y="${y-3.5}" width="${w}" height="7" rx="3.5" fill="${c}" stroke="#7a1409" stroke-opacity=".45" transform="rotate(${r} ${x} ${y})"/>`;
function icon(k,q=1){
  const c=q===1?'#f4623a':'#b03a1e';let s;
  if(k==='tteok')s=DISH+`<ellipse cx="30" cy="26" rx="22" ry="9" fill="${q===1?'#e23a20':'#8a2212'}"/>`+cap(21,24,-20,c)+cap(37,22,15,c)+cap(29,29,5,c)+cap(42,28,-30,c,14)+'<path d="M25 19l4 2M35 27l4-2M18 28l3 2" stroke="#5fb35a" stroke-width="2.5" stroke-linecap="round"/>';
  if(k==='sundae')s=DISH+[[17,25],[30,21],[43,25],[24,30],[37,30]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="#3d2027"/><ellipse cx="${x}" cy="${y-1}" rx="5.8" ry="4" fill="#7b5560"/><path d="M${x-3} ${y-1}h2m2-1h2" stroke="#e6d3cd" stroke-width="1.5"/>`).join('');
  if(k==='eomuk')s=`<path d="M4 38L56 8" stroke="#b98548" stroke-width="3" stroke-linecap="round"/><path d="M14 27q5-7 10-1t10-6t10-5q8 0 4 8t-11 6t-11 7t-11 3q-7-5-1-12z" fill="${q===1?'#e7b765':'#c9b79a'}" stroke="#9a6a2a" stroke-width="1.8"/><path d="M24 26l3 8M35 20l3 8" stroke="#9a6a2a" stroke-width="1.6" stroke-linecap="round"/>`+(q===1?'<g class="steam" fill="none" stroke="#e9a0b8" stroke-width="2" stroke-linecap="round"><path d="M20 14q-3-4 0-8M31 10q-3-4 0-8"/></g>':'');
  return`<svg viewBox="0 0 60 44" aria-hidden="true">${s}</svg>`}

const BITS=(()=>{const a=[];for(let r=0;r<3;r++)for(let c=0;c<10;c++)a.push([36+c*25+rnd(-5,5),32+r*25+rnd(-4,4),rnd(-55,55),Math.random()<.2]);return a.sort(()=>Math.random()-.5)})();
function panSVG(p){
  let s='<rect x="8" y="8" width="284" height="102" rx="14" fill="#8d93a3"/><rect x="14" y="14" width="272" height="90" rx="10" fill="#6c7282"/>';
  if(p.ph>0){
    s+='<rect class="sauce" x="16" y="16" width="268" height="86" rx="12"/><g class="bubl">';
    const n=p.ph===2?Math.ceil(p.left/p.serv*30):30;
    for(let i=0;i<n;i++){const[x,y,r,e]=BITS[i];s+=e?`<path class="ek" d="M${x-10} ${y+7}l10-15 11 14z" stroke="#7a1409" stroke-opacity=".4"/>`:`<rect class="rc" x="${x-13}" y="${y-5}" width="26" height="10" rx="5" stroke="#7a1409" stroke-opacity=".4" stroke-width="1.5" transform="rotate(${r} ${x} ${y})"/>`}
    if(p.ph===2)s+=[[60,40],[120,70],[175,35],[225,80],[262,48],[90,88]].map(([x,y])=>`<path d="M${x} ${y}l7 3" stroke="#6cc05f" stroke-width="4" stroke-linecap="round"/>`).join('');
    s+='</g>'}
  if(p.ph===3)s+='<g class="steam" fill="#555" opacity=".6"><circle cx="110" cy="30" r="13"/><circle cx="150" cy="22" r="16"/><circle cx="190" cy="32" r="12"/></g>';
  return`<svg viewBox="0 0 300 118" aria-hidden="true">${s}</svg>`}
function sunSVG(n){ // n: 썬 횟수
  const x=112-n*26;let s='<rect x="6" y="38" width="138" height="66" rx="9" fill="#c98f55"/><path d="M14 56h120M14 88h120" stroke="#b37a42" stroke-width="2"/>';
  s+=`<path d="M22 58H${x}a9 13 0 0 1 0 26H22q-10-13 0-26z" fill="#3d2027"/><path d="M26 63H${x-6}" stroke="#7b5560" stroke-width="4" stroke-linecap="round"/><ellipse cx="${x}" cy="71" rx="8" ry="12" fill="#7b5560"/><path d="M${x-3} 66l3 2m1 5l-4 3" stroke="#e6d3cd" stroke-width="2"/>`;
  for(let i=0;i<n;i++){const a=x+24+i*22;s+=`<ellipse cx="${a}" cy="74" rx="10" ry="13" fill="#3d2027"/><ellipse cx="${a}" cy="74" rx="7" ry="10" fill="#7b5560"/><path d="M${a-3} 69l4 1m-3 6l5 2" stroke="#e6d3cd" stroke-width="2"/>`}
  s+=`<path d="M${x+11} 30l4 0v46l-4-3z" fill="#eef0f5" stroke="#8d93a3" stroke-width="1.5"/><rect x="${x+9}" y="10" width="8" height="22" rx="3" fill="#5a1535"/>`;
  return`<svg viewBox="0 0 150 122" aria-hidden="true">${s}</svg>`}
const RAW=[[0,[250,236,205]],[1,[228,172,84]]];
const skSVG=()=>`<svg viewBox="0 0 40 90" aria-hidden="true"><path d="M20 3v84" stroke="#a87238" stroke-width="3.5" stroke-linecap="round"/><path class="fk" d="M10 24h20q7 0 7 6t-7 6h4q5 6 0 12h-4q7 0 7 6t-7 6h-1q4 12-9 12T11 60h-1q-7 0-7-6t7-6H6q-5-6 0-12h4q-7 0-7-6t7-6z" stroke="#9a6a2a" stroke-width="2"/><path d="M10 36h20M10 48h20M11 60h18" stroke="#9a6a2a" stroke-width="1.6"/></svg>`;

const MOUTH={ok:'M44 55q6 4 12 0',meh:'M44 57h12',mad:'M43 60q7-7 14 0',happy:'M41 53q9 13 18 0z'};
function personSVG(t){
  const eyes='<circle cx="40" cy="46" r="2.7" fill="#2b1a14"/><circle cx="60" cy="46" r="2.7" fill="#2b1a14"/>';
  const mouth=`<path class="mouth" d="${MOUTH.ok}" fill="none" stroke="#2b1a14" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  if(t==="dokkaebi")return DOKKAEBI(mouth);
  let g;
  if(t==='dog'){
    const c=pick(['#e3a357','#f5ead8','#8b6248']),e=c==='#f5ead8'?'#d9b98c':'#6e4527';
    g=`<path class="tail" d="M74 118q22-4 20-26q-1-7-7-3q2 13-15 15z" fill="${c}"/><path d="M22 130q-1-48 28-48t28 48z" fill="${c}"/><path d="M36 130q0-30 14-30t14 30z" fill="#fff8ee"/><ellipse cx="50" cy="50" rx="30" ry="29" fill="${c}"/><path d="M26 30Q8 26 10 52q2 16 12 12q7-12 8-26zM74 30Q92 26 90 52q-2 16-12 12q-7-12-8-26z" fill="${e}"/><ellipse cx="50" cy="59" rx="16" ry="13" fill="#fff8ee"/>${eyes}<ellipse cx="50" cy="52" rx="5" ry="3.8" fill="#2b1a14"/><g transform="translate(0 5)">${mouth}</g><path d="M27 80q23 12 46 0v8q-23 12-46 0z" fill="#e0487c"/><circle cx="50" cy="93" r="6" fill="#ffd23f" stroke="#a8761a" stroke-width="1.5"/>`;
  }else{
    const skin=pick(['#ffdcbd','#f7cba4','#ffe3cc']);
    const head=`<circle cx="50" cy="46" r="26" fill="${skin}"/><g fill="#ff7f86" opacity="${t==='uncle'?.65:.45}"><circle cx="33" cy="54" r="5"/><circle cx="67" cy="54" r="5"/></g>`;
    if(t==='student'){
      const girl=Math.random()<.5,h=pick(['#241815','#3d2519']),v=pick(['#35508a','#2f6b5c','#6a3f6f']);
      g=(girl?`<path d="M20 48Q18 12 50 12T80 48V76H20Z" fill="${h}"/>`:'')+`<path d="M12 130Q12 80 50 80T88 130Z" fill="#fdfdfd"/><path d="M22 130V92q10-8 18-10l10 18 10-18q8 2 18 10v38z" fill="${v}"/><path d="M40 82l10 10 10-10 3 8-13 8-13-8z" fill="#fff"/><path d="M45 93l5 4 5-4v9l-5-3-5 3z" fill="#e0487c"/><path d="M20 90v40M80 90v40" stroke="#f0a52e" stroke-width="8"/><rect x="60" y="106" width="13" height="7" rx="1.5" fill="#fff"/>`+head+eyes+mouth+
        (girl?`<path d="M24 44Q24 17 50 17T76 44Q64 40 58 38Q42 40 24 44Z" fill="${h}"/>`:`<path d="M23 44Q17 14 50 13T77 44L70 34 62 38 54 31 46 38 38 32 30 40Z" fill="${h}"/>`);
    }else{
      const su=pick(['#59627a','#6b5a4c','#46545a']),tie=pick(['#c93a3a','#3d6fb0','#8a5a9c']);
      g=`<path d="M8 130Q8 80 50 80T92 130Z" fill="${su}"/><path d="M36 82l14 40 14-40z" fill="#fff"/><path d="M47 94l6-1 5 30-7 6-6-7z" fill="${tie}" transform="rotate(7 50 95)"/><path d="M36 81l-8 9 17 26zM64 81l8 9-17 26z" fill="#0002"/>`+head+`<path d="M29 60q21 24 42 0q-3 13-21 13T29 60z" fill="#5b4a45" opacity=".25"/>`+eyes+'<path d="M34 39q6-3 11 0M55 39q6-3 11 0" stroke="#2b1a14" stroke-width="3" stroke-linecap="round" fill="none"/>'+mouth+(Math.random()<.5?'<g fill="#fff3" stroke="#2b1a14" stroke-width="2"><rect x="32" y="41" width="15" height="11" rx="4"/><rect x="53" y="41" width="15" height="11" rx="4"/><path d="M47 46h6"/></g>':'')+'<path d="M24 45Q19 18 44 17Q74 13 76 45Q72 40 71 31Q52 32 38 24Q30 32 24 45Z" fill="#2c2523"/>';
    }}
  return`<svg viewBox="0 0 100 130" aria-hidden="true">${g}</svg>`}

(function city(){
  let s='',x=-10;
  while(x<1110){const w=rnd(85,150),h=rnd(90,195),y=330-h;s+=`<rect x="${x}" y="${y}" width="${w+1}" height="${h+30}" fill="${pick(['#3a2a5c','#432f66','#342551'])}"/>`;
    for(let a=x+14;a<x+w-20;a+=27)for(let b=y+18;b<300;b+=32)s+=`<rect x="${a}" y="${b}" width="14" height="16" fill="${Math.random()<.38?pick(['#ffd98a','#ffb9a0']):'#281b43'}"/>`;x+=w}
  s+='<rect x="-10" y="318" width="1120" height="50" fill="#281b43"/>';
  $('#city').innerHTML=s})();

// 채널 캐릭터 도깨비불. 프로필 그림의 모양과 색을 따라 그렸다
function DOKKAEBI(mouth){return`<svg viewBox="0 0 100 130" aria-hidden="true"><g class="hop" transform-origin="50 120" ><g transform="translate(-1 6) scale(.93)"><path d="M14 92Q10 74 24 58Q30 50 31 43Q41 47 42 61Q46 36 60 26Q61 44 74 55Q77 51 77 43Q92 55 92 82Q93 122 52 122Q17 121 14 92Z" fill="#2f55e8" stroke="#141a44" stroke-width="4" stroke-linejoin="round"/><path d="M25 95Q23 82 33 74Q37 69 38 65Q44 69 46 76Q51 63 59 54Q62 66 71 74Q74 71 75 66Q84 78 84 94Q83 116 54 116Q27 115 25 95Z" fill="#8fdcff"/><ellipse cx="42" cy="88" rx="4.6" ry="6.4" fill="#141a44"/><ellipse cx="66" cy="88" rx="4.6" ry="6.4" fill="#141a44"/><circle cx="43.6" cy="85.6" r="1.7" fill="#fff"/><circle cx="67.6" cy="85.6" r="1.7" fill="#fff"/><ellipse cx="33" cy="98" rx="5" ry="3" fill="#ff8fa0"/><ellipse cx="75" cy="98" rx="5" ry="3" fill="#ff8fa0"/><g transform="translate(4 44)">${mouth}</g><g class="club"><path d="M80 112L91 74q4-8 11-4t1 12L88 115z" fill="#c27a3b" stroke="#141a44" stroke-width="3.5" stroke-linejoin="round"/><circle cx="96" cy="78" r="2" fill="#8a4f1e"/><circle cx="92" cy="90" r="2" fill="#8a4f1e"/></g><circle cx="84" cy="108" r="7.5" fill="#2f55e8" stroke="#141a44" stroke-width="3.5"/></g></g></svg>`}
