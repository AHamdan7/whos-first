const fs=require('fs');const {symbols}=require('./portraits.js');const {M,W,ICON}=require('./marks.js');
const SG=['M12 21C5.5 15.6 2 12.2 2 7.9 2 4.9 4.3 2.8 7 2.8c2 0 3.9 1.1 5 3 1.1-1.9 3-3 5-3 2.7 0 5 2.1 5 5.1 0 4.3-3.5 7.7-10 13.1Z','M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z','M10.3 3.3c.8-1.3 2.6-1.3 3.4 0l8.6 15.1c.8 1.3-.2 3-1.7 3H3.4c-1.5 0-2.5-1.7-1.7-3Z','M5.5 2.5h13a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3v-13a3 3 0 0 1 3-3Z'];
let d='<svg width="0" height="0" style="position:absolute" aria-hidden="true">'+symbols()+SG.map((p,i)=>`<path id="s${i}" d="${p}"/>`).join('');
for(const k of Object.keys(M)){d+=`<symbol id="m-${k}" viewBox="0 0 100 100">${M[k]('var(--mk1)','var(--mk2)','var(--mk3)','var(--surf)')}</symbol>`;
 for(const m of ['dark','light']){const i=ICON(k,m),s=m[0];d+=`<symbol id="i-${k}-${s}" viewBox="0 0 100 100"><linearGradient id="g-${k}-${s}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${i.bg[0]}"/><stop offset="1" stop-color="${i.bg[1]}"/></linearGradient><rect width="100" height="100" fill="url(#g-${k}-${s})"/><g transform="translate(19 19) scale(.62)">${i.mark}</g></symbol><symbol id="b-${k}-${s}" viewBox="0 0 100 100">${i.mark}</symbol>`}}
d+='</svg>';
const shift=(w,dx)=>`<g transform="translate(${dx} 0)">${w}</g>`;
// both scripts side by side as one picture
const join=(a,b)=>{const {d:x,w}=a;if(!b)return {vb:`viewBox="-2 -34 ${w+4} 48"`,d:x};const mv=b.d.replace(/([MLQCHVZ])([^MLQCHVZ]*)/g,(m,c,n)=>{if(c==='Z')return 'Z';const v=n.trim().split(/[\s,]+|(?=-)/).filter(Boolean).map(Number);if(c==='V')return c+v.join(' ');if(c==='H')return c+v.map(t=>+(t+w+18).toFixed(1)).join(' ');return c+v.map((t,i)=>i%2?t:+(t+w+18).toFixed(1)).join(' ')});return {vb:`viewBox="-2 -34 ${(w+18+b.w+4).toFixed(1)} 48"`,d:x+mv}};
const WORDS={layali:join(W.layaliEn,W.layaliAr),diwan:join(W.diwanEn,W.diwanAr),after:join(W.afterEn)};
const html=`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Game Night Look</title>
<meta name="claude:search" content="A page for choosing the look of the family game night app, version 2. It compares three looks (Evening lounge, Gallery, Terrace) in light and dark on five screens, with six names, five logos and six sample portraits. The owner's picks for look, name and logo are saved on the page.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alexandria:wght@500;600&family=Figtree:wght@400;500;600;700&display=swap">
<style>${fs.readFileSync('page.css','utf8')}</style></head>
<body data-mode="dark" data-look="lounge">${d}
<style>:root{--z:clamp(.7,calc((100vw - 52px)/390px),.84)}</style>
<main>
<header class="top wrap"><h1>Pick the look for game night</h1><p>Three looks, six names, five logos. Tap what you like and it saves as you go.</p><p><button type="button" class="btn q" id="mine">Use all of Claude’s picks</button></p></header>
<section id="look"><div class="sw"><div class="wrap in"><div class="seg" role="group" aria-label="Look"></div><button type="button" class="mode"></button></div></div>
<div class="wrap"><div class="jump" role="group" aria-label="Screen"></div></div><div class="reel" tabindex="0" aria-label="Five screens in this look"></div>
<div class="wrap"><div class="lookinfo"></div><p class="mut sm" style="margin-top:14px">The card table moves, and on your turn you can tap a raised card. The bowling picture is a still. All the names and faces are made up.</p></div></section>
<section class="part wrap" id="faces"><h2>The portraits</h2><p class="mut" style="margin-top:8px">Forty like these, or your own photo.</p><div class="faces"></div></section>
<section class="part wrap" id="name"><h2>The name</h2><p class="mut" style="margin-top:8px;max-width:62ch">Each one was checked with a web search for apps and games, which is enough for the family but isn’t a legal check. Sahra, Majlis, Yalla, Tawla and House Rules were dropped because other apps or game companies use them.</p><div class="names"></div></section>
<section class="part wrap" id="logo"><h2>The logo</h2><p class="mut" style="margin-top:8px;max-width:62ch">Each one as the app’s icon, with its name, and in the bottom bar. If you pick a name without a logo here, pick the shape you like and Claude will redraw it with that name.</p><div class="logos"></div></section>
<section class="part wrap" id="other"><h2>Anything to change?</h2><textarea id="notes" aria-label="Anything to change" placeholder="For example: lounge, but with the blue table"></textarea></section>
</main>
<div class="picks" role="region" aria-label="Your picks"><div class="bx"><div class="r"><button type="button" data-to="#look"><span>Look</span><b id="v-look"></b></button><button type="button" data-to="#name"><span>Name</span><b id="v-name"></b></button><button type="button" data-to="#logo"><span>Logo</span><b id="v-logo"></b></button></div><div class="sts"><span role="status"></span><button type="button" id="copy">Copy</button></div></div></div>
<script>{const WORDS=${JSON.stringify(WORDS)};
${fs.readFileSync('page.js','utf8')}
}</script></body></html>`;
fs.writeFileSync('site/index.html',html);console.log('page',(html.length/1024).toFixed(0)+' KB');
