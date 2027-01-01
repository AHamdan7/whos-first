// Logo ideas for Layali, 100 x 100. a = gold, b = second, c = quiet, g = what shows through (the ground)
const P=(r,deg)=>{const t=deg*Math.PI/180;return [50+r*Math.sin(t),50-r*Math.cos(t)]};
const f=n=>+n.toFixed(2);
// a card outline with rounded corners through any four points
const quad=(pts,r)=>{const n=pts.length;let d='';pts.forEach((p,i)=>{const q=pts[(i+n-1)%n],s=pts[(i+1)%n],u=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=(r[i]??r)/L;return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]},A=u(p,q),B=u(p,s);d+=`${i?'L':'M'}${f(A[0])} ${f(A[1])}Q${f(p[0])} ${f(p[1])} ${f(B[0])} ${f(B[1])}`});return d+'Z'};
// crescent: big circle minus a circle moved toward (dx,dy)
const moon=(x,y,R,r,dx,dy)=>{const d=Math.hypot(dx,dy),k=(R*R-r*r+d*d)/(2*d),h=Math.sqrt(R*R-k*k),ux=dx/d,uy=dy/d,A=[x+ux*k-uy*h,y+uy*k+ux*h],B=[x+ux*k+uy*h,y+uy*k-ux*h];return `M${f(A[0])} ${f(A[1])}A${R} ${R} 0 1 1 ${f(B[0])} ${f(B[1])}A${r} ${r} 0 ${k>0&&d<k?0:1} 0 ${f(A[0])} ${f(A[1])}Z`};
const hex=(R,rot=0)=>[0,1,2,3,4,5].map(i=>P(R,i*60+rot));
const L={
 // six cards round a table. Their inner ends are cut to fit, so the space left in the middle is a six-sided table; yours is gold, nearest you
 seats:{t:'Six seats, tidied',s:'The one you picked, drawn properly: real card shapes with even gaps, and a six-sided table left in the middle. The gold card is you.',d:(a,b,c)=>[0,1,2,3,4,5].map(i=>{const m=(i*60+180)*Math.PI/180,x=Math.sin(m),y=-Math.cos(m),e=(r,s)=>[50+x*r-y*s,50+y*r+x*s],t=Math.tan(Math.PI/6),g=1.7,w=12.2,r0=13,h0=r0*t-g,r1=(w+g)/t;return `<path d="${quad([e(r0,-h0),e(r0,h0),e(r1,w),e(48,w),e(48,-w),e(r1,-w)],[2,2,2.5,5,5,2.5])}" fill="${i?(i%2?b:c):a}"/>`}).join('')},
 // the same six seats with the moon as the table
 moonseats:{t:'Six seats and a moon',s:'Six cards round a table, and the table is the moon.',d:(a,b,c,g)=>[0,1,2,3,4,5].map(i=>{const m=i*60,e=(r,s)=>{const t=m*Math.PI/180,x=Math.sin(t),y=-Math.cos(t);return [50+x*r-y*s,50+y*r+x*s]};return `<path d="${quad([e(30,-14),e(30,14),e(49,19.5),e(49,-19.5)],5)}" fill="${i%2?b:c}"/>`}).join('')+`<path d="${moon(50,50,20,16.4,7.4,-7.4)}" fill="${a}"/>`},
 // a six-sided table lit from one side
 hexmoon:{t:'The six-sided moon',s:'A table for six with the lamp on one side, so its edge lights up like a new moon.',d:(a,b)=>`<path d="${quad(hex(46),9)}" fill="${a}"/><path d="${quad(hex(36).map(([x,y])=>[x+7.5,y-7.5]),8)}" fill="${b}"/>`,cut:1},
 // ل, the first letter of ليالي, its tail a crescent
 lam:{t:'The first letter',s:'The ل that starts ليالي. Its tail is a new moon. People who read only English may see a J.',d:(a,b,c)=>`<path d="M66 8C66 5.8 67.8 4 70 4L77 4C79.2 4 81 5.8 81 8L81 58C81 79 65 95 44 95C27.500 95 14 84.500 10.500 69.500C17 77 26.500 81 36.500 81C54 81 66 71 66 56Z" fill="${b}"/><circle cx="39" cy="52" r="14" fill="${a}"/>`},
 // one card with the moon on it
 card:{t:'The moon card',s:'One card, tilted as if it’s being played, with a new moon where the suit would be.',d:(a,b,c,g)=>`<g transform="rotate(10 50 50)"><rect x="19" y="5" width="62" height="90" rx="12" fill="${b}"/><path d="${moon(49,51,21.5,18,8.600,-8.600)}" fill="${a}"/><circle cx="31" cy="17.500" r="4.200" fill="${a}"/><circle cx="69" cy="82.500" r="4.200" fill="${a}"/></g>`},
 // a hand of cards held up like moonrise
 rise:{t:'Moonrise',s:'A hand of cards, opened like a fan, with the moon coming up behind it.',d:(a,b,c,g)=>`<circle cx="50" cy="31" r="25" fill="${a}"/>`+[-56,-28,0,28,56].map((m,i)=>`<rect x="36.5" y="40" width="27" height="40" rx="5.500" fill="${[b,c,b,c,b][i]}" stroke="${g}" stroke-width="3" transform="rotate(${m} 50 96)"/>`).join('')},
};
const ICON=(k,mode)=>{const d=mode==='dark';const bg=d?['#232327','#0F0F11']:['#FFFDF8','#EFE7DA'];const g=d?'#19191C':'#F7F1E7';
 const a=d?'#E3B96F':'#B9883F',b=d?'#2F8265':'#1F5B47',c=d?'#F2EDE2':'#86AA9B';return {bg,a,b,c,g,mark:L[k].d(a,b,c,g)}};
module.exports={L,ICON,moon,quad};
if(require.main===module){let n=0,h='<body style="margin:16px;background:#8a8a8a;width:1260px">';for(const m of ['dark','light']){for(const k in L){const i=ICON(k,m);h+=`<svg width="164" height="164" viewBox="0 0 100 100" style="margin:6px;border-radius:37px"><linearGradient id="b${++n}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${i.bg[0]}"/><stop offset="1" stop-color="${i.bg[1]}"/></linearGradient><rect width="100" height="100" fill="url(#b${n})"/><g transform="translate(19 19) scale(.62)">${i.mark}</g></svg>`}h+='<br>'}
 for(const [bg,m] of [['#17171a','dark'],['#fff','light']]){h+=`<div style="background:${bg};padding:10px;margin:6px;display:flex;gap:150px;padding-left:70px">`;for(const k in L)h+=`<svg width="28" height="28" viewBox="0 0 100 100">${ICON(k,m).mark}</svg>`;h+='</div>'}
 h+=`<div style="background:#fff;padding:10px;margin:6px;display:flex;gap:114px;padding-left:50px">`;for(const k in L)h+=`<svg width="64" height="64" viewBox="0 0 100 100">${L[k].d('#000','#000','#000','#fff')}</svg>`;h+='</div>';
 require('fs').writeFileSync('r2/logos.html',h)}
