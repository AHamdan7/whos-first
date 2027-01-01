// The logo shapes, 100 x 100. a = main colour, b = second, c = quiet, k = what shows through
const M={
 // the table under a lamp: a green table, lit from one side, so the light makes a crescent moon
 eclipse:(a,b,c,k)=>`<path d="M36.8 10.1A42 42 0 1 0 89.9 63.2A34 34 0 1 1 36.8 10.1Z" fill="${a}"/><circle cx="58.5" cy="41.5" r="27.5" fill="${b}"/>`,
 // six cards round a table, yours lit
 seats:(a,b,c)=>[0,1,2,3,4,5].map(i=>`<rect x="39.5" y="59" width="21" height="32" rx="5.5" fill="${i?(i%2?b:c):a}" transform="rotate(${i*60} 50 50)"/>`).join(''),
 // an L made of two cards, with the moon in its corner
 ell:(a,b,c)=>`<rect x="18" y="10" width="28" height="80" rx="8" fill="${b}"/><rect x="18" y="62" width="66" height="28" rx="8" fill="${a}"/><path d="M18 70C18 65.6 21.6 62 26 62L46 62L46 82C46 86.4 42.4 90 38 90L26 90C21.6 90 18 86.4 18 82Z" fill="${c}"/><circle cx="68" cy="32" r="15" fill="${a}"/>`,
 // D on its back is the Arabic noon that ends ديوان: a table, and someone at it
 noon:(a,b)=>`<path d="M8 44L92 44C92 71 73 92 50 92C27 92 8 71 8 44Z" fill="${b}"/><circle cx="50" cy="21" r="13" fill="${a}"/>`,
 // a card left on a plate
 plate:(a,b,c,k)=>`<circle cx="46" cy="52" r="40" fill="${b}"/><circle cx="46" cy="52" r="26" fill="none" stroke="${k}" stroke-width="3" opacity=".55"/><rect x="48" y="12" width="36" height="52" rx="7" fill="${a}" transform="rotate(16 66 38)"/><path d="M0-3.6C-2.6-9.4-10.6-7.6-10.6-1.4C-10.6 4.2-4 7.4 0 11.4C4 7.4 10.6 4.2 10.6-1.4C10.6-7.6 2.6-9.4 0-3.6Z" fill="${k}" transform="translate(66 37) rotate(16) scale(.95)"/>`,
};
const {execFileSync}=require('child_process');
const W=JSON.parse(execFileSync('v/bin/python',['-c',`
import json; from logos import word
A='Alexandria_wght_600'
print(json.dumps({'layaliEn':word('Layali',A,40),'layaliAr':word('ليالي',A,40),'diwanEn':word('Diwan','El_Messiri_wght_600',44),'diwanAr':word('ديوان','El_Messiri_wght_600',44),'afterEn':word('After Dinner','Figtree_wght_700',38,-.01)}))`]).toString());
const ICON=(name,mode)=>{ // app icon: 1024 artboard drawn at 100
  const d=mode==='dark'; const bg=d?['#232327','#111113']:['#FFFDF8','#EFE7DA'];
  const a=d?'#E0B66E':'#B9883F', b=d?'#2F7D62':'#1F5B47', c=d?'#F2EDE2':'#7FA694', k=d?'#17171A':'#F8F2E8';
  const B={eclipse:b,seats:d?'#F2EDE2':'#1F5B47',ell:d?'#F2EDE2':'#1F5B47',noon:b,plate:b}[name], C2={seats:d?'#8FA79C':'#7FA694',ell:d?'#2F7D62':'#7FA694'}[name]||c;
  return {bg,mark:M[name](a,B,C2,name==='plate'?(d?'#F2EDE2':'#F8F2E8'):k)};
};
module.exports={M,W,ICON};
if(require.main===module){
  let h='<body style="margin:16px;background:#777;font:13px sans-serif">';let n=0;
  for(const m of ['dark','light']){ for(const k of Object.keys(M)){const i=ICON(k,m);h+=`<svg width="170" height="170" viewBox="0 0 100 100" style="margin:6px;border-radius:38px"><linearGradient id="b${++n}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${i.bg[0]}"/><stop offset="1" stop-color="${i.bg[1]}"/></linearGradient><rect width="100" height="100" fill="url(#b${n})"/><g transform="translate(20 20) scale(.6)">${i.mark}</g></svg>`} h+='<br>'}
  for(const k of Object.keys(M)){const i=ICON(k,'dark');h+=`<svg width="30" height="30" viewBox="0 0 100 100" style="margin:6px;background:#17171a">${i.mark}</svg>`}
  for(const k in W)h+=`<svg width="${W[k].w+10}" height="60" viewBox="-4 -40 ${W[k].w+8} 60"><path d="${W[k].d}"/></svg>`;
  require('fs').writeFileSync('r/m.html',h)}
