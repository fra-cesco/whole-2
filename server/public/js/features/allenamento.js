// WHOLE 3.0 · js/features/allenamento.js
// ===== Allenati: registro in stile Hevy
const MUS=['Petto','Dorsali','Schiena alta','Lombari','Trapezi','Spalle','Bicipiti','Tricipiti','Avambracci','Addominali','Quadricipiti','Femorali','Glutei','Adduttori','Abduttori','Polpacci','Collo','Cardio','Corpo intero'];
const LOWER=['Quadricipiti','Femorali','Glutei','Lombari','Adduttori','Abduttori','Polpacci'];
const ATT=['Bilanciere','Manubri','Macchina','Cavi','Kettlebell','Corpo libero','Bilanciere EZ','Multipower','Elastici','Disco','Altro'];
const ETIPI={pr:'Peso e ripetizioni',cl:'Corpo libero',cz:'Corpo libero zavorrato',ca:'Corpo libero assistito',du:'Durata',dp:'Durata e peso',dd:'Distanza e durata',pd:'Peso e distanza'};
const EXLIB=`Panca piana|Petto|Tricipiti,Spalle|Bilanciere|pr
Panca inclinata|Petto|Spalle,Tricipiti|Bilanciere|pr
Panca declinata|Petto|Tricipiti|Bilanciere|pr
Panca piana con manubri|Petto|Tricipiti,Spalle|Manubri|pr
Panca inclinata con manubri|Petto|Spalle,Tricipiti|Manubri|pr
Panca al multipower|Petto|Tricipiti,Spalle|Multipower|pr
Croci con manubri|Petto|Spalle|Manubri|pr
Croci ai cavi|Petto|Spalle|Cavi|pr
Pectoral machine|Petto||Macchina|pr
Chest press|Petto|Tricipiti,Spalle|Macchina|pr
Piegamenti|Petto|Tricipiti,Spalle|Corpo libero|cl
Dip alle parallele|Tricipiti|Petto,Spalle|Corpo libero|cl
Dip zavorrati|Tricipiti|Petto,Spalle|Corpo libero|cz
Dip assistiti|Tricipiti|Petto,Spalle|Macchina|ca
Trazioni|Dorsali|Bicipiti,Schiena alta|Corpo libero|cl
Trazioni zavorrate|Dorsali|Bicipiti,Schiena alta|Corpo libero|cz
Trazioni assistite|Dorsali|Bicipiti|Macchina|ca
Chin-up|Dorsali|Bicipiti|Corpo libero|cl
Muscle up|Dorsali|Tricipiti,Petto|Corpo libero|cl
Lat machine|Dorsali|Bicipiti|Cavi|pr
Lat machine presa stretta|Dorsali|Bicipiti|Cavi|pr
Pulley basso|Schiena alta|Dorsali,Bicipiti|Cavi|pr
Rematore con bilanciere|Schiena alta|Dorsali,Bicipiti,Lombari|Bilanciere|pr
Rematore con manubrio|Dorsali|Schiena alta,Bicipiti|Manubri|pr
Rematore T-bar|Schiena alta|Dorsali,Bicipiti|Bilanciere|pr
Rematore alla macchina|Schiena alta|Dorsali,Bicipiti|Macchina|pr
Pullover ai cavi|Dorsali|Petto|Cavi|pr
Face pull|Spalle|Schiena alta,Trapezi|Cavi|pr
Stacco da terra|Lombari|Femorali,Glutei,Trapezi,Quadricipiti|Bilanciere|pr
Stacco rumeno|Femorali|Glutei,Lombari|Bilanciere|pr
Stacco sumo|Glutei|Femorali,Quadricipiti,Lombari,Adduttori|Bilanciere|pr
Stacco a gambe tese con manubri|Femorali|Glutei,Lombari|Manubri|pr
Good morning|Femorali|Lombari,Glutei|Bilanciere|pr
Hyperextension|Lombari|Glutei,Femorali|Corpo libero|cl
Scrollate con bilanciere|Trapezi||Bilanciere|pr
Scrollate con manubri|Trapezi||Manubri|pr
Military press|Spalle|Tricipiti|Bilanciere|pr
Lento avanti con manubri|Spalle|Tricipiti|Manubri|pr
Arnold press|Spalle|Tricipiti|Manubri|pr
Shoulder press alla macchina|Spalle|Tricipiti|Macchina|pr
Push press|Spalle|Tricipiti,Quadricipiti|Bilanciere|pr
Alzate laterali|Spalle||Manubri|pr
Alzate laterali ai cavi|Spalle||Cavi|pr
Alzate frontali|Spalle||Manubri|pr
Alzate posteriori|Spalle|Schiena alta|Manubri|pr
Reverse fly alla macchina|Spalle|Schiena alta|Macchina|pr
Tirate al mento|Spalle|Trapezi|Bilanciere|pr
Curl con bilanciere|Bicipiti|Avambracci|Bilanciere|pr
Curl con bilanciere EZ|Bicipiti|Avambracci|Bilanciere EZ|pr
Curl con manubri|Bicipiti|Avambracci|Manubri|pr
Curl a martello|Bicipiti|Avambracci|Manubri|pr
Curl su panca Scott|Bicipiti||Bilanciere EZ|pr
Curl ai cavi|Bicipiti||Cavi|pr
Curl concentrato|Bicipiti||Manubri|pr
Curl su panca inclinata|Bicipiti||Manubri|pr
French press|Tricipiti||Bilanciere EZ|pr
Push down ai cavi|Tricipiti||Cavi|pr
Push down con corda|Tricipiti||Cavi|pr
Estensioni sopra la testa con manubrio|Tricipiti||Manubri|pr
Estensioni sopra la testa ai cavi|Tricipiti||Cavi|pr
Panca presa stretta|Tricipiti|Petto,Spalle|Bilanciere|pr
Kickback|Tricipiti||Manubri|pr
Curl dei polsi|Avambracci||Bilanciere|pr
Reverse curl|Avambracci|Bicipiti|Bilanciere|pr
Farmer walk|Avambracci|Trapezi,Corpo intero|Manubri|pd
Dead hang|Avambracci|Dorsali|Corpo libero|du
Squat|Quadricipiti|Glutei,Femorali,Lombari|Bilanciere|pr
Front squat|Quadricipiti|Glutei,Addominali|Bilanciere|pr
Squat al multipower|Quadricipiti|Glutei|Multipower|pr
Goblet squat|Quadricipiti|Glutei|Kettlebell|pr
Hack squat|Quadricipiti|Glutei|Macchina|pr
Leg press|Quadricipiti|Glutei,Femorali|Macchina|pr
Leg extension|Quadricipiti||Macchina|pr
Leg curl sdraiato|Femorali||Macchina|pr
Leg curl seduto|Femorali||Macchina|pr
Affondi con manubri|Quadricipiti|Glutei,Femorali|Manubri|pr
Affondi camminati|Quadricipiti|Glutei,Femorali|Manubri|pr
Squat bulgaro|Quadricipiti|Glutei|Manubri|pr
Step up|Quadricipiti|Glutei|Manubri|pr
Pistol squat|Quadricipiti|Glutei|Corpo libero|cl
Wall sit|Quadricipiti||Corpo libero|du
Hip thrust|Glutei|Femorali|Bilanciere|pr
Ponte glutei|Glutei|Femorali|Corpo libero|cl
Slanci ai cavi|Glutei||Cavi|pr
Abductor machine|Abduttori|Glutei|Macchina|pr
Adductor machine|Adduttori||Macchina|pr
Nordic curl|Femorali||Corpo libero|cl
Calf in piedi|Polpacci||Macchina|pr
Calf seduto|Polpacci||Macchina|pr
Calf alla leg press|Polpacci||Macchina|pr
Plank|Addominali||Corpo libero|du
Plank laterale|Addominali||Corpo libero|du
Hollow hold|Addominali||Corpo libero|du
Crunch|Addominali||Corpo libero|cl
Crunch ai cavi|Addominali||Cavi|pr
Crunch alla macchina|Addominali||Macchina|pr
Sit-up|Addominali||Corpo libero|cl
Leg raise alla sbarra|Addominali||Corpo libero|cl
Leg raise a terra|Addominali||Corpo libero|cl
Russian twist|Addominali||Disco|pr
Ab wheel|Addominali||Altro|cl
Pallof press|Addominali||Cavi|pr
Mountain climber|Addominali|Cardio|Corpo libero|du
Flessioni del collo|Collo||Disco|pr
Burpees|Corpo intero|Cardio|Corpo libero|cl
Swing con kettlebell|Glutei|Femorali,Lombari|Kettlebell|pr
Clean and press|Corpo intero|Spalle,Quadricipiti|Bilanciere|pr
Power clean|Corpo intero|Trapezi,Quadricipiti,Glutei|Bilanciere|pr
Thruster|Corpo intero|Quadricipiti,Spalle|Bilanciere|pr
Turkish get-up|Corpo intero|Spalle,Addominali|Kettlebell|pr
Box jump|Quadricipiti|Glutei,Polpacci|Altro|cl
Sled push|Quadricipiti|Glutei,Polpacci|Altro|pd
Salto con la corda|Cardio|Polpacci|Altro|du
Corsa|Cardio||Altro|dd
Tapis roulant|Cardio||Macchina|dd
Cyclette|Cardio||Macchina|dd
Bici|Cardio||Altro|dd
Ellittica|Cardio||Macchina|dd
Vogatore|Cardio|Dorsali|Macchina|dd
Camminata|Cardio||Altro|dd
Nuoto|Cardio|Corpo intero|Altro|dd
Stair climber|Cardio|Glutei|Macchina|du
Stretching|Corpo intero||Corpo libero|du`.split('\n').map(l=>{const[n,m,s,a,t]=l.split('|');return{n,m,s:s?s.split(','):[],a,t}});
const EXALIAS={'Dip':'Dip alle parallele','Curl bicipiti':'Curl con manubri','Affondi':'Affondi con manubri','Rematore':'Rematore con bilanciere'};
const ETK=Object.fromEntries(Object.entries(ETIPI).map(([k,v])=>[v,k]));
function exAll(){const cu=of('esercizi').filter(x=>x.nome).map(x=>({n:x.nome,m:x.mus||'Altro',s:tags(x.sec),a:x.att||'Altro',t:ETK[x.tipo]||'pr',cu:x.id,video:x.video,note:x.note}));const nm=new Set(cu.map(x=>x.n.toLowerCase()));return[...cu,...EXLIB.filter(x=>!nm.has(x.n.toLowerCase()))]}
function exInfo(n){const k=String(n||'').trim().toLowerCase();const A2=exAll();return A2.find(x=>x.n.toLowerCase()===k)||A2.find(x=>x.n===EXALIAS[n])&&{...A2.find(x=>x.n===EXALIAS[n]),n}||{n,m:'Altro',s:[],a:'Altro',t:'pr'}}
const n2=v=>(Math.round(v*100)/100).toLocaleString('it-IT');
const UW=()=>C('unita','kg')==='lb'?2.20462:1,UL=()=>C('unita','kg');
const wfmt=kg=>n1(kg*UW())+' '+UL();
const e1=(kg,r)=>{kg=num(kg);r=num(r);if(!kg||!r||r>30)return 0;if(r===1)return kg;return C('f1rm','Epley')==='Brzycki'?kg*36/(37-r):kg*(1+r/30)};
const svol=(s,t)=>['pr','cz','dp'].includes(t)?num(s.kg)*(t==='dp'?1:num(s.rep)):0;
const fmtSec=s=>{s=Math.round(num(s));return s>=3600?Math.floor(s/3600)+':'+p2(Math.floor(s%3600/60))+':'+p2(s%60):Math.floor(s/60)+':'+p2(s%60)};
const fmtDur=s=>{const m=Math.round(num(s)/60);return m>=60?Math.floor(m/60)+' h '+p2(m%60)+' min':m+' min'};
const setTx0=(s,t)=>t==='cl'?`${num(s.rep)} rip`:t==='du'?fmtSec(s.sec):t==='dp'?`${wfmt(num(s.kg))} × ${fmtSec(s.sec)}`:t==='dd'?`${n1(num(s.km))} km in ${fmtSec(s.sec)}`:t==='pd'?`${wfmt(num(s.kg))} × ${n1(num(s.km))} km`:t==='ca'?`−${wfmt(num(s.kg))} × ${num(s.rep)}`:t==='cz'?`+${wfmt(num(s.kg))} × ${num(s.rep)}`:`${wfmt(num(s.kg))} × ${num(s.rep)}`;
const setTxt=(s,t)=>setTx0(s,t)+(num(s.tut)?` · ${n1(num(s.tut))} s TUT`:'');
const STY={N:'',W:'R',D:'D',P:'RP',F:'C'},STN={N:'Normale',W:'Riscaldamento',D:'Drop set',P:'Rest pause',F:'Cedimento'};
// drop set e rest pause sono righe che continuano la serie sopra: non valgono come serie di lavoro per suggerimenti e schede
const isCoda=s=>s.t==='D'||s.t==='P',setK=s=>s.t==='W'||isCoda(s)?s.t:'N';
// time under tension: tempo «discesa-fermo-salita-fermo» in secondi per ripetizione; i secondi della serie si possono anche scrivere a mano
const REPT=['pr','cz','ca','cl'],tempoS=t=>String(t||'').split('-').reduce((s,x)=>s+(/^x$/i.test(x)?1:num(x)),0);
const tutDi=(e,s)=>num(s.tut)||num(s.rep)*tempoS(e.tempo);
const tecn=e=>[e.ss&&'Superset '+e.ss,e.sets.some(s=>s.t==='P')&&'Rest pause',e.sets.some(s=>s.t==='D')&&'Drop set',(e.tut||e.tempo||e.sets.some(s=>num(s.tut)))&&'TUT'+(e.tempo?' '+e.tempo:'')].filter(Boolean);
// storico unificato: allenamenti + vecchie serie
let HC={v:'',s:[]};
function hvSess(){const kv=IV+'|'+items.size;if(HC.v===kv)return HC.s;const S=[];
 for(const w of of('workout'))(w.ex||[]).forEach(e=>{const sets=(e.sets||[]).filter(s=>s.ok!==false);if(sets.length)S.push({n:e.n,data:w.data,wid:w.id,ini:w.ini||0,sets})});
 const g={};for(const x of of('serie')){if(!x.es||!x.data)continue;const k=x.data+'|'+x.es.trim();(g[k]=g[k]||{n:x.es.trim(),data:x.data,wid:'s-'+k,ini:0,sets:[]}).sets.push(...Array.from({length:Math.max(1,num(x.set)||1)},()=>({t:x.tipo==='Riscaldamento'?'W':x.tipo==='Drop set'?'D':x.tipo==='Rest pause'?'P':x.tipo==='Cedimento'?'F':'N',kg:num(x.kg),rep:num(x.rep),rpe:x.rpe,...(num(x.tut)?{tut:num(x.tut)}:{})})))}
 S.push(...Object.values(g));S.sort((a,b)=>a.data<b.data?-1:a.data>b.data?1:a.ini-b.ini);HC={v:kv,s:S};return S}
const exSess=(n,excl)=>{const k=n.toLowerCase();return hvSess().filter(s=>s.n.toLowerCase()===k&&s.wid!==excl)};
function sBest(sets,t){const w=sets.filter(s=>s.t!=='W');const b={kg:0,e1:0,sv:0,rep:0,sec:0,km:0,tv:0};for(const s of w){b.kg=Math.max(b.kg,num(s.kg));b.e1=Math.max(b.e1,['pr','cz'].includes(t)?e1(s.kg,s.rep):0);b.sv=Math.max(b.sv,svol(s,t));b.rep=Math.max(b.rep,num(s.rep));b.sec=Math.max(b.sec,num(s.sec));b.km=Math.max(b.km,num(s.km));b.tv+=svol(s,t)}return b}
const PRL={kg:'Peso massimo',e1:'1RM stimato',sv:'Volume migliore serie',rep:'Più ripetizioni',sec:'Durata più lunga',km:'Distanza più lunga'};
const PRK={pr:['kg','e1','sv'],cz:['kg','e1','rep'],ca:['rep'],cl:['rep'],du:['sec'],dp:['kg','sec'],dd:['km','sec'],pd:['kg','km']};
function prsOf(w){const out=[];for(const e of w.ex||[]){const t=exInfo(e.n).t;const prev=exSess(e.n,w.id).filter(s=>s.data<=w.data);if(!prev.length)continue;const pb=sBest(prev.flatMap(s=>s.sets),t),cb=sBest(e.sets||[],t);for(const k of PRK[t]||[])if(cb[k]>pb[k]+1e-9)out.push([e.n,k,cb[k]])}return out}
const prVal=(k,v)=>k==='sec'?fmtSec(v):k==='km'?n1(v)+' km':k==='rep'?v+' rip':wfmt(v);
// muscoli
function musSets(ws){const m={};for(const w of ws)for(const e of w.ex||[]){const I=exInfo(e.n);const n=(e.sets||[]).filter(s=>s.t!=='W'&&s.ok!==false).length;if(!n)continue;m[I.m]=(m[I.m]||0)+n;for(const x of I.s)m[x]=(m[x]||0)+n/2}return m}
const wIn=(a,b)=>of('workout').filter(w=>w.data>=a&&w.data<=b);
function bodyMap(m){const mx=Math.max(1,...Object.values(m));const f=k=>m[k]?`fill="var(--c)" fill-opacity="${(.2+.8*m[k]/mx).toFixed(2)}"`:'fill="var(--line)"';const T=k=>`<title>${k}: ${n1(m[k]||0)} serie</title>`;
 const E=(k,x,y,rx,ry)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${f(k)}>${T(k)}</ellipse>`;const P=(k,x,y,rx,ry)=>E(k,x,y,rx,ry)+E(k,100-x+(x>100?0:0),y,rx,ry);
 const fig=(dx,parts,lab)=>`<g transform="translate(${dx} 0)"><circle cx="50" cy="14" r="10" fill="var(--pan)" stroke="var(--line)"/><path d="M28 30Q50 22 72 30L80 98 66 100 62 190 52 190 50 110 48 190 38 190 34 100 20 98Z" fill="var(--pan)" stroke="var(--line)"/>${parts}<text x="50" y="205" text-anchor="middle" font-size="10" fill="var(--mut)">${lab}</text></g>`;
 const sym=(k,x,y,rx,ry)=>E(k,x,y,rx,ry)+E(k,100-x,y,rx,ry);
 const front=sym('Spalle',31,36,7,6)+sym('Petto',41,45,9,7)+sym('Bicipiti',24,56,4,9)+sym('Avambracci',21,78,3.5,10)+`<rect x="42" y="56" width="16" height="36" rx="5" ${f('Addominali')}>${T('Addominali')}</rect>`+sym('Quadricipiti',41,122,7,20)+sym('Adduttori',47,112,2.5,10)+sym('Polpacci',42,164,4.5,13)+E('Collo',50,26,4,3);
 const back=E('Trapezi',50,32,11,5)+sym('Spalle',31,36,7,6)+E('Schiena alta',50,46,12,6)+sym('Dorsali',39,60,8,11)+sym('Tricipiti',24,56,4,9)+sym('Avambracci',21,78,3.5,10)+E('Lombari',50,82,7,7)+sym('Glutei',43,102,7,7)+sym('Abduttori',33,100,2.5,6)+sym('Femorali',41,130,6.5,17)+sym('Polpacci',42,164,4.5,13);
 return`<svg viewBox="0 0 220 210" class="hv-body" role="img" aria-label="Muscoli allenati">${fig(0,front,'Davanti')}${fig(115,back,'Dietro')}</svg>`}
// stato
let LV=null;
// l'allenamento in corso si riprende quando l'account è aperto
function lvLoad(){LV=null;try{LV=JSON.parse(KV.getItem('whole-live')||'null')}catch(e){}if(LV)wakeOn()}
const HV={tab:'allena',ex:null,em:'kg',g:'dur',cm:0,rm:0,pick:false,pi:null,q:'',mf:'',af:'',sum:null,more:20,hp:7};
const lvSave=()=>{KV.setItem('whole-live',JSON.stringify(LV))};
let WL=null;const wakeOn=async()=>{try{if(LV&&navigator.wakeLock&&!WL&&C('schermo','Sì')==='Sì'){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>WL=null)}}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')wakeOn()});
const hvRe=()=>{if(state.area&&curLeaf()==='workout')$('a-extra').innerHTML=hevy()};
// schede: testo <-> piano
function parseRt(txt){return String(txt||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{let note='';const ci=l.indexOf('//');if(ci>=0){note=l.slice(ci+2).trim();l=l.slice(0,ci).trim()}
 const rest=+(l.match(/\brec\s*(\d+)/i)||[])[1]||0,kg=dnum((l.match(/@\s*([\d.,]+)/)||[])[1]||''),ss=((l.match(/\bss:?\s*([A-Z])\b/i)||[])[1]||'').toUpperCase(),warm=+(l.match(/\+\s*(\d+)\s*risc/i)||[])[1]||0;
 const cd=r=>{const m=l.match(r);return m?[+m[1],!!m[2]]:null},tec={drop:cd(/\+\s*(\d+)\s*drop\b(\s+ogni)?/i),rp:cd(/\+\s*(\d+)\s*rp\b(\s+ogni)?/i),tempo:(l.match(/\btempo\s*((?:\d+|x)(?:-(?:\d+|x)){2,3})/i)||[])[1]||'',tut:/\btut\b/i.test(l)};
 const m=l.match(/^(.*?)\s+(\d+)\s*[x×]\s*(\d+)(?:\s*[-–]\s*(\d+))?\s*(s|sec|min)?\b/i);
 if(!m)return{n:l.replace(/\brec\s*\d+|@\s*[\d.,]+|\bss:?\s*[A-Z]\b|\+\s*\d+\s*(?:risc|(?:drop|rp)\b(?:\s+ogni)?)|\btempo\s*[\dx]+(?:-[\dx]+)+|\btut\b/gi,'').trim(),sets:3,rmin:0,rmax:0,kg,rest,ss,warm,note,sec:0,...tec};
 const unit=(m[5]||'').toLowerCase();const a=+m[3],b=+(m[4]||m[3]);return{n:m[1].trim(),sets:+m[2],rmin:unit?0:a,rmax:unit?0:b,sec:unit?(unit==='min'?a*60:a):0,kg,rest,ss,warm,note,...tec}})}
// quante righe di drop set o rest pause: dopo ogni serie («ogni») oppure solo dopo l'ultima
function codaTxt(e,T){const n=[];for(const s of e.sets||[]){if(s.t==='W')continue;if(!isCoda(s))n.push(0);else if(s.t===T&&n.length)n[n.length-1]++}const tot=n.reduce((a,b)=>a+b,0),k={D:'drop',P:'rp'}[T];return!tot?'':n.length>1&&n.every(x=>x===n[0])?` +${n[0]} ${k} ogni`:` +${tot} ${k}`}
function rtLine(e){const nw=(e.sets||[]).filter(s=>s.t==='W').length,w=(e.sets||[]).filter(s=>setK(s)==='N'),t=exInfo(e.n).t;const reps=w.map(s=>num(s.rep)).filter(Boolean),kg=Math.max(0,...w.map(s=>num(s.kg))),sec=Math.max(0,...w.map(s=>num(s.sec)));
 let l=e.n+' '+Math.max(1,w.length)+'x'+(['du','dp','dd'].includes(t)?(sec||60)+'s':reps.length?(Math.min(...reps)===Math.max(...reps)?reps[0]:Math.min(...reps)+'-'+Math.max(...reps)):'8-12');if(kg&&['pr','cz','dp','pd','ca'].includes(t))l+=' @'+n1(kg).replace(/\./g,'');if(e.rest)l+=' rec'+e.rest;if(e.ss)l+=' ss:'+e.ss;if(nw)l+=' +'+nw+' risc';l+=codaTxt(e,'P')+codaTxt(e,'D');if(REPT.includes(t)){if(e.tempo)l+=' tempo '+e.tempo;else if(e.tut)l+=' tut'}if(e.note)l+=' // '+e.note;return l}
// suggerimento del Trainer (sovraccarico progressivo)
function sugg(n,tg){const I=exInfo(n),t=I.t;const S=exSess(n).filter(s=>!LV||s.wid!==LV.editId);const last=S[S.length-1];const rmin=num(tg?.rmin)||num(C('rmin',8)),rmax=num(tg?.rmax)||num(C('rmax',12));
 if(!last)return tg?.kg?{kg:tg.kg,rep:rmax,txt:`Carico della scheda: ${wfmt(tg.kg)} × ${rmin}–${rmax}`}:null;
 const w=last.sets.filter(s=>setK(s)==='N');if(!w.length)return null;
 if(t==='cl'||t==='ca'){const mr=Math.min(...w.map(s=>num(s.rep)));return{kg:t==='ca'?Math.max(0,Math.max(...w.map(s=>num(s.kg)))-2.5):0,rep:mr+1,txt:t==='ca'?'Riduci l’assistenza di 2,5 kg o fai +1 ripetizione':'Punta a +1 ripetizione per serie'}}
 if(!['pr','cz'].includes(t))return null;
 const top=Math.max(...w.map(s=>num(s.kg)));const at=w.filter(s=>num(s.kg)===top);const inc=I.a==='Manubri'?num(C('incM',2)):LOWER.includes(I.m)?num(C('incI',5)):num(C('incS',2.5));
 const ev=S.slice(-4).map(s=>sBest(s.sets,t).e1);if(ev.length===4&&Math.max(ev[1],ev[2],ev[3])<=ev[0]+1e-9&&top>0){const k=Math.round(top*.9/1.25)*1.25;return{kg:k,rep:rmax,txt:`Stallo da 3 sedute: scarica a ${wfmt(k)} e riparti`,dl:1}}
 if(at.every(s=>num(s.rep)>=rmax))return{kg:top+inc,rep:rmin,txt:`Hai chiuso il range ${rmin}–${rmax}: sali a ${wfmt(top+inc)}`,up:1};
 const mr=Math.min(...at.map(s=>num(s.rep)));return{kg:top,rep:Math.min(rmax,mr+1),txt:`Stesso carico (${wfmt(top)}), punta a ${Math.min(rmax,mr+1)} ripetizioni`}}
// avvio
function mkEx(n,o={}){const I=exInfo(n);const N=Math.max(1,o.sets||3),sets=[];for(let i=0;i<(o.warm||0);i++)sets.push({t:'W'});for(let i=0;i<N;i++){sets.push({t:'N',tg:{rmin:o.rmin||0,rmax:o.rmax||0,kg:o.kg||0,sec:o.sec||0}});for(const[k,T]of[['rp','P'],['drop','D']])if(o[k]&&(o[k][1]||i===N-1))for(let c=0;c<Math.min(10,o[k][0]);c++)sets.push({t:T})}return{n:I.n,...(o.tempo||o.tut?{tut:true}:{}),...(o.tempo?{tempo:o.tempo}:{}),rest:o.rest||num(C('restDef',90)),ss:o.ss||'',note:o.note||'',sets}}
function hvStart(src,kind,after,force){if(LV&&!force){ask('Hai già un allenamento in corso: vuoi sostituirlo?',{ok:'Sostituisci',danger:true}).then(y=>{if(y){hvStart(src,kind,after,1);render()}});return false}
 let nome='Allenamento',ex=[],rt='';
 if(kind==='rt'){const r=items.get(src);nome=r.nome||'Scheda';rt=src;ex=parseRt(r.es).map(e=>mkEx(e.n,e))}
 else if(kind==='rep'){const w=items.get(src);nome=w.nome;rt=w.rt||'';ex=(w.ex||[]).map(e=>({n:e.n,rest:e.rest,ss:e.ss,note:e.note,...(e.tut?{tut:true}:{}),...(e.tempo?{tempo:e.tempo}:{}),sets:e.sets.map(s=>({t:s.t,tg:{kg:s.kg,rmin:s.rep,rmax:s.rep,sec:s.sec}}))}))}
 else{const h=new Date().getHours();nome=h<12?'Allenamento del mattino':h<18?'Allenamento del pomeriggio':'Allenamento serale'}
 LV={nome,ini:Date.now(),data:today(),rt,note:'',ex};lvSave();HV.tab='allena';HV.sum=null;HV.ex=null;wakeOn();after?.();return true}
function hvEdit(id,force){if(LV&&!force){ask('Hai un allenamento in corso: vuoi sostituirlo con la modifica?',{ok:'Sostituisci',danger:true}).then(y=>y&&hvEdit(id,1));return}const w=items.get(id);LV={...JSON.parse(JSON.stringify(w)),editId:id};delete LV.leaf;LV.ex.forEach(e=>e.sets.forEach(s=>{s.ok=true;if(e.tempo&&num(s.tut)===num(s.rep)*tempoS(e.tempo))delete s.tut}));// i secondi calcolati si ricalcolano se cambiano le ripetizioni
 lvSave();HV.tab='allena';HV.sum=null;render()}
// superset: gli esercizi con la stessa lettera si alternano; un gruppo con un solo esercizio non esiste
function ssClean(X){const n={};for(const e of X)if(e.ss)n[e.ss]=(n[e.ss]||0)+1;for(const e of X)if(e.ss&&n[e.ss]<2)e.ss=''}
function ssJoin(a,b){const X=LV.ex,used=new Set(X.map(x=>x.ss)),g=a.ss||b.ss||[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find(c=>!used.has(c))||'Z';a.ss=g;b.ss=g;X.splice(X.indexOf(b),1);let k=X.indexOf(a);while(X[k+1]?.ss===g)k++;X.splice(k+1,0,b);ssClean(X);lvSave()}
async function ssScegli(i){const L0=LV,e=L0.ex[i],al=L0.ex.filter(x=>x!==e&&!(e.ss&&x.ss===e.ss));
 const v=await choose(e.ss?`${e.n} è nel superset ${e.ss}. Che cosa vuoi fare?`:`Con quale esercizio vuoi alternare ${e.n}?`,[...al.map((x,k)=>[String(k),(e.ss?'Aggiungi ':'')+x.n]),['nuovo',e.ss?'Aggiungi un esercizio nuovo':'Un esercizio nuovo'],...(e.ss?[['via','Togli dal superset']]:[])]);
 if(!v||LV!==L0||!L0.ex.includes(e))return;if(v==='via'){e.ss='';ssClean(L0.ex);lvSave()}else if(v==='nuovo'){HV.pick=true;HV.pi=null;HV.ssW=e;HV.q='';HV.mf='';HV.af=''}else ssJoin(e,al[+v]);render()}
// drop set o rest pause: una riga in più dopo l'ultima serie fatta, oppure in fondo se non ne hai ancora fatte
function codaAdd(i,T){const e=LV.ex[i],S=e.sets;let k=S.length-1;for(let j=S.length-1;j>=0;j--)if(S[j].ok&&S[j].t!=='W'){k=j;break}while(S[k+1]&&isCoda(S[k+1]))k++;
 if(k<0)S.push({t:'N'},{t:T});else S.splice(k+1,0,{t:T});if(S[k]?.ok&&RB.end>Date.now()&&RB.n===e.n){if(T==='D')restStop();else restStart(num(C('restRp',15)),e.n)}lvSave()}
// carico proposto: il rest pause tiene quello della serie sopra, il drop set lo abbassa di circa il 20%
function setKg(e,j,t){const s=e.sets[j],p=prevOf(e.n,j,t,e);if(!isCoda(s)){const g=s.t!=='W'?sugg(e.n,s.tg):null;return g?g.kg:p?.kg??s.tg?.kg}
 if(!j)return p?.kg;const u=num(e.sets[j-1].kg)||num(setKg(e,j-1,t));if(s.t==='P'||!u)return u||p?.kg;const pk=num(p?.kg);if(pk&&(t==='ca'?pk>u:pk<u))return pk;
 const st=(u*UW()<15?1:UL()==='lb'?5:2.5)/UW();return Math.round(u*(t==='ca'?1.2:.8)/st)*st}
// ordine degli esercizi
async function exOrdina(){const L0=LV,X=[...L0.ex],r=await ordina('Riordina gli esercizi',X.map(e=>({n:e.n,s:[e.sets.length+' serie',...tecn(e)].join(' · ')})));if(!r||LV!==L0)return;L0.ex=r.map(k=>X[k]);lvSave();render()}
async function rtOrdina(id){const L0=String(items.get(id)?.es||'').split('\n').filter(l=>l.trim()),P=parseRt(L0.join('\n'));const r=await ordina('Riordina gli esercizi della scheda',P.map(e=>({n:e.n,s:e.sets+' serie'+(e.ss?' · Superset '+e.ss:'')})));const x=items.get(id);if(r&&x)put(id,{...x,es:r.map(k=>L0[k]).join('\n')})}
// timer di recupero
const RB={end:0,tot:0,iv:null,n:''};
function restStop(){clearInterval(RB.iv);RB.end=0;if($('hv-rest'))$('hv-rest').hidden=true}
function restStart(sec,n){clearInterval(RB.iv);if(!sec)return;RB.end=Date.now()+sec*1000;RB.tot=sec;RB.n=n;let el=$('hv-rest');if(!el){el=document.createElement('div');el.id='hv-rest';el.innerHTML='<div><span id="hv-rn"></span><b id="hv-rt"></b></div><i><span id="hv-rp"></span></i><div class="row"><button type="button" data-rb="-15">−15 s</button><button type="button" data-rb="15">+15 s</button><button type="button" data-rb="0">Salta</button></div>';document.body.appendChild(el);el.addEventListener('click',e=>{const b=e.target.closest('[data-rb]');if(!b)return;const v=+b.dataset.rb;if(!v){RB.end=0;tick();return}RB.end+=v*1000;RB.tot=Math.max(RB.tot+v,1);tick()})}
 el.hidden=false;const tick=()=>{const l=(RB.end-Date.now())/1000;$('hv-rn').textContent='Recupero · '+RB.n;$('hv-rt').textContent=fmtS(Math.max(0,l));$('hv-rp').style.width=Math.max(0,l/RB.tot*100)+'%';if(l<=0){clearInterval(RB.iv);el.hidden=true;if(RB.end){if(C('suono','Sì')==='Sì')beep();try{navigator.vibrate?.([200,100,200])}catch(e){}toast('Recupero finito: '+RB.n,false)}}};RB.iv=setInterval(tick,250);tick()}
setInterval(()=>{const el=$('hv-dur');if(el&&LV&&!LV.editId)el.textContent=fmtSec((Date.now()-LV.ini)/1000)},1000);
// statistiche dell'allenamento in corso
function lvStats(){let v=0,n=0;for(const e of LV.ex){const t=exInfo(e.n).t;for(const s of e.sets)if(s.ok){n++;v+=svol(s,t)}}return{v,n}}
function lvHead(){const st=lvStats();if($('hv-vol'))$('hv-vol').textContent=n1(st.v*UW())+' '+UL();if($('hv-set'))$('hv-set').textContent=st.n}
function prevOf(n,j,t,ex){const mode=C('prev','Stesso esercizio');let S=exSess(n).filter(s=>s.wid!==LV.editId);if(mode==='Stessa scheda'&&LV.rt){const ids=new Set(of('workout').filter(w=>w.rt===LV.rt).map(w=>w.id));const S2=S.filter(s=>ids.has(s.wid));if(S2.length)S=S2}const last=S[S.length-1];if(!last)return null;const cur=ex||LV.ex.find(e=>e.n===n);const me=cur?.sets[j];const K0=me?setK(me):'N';const k=cur?cur.sets.slice(0,j).filter(x=>setK(x)===K0).length:j;const s=last.sets.filter(x=>setK(x)===K0)[k];return s?{...s,txt:setTx0(s,t)}:null}
function fields(t){return{pr:['kg','rep'],cz:['kg','rep'],ca:['kg','rep'],cl:['rep'],du:['sec'],dp:['kg','sec'],dd:['km','sec'],pd:['kg','km']}[t]||['kg','rep']}
const FL={kg:()=>UL(),rep:()=>'Rip',sec:()=>'Sec',km:()=>'Km',tut:()=>'TUT s'};
function liveView(){const st=lvStats();const ssC=['#7a55e8','#0fa391','#e3971a','#ec4a55','#3157e6'];const ssI={};let ci=0;for(const e of LV.ex)if(e.ss&&!(e.ss in ssI))ssI[e.ss]=ssC[ci++%5];
 const rpeOn=C('rpe','Sì')==='Sì';
 const exH=LV.ex.map((e,i)=>{const I=exInfo(e.n),t=I.t,F=fields(t);const sg=['pr','cz','cl','ca'].includes(t)?sugg(e.n,e.sets.find(s=>s.tg)?.tg):null;const pin=(cfg.hvPin||{})[e.n]||'',tut=e.tut&&REPT.includes(t),F2=tut?[...F,'tut']:F,tp=String(e.tempo||'').split('-');let wn=0;
  const rows=e.sets.map((s,j)=>{const p=prevOf(e.n,j,t,e);const lab=s.t==='N'?++wn:STY[s.t];const ph=k=>{const v=k==='kg'?setKg(e,j,t):k==='tut'?(tempoS(e.tempo)?num(s.rep)*tempoS(e.tempo):p?.tut):k==='rep'?(!isCoda(s)&&s.tg?.rmax?(s.tg.rmin&&s.tg.rmin!==s.tg.rmax?s.tg.rmin+'-'+s.tg.rmax:s.tg.rmax):p?.rep):k==='sec'?(p?.sec||s.tg?.sec):p?.[k];return v===undefined||v===null||v===''||!num(v)&&k!=='rep'?'':k==='kg'?n1(num(v)*UW()):v};
   return`<tr class="${s.ok?'ok':''}"><td><button type="button" class="hv-st t${s.t}" data-hv="stype" data-i="${i}" data-j="${j}" aria-label="${STN[s.t]}: cambia tipo di serie" title="${STN[s.t]}: tocca per cambiare">${lab}</button></td><td><button type="button" class="hv-prev" data-hv="prev" data-i="${i}" data-j="${j}">${p?esc(p.txt):'–'}</button></td>${F2.map(k=>`<td><input class="hv-in" inputmode="decimal" aria-label="${FL[k]()} serie ${j+1}" data-hf="${k}" data-i="${i}" data-j="${j}" value="${has(s[k])&&s[k]!==''?(k==='kg'?n1(num(s[k])*UW()):s[k]):''}" placeholder="${esc(ph(k))}"></td>`).join('')}${rpeOn?`<td><select class="hv-rpe" data-hf="rpe" data-i="${i}" data-j="${j}" aria-label="RPE">${['','6','6.5','7','7.5','8','8.5','9','9.5','10'].map(v=>`<option${String(s.rpe||'')===v?' selected':''}>${v}</option>`).join('')}</select></td>`:''}<td><button type="button" class="hv-ok" data-hv="done" data-i="${i}" data-j="${j}" aria-pressed="${!!s.ok}" aria-label="Serie fatta">✓</button>${s.pr?'<span class="hv-pr" title="Record personale">PR</span>':''}</td><td><button type="button" class="hv-x" data-hv="rmset" data-i="${i}" data-j="${j}" aria-label="Elimina serie">×</button></td></tr>`}).join('');
  return`<div class="hv-ex" style="${e.ss?`--ss:${ssI[e.ss]}`:''}">${e.ss?`<p class="hv-ssl">Superset ${esc(e.ss)}</p>`:''}<div class="hv-exh"><button type="button" class="hv-exn" data-hv="exinfo" data-n="${esc(e.n)}">${esc(e.n)}</button><span class="mutd">${esc(I.m)} · ${esc(I.a)}</span>${LV.ex.length>1?`<button type="button" class="hv-ord" data-hv="ord" aria-label="Riordina gli esercizi" title="Riordina gli esercizi">↕</button>`:''}</div>
  <div class="hv-tools" role="group" aria-label="Tecniche per ${esc(e.n)}"><button type="button" data-hv="ss" data-i="${i}" aria-pressed="${!!e.ss}">Superset</button>${REPT.includes(t)?`<button type="button" data-hv="coda" data-k="D" data-i="${i}">+ Drop set</button><button type="button" data-hv="coda" data-k="P" data-i="${i}">+ Rest pause</button><button type="button" data-hv="tut" data-i="${i}" aria-pressed="${!!tut}">Time under tension</button>`:''}</div>
  ${tut?`<fieldset class="hv-tempo"><legend>Tempo di ogni ripetizione, in secondi</legend>${['Discesa','Fermo giù','Salita','Fermo su'].map((l,k)=>`<label>${l}<select id="hv-tp-${i}-${k}" data-hf="tempo" data-i="${i}" data-k="${k}">${[0,1,2,3,4,5,6,7,8,9,10].map(v=>`<option${num(/^x$/i.test(tp[k])?1:tp[k])===v?' selected':''}>${v}</option>`).join('')}</select></label>`).join('')}<p class="mutd">${tempoS(e.tempo)?`${tempoS(e.tempo)} secondi a ripetizione: il totale della serie si calcola da solo.`:'Lascia 0 se preferisci scrivere a mano i secondi di ogni serie.'}</p></fieldset>`:''}
  <details class="hv-more"><summary>Opzioni</summary><div class="hv-tools"><button type="button" data-hv="up" data-i="${i}">Sposta su</button><button type="button" data-hv="down" data-i="${i}">Sposta giù</button><button type="button" data-hv="repl" data-i="${i}">Sostituisci</button>${['pr','cz'].includes(t)?`<button type="button" data-hv="warm" data-i="${i}">Riscaldamento</button><button type="button" data-hv="plates" data-i="${i}">Dischi</button>`:''}<button type="button" data-hv="rmex" data-i="${i}">Rimuovi</button></div></details>
  ${sg?`<div class="hv-sg${sg.dl?' dl':sg.up?' up':''}"><span><b>Trainer</b> ${esc(sg.txt)}</span><button type="button" class="btn ghost sm" data-hv="apply" data-i="${i}">Applica</button></div>`:''}
  <div class="hv-notes"><input data-hf="pin" data-i="${i}" value="${esc(pin)}" placeholder="Nota fissa (resta per ogni allenamento)" aria-label="Nota fissa"><input data-hf="exnote" data-i="${i}" value="${esc(e.note||'')}" placeholder="Nota di oggi" aria-label="Nota di oggi"><label class="hv-rs">Recupero<select data-hf="rest" data-i="${i}">${[0,30,45,60,75,90,120,150,180,240,300].map(v=>`<option value="${v}"${num(e.rest)===v?' selected':''}>${v?fmtS(v):'No'}</option>`).join('')}</select></label></div>
  <div class="hv-plates" id="hv-pl-${i}"></div>
  <div class="scroll"><table class="hv-t"><thead><tr><th>Serie</th><th>Precedente</th>${F2.map(k=>`<th>${t==='ca'&&k==='kg'?'−'+UL():t==='cz'&&k==='kg'?'+'+UL():FL[k]()}</th>`).join('')}${rpeOn?'<th>RPE</th>':''}<th></th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
  <button type="button" class="btn ghost sm hv-add" data-hv="addset" data-i="${i}">+ Aggiungi serie</button></div>`}).join('');
 const mm=musSets([LV]);
 return`<div class="hv-live"><div class="hv-top"><div class="hv-tt"><input id="hv-name" data-hf="nome" value="${esc(LV.nome)}" aria-label="Nome dell’allenamento"><div class="row"><button type="button" class="btn" data-hv="finish">${LV.editId?'Salva':'Termina'}</button><button type="button" class="btn ghost" data-hv="discard">${LV.editId?'Annulla':'Scarta'}</button></div></div>
 <div class="hv-kp"><div><span>Durata</span><b id="hv-dur">${LV.editId?fmtDur(LV.dur):fmtSec((Date.now()-LV.ini)/1000)}</b></div><div><span>Volume</span><b id="hv-vol">${n1(st.v*UW())} ${UL()}</b></div><div><span>Serie</span><b id="hv-set">${st.n}</b></div></div>
 ${LV.editId?`<div class="two"><label>Data<input type="date" data-hf="data" value="${esc(LV.data)}"></label><label>Durata (minuti)<input inputmode="decimal" data-hf="durm" value="${Math.round(num(LV.dur)/60)}"></label></div>`:''}
 </div>
 <div class="hv-grid"><div><textarea class="hv-wn" data-hf="note" rows="2" placeholder="Note sull’allenamento" aria-label="Note sull’allenamento">${esc(LV.note||'')}</textarea>${LV.ex.length>1?'<button type="button" class="btn ghost sm hv-ordb" data-hv="ord">↕ Riordina gli esercizi</button>':''}${exH||'<div class="empty">Aggiungi il primo esercizio per iniziare.</div>'}<button type="button" class="btn hv-addex" data-hv="pick">+ Aggiungi esercizio</button></div><aside class="box"><h3>Muscoli di questo allenamento</h3>${bodyMap(mm)}${Object.keys(mm).length?bars(Object.entries(mm).sort((a,b)=>b[1]-a[1]).slice(0,6),v=>n1(v)+' serie'):'<p class="mutd">Completa le serie per vedere i muscoli allenati.</p>'}</aside></div>${HV.pick?picker():''}</div>`}
function picker(){return`<div class="hv-pick" role="dialog" aria-label="Scegli un esercizio"><div class="hv-pk"><div class="row" style="justify-content:space-between"><h3>${HV.pi!==null?'Sostituisci esercizio':HV.ssW?'Superset con '+esc(HV.ssW.n):'Aggiungi esercizio'}</h3><button type="button" class="btn ghost sm" data-hv="pickx">Chiudi</button></div><input id="hv-q" data-hf="q" placeholder="Cerca un esercizio" value="${esc(HV.q)}" aria-label="Cerca un esercizio"><div class="two"><select data-hf="mf" aria-label="Muscolo"><option value="">Tutti i muscoli</option>${MUS.map(m=>`<option${HV.mf===m?' selected':''}>${m}</option>`).join('')}</select><select data-hf="af" aria-label="Attrezzo"><option value="">Tutti gli attrezzi</option>${ATT.map(m=>`<option${HV.af===m?' selected':''}>${m}</option>`).join('')}</select></div><div id="hv-plist">${pickList()}</div><p class="mutd">Non lo trovi? <a href="#" data-hv="newex">Crea un esercizio personalizzato</a>.</p></div></div>`}
function pickList(){const q=HV.q.toLowerCase();const cnt={};for(const s of hvSess())cnt[s.n.toLowerCase()]=(cnt[s.n.toLowerCase()]||0)+1;const L2=exAll().filter(x=>(!q||x.n.toLowerCase().includes(q)||x.m.toLowerCase().includes(q))&&(!HV.mf||x.m===HV.mf||x.s.includes(HV.mf))&&(!HV.af||x.a===HV.af)).sort((a,b)=>(cnt[b.n.toLowerCase()]||0)-(cnt[a.n.toLowerCase()]||0)||a.n.localeCompare(b.n));
 return`<ul class="hv-pl">${L2.slice(0,80).map(x=>`<li><button type="button" data-hv="addex" data-n="${esc(x.n)}"><b>${esc(x.n)}</b><span>${esc(x.m)} · ${esc(x.a)}${cnt[x.n.toLowerCase()]?` · fatto ${cnt[x.n.toLowerCase()]} volte`:''}${x.cu?' · personalizzato':''}</span></button></li>`).join('')||'<li class="mutd">Nessun esercizio trovato.</li>'}</ul>`}
// vista principale
const HVT=[['allena','Allenati'],['storico','Storico'],['profilo','Statistiche'],['esercizi','Esercizi'],['trainer','Trainer']];
function hevy(){const nav=`<div class="hv-nav" role="toolbar">${HVT.map(([k,l])=>`<button type="button" data-hv="tab" data-k="${k}" aria-pressed="${HV.tab===k&&!HV.ex}">${l}${k==='allena'&&LV?' <span class="hv-dot">in corso</span>':''}</button>`).join('')}</div>`;
 let b='';if(HV.ex)b=exDetail(HV.ex);else if(HV.sum&&items.get(HV.sum))b=summary({id:HV.sum,...items.get(HV.sum)});else if(HV.tab==='allena')b=LV?liveView():startView();else if(HV.tab==='storico')b=histView();else if(HV.tab==='profilo')b=profView();else if(HV.tab==='esercizi')b=exList();else b=trainerView();
 return`<div class="hevy">${nav}${b}</div>`}
const TEMPL=[['Spinta, tirata, gambe (PPL)','Spinta','Panca piana 4x6-8 rec150\nMilitary press 3x8-10 rec120\nPanca inclinata con manubri 3x8-12 rec90\nAlzate laterali 3x12-15 rec60 ss:A\nPush down con corda 3x10-12 rec60 ss:A'],['Spinta, tirata, gambe (PPL)','Tirata','Stacco da terra 3x5 rec180\nTrazioni 4x6-10 rec120\nRematore con bilanciere 3x8-10 rec90\nFace pull 3x12-15 rec60 ss:A\nCurl con manubri 3x10-12 rec60 ss:A'],['Spinta, tirata, gambe (PPL)','Gambe','Squat 4x6-8 rec180\nStacco rumeno 3x8-10 rec120\nLeg press 3x10-12 rec90\nLeg curl seduto 3x10-12 rec60\nCalf in piedi 4x12-15 rec60'],
 ['Parte alta e parte bassa','Parte alta','Panca piana 4x6-8 rec150\nRematore con bilanciere 4x6-8 rec120\nLento avanti con manubri 3x8-10 rec90\nLat machine 3x10-12 rec90\nCurl con bilanciere EZ 2x10-12 rec60 ss:A\nFrench press 2x10-12 rec60 ss:A'],['Parte alta e parte bassa','Parte bassa','Squat 4x6-8 rec180\nStacco rumeno 3x8-10 rec120\nAffondi con manubri 3x10-12 rec90\nLeg extension 3x12-15 rec60\nCalf seduto 4x12-15 rec60\nPlank 3x60s rec45'],
 ['Total body 3 volte a settimana','Total body A','Squat 3x8-10\nPanca piana 3x8-10\nRematore con manubrio 3x10-12\nAlzate laterali 2x12-15\nPlank 3x45s'],['Total body 3 volte a settimana','Total body B','Stacco da terra 3x5\nMilitary press 3x8-10\nLat machine 3x10-12\nAffondi con manubri 2x10-12\nCrunch ai cavi 3x12-15'],
 ['Forza 5×5','5×5 A','Squat 5x5 rec180\nPanca piana 5x5 rec180\nRematore con bilanciere 5x5 rec150'],['Forza 5×5','5×5 B','Squat 5x5 rec180\nMilitary press 5x5 rec180\nStacco da terra 1x5 rec180'],
 ['A casa a corpo libero','Corpo libero','Piegamenti 4x8-15\nSquat bulgaro 3x10-12\nTrazioni 4x5-10\nPonte glutei 3x15-20\nPlank 3x60s\nBurpees 3x10']];
function startView(){const R=of('routine');const fold={};for(const r of R)(fold[r.cartella||'Le mie schede']=fold[r.cartella||'Le mie schede']||[]).push(r);const nx=trNext();
 return`<div class="hv-start"><div class="hv-hero"><div><h2>Pronto ad allenarti?</h2><p class="mutd">Registra serie, carichi e recuperi mentre ti alleni: WHOLE ricorda i valori precedenti, ti suggerisce il prossimo carico e segna i record.</p></div><button type="button" class="btn" data-hv="empty">Inizia un allenamento vuoto</button></div>
 ${nx?`<div class="box hv-next"><h3>Prossimo allenamento del Trainer</h3><p class="big" style="font-size:24px">${esc(nx.nome)}</p><p class="mutd">${parseRt(nx.es).map(e=>esc(e.n)).join(' · ')}</p><button type="button" class="btn" data-hv="startrt" data-id="${esc(nx.id)}" style="margin-top:10px">Inizia</button></div>`:''}
 <div class="row" style="justify-content:space-between;margin:26px 0 10px"><h2>Schede</h2><div class="row"><button type="button" class="btn ghost sm" data-hv="newrt">Nuova scheda</button><button type="button" class="btn ghost sm" data-hv="tab" data-k="esplora">Esplora schede</button></div></div>
 ${R.length?Object.entries(fold).map(([f,rs])=>`<h3 class="hv-fold">${esc(f)} <span class="mutd">${rs.length}</span></h3><div class="hv-rts">${rs.map(r=>{const P=parseRt(r.es);const last=of('workout').filter(w=>w.rt===r.id).sort((a,b)=>a.data<b.data?1:-1)[0];return`<div class="hv-rt"><h4>${esc(r.nome||'Scheda')}</h4><p class="mutd">${P.map(e=>esc(e.n)).join(', ')||'Nessun esercizio'}</p><p class="mutd">${P.length} esercizi · ${P.reduce((s,e)=>s+e.sets,0)} serie${last?' · ultima volta '+fdate(last.data):''}</p><div class="row"><button type="button" class="btn sm" data-hv="startrt" data-id="${esc(r.id)}">Inizia</button><button type="button" class="btn ghost sm" data-hv="editrt" data-id="${esc(r.id)}">Modifica</button>${P.length>1?`<button type="button" class="btn ghost sm" data-hv="ordrt" data-id="${esc(r.id)}">Riordina</button>`:''}<button type="button" class="btn ghost sm" data-hv="duprt" data-id="${esc(r.id)}">Duplica</button></div></div>`}).join('')}</div>`).join(''):'<div class="empty">Nessuna scheda ancora: creane una, prendila da «Esplora schede» o fattela preparare dal Trainer.</div>'}
 ${HV.explore?explore():''}</div>`}
function explore(){const g={};for(const[p,n,t]of TEMPL)(g[p]=g[p]||[]).push([n,t]);return`<div class="box" style="margin-top:20px"><h3>Esplora schede</h3>${Object.entries(g).map(([p,rs])=>`<div class="hv-exp"><div><b>${esc(p)}</b><p class="mutd">${rs.map(r=>esc(r[0])).join(' · ')}</p></div><button type="button" class="btn ghost sm" data-hv="addtpl" data-p="${esc(p)}">Aggiungi alle mie schede</button></div>`).join('')}</div>`}
function wCard(w){const pr=prsOf(w);const st={v:0,n:0};for(const e of w.ex||[]){const t=exInfo(e.n).t;for(const s of e.sets){st.n++;st.v+=svol(s,t)}}const num0=of('workout').filter(x=>x.data<w.data||x.data===w.data&&(x.ini||0)<=(w.ini||0)).length;
 return`<article class="hv-card"><header><div><h3>${esc(w.nome||'Allenamento')}</h3><p class="mutd">${fdate(w.data)}${w.ini?' · '+new Date(w.ini).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}):''} · allenamento n. ${num0}</p></div><div class="hv-kp sm"><div><span>Durata</span><b>${fmtDur(w.dur)}</b></div><div><span>Volume</span><b>${n1(st.v*UW())} ${UL()}</b></div><div><span>Record</span><b>${pr.length}</b></div></div></header>
 ${w.note?`<p>${esc(w.note)}</p>`:''}<ul class="hv-wl">${(w.ex||[]).map(e=>{const t=exInfo(e.n).t;const ws=e.sets.filter(s=>s.t!=='W');const best=ws.slice().sort((a,b)=>(['pr','cz'].includes(t)?e1(b.kg,b.rep)-e1(a.kg,a.rep):num(b.rep||b.sec||b.km)-num(a.rep||a.sec||a.km)))[0];return`<li><span>${e.sets.length} × ${esc(e.n)}${tecn(e).map(x=>` <span class="tag">${esc(x)}</span>`).join('')}</span><span class="mutd">${best?esc(setTxt(best,t)):''}</span></li>`}).join('')}</ul>
 ${pr.length?`<p class="hv-prl">${pr.map(([n,k,v])=>`<span class="tag">${esc(n)}: ${PRL[k]} ${prVal(k,v)}</span>`).join('')}</p>`:''}
 <div class="row"><button type="button" class="btn ghost sm" data-hv="repeat" data-id="${esc(w.id)}">Ripeti</button><button type="button" class="btn ghost sm" data-hv="edit" data-id="${esc(w.id)}">Modifica</button><button type="button" class="btn ghost sm" data-hv="asrt" data-id="${esc(w.id)}">Salva come scheda</button><button type="button" class="btn ghost sm" data-hv="share" data-id="${esc(w.id)}">Copia riepilogo</button><button type="button" class="btn ghost sm" data-hv="delw" data-id="${esc(w.id)}">Elimina</button></div></article>`}
function histView(){const W=of('workout').sort((a,b)=>a.data<b.data?1:a.data>b.data?-1:(b.ini||0)-(a.ini||0));
 return`<div class="row" style="justify-content:space-between;margin-bottom:14px"><h2>Storico</h2><div class="row"><button type="button" class="btn ghost sm" data-hv="csv">Esporta CSV</button><label class="btn ghost sm" for="hv-imp" style="display:inline-flex;align-items:center">Importa da Hevy o Strong<input id="hv-imp" type="file" accept=".csv,text/csv" hidden></label></div></div><p class="mutd" id="hv-im"></p>
 ${W.length?W.slice(0,HV.more).map(wCard).join('')+(W.length>HV.more?`<button type="button" class="btn ghost" data-hv="more">Mostra altri</button>`:''):'<div class="empty">Ancora nessun allenamento registrato. Inizia dalla scheda «Allenati» o importa lo storico da Hevy o Strong (CSV).</div>'}`}
function summary(w){const pr=prsOf(w);let v=0,n=0,r=0;for(const e of w.ex||[]){const t=exInfo(e.n).t;for(const s of e.sets){n++;v+=svol(s,t);r+=num(s.rep)}}const num0=of('workout').filter(x=>x.data<w.data||x.data===w.data&&(x.ini||0)<=(w.ini||0)).length;const mm=musSets([w]);
 return`<div class="hv-sum"><div class="hv-hero"><div><h2>Ottimo lavoro!</h2><p>È il tuo allenamento n. ${num0}${pr.length?` e hai battuto ${pr.length} record`:''}.</p></div></div>
 <div class="sum"><div class="box"><h3>Durata</h3><p class="big">${fmtDur(w.dur)}</p></div><div class="box"><h3>Volume</h3><p class="big">${n1(v*UW())} <small>${UL()}</small></p></div><div class="box"><h3>Serie</h3><p class="big">${n}</p></div><div class="box"><h3>Ripetizioni</h3><p class="big">${r}</p></div></div>
 <div class="hv-grid"><div>${pr.length?`<div class="box"><h3>Record personali</h3>${pr.map(([e,k,val])=>`<p class="hv-prrow"><span class="hv-pr">PR</span> <b>${esc(e)}</b> · ${PRL[k]}: ${prVal(k,val)}</p>`).join('')}</div>`:''}${wCard(w)}</div><aside class="box"><h3>Muscoli allenati</h3>${bodyMap(mm)}${bars(Object.entries(mm).sort((a,b)=>b[1]-a[1]).slice(0,6),x=>n1(x)+' serie')}</aside></div>
 <div class="row" style="margin-top:16px">${w.rt&&items.get(w.rt)?`<button type="button" class="btn ghost" data-hv="updrt" data-id="${esc(w.id)}">Aggiorna la scheda con questi valori</button>`:''}<button type="button" class="btn" data-hv="sumx">Chiudi</button></div></div>`}
// statistiche
const wkStart=d=>{const x=pd(d);const g=(x.getDay()+6)%7;x.setDate(x.getDate()-g);return ymd(x)};
function streakW(){const W=new Set(of('workout').map(w=>wkStart(w.data)));let s=wkStart(today());if(!W.has(s))s=addD(s,-7);let n=0;while(W.has(s)){n++;s=addD(s,-7)}return n}
function wTot(ws){let v=0,n=0,r=0,d=0;for(const w of ws){d+=num(w.dur);for(const e of w.ex||[]){const t=exInfo(e.n).t;for(const s of e.sets){n++;v+=svol(s,t);r+=num(s.rep)}}}return{v,n,r,d,c:ws.length}}
function profView(){const W=of('workout');if(!W.length&&!of('serie').length)return'<div class="empty">Le statistiche compaiono dopo il primo allenamento.</div>';const T=wTot(W);
 const G={dur:['Durata',x=>x.d/3600,' h'],vol:['Volume',x=>x.v*UW(),' '+UL()],rep:['Ripetizioni',x=>x.r,''],set:['Serie',x=>x.n,''],cnt:['Allenamenti',x=>x.c,'']};const g=G[HV.g];
 const wk=[...Array(12)].map((_,i)=>{const a=addD(wkStart(today()),(i-11)*7);const x=wTot(wIn(a,addD(a,6)));return[g[1](x),`Settimana del ${fdate(a)}: ${n1(g[1](x))}${g[2]}`]});
 const cm=new Date();cm.setDate(1);cm.setMonth(cm.getMonth()+HV.cm);const y=cm.getFullYear(),m=cm.getMonth(),dm=new Date(y,m+1,0).getDate(),off=(new Date(y,m,1).getDay()+6)%7;const days=new Set(W.map(w=>w.data));
 const cal=`<div class="hv-cal">${['L','M','M','G','V','S','D'].map(d=>`<b>${d}</b>`).join('')}${'<i></i>'.repeat(off)}${[...Array(dm)].map((_,i)=>{const d=y+'-'+p2(m+1)+'-'+p2(i+1);return`<span class="${days.has(d)?'on':''}${d===today()?' td':''}">${i+1}</span>`}).join('')}</div>`;
 const a=addD(today(),-HV.hp+1),m1=musSets(wIn(a,today())),m0=musSets(wIn(addD(a,-HV.hp),addD(a,-1)));const mk=[...new Set([...Object.keys(m1),...Object.keys(m0)])].sort((x,z)=>(m1[z]||0)-(m1[x]||0));
 const wk7=musSets(wIn(wkStart(today()),today())),avg4={};for(let i=1;i<=4;i++){const s=addD(wkStart(today()),-7*i);const mm=musSets(wIn(s,addD(s,6)));for(const[k,v]of Object.entries(mm))avg4[k]=(avg4[k]||0)+v/4}
 const zone=v=>v<10?'basso':v<=20?'ottimale':'alto';
 // report mensile
 const rd=new Date();rd.setDate(1);rd.setMonth(rd.getMonth()+HV.rm);const ra=ymd(rd),rb=ymd(new Date(rd.getFullYear(),rd.getMonth()+1,0));const pd0=new Date(rd);pd0.setMonth(pd0.getMonth()-1);const pa=ymd(pd0),pb=ymd(new Date(pd0.getFullYear(),pd0.getMonth()+1,0));
 const RM=wIn(ra,rb),RP=wIn(pa,pb),t1=wTot(RM),t0=wTot(RP);const dlt=(x,z)=>z?` <small class="${x>=z?'pos':'neg'}">${x>=z?'+':'−'}${Math.round(Math.abs(x-z)/z*100)}%</small>`:'';const prM=RM.reduce((s,w)=>s+prsOf(w).length,0);const mmM=musSets(RM);const exC={};for(const w of RM)for(const e of w.ex||[])exC[e.n]=(exC[e.n]||0)+e.sets.length;
 const yr0=wTot(wIn(yr()+'-01-01',yr()+'-12-31'));
 return`<div class="sum"><div class="box"><h3>Allenamenti</h3><p class="big">${T.c}</p></div><div class="box"><h3>Settimane di fila</h3><p class="big">${streakW()}</p><p class="mutd">con almeno un allenamento</p></div><div class="box"><h3>Tempo totale</h3><p class="big">${n1(T.d/3600)} <small>ore</small></p></div><div class="box"><h3>Volume totale</h3><p class="big">${n1(T.v*UW()/1000)} <small>t${UL()==='lb'?' (lb×1000)':''}</small></p></div></div>
 <div class="hv-grid2"><div class="box"><h3>Ultime 12 settimane</h3><div class="chips">${Object.entries(G).map(([k,[l]])=>`<button type="button" data-hv="g" data-k="${k}" aria-pressed="${HV.g===k}">${l}</button>`).join('')}</div>${colsChart(wk,{lab:['12 settimane fa','questa settimana']})}</div>
 <div class="box"><div class="row" style="justify-content:space-between"><h3>${cm.toLocaleDateString('it-IT',{month:'long',year:'numeric'})}</h3><div class="row"><button type="button" class="btn ghost sm" data-hv="cm" data-k="-1" aria-label="Mese precedente">‹</button><button type="button" class="btn ghost sm" data-hv="cm" data-k="1" aria-label="Mese successivo">›</button></div></div>${cal}</div></div>
 <div class="hv-grid2"><div class="box"><div class="row" style="justify-content:space-between"><h3>Distribuzione muscolare</h3><div class="chips" style="margin:0">${[7,30,90].map(d=>`<button type="button" data-hv="hp" data-k="${d}" aria-pressed="${HV.hp===d}">${d} giorni</button>`).join('')}</div></div>${bodyMap(m1)}${mk.length?`<div class="bars">${mk.slice(0,10).map(k=>`<div class="bar"><p><span>${esc(k)}</span><b>${n1(m1[k]||0)} <small class="mutd">prima ${n1(m0[k]||0)}</small></b></p><div><span style="width:${Math.min(100,(m1[k]||0)/Math.max(1,...Object.values(m1))*100)}%"></span></div></div>`).join('')}</div>`:'<p class="mutd">Nessuna serie nel periodo.</p>'}</div>
 <div class="box"><h3>Serie per gruppo muscolare: questa settimana</h3><p class="mutd" style="margin-bottom:10px">Per l’ipertrofia si consigliano circa 10–20 serie a settimana per muscolo. Tra parentesi la media delle 4 settimane precedenti.</p><table class="stack"><thead><tr><th>Muscolo</th><th class="n">Serie</th><th>Zona</th></tr></thead><tbody>${MUS.filter(k=>k!=='Cardio'&&(wk7[k]||avg4[k])).map(k=>`<tr><td>${k}</td><td class="n">${n1(wk7[k]||0)} <span class="mutd">(${n1(avg4[k]||0)})</span></td><td><span class="tag z-${zone(wk7[k]||0)}">${zone(wk7[k]||0)}</span></td></tr>`).join('')||'<tr><td colspan="3" class="mutd">Nessuna serie questa settimana.</td></tr>'}</tbody></table></div></div>
 <div class="box" style="margin-bottom:16px"><div class="row" style="justify-content:space-between"><h3>Report di ${rd.toLocaleDateString('it-IT',{month:'long',year:'numeric'})}</h3><div class="row"><button type="button" class="btn ghost sm" data-hv="rm" data-k="-1" aria-label="Mese precedente">‹</button><button type="button" class="btn ghost sm" data-hv="rm" data-k="1" aria-label="Mese successivo">›</button></div></div>
 <div class="hv-kp"><div><span>Allenamenti</span><b>${t1.c}${dlt(t1.c,t0.c)}</b></div><div><span>Durata</span><b>${fmtDur(t1.d)}${dlt(t1.d,t0.d)}</b></div><div><span>Volume</span><b>${n1(t1.v*UW())} ${UL()}${dlt(t1.v,t0.v)}</b></div><div><span>Serie</span><b>${t1.n}${dlt(t1.n,t0.n)}</b></div><div><span>Record</span><b>${prM}</b></div></div>
 <p class="mutd" style="margin-top:10px">${Object.keys(mmM).length?'Muscoli più allenati: '+Object.entries(mmM).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>`${k} (${n1(v)} serie)`).join(', ')+'. ':''}${Object.keys(exC).length?'Esercizio più fatto: '+Object.entries(exC).sort((a,b)=>b[1]-a[1])[0][0]+'.':''} Le percentuali confrontano con il mese prima.</p>
 <p class="mutd">Anno ${yr()} finora: ${yr0.c} allenamenti, ${fmtDur(yr0.d)}, ${n1(yr0.v*UW())} ${UL()} sollevati, ${yr0.n} serie.</p></div>
 <div class="hv-grid2">${strengthBox()}${achBox()}</div>${measBox()}`}
const SSTD={Squat:[[.75,1.25,1.5,2.25,2.75],[.5,.75,1.25,1.5,2]],'Panca piana':[[.5,.75,1,1.5,2],[.25,.5,.75,1,1.5]],'Stacco da terra':[[1,1.5,2,2.5,3],[.5,1,1.25,1.75,2.5]],'Military press':[[.35,.55,.8,1.05,1.35],[.2,.4,.5,.75,1]]};const SLAB=['Principiante','Novizio','Intermedio','Avanzato','Élite'];
function strengthBox(){const bw=num((of('peso').filter(x=>num(x.kg)).sort((a,b)=>a.data<b.data?1:-1)[0]||{}).kg);const f=C('sesso','Uomo')==='Donna'?1:0;
 const rows=Object.entries(SSTD).map(([n,st])=>{const S=exSess(n);if(!S.length)return'';const b=sBest(S.flatMap(s=>s.sets),'pr').e1;if(!b)return'';const r=bw?b/bw:0;let lv=-1;st[f].forEach((v,i)=>{if(r>=v)lv=i});const nx=st[f][lv+1];return`<tr><td>${n}</td><td class="n">${wfmt(b)}</td><td>${bw?`${n1(r)}× peso · <b>${lv<0?'Sotto principiante':SLAB[lv]}</b>${nx?` <span class="mutd">· prossimo livello a ${wfmt(nx*bw)}</span>`:''}`:'<span class="mutd">aggiungi il peso corporeo</span>'}</td></tr>`}).join('');
 return`<div class="box"><h3>Livello di forza</h3>${rows?`<table class="stack"><thead><tr><th>Esercizio</th><th class="n">1RM stimato</th><th>Livello</th></tr></thead><tbody>${rows}</tbody></table><p class="mutd" style="margin-top:8px">Rapporto tra 1RM stimato e peso corporeo, confrontato con standard indicativi (${f?'donna':'uomo'}; cambialo nelle impostazioni).</p>`:'<p class="mutd">Registra squat, panca piana, stacco da terra o military press per vedere il tuo livello.</p>'}</div>`}
function achBox(){const W=of('workout'),n=W.length,T=wTot(W),st=streakW(),prs=W.reduce((s,w)=>s+prsOf(w).length,0);const A2=[[n>=1,'Primo allenamento'],[n>=10,'10 allenamenti'],[n>=25,'25 allenamenti'],[n>=50,'50 allenamenti'],[n>=100,'100 allenamenti'],[n>=250,'250 allenamenti'],[st>=4,'4 settimane di fila'],[st>=12,'12 settimane di fila'],[st>=26,'Mezzo anno senza saltare una settimana'],[T.v>=10000,'10 tonnellate sollevate'],[T.v>=100000,'100 tonnellate sollevate'],[T.v>=1000000,'1000 tonnellate sollevate'],[prs>=1,'Primo record'],[prs>=25,'25 record'],[prs>=100,'100 record'],[T.d>=360000,'100 ore di allenamento']];
 return`<div class="box"><h3>Traguardi <span class="mutd">${A2.filter(a=>a[0]).length} di ${A2.length}</span></h3><div class="hv-ach">${A2.map(([ok,l])=>`<span class="${ok?'on':''}">${l}</span>`).join('')}</div></div>`}
function measBox(){const P=of('peso').filter(x=>x.data).sort((a,b)=>a.data<b.data?-1:1);if(!P.length)return`<div class="box"><h3>Misure corporee</h3><p class="mutd">Registra peso, circonferenze e foto dei progressi in Alimentazione · Peso e misure.</p><button type="button" class="btn ghost sm" data-hv="meas" style="margin-top:8px">Aggiungi misure</button></div>`;const l=P[P.length-1],f=P[0];
 const K=[['kg','Peso','kg'],['grasso','Massa grassa','%'],['magra','Massa magra','kg'],['collo','Collo','cm'],['spalle','Spalle','cm'],['petto','Petto','cm'],['braccio','Braccio','cm'],['avambraccio','Avambraccio','cm'],['vita','Vita','cm'],['fianchi','Fianchi','cm'],['coscia','Coscia','cm'],['polpaccio','Polpaccio','cm']];
 return`<div class="box"><div class="row" style="justify-content:space-between"><h3>Misure corporee</h3><button type="button" class="btn ghost sm" data-hv="meas">Aggiungi misure</button></div><dl>${K.filter(([k])=>has(l[k])).map(([k,lab,u])=>{const d=has(f[k])&&f!==l?num(l[k])-num(f[k]):null;return`<div><dt>${lab}</dt><dd>${n1(num(l[k]))} ${u}${d!==null?` <small class="mutd">${d>=0?'+':'−'}${n1(Math.abs(d))} dal ${fdate(f.data)}</small>`:''}</dd></div>`}).join('')}</dl>${P.filter(x=>num(x.kg)).length>1?colsChart(P.filter(x=>num(x.kg)).slice(-24).map(x=>[num(x.kg),fdate(x.data)+': '+n1(num(x.kg))+' kg']),{lab:[fdate(P.filter(x=>num(x.kg)).slice(-24)[0].data),fdate(l.data)]}):''}${l.foto?`<p><a href="${esc(l.foto)}" target="_blank" rel="noopener">Ultima foto dei progressi</a></p>`:''}</div>`}
function exList(){const q=HV.q.toLowerCase();const cnt={};for(const s of hvSess())cnt[s.n.toLowerCase()]=(cnt[s.n.toLowerCase()]||0)+1;const L2=exAll().filter(x=>(!q||x.n.toLowerCase().includes(q))&&(!HV.mf||x.m===HV.mf||x.s.includes(HV.mf))&&(!HV.af||x.a===HV.af)).sort((a,b)=>(cnt[b.n.toLowerCase()]||0)-(cnt[a.n.toLowerCase()]||0)||a.n.localeCompare(b.n));
 const extra=[...new Set(hvSess().map(s=>s.n))].filter(n=>!exAll().some(x=>x.n.toLowerCase()===n.toLowerCase())).filter(n=>!q||n.toLowerCase().includes(q));
 return`<div class="row" style="justify-content:space-between;margin-bottom:12px"><h2>Esercizi</h2><button type="button" class="btn ghost sm" data-hv="newex">Crea esercizio personalizzato</button></div><div class="hv-filt"><input data-hf="q2" placeholder="Cerca" value="${esc(HV.q)}" aria-label="Cerca un esercizio"><select data-hf="mf2" aria-label="Muscolo"><option value="">Tutti i muscoli</option>${MUS.map(m=>`<option${HV.mf===m?' selected':''}>${m}</option>`).join('')}</select><select data-hf="af2" aria-label="Attrezzo"><option value="">Tutti gli attrezzi</option>${ATT.map(m=>`<option${HV.af===m?' selected':''}>${m}</option>`).join('')}</select></div>
 <ul class="hv-pl hv-pl2">${[...extra.map(n=>({n,m:'Altro',a:'Altro'})),...L2].map(x=>`<li><button type="button" data-hv="exinfo" data-n="${esc(x.n)}"><b>${esc(x.n)}</b><span>${esc(x.m)} · ${esc(x.a)}${cnt[x.n.toLowerCase()]?` · ${cnt[x.n.toLowerCase()]} sedute`:''}${x.cu?' · personalizzato':''}</span></button></li>`).join('')}</ul>`}
function exDetail(n){const I=exInfo(n),t=I.t;const S=exSess(n);const all=S.flatMap(s=>s.sets);const B=sBest(all,t);const ks=PRK[t]||['kg'];const MET={kg:['Peso massimo',s=>sBest(s.sets,t).kg*UW()],e1:['1RM stimato',s=>sBest(s.sets,t).e1*UW()],sv:['Volume migliore serie',s=>sBest(s.sets,t).sv*UW()],tv:['Volume della seduta',s=>sBest(s.sets,t).tv*UW()],rep:['Ripetizioni massime',s=>sBest(s.sets,t).rep],sec:['Durata massima',s=>sBest(s.sets,t).sec/60],km:['Distanza massima',s=>sBest(s.sets,t).km]};
 const mets=[...ks,...(['pr','cz'].includes(t)?['tv','rep']:[])].filter((v,i,a)=>a.indexOf(v)===i);if(!mets.includes(HV.em))HV.em=mets[0];const M=MET[HV.em];const pts=S.slice(-30);
 const recs=['pr','cz'].includes(t)?[...Array(12)].map((_,i)=>{const r=i+1;const c=all.filter(s=>s.t!=='W'&&num(s.rep)>=r&&num(s.kg));if(!c.length)return'';const b=c.reduce((x,z)=>num(z.kg)>num(x.kg)?z:x);const ses=S.find(s=>s.sets.includes(b));return`<tr><td>${r}</td><td class="n">${wfmt(num(b.kg))}</td><td>${ses?fdate(ses.data):''}</td></tr>`}).join(''):'';
 const pin=(cfg.hvPin||{})[n]||'';
 return`<div class="hv-det"><button type="button" class="btn ghost sm" data-hv="exback">‹ Indietro</button><h2 style="margin-top:12px">${esc(n)}</h2><p class="mutd">Muscolo principale: ${esc(I.m)}${I.s.length?' · secondari: '+I.s.map(esc).join(', '):''} · ${esc(I.a)} · ${ETIPI[t]}${I.video?` · <a href="${esc(I.video)}" target="_blank" rel="noopener">video</a>`:''}</p>${pin?`<p class="tag">Nota fissa: ${esc(pin)}</p>`:''}${I.note?`<p>${esc(I.note)}</p>`:''}
 ${S.length?`<div class="sum">${ks.map(k=>`<div class="box"><h3>${PRL[k]}</h3><p class="big">${prVal(k,B[k])}</p></div>`).join('')}<div class="box"><h3>Sedute</h3><p class="big">${S.length}</p><p class="mutd">dal ${fdate(S[0].data)}</p></div></div>
 <div class="hv-grid2"><div class="box"><h3>Andamento</h3><div class="chips">${mets.map(k=>`<button type="button" data-hv="em" data-k="${k}" aria-pressed="${HV.em===k}">${MET[k][0]}</button>`).join('')}</div>${colsChart(pts.map(s=>[M[1](s),fdate(s.data)+': '+n1(M[1](s))]),{lab:[fdate(pts[0].data),fdate(pts[pts.length-1].data)]})}</div>
 ${recs?`<div class="box"><h3>Record per ripetizioni</h3><p class="mutd" style="margin-bottom:8px">Il carico più alto sollevato per almeno quel numero di ripetizioni.</p><table><thead><tr><th>Rip</th><th class="n">Carico</th><th>Data</th></tr></thead><tbody>${recs}</tbody></table></div>`:''}</div>
 ${['pr','cz'].includes(t)&&B.e1?`<div class="box" style="margin-bottom:16px"><h3>Calcolatore del massimale</h3><p class="mutd">Dal tuo 1RM stimato (${C('f1rm','Epley')}): ${wfmt(B.e1)}</p><div class="hv-pct">${[100,95,90,85,80,75,70,65,60,55,50].map(p=>`<span><b>${p}%</b>${wfmt(Math.round(B.e1*p/100/1.25)*1.25)}<small>${p===100?1:Math.max(1,Math.round(30*(100/p-1)))} rip</small></span>`).join('')}</div></div>`:''}
 <div class="box"><h3>Storico</h3>${S.slice().reverse().slice(0,30).map(s=>{const w=items.get(s.wid);return`<div class="hv-hrow"><p><b>${fdate(s.data)}</b> <span class="mutd">${w?esc(w.nome||''):''}</span></p><p>${s.sets.map(x=>`<span class="tag">${x.t!=='N'?STY[x.t]+' ':''}${esc(setTxt(x,t))}${x.rpe?' @'+x.rpe:''}</span>`).join('')}</p></div>`}).join('')}</div>`:'<div class="empty">Non hai ancora fatto questo esercizio.</div>'}</div>`}
// Trainer
function trNext(){const R=of('routine').filter(r=>r.cartella==='Trainer').sort((a,b)=>(a.ord||0)-(b.ord||0));if(!R.length)return null;const last=of('workout').filter(w=>R.some(r=>r.id===w.rt)).sort((a,b)=>a.data<b.data?1:a.data>b.data?-1:(b.ini||0)-(a.ini||0))[0];if(!last)return R[0];const i=R.findIndex(r=>r.id===last.rt);return R[(i+1)%R.length]}
const TRX={
 full:{Palestra:[['Squat','Panca piana','Rematore con bilanciere','Alzate laterali','Plank'],['Stacco da terra','Military press','Lat machine','Affondi con manubri','Curl con manubri'],['Leg press','Panca inclinata con manubri','Pulley basso','Stacco rumeno','Push down con corda']],Manubri:[['Goblet squat','Panca piana con manubri','Rematore con manubrio','Alzate laterali','Plank'],['Stacco a gambe tese con manubri','Lento avanti con manubri','Affondi con manubri','Curl con manubri','Kickback']],Corpo:[['Pistol squat','Piegamenti','Trazioni','Ponte glutei','Plank'],['Squat bulgaro','Dip alle parallele','Chin-up','Nordic curl','Hollow hold']]},
 ul:{Palestra:[['Panca piana','Rematore con bilanciere','Military press','Lat machine','Curl con bilanciere EZ','French press'],['Squat','Stacco rumeno','Leg press','Leg curl seduto','Calf in piedi','Crunch ai cavi']],Manubri:[['Panca piana con manubri','Rematore con manubrio','Lento avanti con manubri','Curl a martello','Estensioni sopra la testa con manubrio'],['Goblet squat','Stacco a gambe tese con manubri','Squat bulgaro','Step up','Plank']],Corpo:[['Piegamenti','Trazioni','Dip alle parallele','Chin-up'],['Pistol squat','Squat bulgaro','Nordic curl','Ponte glutei','Leg raise a terra']]},
 ppl:{Palestra:[['Panca piana','Military press','Panca inclinata con manubri','Alzate laterali','Push down con corda'],['Stacco da terra','Trazioni','Rematore con bilanciere','Face pull','Curl con manubri'],['Squat','Stacco rumeno','Leg press','Leg curl seduto','Calf in piedi']],Manubri:[['Panca piana con manubri','Lento avanti con manubri','Alzate laterali','Kickback'],['Rematore con manubrio','Alzate posteriori','Curl a martello','Curl concentrato'],['Goblet squat','Stacco a gambe tese con manubri','Squat bulgaro','Step up']],Corpo:[['Piegamenti','Dip alle parallele','Pistol squat'],['Trazioni','Chin-up','Hyperextension'],['Squat bulgaro','Nordic curl','Ponte glutei']]}};
function trGen(o){const eq={'Palestra completa':'Palestra','Manubri e panca':'Manubri','Corpo libero':'Corpo'}[o.eq]||'Palestra';const d=+o.days;const split=d<=3?'full':d===4?'ul':'ppl';const base=TRX[split][eq];const rr={Forza:[4,6,180,4],Ipertrofia:[8,12,90,3],'Forma generale':[10,15,60,3]}[o.goal];const lv={Principiante:-1,Intermedio:0,Avanzato:1}[o.lvl];const per=Math.max(3,Math.min(6,Math.round(+o.min/12)));
 const names={full:['Total body A','Total body B','Total body C'],ul:['Parte alta','Parte bassa'],ppl:['Spinta','Tirata','Gambe']}[split];const out=[];
 for(let i=0;i<d;i++){const k=i%base.length;const ex=base[k].slice(0,per);const nm=names[k]+(d>base.length?' '+(Math.floor(i/base.length)+1):'');
  out.push({nome:nm,es:ex.map((n,j)=>{const t=exInfo(n).t;const sets=Math.max(2,rr[3]+lv+(j===0?1:0));const comp=j<2&&t==='pr';return n+' '+sets+'x'+(t==='du'?'45s':t==='cl'?(rr[0]+2)+'-'+(rr[1]+4):comp?rr[0]+'-'+rr[1]:Math.max(rr[0],8)+'-'+Math.max(rr[1],12))+' rec'+(comp?rr[2]:Math.min(rr[2],90))+(j===0&&t==='pr'?' +2 risc':'')}).join('\n'),ord:i})}
 return out}
function trainerView(){const R=of('routine').filter(r=>r.cartella==='Trainer');const nx=trNext();const tc=cfg.trainer||{};const W=of('workout').filter(w=>R.some(r=>r.id===w.rt));const wkW=W.filter(w=>w.data>=wkStart(today())).length;
 const prog=R.flatMap(r=>parseRt(r.es)).map(e=>e.n).filter((v,i,a)=>a.indexOf(v)===i).map(n=>{const S=exSess(n).filter(s=>!tc.dal||s.data>=tc.dal);if(!S.length)return'';const t=exInfo(n).t;const a=sBest(S[0].sets,t),b=sBest(S[S.length-1].sets,t);const k=['pr','cz'].includes(t)?'e1':PRK[t][0];const sg=sugg(n,parseRt(R.map(r=>r.es).join('\n')).find(e=>e.n===n));return`<tr><td>${esc(n)}</td><td class="n">${prVal(k,a[k])} → <b>${prVal(k,b[k])}</b></td><td>${sg?esc(sg.txt):''}</td></tr>`}).join('');
 return`<div class="hv-grid2"><form class="hv-trf" id="hv-trf"><h3>${R.length?'Rigenera il programma':'Crea il tuo programma'}</h3><p class="mutd" style="margin:0">Il Trainer prepara le schede in base a obiettivo, giorni e attrezzatura, poi a ogni allenamento suggerisce il carico: quando chiudi il range di ripetizioni in tutte le serie sale di peso, se ristagni per tre sedute propone uno scarico.</p>
 <label>Obiettivo<select name="goal">${['Ipertrofia','Forza','Forma generale'].map(x=>`<option${tc.goal===x?' selected':''}>${x}</option>`).join('')}</select></label><div class="two"><label>Giorni a settimana<select name="days">${[2,3,4,5,6].map(x=>`<option${+tc.days===x||!tc.days&&x===3?' selected':''}>${x}</option>`).join('')}</select></label><label>Minuti per allenamento<select name="min">${[30,45,60,75,90].map(x=>`<option${+tc.min===x||!tc.min&&x===60?' selected':''}>${x}</option>`).join('')}</select></label></div>
 <div class="two"><label>Attrezzatura<select name="eq">${['Palestra completa','Manubri e panca','Corpo libero'].map(x=>`<option${tc.eq===x?' selected':''}>${x}</option>`).join('')}</select></label><label>Livello<select name="lvl">${['Principiante','Intermedio','Avanzato'].map(x=>`<option${(tc.lvl||'Intermedio')===x?' selected':''}>${x}</option>`).join('')}</select></label></div><button class="btn" type="submit">${R.length?'Rigenera le schede del Trainer':'Crea il programma'}</button>${PRIVN}</form>
 <div class="box"><h3>Rapporto del Trainer</h3>${R.length?`<div class="hv-kp"><div><span>Questa settimana</span><b>${wkW} di ${tc.days||R.length}</b></div><div><span>Allenamenti del programma</span><b>${W.length}</b></div><div><span>Record nel programma</span><b>${W.reduce((s,w)=>s+prsOf(w).length,0)}</b></div></div>${nx?`<p style="margin-top:12px">Prossimo: <b>${esc(nx.nome)}</b></p><button type="button" class="btn" data-hv="startrt" data-id="${esc(nx.id)}">Inizia ${esc(nx.nome)}</button>`:''}`:'<p class="mutd">Crea un programma per ricevere il rapporto settimanale e i suggerimenti di carico.</p>'}</div></div>
 ${prog?`<div class="box"><h3>Progressi da inizio programma</h3><table class="stack"><thead><tr><th>Esercizio</th><th class="n">Primo → ultimo</th><th>Prossimo passo</th></tr></thead><tbody>${prog}</tbody></table></div>`:''}`}
// CSV
function csvParse(txt){const d=(txt.split('\n')[0].match(/;/g)||[]).length>(txt.split('\n')[0].match(/,/g)||[]).length?';':',';const rows=[];let r=[],f='',q=false;for(let i=0;i<txt.length;i++){const c=txt[i];if(q){if(c==='"'){if(txt[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===d){r.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&txt[i+1]==='\n')i++;r.push(f);rows.push(r);r=[];f=''}else f+=c}if(f||r.length){r.push(f);rows.push(r)}return rows.filter(x=>x.some(v=>v.trim()))}
const MON={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11,gen:0,mag:4,giu:5,lug:6,ago:7,set:8,ott:9,dic:11};
function pdt(s){s=String(s||'').trim();let m=s.match(/^(\d{1,2})\s+([A-Za-z]{3})\w*\s+(\d{4}),?\s+(\d{1,2}):(\d{2})/);if(m&&MON[m[2].toLowerCase()]!==undefined)return new Date(+m[3],MON[m[2].toLowerCase()],+m[1],+m[4],+m[5]);m=s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);if(m)return new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5]);const t=Date.parse(s);return isNaN(t)?null:new Date(t)}
const EN={'bench press':'Panca piana','incline bench press':'Panca inclinata','decline bench press':'Panca declinata','squat':'Squat','front squat':'Front squat','deadlift':'Stacco da terra','romanian deadlift':'Stacco rumeno','sumo deadlift':'Stacco sumo','overhead press':'Military press','shoulder press':'Lento avanti con manubri','pull up':'Trazioni','chin up':'Chin-up','lat pulldown':'Lat machine','bent over row':'Rematore con bilanciere','seated cable row':'Pulley basso','dumbbell row':'Rematore con manubrio','bicep curl':'Curl con manubri','hammer curl':'Curl a martello','preacher curl':'Curl su panca Scott','triceps pushdown':'Push down ai cavi','triceps rope pushdown':'Push down con corda','skullcrusher':'French press','lateral raise':'Alzate laterali','face pull':'Face pull','leg press':'Leg press','leg extension':'Leg extension','lying leg curl':'Leg curl sdraiato','seated leg curl':'Leg curl seduto','hip thrust':'Hip thrust','lunge':'Affondi con manubri','bulgarian split squat':'Squat bulgaro','standing calf raise':'Calf in piedi','seated calf raise':'Calf seduto','plank':'Plank','push up':'Piegamenti','chest dip':'Dip alle parallele','triceps dip':'Dip alle parallele','chest fly':'Croci con manubri','cable fly crossovers':'Croci ai cavi','crunch':'Crunch','shrug':'Scrollate con bilanciere','running':'Corsa','treadmill':'Tapis roulant','cycling':'Bici','rowing machine':'Vogatore','goblet squat':'Goblet squat','hack squat':'Hack squat','arnold press':'Arnold press','kettlebell swing':'Swing con kettlebell','good morning':'Good morning','hanging leg raise':'Leg raise alla sbarra'};
function enName(n){const m=String(n).match(/^(.*?)\s*\((.*?)\)\s*$/);const base=(m?m[1]:n).trim().toLowerCase(),eq=(m?m[2]:'').toLowerCase();const it=EN[base];if(!it)return n;if(eq.includes('dumbbell')&&base==='bench press')return'Panca piana con manubri';if(eq.includes('dumbbell')&&base==='incline bench press')return'Panca inclinata con manubri';if(eq.includes('smith'))return it.includes('Squat')?'Squat al multipower':it.includes('Panca')?'Panca al multipower':it;if(eq.includes('weighted')&&it==='Trazioni')return'Trazioni zavorrate';if(eq.includes('assisted')&&it==='Trazioni')return'Trazioni assistite';if(eq.includes('cable')&&base==='bicep curl')return'Curl ai cavi';if(eq.includes('barbell')&&base==='bicep curl')return'Curl con bilanciere';if(eq.includes('dumbbell')&&base==='shrug')return'Scrollate con manubri';return it}
function hvImport(txt){const R2=csvParse(txt);if(R2.length<2)return'File vuoto.';const H=R2[0].map(h=>h.trim().toLowerCase());const ix=k=>H.indexOf(k);const hevyF=ix('exercise_title')>=0,strong=ix('exercise name')>=0;if(!hevyF&&!strong)return'Formato non riconosciuto: serve un CSV esportato da Hevy o da Strong.';
 const W={};for(const r of R2.slice(1)){const g=k=>(r[ix(k)]||'').trim();let key,nome,ini,fin,ex,st,o;
  if(hevyF){nome=g('title');ini=pdt(g('start_time'));fin=pdt(g('end_time'));ex=g('exercise_title');st={normal:'N',warmup:'W',dropset:'D',failure:'F',restpause:'P'}[g('set_type')]||'N';o={kg:num(g('weight_kg'))||num(g('weight_lbs'))/2.20462,rep:num(g('reps')),km:num(g('distance_km'))||num(g('distance_miles'))*1.609,sec:num(g('duration_seconds')),tut:num(g('time_under_tension')),rpe:g('rpe')};key=g('start_time')+'|'+nome}
  else{nome=g('workout name');ini=pdt(g('date'));const du=g('duration');const dm=(+(du.match(/(\d+)\s*h/)||[])[1]||0)*60+(+(du.match(/(\d+)\s*m/)||[])[1]||0);fin=ini&&dm?new Date(ini.getTime()+dm*60000):null;ex=g('exercise name');const so=g('set order');st=so==='W'?'W':so==='D'?'D':so==='F'?'F':'N';o={kg:num(g('weight')),rep:num(g('reps')),km:num(g('distance')),sec:num(g('seconds')),rpe:g('rpe')};key=g('date')+'|'+nome}
  if(!ini||!ex)continue;ex=enName(ex);const w=W[key]=W[key]||{leaf:'workout',nome:nome||'Allenamento',data:ymd(ini),ini:ini.getTime(),dur:fin?Math.max(0,(fin-ini)/1000):0,note:hevyF?g('description'):g('workout notes'),ex:[],imp:1};let e=w.ex[w.ex.length-1];if(!e||e.n!==ex){e={n:ex,rest:0,ss:hevyF&&g('superset_id')?String.fromCharCode(65+(+g('superset_id')%26)):'',note:hevyF?g('exercise_notes'):'',...(hevyF&&g('tempo')?{tempo:g('tempo'),tut:true}:{}),sets:[]};w.ex.push(e)}const s={t:st,ok:true};for(const k of['kg','rep','km','sec','tut'])if(o[k])s[k]=Math.round(o[k]*100)/100;if(s.tut)e.tut=true;if(o.rpe)s.rpe=o.rpe;e.sets.push(s)}
 const have=new Set(of('workout').map(w=>w.data+'|'+w.nome+'|'+Math.round((w.ini||0)/60000)));let n=0,sk=0;for(const w of Object.values(W)){if(have.has(w.data+'|'+w.nome+'|'+Math.round(w.ini/60000))){sk++;continue}const id=uid();put(id,{...w,ts:Date.now()},1);put('al-'+id,{leaf:'allenamento',data:w.data,tipo:'Pesi',att:w.nome,min:Math.round(w.dur/60),src:id,ts:Date.now()},1);n++}render();return`Importati ${n} allenamenti${sk?`, ${sk} già presenti saltati`:''}.`}
function hvCsv(){const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';const f=t=>{const d=new Date(t);return ymd(d)+' '+p2(d.getHours())+':'+p2(d.getMinutes())};const L3=[['title','start_time','end_time','description','exercise_title','superset_id','exercise_notes','set_index','set_type','weight_kg','reps','distance_km','duration_seconds','rpe','tempo','time_under_tension'].join(',')];
 for(const w of of('workout').sort((a,b)=>a.data<b.data?-1:1)){const ini=w.ini||pd(w.data).getTime();for(const e of w.ex||[])e.sets.forEach((s,i)=>L3.push([w.nome,f(ini),f(ini+num(w.dur)*1000),w.note||'',e.n,e.ss?e.ss.charCodeAt(0)-65:'',e.note||'',i,{N:'normal',W:'warmup',D:'dropset',F:'failure',P:'restpause'}[s.t],s.kg??'',s.rep??'',s.km??'',s.sec??'',s.rpe??'',e.tempo||'',s.tut??''].map(q).join(',')))}return L3.join('\n')}
function shareTxt(w){const pr=prsOf(w);let v=0;for(const e of w.ex||[]){const t=exInfo(e.n).t;for(const s of e.sets)v+=svol(s,t)}return`${w.nome} · ${fdate(w.data)}\nDurata ${fmtDur(w.dur)} · Volume ${n1(v*UW())} ${UL()}${pr.length?` · ${pr.length} record`:''}\n\n`+(w.ex||[]).map(e=>{const t=exInfo(e.n).t;return e.n+(tecn(e).length?' ('+tecn(e).join(', ')+')':'')+'\n'+e.sets.map((s,i)=>`  ${s.t==='N'?'Serie '+(i+1):STN[s.t]}: ${setTxt(s,t)}${s.rpe?' @ RPE '+s.rpe:''}`).join('\n')}).join('\n\n')+(w.note?'\n\n'+w.note:'')+'\n\nRegistrato con WHOLE'}
const copyTxt=t=>copyText(t);
// azioni
function hvFinish(){const L0=LV;const ex=L0.ex.map(e=>({e,tu:e.tut&&REPT.includes(exInfo(e.n).t)})).map(({e,tu})=>({n:e.n,rest:e.rest,ss:e.ss,note:e.note,...(tu?{tut:true}:{}),...(tu&&tempoS(e.tempo)?{tempo:e.tempo}:{}),sets:e.sets.filter(s=>s.ok).map(({tg,pr,...s})=>{if(tu)s.tut=tutDi(e,s)||'';else delete s.tut;for(const k of['kg','rep','sec','km','tut'])if(has(s[k])&&s[k]!=='')s[k]=num(s[k]);else delete s[k];return s})})).filter(e=>e.sets.length);
 ssClean(ex);if(!ex.length){toast('Segna come fatta almeno una serie (✓) prima di terminare',false);return}
 const id=L0.editId||uid();const dur=L0.editId?num(L0.dur):Math.round((Date.now()-L0.ini)/1000);const o={leaf:'workout',nome:L0.nome||'Allenamento',data:L0.data||today(),ini:L0.ini,dur,note:L0.note||'',rt:L0.rt||'',ex,ts:items.get(id)?.ts||Date.now()};
 put(id,o,1);put('al-'+id,{leaf:'allenamento',data:o.data,tipo:'Pesi',att:o.nome,min:Math.round(dur/60),src:id,ts:items.get('al-'+id)?.ts||Date.now()},1);LV=null;KV.removeItem('whole-live');try{WL?.release()}catch(e){}restStop();HV.sum=id;render()}
function fillSet(e,s,j){const t=exInfo(e.n).t;const p=prevOf(e.n,j,t,e);const sg=setK(s)==='N'?sugg(e.n,s.tg):null;if(e.tut&&!tempoS(e.tempo)&&!has(s.tut)&&num(p?.tut))s.tut=num(p.tut);for(const k of fields(t))if(!has(s[k])||s[k]===''){const v=k==='kg'?setKg(e,j,t):k==='rep'?(isCoda(s)?p?.rep:s.tg?.rmax||p?.rep||sg?.rep):k==='sec'?(p?.sec||s.tg?.sec):p?.[k];if(has(v)&&v!=='')s[k]=v}}
function liveDone(i,j){const e=LV.ex[i],s=e.sets[j];s.ok=!s.ok;if(s.ok){fillSet(e,s,j);const t=exInfo(e.n).t;const prev=exSess(e.n,LV.editId);if(prev.length&&s.t!=='W'){const pb=sBest(prev.flatMap(x=>x.sets),t),cb=sBest([s],t);s.pr=(PRK[t]||[]).some(k=>cb[k]>pb[k]+1e-9)}
  let rest=num(e.rest);const nx=e.sets[j+1];// prima si finisce la serie (drop set subito, rest pause con una pausa breve), poi tocca all'altro esercizio del superset
  if(nx&&isCoda(nx)&&!nx.ok)rest=nx.t==='D'?0:num(C('restRp',15));else if(e.ss){const grp=LV.ex.map((x,k)=>[x,k]).filter(([x])=>x.ss===e.ss);const lastI=grp[grp.length-1][1];if(i!==lastI)rest=0}if(!LV.editId){if(rest)restStart(rest,e.n);else restStop()}}else s.pr=false;lvSave();hvRe()}
function warmSets(i){const e=LV.ex[i];const w=e.sets.filter(s=>s.t!=='W');const top=Math.max(0,...w.map(s=>num(s.kg)||num(s.tg?.kg)),sugg(e.n,w[0]?.tg)?.kg||0);if(!top){toast('Inserisci prima il carico di lavoro',false);return}const bar=num(C('bil',20));const sc=[[.4,10],[.6,5],[.8,3],[.9,1]];const W2=sc.map(([p,r])=>({t:'W',kg:Math.max(bar,Math.round(top*p/2.5)*2.5),rep:r})).filter((s,k,a)=>!k||s.kg>a[k-1].kg);e.sets=[...W2,...e.sets.filter(s=>s.t!=='W')];lvSave();hvRe();toast(`Aggiunte ${W2.length} serie di riscaldamento verso ${wfmt(top)}`,false)}
function platesFor(i){const e=LV.ex[i];const kgs=[...new Set(e.sets.map(s=>num(s.kg)||num(s.tg?.kg)).filter(Boolean))];const el=$('hv-pl-'+i);if(!el)return;el.innerHTML=kgs.length?kgs.map(k=>{const p=plates(k);return`<p><b>${wfmt(k)}</b>: ${p?p.out.length?'per lato '+p.out.map(n2).join(' + '):'solo bilanciere':'meno del bilanciere'}${p&&p.rest>0.01?` <span class="mutd">(mancano ${n1(p.rest*2)} kg)</span>`:''}</p>`}).join(''):'<p class="mutd">Inserisci un carico per calcolare i dischi.</p>'}
$('v-area').addEventListener('click',e=>{const b=e.target.closest('[data-hv]');if(!b)return;e.preventDefault();const a=b.dataset.hv,i=+b.dataset.i,j=+b.dataset.j,id=b.dataset.id;
 const A3={tab:()=>{if(b.dataset.k==='esplora'){HV.explore=!HV.explore;HV.tab='allena'}else{HV.tab=b.dataset.k;HV.ex=null;HV.sum=null;HV.q='';HV.mf='';HV.af=''}},empty:()=>{hvStart(null)},startrt:()=>{hvStart(id,'rt')},repeat:()=>{hvStart(id,'rep')},edit:()=>{hvEdit(id)},
  newrt:()=>{go('routine');return 1},editrt:()=>{state.edit=id;go('routine');return 1},duprt:()=>{const r=items.get(id);put(uid(),{...r,nome:(r.nome||'')+' (copia)',ts:Date.now()},1)},
  addtpl:()=>{const p=b.dataset.p;TEMPL.filter(t=>t[0]===p).forEach(([f,n,t],k)=>put(uid(),{leaf:'routine',nome:n,es:t,cartella:f,ts:Date.now()+k},1));toast('Schede aggiunte in «'+p+'»',false)},
  stype:()=>{const s=LV.ex[i].sets[j];choose('Che tipo di serie è?',Object.entries(STN).map(([k,l])=>[k,l,s.t===k?'':'ghost']),{}).then(v=>{if(v&&LV){s.t=v;lvSave();hvRe()}});return 1},
  coda:()=>{codaAdd(i,b.dataset.k)},tut:()=>{const x=LV.ex[i];x.tut=!x.tut;lvSave()},ord:()=>{exOrdina();return 1},ordrt:()=>{rtOrdina(id);return 1},prev:()=>{const e2=LV.ex[i],s=e2.sets[j];const p=prevOf(e2.n,j,exInfo(e2.n).t,e2);if(p)for(const k of fields(exInfo(e2.n).t))if(has(p[k]))s[k]=p[k];lvSave()},
  done:()=>{liveDone(i,j);return 1},rmset:()=>{LV.ex[i].sets.splice(j,1);lvSave()},addset:()=>{const e2=LV.ex[i];const l=e2.sets.filter(s=>setK(s)==='N').pop()||e2.sets[e2.sets.length-1];e2.sets.push({t:'N',tg:l?.tg?{...l.tg}:undefined,kg:l?.kg,rep:undefined});lvSave()},
  up:()=>{if(i>0){[LV.ex[i-1],LV.ex[i]]=[LV.ex[i],LV.ex[i-1]];lvSave()}},down:()=>{if(i<LV.ex.length-1){[LV.ex[i+1],LV.ex[i]]=[LV.ex[i],LV.ex[i+1]];lvSave()}},
  ss:()=>{ssScegli(i);return 1},
  repl:()=>{HV.pick=true;HV.pi=i;HV.ssW=null},rmex:()=>{const ex=LV.ex[i];ask('Rimuovere '+ex.n+'?',{ok:'Rimuovi',danger:true}).then(y=>{if(y&&LV){const k=LV.ex.indexOf(ex);if(k>=0){LV.ex.splice(k,1);ssClean(LV.ex);lvSave();render()}}});return 1},warm:()=>{warmSets(i);return 1},plates:()=>{platesFor(i);return 1},
  apply:()=>{const e2=LV.ex[i];const sg=sugg(e2.n,e2.sets.find(s=>s.tg)?.tg);if(sg)e2.sets.forEach(s=>{if(setK(s)==='N'&&!s.ok){s.kg=sg.kg;if(sg.rep)s.rep=sg.rep}});lvSave()},
  pick:()=>{HV.pick=true;HV.pi=null;HV.ssW=null;HV.q='';HV.mf='';HV.af=''},pickx:()=>{HV.pick=false},addex:()=>{const n=b.dataset.n;if(HV.pi!==null){const old=LV.ex[HV.pi];LV.ex[HV.pi]={...mkEx(n),sets:old.sets.map(s=>({t:s.t,tg:s.tg})),rest:old.rest,ss:old.ss}}else{const x=mkEx(n);LV.ex.push(x);if(HV.ssW&&LV.ex.includes(HV.ssW))ssJoin(HV.ssW,x)}HV.ssW=null;HV.pick=false;lvSave()},
  newex:()=>{go('esercizi');return 1},exinfo:()=>{HV.ex=b.dataset.n;HV.pick=false;window.scrollTo(0,0)},exback:()=>{HV.ex=null},em:()=>{HV.em=b.dataset.k},g:()=>{HV.g=b.dataset.k},cm:()=>{HV.cm+=+b.dataset.k},rm:()=>{HV.rm+=+b.dataset.k},hp:()=>{HV.hp=+b.dataset.k},more:()=>{HV.more+=20},meas:()=>{go('peso');return 1},
  finish:()=>{if(LV.ex.some(e=>e.sets.some(s=>!s.ok))&&LV.ex.some(e=>e.sets.some(s=>s.ok))){ask('Alcune serie non sono segnate come fatte e non verranno salvate. Terminare?',{ok:'Termina'}).then(y=>y&&LV&&hvFinish());return 1}hvFinish();return 1},
  discard:()=>{const go2=()=>{LV=null;KV.removeItem('whole-live');restStop();try{WL?.release()}catch(x){}};if(LV.editId){go2();return}ask('Scartare questo allenamento? Le serie registrate andranno perse.',{ok:'Scarta',danger:true}).then(y=>{if(y){go2();render()}});return 1},
  delw:()=>{ask('Eliminare questo allenamento?',{ok:'Elimina',danger:true}).then(y=>{if(y){del(id);if(items.has('al-'+id))del('al-'+id)}});return 1},sumx:()=>{HV.sum=null;HV.tab='storico'},
  asrt:()=>{const w=items.get(id);put(uid(),{leaf:'routine',nome:w.nome,es:w.ex.map(rtLine).join('\n'),cartella:'Le mie schede',ts:Date.now()},1);toast('Scheda «'+w.nome+'» creata',false)},
  updrt:()=>{const w=items.get(id),r=items.get(w.rt);const{id:_,...R0}={id:w.rt,...r};put(w.rt,{...R0,es:w.ex.map(rtLine).join('\n')},1);toast('Scheda aggiornata con i valori di oggi',false)},
  share:()=>{copyTxt(shareTxt({id,...items.get(id)}));return 1},csv:()=>{dlFile('whole-allenamenti-'+today()+'.csv',hvCsv(),'text/csv');return 1}};
 const f=A3[a];if(!f)return;const r=f();if(!r)render()});
$('v-area').addEventListener('input',e=>{const t=e.target,k=t.dataset.hf;if(!k)return;const i=+t.dataset.i,j=+t.dataset.j;
 if(k==='q'||k==='mf'||k==='af'){HV[k]=t.value;$('hv-plist').innerHTML=pickList();return}
 if(k==='q2'||k==='mf2'||k==='af2'){HV[k.slice(0,-1)]=t.value;const p=t.selectionStart;render();const n=document.querySelector(`[data-hf="${k}"]`);if(n){n.focus();if(k==='q2')try{n.setSelectionRange(p,p)}catch(x){}}return}
 if(!LV)return;
 if(k==='nome'||k==='note'||k==='data'){LV[k]=t.value}else if(k==='durm'){LV.dur=dnum(t.value)*60}
 else if(k==='pin'){cfg={...cfg,hvPin:{...(cfg.hvPin||{}),[LV.ex[i].n]:t.value}};clearTimeout(HV.pt);HV.pt=setTimeout(putCfg,600)}
 else if(k==='exnote'){LV.ex[i].note=t.value}else if(k==='rest'){LV.ex[i].rest=+t.value}
 else if(k==='tempo'){const x=LV.ex[i],a=[0,1,2,3].map(n=>num($(`hv-tp-${i}-${n}`).value)),f=t.id;x.tempo=a.some(Boolean)?a.join('-'):'';lvSave();hvRe();$(f)?.focus();return}
 else{const s=LV.ex[i].sets[j];const v=t.value.trim();s[k]=v===''?'':k==='rpe'?v:k==='kg'?dnum(v)/UW():dnum(v);
  if(k==='rep'&&LV.ex[i].tut&&tempoS(LV.ex[i].tempo)){const q=document.querySelector(`[data-hf=tut][data-i="${i}"][data-j="${j}"]`);if(q)q.placeholder=num(s.rep)*tempoS(LV.ex[i].tempo)||''}}
 lvSave();lvHead()});
$('v-area').addEventListener('change',e=>{if(e.target.id==='hv-imp'){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const m=hvImport(String(r.result));const el=$('hv-im');if(el)el.textContent=m;toast(m,false)};r.readAsText(f)}});
$('v-area').addEventListener('submit',e=>{if(e.target.id!=='hv-trf')return;e.preventDefault();const fd=Object.fromEntries(new FormData(e.target));const old=of('routine').filter(r=>r.cartella==='Trainer');const run=()=>{for(const r of old)del(r.id);cfg={...cfg,trainer:{...fd,dal:today()}};putCfg();trGen(fd).forEach((r,k)=>put(uid(),{leaf:'routine',...r,cartella:'Trainer',ts:Date.now()+k},1));C('rmin')||(cfg={...cfg,rmin:{Forza:4,Ipertrofia:8,'Forma generale':10}[fd.goal],rmax:{Forza:6,Ipertrofia:12,'Forma generale':15}[fd.goal]});putCfg();HV.tab='trainer';render();toast('Programma creato: trovi le schede nella cartella Trainer',false)};if(old.length){ask('Sostituire le '+old.length+' schede attuali del Trainer?',{ok:'Sostituisci',danger:true}).then(y=>y&&run());return}run()},true);

function grpExtra(){const G=of('gruppi').filter(g=>!g.arch);if(!G.length)return'<div class="box" style="margin-bottom:28px"><h3>Gruppi di spesa</h3><p class="mutd">Crea un gruppo (coinquilini, amici, una cena) con i partecipanti: registra chi ha pagato e WHOLE calcola chi deve cosa e il numero minimo di pagamenti per pareggiare.</p></div>';
 return`<div class="sum">${G.map(g=>{const{b,pay}=grpBal(g.nome);return`<div class="box"><h3>${esc(g.nome)}</h3><dl>${Object.entries(b).map(([n,v])=>`<div><dt>${esc(n)}</dt><dd class="${v<-0.004?'neg':v>0.004?'pos':''}">${v>0.004?'riceve '+eur2.format(v):v<-0.004?'deve '+eur2.format(-v):'pari'}</dd></div>`).join('')}</dl><h3 style="margin-top:10px">Come pareggiare</h3>${pay.length?pay.map(([f,t,v])=>`<div class="row" style="justify-content:space-between"><span>${esc(f)} → ${esc(t)} · ${eur2.format(v)}</span><button class="btn ghost sm" type="button" data-gsx="${esc(g.nome)}|${esc(f)}|${esc(t)}|${v}">Segna pagato</button></div>`).join(''):'<p class="mutd">Siete tutti in pari.</p>'}</div>`}).join('')}</div>`}
function reportBox(){const mv=of('movimenti');if(!mv.length)return'';const f=flows(...monthR()),fp=flows(...monthR(-1));const cs=[...new Set([...Object.keys(f.byCat),...Object.keys(fp.byCat)])].map(c=>[c,f.byCat[c]||0,fp.byCat[c]||0]).sort((a,b)=>b[1]-a[1]);
 const m12=[...Array(12)].map((_,i)=>{const r=monthR(i-11);const x=flows(...r);return[r[0].slice(0,7),x]});const y=yr();const yy=[...Array(12)].map((_,i)=>{const a=y+'-'+p2(i+1)+'-01';const e=ymd(new Date(+y,i+1,0));return[a,flows(a,e)]});
 const per={},tg={};for(const x of mv){if(!inY(x.data)||x.tipo!=='Uscita'||x.nostat||x.cat==='Rettifica saldo')continue;const v=(num(x.imp)-num(x.altri))/(tags(x.dividi).length+1);if(x.chi)per[x.chi]=(per[x.chi]||0)+v;for(const t of tags(x.tag))tg[t]=(tg[t]||0)+v}
 return`<details class="box wide" style="margin-bottom:28px"><summary style="cursor:pointer;font-weight:800;min-height:32px">Statistiche e report</summary>
 <h3 style="margin-top:12px">Categorie: questo mese e il precedente</h3><table class="stack"><thead><tr><th>Categoria</th><th class="n">Questo mese</th><th class="n">Mese scorso</th><th class="n">Differenza</th></tr></thead><tbody>${cs.map(([c,a,b])=>`<tr><td>${esc(c)}</td><td class="n">${eur.format(a)}</td><td class="n">${eur.format(b)}</td><td class="n ${a>b?'neg':'pos'}">${a>b?'+':'−'}${eur.format(Math.abs(a-b))}</td></tr>`).join('')}</tbody></table>
 <h3 style="margin-top:16px">Ultimi 12 mesi</h3>${colsChart(m12.flatMap(([m,x])=>[[x.i,m+' entrate: '+eur.format(x.i)],[x.o,m+' uscite: '+eur.format(x.o),1]]),{lab:[m12[0][0],m12[11][0]]})}
 ${Object.keys(per).length?`<h3 style="margin-top:16px">Spese per persona nel ${y}</h3>${bars(Object.entries(per).sort((a,b)=>b[1]-a[1]))}`:''}
 ${Object.keys(tg).length?`<h3 style="margin-top:16px">Etichette nel ${y}</h3>${bars(Object.entries(tg).sort((a,b)=>b[1]-a[1]))}`:''}
 <h3 style="margin-top:16px">Riepilogo annuale ${y}</h3><table class="stack"><thead><tr><th>Mese</th><th class="n">Entrate</th><th class="n">Uscite</th><th class="n">Saldo</th><th class="n">Risparmio</th></tr></thead><tbody>${yy.map(([a,x])=>`<tr><td>${pd(a).toLocaleDateString('it-IT',{month:'long'})}</td><td class="n">${eur.format(x.i)}</td><td class="n">${eur.format(x.o)}</td><td class="n ${x.i-x.o<0?'neg':''}">${eur.format(x.i-x.o)}</td><td class="n">${x.i?pct((x.i-x.o)/x.i*100):'–'}</td></tr>`).join('')}<tr><td><b>Totale</b></td>${(()=>{const T=flows(y+'-01-01',y+'-12-31');return`<td class="n"><b>${eur.format(T.i)}</b></td><td class="n"><b>${eur.format(T.o)}</b></td><td class="n"><b>${eur.format(T.i-T.o)}</b></td><td class="n"><b>${T.i?pct((T.i-T.o)/T.i*100):'–'}</b></td>`})()}</tr></tbody></table></details>`}


