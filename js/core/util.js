// WHOLE 2.0 · js/core/util.js
// ===== utilità
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const today=()=>ymd(new Date());
const pd=s=>s?new Date(s+'T00:00'):null;
const num=v=>{const x=parseFloat(String(v??'').replace(',','.'));return isFinite(x)?x:0};
const has=v=>v!==undefined&&v!==null&&v!=='';
const eur=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR',maximumFractionDigits:0});
const eur2=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'});
const n1=v=>(Math.round(v*10)/10).toLocaleString('it-IT');
const pct=v=>isFinite(v)?Math.round(v)+'%':'–';
const fdate=s=>s?pd(s).toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'numeric'}):'';
const fshort=s=>s?pd(s).toLocaleDateString('it-IT',{day:'numeric',month:'short'}):'';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const daysBetween=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const addM=(s,n)=>{const d=pd(s);const day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return ymd(d)};
const nextAnn=s=>{if(!s)return null;const t=today(),y=+t.slice(0,4);let c=y+s.slice(4);if(c<t)c=(y+1)+s.slice(4);return c};
const tmin=s=>{if(!s)return null;const[h,m]=s.split(':').map(Number);return h*60+m};
const fmin=m=>{m=((Math.round(m)%1440)+1440)%1440;return p2(Math.floor(m/60))+':'+p2(m%60)};
const fh=m=>Math.floor(m/60)+' h '+p2(Math.round(m%60));
const tags=v=>String(v||'').split(',').map(s=>s.trim()).filter(Boolean);
const stars=v=>{v=num(v);return v?'★'.repeat(Math.floor(v))+(v%1?'½':''):''};
const HALF=[['','Nessun voto'],...[1,2,3,4,5,6,7,8,9,10].map(h=>[String(h/2),stars(h/2)])];
const R5=['1','2','3','4','5'];
const yr=()=>today().slice(0,4),mo=()=>today().slice(0,7);
const inY=(s,y=yr())=>(s||'').startsWith(y),inM=(s,m=mo())=>(s||'').startsWith(m);
const bars=(rows,fmt=eur.format)=>{const mx=Math.max(1,...rows.map(r=>r[1]));return`<div class="bars">${rows.map(([l,v,over,lab])=>`<div class="bar${over?' over':''}"><p><span>${esc(l)}</span><b>${lab??fmt(v)}</b></p><div><span style="width:${Math.min(100,v/mx*100).toFixed(1)}%"></span></div></div>`).join('')}</div>`};
const colsChart=(vals,{goal,lab=['',''],alt}={})=>{const mx=Math.max(1e-9,goal||0,...vals.map(v=>v[0]));return`<div class="cols">${goal?`<span class="goal" style="bottom:${(goal/mx*100).toFixed(1)}%"></span>`:''}${vals.map(([v,t,a])=>`<i class="${a?'alt':''}${v?'':' dim'}" style="height:${(v/mx*100).toFixed(1)}%" title="${esc(t)}"></i>`).join('')}</div><div class="axis"><span>${esc(lab[0])}</span><span>${esc(lab[1])}</span></div>`};

