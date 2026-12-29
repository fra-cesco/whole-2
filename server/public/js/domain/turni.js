// WHOLE 3.0 · js/domain/turni.js
// Calendario di lavoro: festivi italiani, turni e rotazioni, ferie e permessi, ponti. Solo logica, nessun disegno.
// Un giorno si legge in quest'ordine: turno registrato a mano → rotazione → giorni di lavoro delle impostazioni.
// Le rotazioni non creano voci: si calcolano, così cambiarle non lascia turni vecchi in giro.
const RIPOSO='Riposo';
const TIPI0=[['Mattina','M','06:00','14:00',0],['Pomeriggio','P','14:00','22:00',0],['Notte','N','22:00','06:00',0],['Giornata','G','09:00','18:00',60]].map(([nome,sigla,dalle,alle,pausa])=>({nome,sigla,dalle,alle,pausa}));
const G_LAV=['Da lunedì a venerdì','Da lunedì a sabato'];
const oreGiorno=()=>num(C('oreG',8))||8;

// ===== festivi
// domenica di Pasqua (calendario gregoriano, algoritmo di Meeus)
function pasqua(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=b>>2,e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),q=h+l-7*m+114;return y+'-'+p2(Math.floor(q/31))+'-'+p2(q%31+1)}
// «24/6», «24/06/2027», «24-6»: data dell'anno y, oppure '' se non vale
function giornoMese(s,y){const m=/^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{4}))?$/.exec(String(s).trim());if(!m||(m[3]&&+m[3]!==y))return'';const d=new Date(y,m[2]-1,+m[1]);return d.getMonth()===m[2]-1&&d.getDate()===+m[1]?ymd(d):''}
let festC=new Map(),festK='';
function festivi(y){const k=C('patrono','')+'|'+C('festExtra','');if(k!==festK){festC=new Map();festK=k}
 let m=festC.get(y);if(m)return m;const P=pasqua(y);m=new Map([['01-01','Capodanno'],['01-06','Epifania'],['04-25','Liberazione'],['05-01','Festa del lavoro'],['06-02','Festa della Repubblica'],['08-15','Ferragosto'],
  ...(y>=2026?[['10-04','San Francesco']]:[]), // di nuovo festivo dal 2026: legge 8 ottobre 2025, n. 151
  ['11-01','Ognissanti'],['12-08','Immacolata'],['12-25','Natale'],['12-26','Santo Stefano']].map(([d,n])=>[y+'-'+d,n]));
 const add=(d,n)=>{if(d)m.set(d,m.has(d)?m.get(d)+' e '+n:n)};add(P,'Pasqua');add(addD(P,1),'Pasquetta');
 add(giornoMese(C('patrono',''),y),'Santo patrono');for(const s of tags(C('festExtra','')))add(giornoMese(s,y),'Chiusura');
 festC.set(y,m);return m}
const festivo=d=>festivi(+d.slice(0,4)).get(d)||'';

// ===== turni
const turTipi=()=>{const T=of('turni-tipi').filter(x=>x.nome);return T.length?T.sort((a,b)=>(a.ts||0)-(b.ts||0)):TIPI0};
const turKey=s=>String(s||'').trim().toLowerCase();
// riconosce nome o sigla; i turni di esempio restano leggibili anche dopo aver creato i propri
function turTipo(n){const k=turKey(n);if(!k)return null;const T=turTipi();return T.find(x=>turKey(x.nome)===k)||T.find(x=>turKey(x.sigla)===k)||(k===turKey(RIPOSO)||k==='r'?{nome:RIPOSO,sigla:'R',rip:1}:TIPI0.find(x=>turKey(x.nome)===k)||null)}
const turRiposo=n=>!!turTipo(n)?.rip;
// «Mattina, Mattina, Notte x2, Riposo» → un nome per ogni giorno del giro
const turSeq=s=>tags(s).flatMap(t=>{const m=/^(.+?)\s*[x×*]\s*(\d{1,2})$/i.exec(t);return m?Array(Math.min(60,+m[2])).fill(m[1].trim()):[t]}).slice(0,366);
// orari di un turno: quelli scritti nella voce, altrimenti quelli del tipo
function turOrari(x){const T=turTipo(x.tipo)||{};if(T.rip)return{dalle:'',alle:'',pausa:0};return{dalle:x.dalle||T.dalle||'',alle:x.alle||T.alle||'',pausa:num(has(x.pausa)?x.pausa:T.pausa)}}
// ore lavorate: oltre la mezzanotte si passa al giorno dopo; lo straordinario si somma
function turOre(x){const o=turOrari(x),a=tmin(o.dalle),b=tmin(o.alle);const m=a===null||b===null?0:((b-a+1440)%1440||1440)-o.pausa;return Math.max(0,m)/60+num(x.str)}
const turNotte=x=>{const o=turOrari(x),a=tmin(o.dalle),b=tmin(o.alle);return a!==null&&b!==null&&b<a&&b>0};
// indici per data, rifatti solo quando cambiano i dati
let turIx={v:-1};
function turIdx(){if(turIx.v===IV)return turIx;const reg=new Map(),ass=new Map();for(const x of of('turni'))if(x.data)reg.set(x.data,[...(reg.get(x.data)||[]),x]);
 for(const x of of('ferie')){if(!x.data)continue;const e=x.al&&x.al>x.data?x.al:x.data;for(let d=x.data,i=0;d<=e&&i<400;d=addD(d,1),i++)ass.set(d,[...(ass.get(d)||[]),x])}
 const rot=of('turni-ciclo').filter(x=>x.dal&&turSeq(x.seq).length).map(x=>({...x,S:turSeq(x.seq)})).sort((a,b)=>b.dal.localeCompare(a.dal)||(b.ts||0)-(a.ts||0));
 return turIx={v:IV,reg,ass,rot}}
const rotDi=d=>turIdx().rot.find(r=>r.dal<=d&&(!r.al||r.al>=d))||null;
// il giorno d senza contare le ferie: lav = si lavora, base = si lavorerebbe se non fosse festivo
function giornoLav(d){const X=turIdx(),f=festivo(d),R=X.reg.get(d);if(R){const T=R.filter(x=>!turRiposo(x.tipo)),lav=T.length>0;return{lav,base:lav,f,src:'reg',T:lav?T:R}}
 const r=rotDi(d);if(r){const n=r.S[daysBetween(r.dal,d)%r.S.length],base=!turRiposo(n),lav=base&&(!f||!!r.fest);return{lav,base,f,src:'rot',T:lav||!base?[{tipo:turTipo(n)?.nome||n}]:[]}}
 const w=(pd(d).getDay()+6)%7,base=w<(C('gLav',G_LAV[0])===G_LAV[1]?6:5);return{lav:base&&!f,base,f,src:'std',T:[]}}
const giorniLav=(a,b)=>{let n=0;const e=b&&b>a?b:a;for(let d=a,i=0;d<=e&&i<800;d=addD(d,1),i++)if(giornoLav(d).lav)n++;return n};
// assenza di un giorno intero: un permesso di due ore non libera la giornata
const assIntera=x=>{const n=giorniLav(x.data,x.al);return!n||!has(x.ore)||num(x.ore)>=n*oreGiorno()*.9};
const assenzeDi=d=>turIdx().ass.get(d)||[];
const assenzaDi=d=>assenzeDi(d).find(assIntera)||null;
// quello che c'è da mostrare in un giorno, per l'Agenda e i calendari: {k:'festivo'|'assenza'|'turno'|'riposo', t, dalle, alle, leaf, id, c}
function giornoInfo(d){const g=giornoLav(d),out=[],v=(k,t,leaf='',o={})=>out.push({k,t,dalle:'',alle:'',leaf,id:'',c:'',...o});
 if(g.f)v('festivo',g.f);const A=assenzeDi(d),full=A.some(assIntera);for(const x of A)v('assenza',(x.tipo||'Assenza')+(assIntera(x)?'':' · '+n1(num(x.ore))+' ore'),'ferie',{id:x.id,c:'var(--ink)'});
 if(g.src!=='std'&&!full)for(const x of g.T)turRiposo(x.tipo)?v('riposo',RIPOSO,'turni',{id:x.id||''}):v('turno',x.tipo||'Turno','turni',{id:x.id||'',c:'var(--car)',dalle:turOrari(x).dalle,alle:turOrari(x).alle});
 return out}
// riepilogo di un mese (AAAA-MM), ferie escluse
function turMese(m){const o={ore:0,str:0,n:0,notti:0,fest:0,rip:0,ass:0,per:{}};for(let d=m+'-01';d.startsWith(m);d=addD(d,1)){const g=giornoLav(d);if(assenzaDi(d)&&g.lav){o.ass++;continue}if(!g.lav){o.rip++;continue}if(g.src==='std')continue;o.n++;if(g.f||pd(d).getDay()===0)o.fest++;
  for(const x of g.T){o.ore+=turOre(x);o.str+=num(x.str);if(turNotte(x))o.notti++;const t=turTipo(x.tipo)?.nome||x.tipo||'Turno';o.per[t]=(o.per[t]||0)+1}}return o}

// ===== ferie: saldo dell'anno
// ore di un'assenza che cadono nell'anno y: quelle a cavallo di Capodanno si dividono in base ai giorni lavorativi
function assOre(x,y){y=String(y);const e=x.al&&x.al>x.data?x.al:x.data;if(!inY(x.data,y)&&!inY(e,y))return 0;if(x.data.slice(0,4)===e.slice(0,4))return num(x.ore);const t=giorniLav(x.data,e);if(!t)return inY(x.data,y)?num(x.ore):0;
 const a=inY(x.data,y)?x.data:y+'-01-01',b=inY(e,y)?e:y+'-12-31';return num(x.ore)*giorniLav(a,b)/t}
function ferieSaldo(tipi,anno,res,y=yr()){const F=of('ferie').filter(x=>x.data&&tipi.includes(x.tipo)),t=today();let us=0,pr=0;for(const x of F){const h=assOre(x,y);if(x.data>t)pr+=h;else us+=h}
 const m=+y>+yr()?0:new Date().getMonth()+1,tot=num(anno)+num(res);return{us,pr,mat:num(anno)*m/12+num(res),fine:tot-us-pr}}
// giorni di ferie ancora da programmare nell'anno. Per l'anno prossimo non si contano i residui: dipendono dal contratto
const ferieGiorni=y=>Math.max(0,Math.floor(ferieSaldo(['Ferie'],C('ferieY',160),+y===+yr()?C('ferieRes',0):0,String(y)).fine/oreGiorno()+1e-6));

// ===== ponti
// Tra un gruppo di giorni liberi e il successivo c'è un «buco» di giorni lavorativi: coprirlo per intero con le ferie unisce i due gruppi.
// Conta solo se dentro c'è un festivo che cade in un giorno di lavoro. Chi lavora anche nei festivi parte dai propri riposi.
function pontiCerca(y,max=5){const t=today(),dal=y+'-01-01'>t?y+'-01-01':t,runs=[];let r=null;
 for(let d=addD(y+'-01-01',-14),e=addD(y+'-12-31',16);d<=e;d=addD(d,1)){const g=giornoLav(d),a=g.lav&&assenzaDi(d);if(g.lav&&!a){r=null;continue}if(!r)runs.push(r={a:d,b:d,f:[],ass:0});r.b=d;if(a)r.ass++;if(g.f&&g.base&&!g.lav)r.f.push([d,g.f])}
 const rossi=runs.some(x=>x.f.length&&inY(x.a,String(y))),W=[];
 for(let i=0;i<runs.length;i++){let k=0;const buchi=[];for(let j=i+1;j<runs.length;j++){const a=addD(runs[j-1].b,1),b=addD(runs[j].a,-1),n=daysBetween(a,b)+1;k+=n;if(k>max)break;buchi.push({dal:a,al:b,n});if(buchi[0].dal<dal||!inY(buchi[0].dal,String(y)))break;
   const f=runs.slice(i,j+1).flatMap(x=>x.f);if(rossi&&!f.length)continue;W.push({i,j,k,dal:runs[i].a,al:runs[j].b,tot:daysBetween(runs[i].a,runs[j].b)+1,buchi:[...buchi],f})}}
 return{runs,W,rossi}}
// piano migliore: con al massimo «budget» giorni di ferie, il maggior numero di giorni di riposo in periodi continui; a parità, meno ferie
function pontiPiano(y,budget){budget=Math.max(0,Math.min(60,Math.floor(budget)));const{runs,W}=pontiCerca(y,budget),n=runs.length,by=Array.from({length:n},()=>[]);for(const w of W)by[w.i].push(w);
 const best=Array.from({length:n+1},()=>Array(budget+1).fill(null));best[n]=best[n].map(()=>({v:0,k:0,w:null,nx:null}));
 for(let i=n-1;i>=0;i--)for(let b=0;b<=budget;b++){let o=best[i+1][b];for(const w of by[i]){if(w.k>b)continue;const p=best[w.j+1]?.[b-w.k]||best[n][0],v=p.v+w.tot,k=p.k+w.k;if(v>o.v||(v===o.v&&k<o.k))o={v,k,w,nx:p}}best[i][b]=o}
 const out=[];for(let p=best[0]?.[budget];p?.w;p=p.nx)out.push(p.w);return out}
// periodi possibili in ordine di data. Con i festivi, chi rende poco (meno di due giorni liberi per ogni giorno di ferie) resta fuori;
// chi lavora anche nei festivi vede i buchi fra un riposo e l'altro, che possono essere più lunghi
const pontiLista=(y,max=5)=>{const r=pontiCerca(y,max);return(r.rossi?r.W.filter(w=>w.tot/w.k>=2):pontiCerca(y,8).W.filter(w=>w.buchi.length===1)).sort((a,b)=>a.dal.localeCompare(b.dal)||a.k-b.k)};
// fine settimana lunghi che arrivano da soli, senza ferie
const pontiGratis=y=>pontiCerca(y,0).runs.filter(r=>r.f.length&&!r.ass&&daysBetween(r.a,r.b)>=2&&r.b>=today()&&inY(r.f[0][0],String(y)));
