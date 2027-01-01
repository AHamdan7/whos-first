const fs=require('fs');const {symbols}=require('./portraits.js');const {W}=require('./marks.js');const {L:LGO,ICON,moon}=require('./logos2.js');const M=Object.fromEntries(Object.entries(LGO).map(([k,v])=>[k,v.d]));
const SG=['M12 21C5.5 15.6 2 12.2 2 7.9 2 4.9 4.3 2.8 7 2.8c2 0 3.9 1.1 5 3 1.1-1.9 3-3 5-3 2.7 0 5 2.1 5 5.1 0 4.3-3.5 7.7-10 13.1Z','M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z','M10.3 3.3c.8-1.3 2.6-1.3 3.4 0l8.6 15.1c.8 1.3-.2 3-1.7 3H3.4c-1.5 0-2.5-1.7-1.7-3Z','M5.5 2.5h13a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3v-13a3 3 0 0 1 3-3Z'];
let d='<svg width="0" height="0" style="position:absolute" aria-hidden="true">'+symbols()+SG.map((p,i)=>`<path id="s${i}" d="${p}"/>`).join('');
for(const k of Object.keys(M)){d+=`<symbol id="m-${k}" viewBox="0 0 100 100">${M[k]('var(--mk1)','var(--mk2)','var(--mk3)','var(--surf)')}</symbol>`;
 for(const m of ['dark','light']){const i=ICON(k,m),s=m[0];d+=`<symbol id="i-${k}-${s}" viewBox="0 0 100 100"><linearGradient id="g-${k}-${s}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${i.bg[0]}"/><stop offset="1" stop-color="${i.bg[1]}"/></linearGradient><rect width="100" height="100" fill="url(#g-${k}-${s})"/><g transform="translate(19 19) scale(.62)">${i.mark}</g></symbol><symbol id="b-${k}-${s}" viewBox="0 0 100 100">${i.mark}</symbol>`}}
d+='</svg>';
const shift=(w,dx)=>`<g transform="translate(${dx} 0)">${w}</g>`;
// both scripts side by side as one picture
const join=(a,b)=>{const {d:x,w}=a;if(!b)return {vb:`viewBox="-2 -34 ${w+4} 48"`,d:x};const mv=b.d.replace(/([MLQCHVZ])([^MLQCHVZ]*)/g,(m,c,n)=>{if(c==='Z')return 'Z';const v=n.trim().split(/[\s,]+|(?=-)/).filter(Boolean).map(Number);if(c==='V')return c+v.join(' ');if(c==='H')return c+v.map(t=>+(t+w+18).toFixed(1)).join(' ');return c+v.map((t,i)=>i%2?t:+(t+w+18).toFixed(1)).join(' ')});return {vb:`viewBox="-2 -34 ${(w+18+b.w+4).toFixed(1)} 48"`,d:x+mv}};
const WORD=join(W.layaliEn,W.layaliAr);
const html=`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Game Night Look</title>
<meta name="claude:search" content="Round two of choosing the look for Layali, the family game night app. The owner tries the Evening lounge with different table colours, wood, app colour and cards on six phone screens, saves the lounge everyone starts with, and picks one of six logos.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alexandria:wght@500;600&family=Figtree:wght@400;500;600;700&display=swap">
<style>:root{--z:clamp(.66,min(calc((100vw - 52px)/390px),calc((100svh - 176px)/844px)),.84)}
${fs.readFileSync('page2.css','utf8')}</style></head>
<body data-mode="dark">${d}
<main>
<header class="top wrap"><h1>Make the lounge yours</h1><p>Tap a lounge at the bottom, or change one thing at a time. Every screen changes with it.</p></header>
<section id="look"><div class="wrap"><div class="jump" role="group" aria-label="Screen"></div></div><div class="reel" tabindex="0" aria-label="Six screens of the app"></div>
<div class="wrap"><div class="lookinfo"><div><h3 id="nowmix"></h3><p></p><p class="mut sm" style="margin-top:6px">In the app this is in Settings, and each person sets their own. Pick the one everyone starts with.</p></div><button type="button" class="btn" id="start"></button></div></div>
<div class="dock" role="region" aria-label="Change the lounge"><div class="bx"><div class="tabs"><div class="tl" role="tablist" aria-label="What to change"></div><button type="button" class="mode"></button></div><div class="opts"></div></div></div></section>
<section class="part wrap" id="logo"><h2>The logo for Layali</h2><p class="mut" style="margin-top:8px;max-width:62ch">The first is the one you picked, redrawn. The rest are new. Tap one and it shows in the phones above too.</p><div class="logos"></div></section>
<section class="part wrap" id="other"><h2>Anything else?</h2><textarea id="notes" aria-label="Anything else to change" placeholder="For example: a pink table, or a different card back"></textarea>
<div class="end"><div><p>Everyone starts with: <b id="e-start"></b></p><p>Logo: <b id="e-logo"></b></p><p id="st" role="status"></p></div><button type="button" class="btn q" id="copy" hidden>Copy my picks</button></div></section>
</main>
<script>{const WORD=${JSON.stringify(WORD)},MOON=${JSON.stringify(moon(50,50,42,34,15,-15))};
const LOGOS=${JSON.stringify(Object.entries(LGO).map(([k,v])=>({k,t:v.t,s:v.s})))};
const LG={seats:(a)=>${JSON.stringify(LGO.seats.d('@','@','@'))}.replaceAll('@',a)};
${fs.readFileSync('../theme.js','utf8').split('const api=')[0]}
${fs.readFileSync('page2.js','utf8')}
}</script></body></html>`;
fs.mkdirSync('../page/img',{recursive:true});fs.writeFileSync('../page/index.html',html);console.log('page',(html.length/1024).toFixed(0)+' KB');
