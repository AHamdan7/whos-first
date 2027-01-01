{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const WHO={p1:'Omar',p2:'Yara',p3:'Hala',p4:'Karim',p5:'Salma',p6:'Ziad',f1:'Farah',f2:'Tarek'};
const S={start:null,logo:null,notes:''}; const pick=l=>({table:l.table,wood:l.wood,tone:l.tone,front:l.front,back:l.back}); let L=pick(LOUNGES[0]), mode=document.documentElement.dataset.theme||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');
const svg=(b,v='0 0 24 24',x='')=>`<svg viewBox="${v}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${b}</svg>`;
const I={sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/>',moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',more:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',share:'<path d="M12 15V4M8 7.5 12 3.5l4 4M5 12v7h14v-7"/>',rank:'<path d="M5 20v-6M12 20V5M19 20v-9"/>',me:'<circle cx="12" cy="8.5" r="3.7"/><path d="M5 20c.6-4 3.4-5.8 7-5.8s6.4 1.8 7 5.8"/>',plus:'<path d="M12 5v14M5 12h14"/>',key:'<path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16"/>',back:'<path d="M15 5l-7 7 7 7"/>',tick:'<path d="M5 12.5 10 17.5 19 7.5" stroke-width="3"/>'};
const av=(k,c='')=>k[0]==='f'?`<i class="av ${c}" style="background-image:url(img/${k}.jpg)"></i>`:`<svg class="av ${c}" aria-hidden="true"><use href="#${k}"/></svg>`;
const mark=k=>`<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#m-${k}"/></svg>`;
const sb=`<div class="sb"><span>20:41</span><svg viewBox="0 0 26 13"><rect x=".7" y=".7" width="21.6" height="11.6" rx="3.6" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".6"/><rect x="2.6" y="2.6" width="15" height="7.8" rx="2" fill="currentColor"/><path d="M24 4.5v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".6"/></svg></div><i class="hi"></i>`;
const logoNow=()=>S.logo||'moonseats', same=(a,b)=>a&&b&&['table','wood','tone','front','back'].every(k=>a[k]===b[k]), named=l=>(LOUNGES.find(x=>same(x,l))||{t:'Your own mix'}).t;
const sign=(i,f='currentColor')=>`<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#s${i}" fill="${f}"/></svg>`;

// ---- five screens
const SCREENS=[
['Home',()=>`<div class="home" style="height:100%">${sb}<div class="pic" data-img="room"></div><div class="brand">${mark(logoNow())}<span>Layali</span>${av('p2')}</div><div class="body"><div><p class="hello">Good evening, Yara</p><h4>Who’s playing tonight?</h4></div><div class="cta">${svg(I.plus)}Start a game night</div><div class="cta two">${svg(I.key)}Join with a code</div><div class="last">${av('p5')}<span>Last time <b>Salma</b> won with <b>1,240</b></span></div></div><div class="tab"><span>${svg(I.rank)}Rankings</span><span class="lgo">${mark(logoNow())}</span><span>${svg(I.me)}Profile</span></div></div>`],
['Settings',()=>`<div class="set">${sb}<div class="hd">${svg(I.back)}Your lounge</div><div class="pv" data-img="room"></div><p class="gl">Lounge <span class="nm"></span></p><div class="opts" data-o="lounge"></div><p class="gl">Table</p><div class="opts" data-o="table"></div><p class="gl">Colour</p><div class="opts" data-o="tone"></div><p class="gl">Light</p><div class="sg3"><button type="button" data-m="auto">Like my phone</button><button type="button" data-m="dark">Dark</button><button type="button" data-m="light">Light</button></div><div class="mr"><span>Wood and cards<small class="wc"></small></span>${svg('<path d="M9 5l7 7-7 7"/>')}</div><p class="nt">This only changes your phone.</p></div>`],
['Waiting room',()=>`<div class="room">${sb}<div class="hd"><div><p class="mutt">Your code</p><div class="code">482 915</div></div><span class="share">${svg(I.share)}</span></div><div class="ppl">${[['p2','Lisbon'],['p1','Cairo'],['f1','Toronto'],['p4','Lisbon'],['p5','Cairo'],['p3','Toronto'],['f2','Lisbon'],['p6','Cairo']].map(([k,c],i)=>`<div class="${i?'':'me'}">${av(k)}${WHO[k]}<small>${c}</small></div>`).join('')}</div><p class="lb">Tonight</p><div class="ls"><div><i class="th" data-img="table"></i><span><b>Colour Clash</b><small>Cards, 8 players</small></span></div><div><i class="th" data-img="room"></i><span><b>The quiz</b><small>10 questions</small></span></div><div><i class="th" data-img="bowl"></i><span><b>Bowling</b><small>5 frames each</small></span></div></div><div class="cta">Start the first game</div></div>`],
['Card table',()=>`<div class="ct" style="height:100%">${sb}<div class="pic" data-img="table"></div><svg class="edge" viewBox="0 0 390 844" aria-hidden="true"><path class="l1"/><path class="l2"/><g class="ar"><path d="M150 268C178 254 212 254 238 268M239 257 240 269 228 271"/><path d="M240 422C212 436 178 436 152 422M151 433 150 421 162 419"/></g></svg><div class="bar"><span class="o">${svg(I.x)}</span><span class="o">${svg(I.more)}</span></div><div class="play"></div><div class="now" aria-live="off">Your turn: play a card</div><div class="meb"><div class="in"><span class="ava"><svg class="rg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29"/></svg>${av('p2')}</span><span>Yara<small class="n">9 cards</small></span></div></div></div>`],
['Quiz',()=>`<div class="qz" style="height:100%">${sb}<div class="bar"><span class="o">${svg(I.x)}</span><span class="o">${svg(I.more)}</span></div><div class="mt"><span>Question 4 of 10</span><span class="tm"><svg viewBox="0 0 64 64"><circle class="a" cx="32" cy="32" r="28"/><circle class="b" cx="32" cy="32" r="28"/></svg>19</span></div><h4 class="q">Which of these cities is the furthest north?</h4><div class="ans">${['Beirut','Los Angeles','Tokyo','Casablanca'].map((t,i)=>`<div class="a${i}${i===2?' on':''}"><span class="sg" style="background:var(--k${i});color:${i===1?'#231703':'#fff'}">${sign(i)}</span>${t}</div>`).join('')}</div><div class="ft"><div class="st">${['p4','f1','p1','p5','p6'].map(k=>av(k)).join('')}</div><span>5 of 8 have answered</span></div></div>`],
['Bowling',()=>`<div class="bw" style="height:100%">${sb}<div class="pic" data-img="bowl"></div><div class="bar"><span class="o">${svg(I.x)}</span><span class="o">${svg(I.more)}</span></div><div class="pn"><div class="h">${av('p4')}Karim is bowling<b>94</b></div><div class="fr">${['9 /','X','7 2','X','8 1','','','','',''].map((t,i)=>`<i class="${i===5?'n':''}">${t}</i>`).join('')}</div></div><div class="sc">${[['p5',112],['p1',101],['p4',94],['p2',88],['f2',73]].map(([k,n])=>`<div>${av(k)}${n}<small>${WHO[k]}</small></div>`).join('')}</div></div>`]];

// ---- cards: our own faces and backs, one set for each look
const ico={rev:'<path d="M7 9h11l-4-4M17 15H6l4 4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',skip:'<path d="M12 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15ZM6.9 6.9l10.2 10.2" fill="none" stroke="currentColor" stroke-width="2.6"/>'};
const glyph=(v,x,y,sz,col,an='middle')=>ico[v]?`<g transform="translate(${an==='middle'?x-sz*.55:x-1} ${y-sz*.86}) scale(${sz*1.1/24})" style="color:${col}">${ico[v]}</g>`:`<text x="${x}" y="${y}" font-size="${sz}" fill="${col}" text-anchor="${an}">${v}</text>`;
function face(c,v,F=L.front){
  const P='#FBF6EC',NC=['#F0806F','#EDB650','#56BDB2','#8C9DF5'];
  if(F==='bold'){const t=c===1?'#231703':'#fff';return `<svg viewBox="0 0 74 108"><rect width="74" height="108" rx="8" fill="${P}"/><rect x="3" y="3" width="68" height="102" rx="6" fill="var(--k${c})"/><use href="#s${c}" fill="${t}" opacity=".18" transform="translate(7 24) scale(2.5)"/>${glyph(v,37,66,ico[v]?34:v.length>1?31:38,t)}${glyph(v,8.5,23,17,t,'start')}<use href="#s${c}" fill="${t}" transform="translate(7.5 27) scale(.52)"/><g transform="rotate(180 37 54)">${glyph(v,8.5,23,17,t,'start')}<use href="#s${c}" fill="${t}" transform="translate(7.5 27) scale(.52)"/></g></svg>`}
  const n=F==='night',bg=n?'#1C1C21':P,col=n?NC[c]:`var(--c${c})`,on=n?'#17171B':P;
  const big=`<use href="#s${c}" fill="${col}" transform="translate(13 31) scale(2)"/>${glyph(v,37,c===2?65:62.5,c===2?17:20,on)}`;
  const cor=`${glyph(v,7.5,23,19,col,'start')}<use href="#s${c}" fill="${col}" transform="translate(6.5 27) scale(.56)"/>`;
  return `<svg viewBox="0 0 74 108"><rect width="74" height="108" rx="8" fill="${bg}"/><rect x=".75" y=".75" width="72.5" height="106.5" rx="7.3" fill="none" stroke="${n?'rgba(255,255,255,.3)':'rgba(70,45,10,.22)'}" stroke-width="1.2"/>${big}${cor}<g transform="rotate(180 37 54)">${cor}</g></svg>`}
const star=(x,y,r)=>{let d='';for(let i=0;i<16;i++){const q=i%2?r*.765:r,a=i*Math.PI/8;d+=`${i?'L':'M'}${(x+q*Math.cos(a)).toFixed(1)} ${(y+q*Math.sin(a)).toFixed(1)}`}return d+'Z'};
const BK={moon:`<path d="${MOON}" transform="translate(17 34) scale(.4)" fill="var(--trim)"/><g fill="var(--trim)"><path d="${star(18,20,3.4)}"/><path d="${star(56,88,3.4)}"/></g>`,
 seats:`<g transform="translate(17 34) scale(.4)">${LG.seats('var(--trim)','var(--trim)','var(--trim)')}</g>`,
 stars:`<g fill="none" stroke="var(--trim)" stroke-width="1.1">${[22,54,86].map(y=>[21,53].map(x=>`<path d="${star(x,y,11)}"/>`).join('')).join('')}${[38,70].map(y=>`<path d="${star(37,y,5)}" fill="var(--trim)"/>`).join('')}</g>`,
 lines:`<g fill="none" stroke="var(--trim)" stroke-width="1.3">${[12,19,26,33,40].map(r=>`<path d="M${37-r*.72} 100A${r*.72} ${r} 0 0 1 ${37+r*.72} 100M${37-r*.72} 8A${r*.72} ${r} 0 0 0 ${37+r*.72} 8"/>`).join('')}</g>`};
function back(b=L.back){return `<svg viewBox="0 0 74 108"><rect width="74" height="108" rx="8" fill="#F4ECDC"/><rect x="3.5" y="3.5" width="67" height="101" rx="6" fill="var(--backc)"/><rect x="7.5" y="7.5" width="59" height="93" rx="4" fill="none" stroke="var(--trim)" stroke-width="1.2" opacity=".8"/>${BK[b]}</svg>`}

// ---- the moving table
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const T={id:0,seen:false};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SEAT=[0,1,2,3,4,5].map(k=>{const t=(90+k*60)*Math.PI/180;return {x:195+150*Math.cos(t),y:345+215*Math.sin(t)}});
const RIV=['','p4','p5','f1','p1','p6'], SPEED=560;
const at=(n,x,y,r=0,s=1)=>n.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
function mk(c,v,cls=''){const b=document.createElement('button');b.type='button';b.tabIndex=-1;b.className='crd '+cls;b._c=c;b._v=v;b.innerHTML=c<0?back():face(c,v);return b}
const restyle=()=>$$('.ct .crd').forEach(b=>b.innerHTML=b._c<0?back():face(b._c,b._v));
const VAL=['0','1','2','3','4','5','6','7','8','9'];
const rnd=n=>Math.floor(Math.random()*n);
function startTable(){
  const id=++T.id, box=$('.ct .play'); if(!box)return; box.innerHTML='';
  const ph=$('.ct'), now=$('.ct .now'), edge=$('.ct .edge'), meN=$('.meb .n'), meRing=$('.meb .rg circle');
  const live=()=>T.id===id&&box.isConnected, go=async ms=>{await sleep(ms);while(live()&&(!T.seen||document.hidden))await sleep(250);return live()};
  const rx=[]; const seats=[1,2,3,4,5].map(k=>{const p=SEAT[k],d=document.createElement('div');d.className='seat';d.style.cssText=`left:${p.x}px;top:${p.y}px`;
    d.innerHTML=`<svg class="rg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29"/></svg>${av(RIV[k])}<span class="tg">${WHO[RIV[k]]}<i></i></span>`;box.append(d);rx[k]={p,d,n:[0,6,4,8,3,7][k],fan:[]};return d});
  const C={x:195,y:345};
  for(let k=1;k<6;k++){const p=SEAT[k],a=Math.atan2(C.y-p.y,C.x-p.x);for(let i=0;i<5;i++){const q=mk(-1);q.style.zIndex=2;q.dataset.r=1;box.append(q);const sp=(i-2)*.3,R=k===3?66:57;q._home=[p.x+Math.cos(a+sp)*R,p.y+Math.sin(a+sp)*R,(a+sp)*180/Math.PI+90,.36];rx[k].fan.push(q)}}
  const count=k=>{const r=rx[k];$('.tg i',r.d).textContent=r.n;r.fan.forEach((q,i)=>{const show=Math.abs(i-2)<=(r.n-1)/2;q.style.opacity=show?1:0;at(q,...q._home)})};
  const DK={x:158,y:345},PL={x:231,y:345};
  for(let i=0;i<4;i++){const q=mk(-1);q.style.zIndex=2;at(q,DK.x-i*1.2,DK.y-i*1.6,-3,.82);box.append(q)}
  let pile=[],top={c:0,v:'7'},hand=[],dir=1;
  const drop=(n)=>{pile.push(n);n.style.zIndex=10+pile.length;at(n,PL.x+rnd(7)-3,PL.y+rnd(7)-3,rnd(22)-11,.9);if(pile.length>4){const o=pile.shift();setTimeout(()=>o.remove(),350)}pile.forEach((q,i)=>q.style.zIndex=4+i)};
  const first=mk(0,'7');box.append(first);at(first,PL.x,PL.y,6,.9);drop(first);
  const fits=h=>h.c===top.c||h.v===top.v;
  const lay=(raise)=>{const n=hand.length,st=Math.min(44,(358-74)/Math.max(1,n-1)),x0=195-st*(n-1)/2;hand.forEach((h,i)=>{const t=n>1?(i/(n-1)-.5):0,up=raise&&fits(h);h.node.style.zIndex=20+i;h.node.tabIndex=up?0:-1;h.node.setAttribute('aria-label',`${['Heart','Circle','Triangle','Square'][h.c]} ${h.v}`);at(h.node,x0+st*i,690+t*t*26-(up?16:0),t*15);h.node.style.opacity=1});meN.textContent=`${n} card${n===1?'':'s'}`};
  const ring=(el,ms)=>{el.style.transition='none';el.style.strokeDashoffset=0;el.getBoundingClientRect();if(!calm){el.style.transition=`stroke-dashoffset ${ms}ms linear`;el.style.strokeDashoffset=182}};
  const ringOff=()=>$$('.rg circle',ph).forEach(e=>{e.style.transition='none';e.style.strokeDashoffset=182});
  const deal=async()=>{hand.forEach(h=>h.node.remove());const set=[[0,'4'],[0,'9'],[1,'2'],[1,'rev'],[2,'5'],[2,'7'],[3,'1'],[3,'7'],[3,'+2']];hand=set.map(([c,v])=>{const node=mk(c,v,'mine');at(node,DK.x,DK.y,0,.82);node.style.zIndex=20;box.append(node);return {c,v,node}});
    box.getBoundingClientRect();for(let k=1;k<6;k++)count(k);
    if(calm){lay(true);return true}
    now.textContent='Dealing';const all=hand;hand=[];for(const h of all){hand.push(h);lay(false);if(!await go(95))return false}return go(450)};
  const mine=async()=>{let ok=hand.filter(fits);
    if(!ok.length){now.textContent='Nothing fits. Take a card';if(!await go(900))return;const c=top.c,v=VAL[rnd(10)],node=mk(c,v,'mine');at(node,DK.x,DK.y,0,.82);box.append(node);node.getBoundingClientRect();hand.push({c,v,node});ok=[hand[hand.length-1]]}
    now.textContent='Your turn: play a card';lay(true);ring(meRing,4200);
    const h=await new Promise(r=>{const end=setTimeout(async()=>{while(live()&&(!T.seen||document.hidden))await sleep(250);r(ok[rnd(ok.length)])},calm?1e9:3600);ok.forEach(o=>o.node.onclick=()=>{clearTimeout(end);r(o)})});
    if(!live())return;ringOff();hand.forEach(o=>o.node.onclick=null);hand=hand.filter(o=>o!==h);top={c:h.c,v:h.v};h.node.classList.remove('mine');h.node.tabIndex=-1;drop(h.node);lay(false);if(h.v==='rev')turn();return h.v};
  const turn=()=>{dir*=-1;edge.classList.toggle('rev',dir<0)};
  const theirs=async k=>{const r=rx[k];now.textContent=`${WHO[RIV[k]]}’s turn`;ring($('.rg circle',r.d),1500);if(!await go(700+rnd(500)))return;
    if(r.n<3||rnd(7)===0){const q=mk(-1);at(q,DK.x,DK.y,0,.82);q.style.zIndex=9;box.append(q);q.getBoundingClientRect();at(q,r.p.x,r.p.y,0,.36);setTimeout(()=>q.remove(),380);if(!await go(380))return;r.n++;count(k)}
    else{let c=top.c,v=VAL[rnd(10)];if(rnd(3)===0){c=(top.c+1+rnd(3))%4;v=ico[top.v]||top.v==='+2'?top.v:top.v}else if(rnd(9)===0)v='rev';
      const q=mk(c,v);const h=r.fan[2]._home;at(q,h[0],h[1],h[2],.36);q.style.zIndex=9;box.append(q);q.getBoundingClientRect();r.n--;count(k);top={c,v};drop(q);if(v==='rev')turn()}
    ringOff();return go(SPEED)};
  (async()=>{ringOff();for(let k=1;k<6;k++)count(k);if(!await deal())return;let p=0;
    while(live()){if(p===0){await mine();if(calm)continue;if(!await go(SPEED))return}else{if(await theirs(p)!==true)return}
      if(hand.length<=4){await go(500);[6,4,8,3,7].forEach((n,i)=>rx[i+1].n=n);if(!await deal())return}
      p=(p+dir+6)%6}})();
}
function edgePath(){const a=141.5,b=231.5,p=2.35,o=[];for(let i=0;i<=120;i++){const t=-Math.PI/2+i/120*2*Math.PI,c=Math.cos(t),s=Math.sin(t);o.push((195+a*Math.sign(c)*Math.abs(c)**(2/p)).toFixed(1)+' '+(345+b*Math.sign(s)*Math.abs(s)**(2/p)).toFixed(1))}return 'M'+o.join('L')+'Z'}

// ---- putting the page together
const reel=$('.reel');
reel.innerHTML=SCREENS.map(([t],i)=>`<div class="slot" role="img" aria-label="${t}"><div class="ph"></div></div>`).join('');
$('.slot:nth-child(2)').removeAttribute('role');$('.slot:nth-child(4)').removeAttribute('role');
$('.jump').innerHTML=SCREENS.map(([t],i)=>`<button type="button" data-i="${i}">${t}</button>`).join('');
const src=(w,m=mode,d=L.wood)=>`img/${w}-${m}-${d}.webp`, HAVE=new Set(), load=u=>new Promise(r=>{const i=new Image();i.onload=()=>{HAVE.add(u);r()};i.onerror=()=>r();i.src=u});
const paint=()=>{const t=theme(L,mode),r=document.documentElement.style,M={bg:'bg',surf:'surf',surf2:'surf2',line:'line',ink:'ink',mut:'mut',cta:'cta',ctai:'ctai',acc:'acc',ring:'ring',lit:'lit',arw:'arrow',table:'table',backc:'backc',trim:'trim',mk1:'mk1',mk2:'mk2',mk3:'mk3',glow:'glow'};for(const k in M)r.setProperty('--'+k,t[M[k]]);$$('[data-img]').forEach(e=>{const u=src(e.dataset.img);if(e.dataset.u===u)return;e.dataset.u=u;const put=()=>{if(e.dataset.u===u){e.style.backgroundImage=`url(${u})`;e.classList.add('in')}};if(HAVE.has(u))put();else load(u).then(put)})};
function screens(){$$('.ph').forEach((e,i)=>e.innerHTML=SCREENS[i][1]());const d=edgePath();$$('.edge .l1,.edge .l2').forEach(p=>p.setAttribute('d',d));options();paint();startTable()}
// ---- what can be changed
const sw=(c,x='')=>`<i class="sw" style="background:${c}${x}"></i>`;
const GROUP={lounge:['Lounges',LOUNGES.map(l=>[l.k,l.t])],table:['Table',Object.entries(TABLES).map(([k,v])=>[k,v[0]])],wood:['Wood',Object.entries(WOODS).map(([k,v])=>[k,v[0]])],tone:['Colour',Object.entries(TONES).map(([k,v])=>[k,v[0]])],front:['Card fronts',Object.entries(FRONTS)],back:['Card backs',Object.entries(BACKS)]};
const look=(g,k)=>{const d=mode==='dark'?1:2;if(g==='lounge'){const l=LOUNGES.find(x=>x.k===k);return `<i class="sw tb" style="--t:${TABLES[l.table][d]};--w:${WOODS[l.wood][1]};--a:${theme(l,'dark').acc}"></i>`}
  if(g==='table')return sw(TABLES[k][d]);if(g==='wood')return sw(`repeating-linear-gradient(94deg,${WOODS[k][1]} 0 5px,${WOODS[k][2]} 7px 8px,${WOODS[k][1]} 11px 14px)`);if(g==='tone')return sw(theme({...L,tone:k},mode).ring);
  return `<i class="cd">${g==='front'?face(0,'7',k):back(k)}</i>`};
const isOn=(g,k)=>g==='lounge'?same(LOUNGES.find(x=>x.k===k),L):L[g]===k;
let tabNow='lounge';
const fill=(el,g)=>{el.dataset.o=g;el.innerHTML=GROUP[g][1].map(([k,t])=>`<button type="button" class="op" data-g="${g}" data-k="${k}">${look(g,k)}<span>${t}</span></button>`).join('')};
function marks(){$$('.op').forEach(b=>b.setAttribute('aria-pressed',isOn(b.dataset.g,b.dataset.k)));$$('.set .nm').forEach(e=>e.textContent=named(L));$$('.wc').forEach(e=>e.textContent=`${WOODS[L.wood][0]} wood, ${FRONTS[L.front].toLowerCase()} cards, ${BACKS[L.back].toLowerCase()} on the back`);$$('.sg3 button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===(follow?'auto':mode)));startBtn()}
function options(){$$('.ph .opts').forEach(e=>fill(e,e.dataset.o));const o=$('.dock .opts'),x=o.scrollLeft;fill(o,tabNow);o.scrollLeft=x;marks()}
$('.dock .tl').innerHTML=Object.entries(GROUP).map(([k,[t]])=>`<button type="button" role="tab" data-t="${k}" aria-selected="${k===tabNow}">${t}</button>`).join('');
$('.dock .tl').onclick=e=>{const b=e.target.closest('button');if(!b)return;tabNow=b.dataset.t;$$('.dock .tl button').forEach(x=>x.setAttribute('aria-selected',x===b));b.scrollIntoView({block:'nearest',inline:'center',behavior:calm?'auto':'smooth'});$('.dock .opts').scrollLeft=0;options();if(tabNow==='front'||tabNow==='back'||tabNow==='wood'){if(nowSlot!==3)toSlot(3)}};
function wear(l){const cards=l.front!==L.front||l.back!==L.back;L=pick(l);paint();if(cards)restyle();marks();$$('.op[data-g=back] .cd').forEach(e=>e.innerHTML=back(e.closest('.op').dataset.k));$$('.op[data-g=tone] .sw').forEach(e=>e.style.background=theme({...L,tone:e.closest('.op').dataset.k},mode).ring)}
document.addEventListener('click',e=>{const b=e.target.closest('.op');if(b){const g=b.dataset.g,k=b.dataset.k;wear(g==='lounge'?LOUNGES.find(x=>x.k===k):{...L,[g]:k})}const m=e.target.closest('[data-m]');if(m){follow=m.dataset.m==='auto';setMode(follow?sys():m.dataset.m)}});
const sys=()=>matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';let follow=true;
function setMode(m){mode=m;document.body.dataset.mode=m;const b=$('.mode');b.innerHTML=svg(m==='dark'?I.sun:I.moon);b.setAttribute('aria-label',m==='dark'?'Show the light version':'Show the dark version');paint();options()}
$('.mode').onclick=()=>{follow=false;setMode(mode==='dark'?'light':'dark')};
const toSlot=i=>{const s=$$('.slot')[i];reel.scrollTo({left:s.offsetLeft-(reel.clientWidth-s.offsetWidth)/2,behavior:calm?'auto':'smooth'})};
$('.jump').onclick=e=>{const b=e.target.closest('button');if(b)toSlot(+b.dataset.i)};
let tk,nowSlot=0;reel.addEventListener('scroll',()=>{cancelAnimationFrame(tk);tk=requestAnimationFrame(mid)},{passive:true});
function mid(){const m=reel.scrollLeft+reel.clientWidth/2,end=reel.scrollLeft+reel.clientWidth>=reel.scrollWidth-4,start=reel.scrollLeft<4;let b=0,d=1e9;$$('.slot').forEach((s,i)=>{const x=Math.abs(s.offsetLeft+s.offsetWidth/2-m);if(x<d){d=x;b=i}});if(start)b=0;if(end&&!start)b=5;if(b!==nowSlot){const j=$$('.jump button')[b],p=$('.jump');p.scrollTo({left:j.offsetLeft-p.clientWidth/2+j.offsetWidth/2,behavior:calm?'auto':'smooth'})}nowSlot=b;$$('.jump button').forEach((j,i)=>j.setAttribute('aria-current',i===b))}
new IntersectionObserver(e=>T.seen=e[0].isIntersecting,{threshold:.15}).observe($('.slot:nth-child(4)'));
const tick=`<span class="tick">${svg(I.tick)}</span>`;
$('.logos').innerHTML=LOGOS.map(l=>`<button type="button" class="lg pick" data-k="${l.k}"><span class="duo">${['d','l'].map(m=>`<div class="${m}"><span class="hs"><svg class="ic" viewBox="0 0 100 100" aria-hidden="true"><use href="#i-${l.k}-${m}"/></svg>Layali</span><svg class="wd" ${WORD.vb} fill="${m==='d'?'#F5F3EE':'#1C1A16'}" aria-hidden="true"><path d="${WORD.d}"/></svg><span class="mini"><i></i><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#b-${l.k}-${m}"/></svg><i></i></span></div>`).join('')}</span><span class="t"><span><h3>${l.t} ${l.k==='moonseats'?'<span class="rec">Claude’s pick</span>':''}</h3><p class="sm mut">${l.s}</p></span>${tick}</span></button>`).join('');
$('.logos').onclick=e=>{const b=e.target.closest('.lg');if(b)set('logo',b.dataset.k)};
function startBtn(){const b=$('#start'),on=same(S.start,L);b.textContent=on?'Everyone starts with this':'Start everyone with this';b.classList.toggle('on',!!on);$('#nowmix').textContent=named(L);$('#nowmix').nextElementSibling.textContent=`${TABLES[L.table][0]} table, ${WOODS[L.wood][0].toLowerCase()} wood, ${TONES[L.tone][0].toLowerCase()} colour, ${FRONTS[L.front].toLowerCase()} cards with the ${BACKS[L.back].toLowerCase()} back.`}
$('#start').onclick=()=>set('start',same(S.start,L)?null:{...L});

// ---- keeping the choice
let ref=null,ready=false,dirty=false,busy=false,state='wait';const touched=new Set();
const logoT=()=>S.logo?LOGOS.find(l=>l.k===S.logo).t:'not picked',startT=()=>S.start?named(S.start):'not picked';
function draw(){$$('.lg').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===S.logo));startBtn();$('#e-start').textContent=startT();$('#e-logo').textContent=logoT();
  const all=S.start&&S.logo,any=S.start||S.logo||S.notes,st=$('#st');st.className=all&&state==='saved'?'ok':'mut';$('#copy').hidden=!(any&&(state==='none'||all));
  st.textContent=state==='none'?(any?'Can’t save here. Copy your picks into the chat.':''):state==='saving'?'Saving…':state==='saved'?(all?'Saved. Tell Claude you’ve picked.':'Saved so far.'):any?'Saving…':'Nothing picked yet.'}
function set(k,v){S[k]=k==='logo'&&S[k]===v?null:v;touched.add(k);dirty=true;if(k==='logo')$$('.home .brand>svg:first-child,.home .lgo svg').forEach(s=>s.innerHTML=`<use href="#m-${logoNow()}"/>`);draw();save()}
async function save(){if(!ref||!ready||busy||!dirty)return;busy=true;dirty=false;state='saving';draw();try{await ref.set({name:'layali',look:'lounge',start:S.start,logo:S.logo,notes:S.notes,at:new Date().toISOString()});state='saved'}catch(e){state='none';console.warn('not saved',e)}busy=false;draw();if(dirty&&state!=='none')save()}
let nt;$('#notes').oninput=e=>{S.notes=e.target.value;touched.add('notes');dirty=true;clearTimeout(nt);nt=setTimeout(save,700)};
$('#copy').onclick=async()=>{const m=S.start,t=`My picks for Layali. Everyone starts with: ${startT()}${m?` (${m.table} table, ${m.wood} wood, ${m.tone} colour, ${m.front} cards, ${m.back} back)`:''}. Logo: ${logoT()}.${S.notes?' Notes: '+S.notes:''}`;let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}$('#copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('#copy').textContent='Copy my picks',1800)};
screens();setMode(mode);draw();mid();
document.fonts?.ready.then(mid);addEventListener('resize',mid);
setTimeout(async()=>{for(const m of [mode,mode==='dark'?'light':'dark'])for(const d of Object.keys(WOODS))await Promise.all(['room','table','bowl'].map(w=>load(src(w,m,d))))},1200);
(async()=>{let db=null;try{db=await window.claude?.use?.('db')}catch{}
  if(!db){state='none';draw();return}
  try{ref=db.doc('picks/round2');ref.onSnapshot(s=>{if(s.exists){const d=s.data();if(!busy)for(const k of ['start','logo','notes'])if(!touched.has(k)||(!dirty&&ready))S[k]=d[k]??(k==='notes'?'':null);if(document.activeElement!==$('#notes'))$('#notes').value=S.notes}
    if(!(s.metadata?.fromCache&&!s.exists)){if(!ready){ready=true;if(s.exists&&!dirty){state='saved';if(S.start&&!touched.has('start'))wear(S.start);$$('.home .brand>svg:first-child,.home .lgo svg').forEach(s=>s.innerHTML=`<use href="#m-${logoNow()}"/>`)}else if(!dirty)state='idle'}draw();save()}},()=>{state='none';draw()})}catch(e){state='none';draw()}})();
}
