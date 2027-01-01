// Every colour in Layali comes from here. A lounge = table + wood + colour + card front + card back. theme(lounge, 'dark'|'light') gives the values.
// table: name, cloth in the dark room, cloth in the light room, the bright version used in the logo on dark
const TABLES={green:['Green','#1D5A48','#3F7D66','#2F8265'],teal:['Teal','#155463','#3A7E8F','#2B8397'],blue:['Blue','#27418A','#4A69A8','#5476D6'],wine:['Wine','#702136','#9A4257','#BC4A66'],plum:['Plum','#532B66','#7D5790','#9160AE'],rust:['Rust','#8A4224','#B3623F','#C66D45'],sand:['Sand','#98794F','#CBB189','#BF9C67'],charcoal:['Charcoal','#3B3B42','#6B6B74','#84848F']};
const WOODS={walnut:['Walnut','#6A4630','#3E2617'],oak:['Oak','#C39A68','#9C7549'],black:['Black','#3A3434','#1C1919']};
// colour: name, where it is on the colour wheel, how strong, how much of it goes into the background, where the glow is in the dark if not there (brass goes green)
const TONES={brass:['Brass',82,1,.35,57],copper:['Copper',48,1.05],rose:['Rose',12,1],lilac:['Lilac',308,1],sky:['Sky',248,1],sea:['Sea',190,.9],silver:['Silver',270,.06]};
const FRONTS={ivory:'Ivory',night:'Night',bold:'Bold'}, BACKS={moon:'Moon',seats:'Six seats',stars:'Stars',lines:'Lines'};
// the first one is what everyone starts with: the owner's own mix
const LOUNGES=[
 {k:'layali',t:'Layali',table:'blue',wood:'walnut',tone:'brass',front:'bold',back:'stars'},
 {k:'classic',t:'Classic',table:'green',wood:'walnut',tone:'brass',front:'ivory',back:'moon'},
 {k:'midnight',t:'Midnight',table:'blue',wood:'black',tone:'sky',front:'night',back:'stars'},
 {k:'velvet',t:'Velvet',table:'wine',wood:'walnut',tone:'rose',front:'ivory',back:'lines'},
 {k:'coast',t:'Coast',table:'teal',wood:'oak',tone:'sea',front:'ivory',back:'seats'},
 {k:'fig',t:'Fig',table:'plum',wood:'black',tone:'lilac',front:'ivory',back:'stars'},
 {k:'ember',t:'Ember',table:'rust',wood:'walnut',tone:'copper',front:'bold',back:'lines'},
 {k:'desert',t:'Desert',table:'sand',wood:'oak',tone:'copper',front:'ivory',back:'moon'},
 {k:'smoke',t:'Smoke',table:'charcoal',wood:'black',tone:'silver',front:'night',back:'seats'}];
// oklch -> hex, easing the colour down until the screen can show it
const hex=(L,C,H)=>{for(let c=C;;c-=.004){const h=H*Math.PI/180,a=Math.max(c,0)*Math.cos(h),b=Math.max(c,0)*Math.sin(h),l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
  const v=[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];
  if(c<=0||v.every(x=>x>-.0005&&x<1.0005))return '#'+v.map(x=>{x=Math.min(1,Math.max(0,x));x=x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055;return Math.round(x*255).toString(16).padStart(2,'0')}).join('').toUpperCase()}};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), lum=h=>{const [r,g,b]=rgb(h).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
const ratio=(a,b)=>{a=lum(a);b=lum(b);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
const mix=(a,b,t)=>'#'+rgb(a).map((v,i)=>Math.round(v+(rgb(b)[i]-v)*t).toString(16).padStart(2,'0')).join('').toUpperCase();
function theme(l,mode){
  const [,H,k,gr=1,G=H]=TONES[l.tone],d=mode==='dark',T=TABLES[l.table],tb=T[d?1:2],c=(L,C)=>hex(L,C*k,H),g=(L,C)=>hex(L,C*k*gr,H);
  let deep=T[1];while(ratio(deep,'#FFFFFF')<7.5)deep=mix(deep,'#000000',.06);
  const t=d?{bg:g(.165,.013),surf:g(.222,.016),surf2:g(.292,.02),ink:c(.965,.008),mut:c(.76,.022),cta:c(.94,.034),ctai:c(.2,.022),acc:c(.81,.105),glow:hex(.5,.1*k,G)}
    :{bg:c(.95,.014),surf:c(.99,.005),surf2:c(.9,.024),ink:c(.215,.014),mut:c(.47,.03),cta:deep,ctai:'#FFFFFF',acc:c(.5,.095),glow:c(.8,.08)};
  t.ring=d?t.acc:c(.6,.11); t.line=d?'rgba(255,255,255,.1)':'rgba(40,30,20,.13)'; t.table=tb; t.lit=c(d?.88:.95,.09);
  t.arrow=lum(tb)>.3?mix(tb,'#1A1208',.72):'#FFFFFF'; t.backc=mix(T[1],'#050505',.3); t.trim=c(.8,.1);
  t.mk1=d?c(.81,.105):c(.64,.11); t.mk2=d?T[3]:T[1]; t.mk3=d?c(.95,.02):mix(T[2],'#FFFFFF',.38);
  return t}
const api={TABLES,WOODS,TONES,FRONTS,BACKS,LOUNGES,theme,ratio,mix};
if(typeof module!=='undefined'){module.exports=api;
 if(require.main===module){let low=[];const need=[['ink','bg',4.5],['ink','surf',4.5],['ink','surf2',4.5],['mut','bg',4.5],['mut','surf',4.5],['mut','surf2',4.5],['ctai','cta',4.5],['acc','bg',4.5],['acc','surf',4.5],['ring','surf',3],['ring','bg',3],['arrow','table',3],['mk1','surf2',2],['mk2','surf2',1.6]];
  for(const tone in TONES)for(const table in TABLES)for(const m of ['dark','light']){const t=theme({tone,table},m);for(const [a,b,n] of need){const r=ratio(t[a],t[b]);if(r<n)low.push(`${tone} ${table} ${m} ${a}/${b} ${r.toFixed(2)}`)}}
  console.log('checked',Object.keys(TONES).length*Object.keys(TABLES).length*2*need.length,'pairs, too low:',low.length);console.log(low.slice(0,14).join('\n'));console.log(theme(LOUNGES[0],'dark'),theme(LOUNGES[0],'light'))}}
