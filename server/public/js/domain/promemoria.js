// WHOLE 3.0 · js/domain/promemoria.js
// Promemoria per registrare i dati: sonno, movimenti, pasti, allenamento, farmaci. Qui c'è solo la logica: quando ricordare che cosa,
// e che cosa è già stato registrato. Le notifiche le crea l'app per telefono (src/native.js); l'Hub mostra quello che manca oggi.
// Le scelte stanno in cfg.prom, quindi entrano nel backup. Finché non si attivano, sono spenti.
const PASTI=[['colazione','Colazione','09:30'],['pranzo','Pranzo','14:00'],['cena','Cena','21:00']];
const promDef=()=>({sonno:{on:0,modo:'uso',ore:5},mov:{on:0,dalle:'09:00',alle:'22:00',ogni:5},
 pasti:{on:0,...Object.fromEntries(PASTI.map(([k,,o])=>[k,o]))},allen:{on:0,ora:'20:00',giorni:'0,1,2,3,4,5,6'},farm:{on:0,ora:'09:00'}});
const promOra=v=>{const m=/^\s*(\d{1,2})(?:[:.](\d{2}))?\s*$/.exec(String(v??''));return m&&+m[1]<24&&+(m[2]||0)<60?p2(+m[1])+':'+(m[2]||'00'):''};
// il telefono sa dire quando lo si riprende in mano? Solo Android: lo imposta src/native.js
let promUso=false;
// scelte complete e valide, anche se arrivano da un backup modificato a mano
function promCfg(){const d=promDef(),c=isObj(C('prom',null))?C('prom',null):{},o={};for(const k of Object.keys(d))o[k]={...d[k],...(isObj(c[k])?c[k]:{})};
 const lim=(v,a,b,df)=>num(v)?Math.min(b,Math.max(a,Math.round(num(v)))):df,s=o.sonno;
 s.modo=promUso&&s.modo!=='ora'?'uso':'ora';s.ore=lim(s.ore,2,12,5);
 // orario fisso: mezz'ora dopo la sveglia abituale di Sonno. Con il rilevamento serve solo se il telefono non si accorge del risveglio
 s.ora=promOra(s.ora)||(s.modo==='uso'?'10:00':fmin((tmin(promOra(C('svGoal','07:00')))??420)+30));
 o.mov.ogni=lim(o.mov.ogni,1,12,5);o.mov.dalle=promOra(o.mov.dalle)||'09:00';o.mov.alle=promOra(o.mov.alle)||'22:00';if(o.mov.alle<o.mov.dalle)o.mov.alle='23:59';
 for(const[k]of PASTI)o.pasti[k]=promOra(o.pasti[k]); // orario vuoto: quel pasto non si ricorda
 o.allen.ora=promOra(o.allen.ora)||'20:00';o.allen.giorni=String(o.allen.giorni??'');o.farm.ora=promOra(o.farm.ora)||'09:00';
 if(!leafArea('farmaci'))o.farm.on=0;return o}
const promOn=()=>Object.values(promCfg()).some(x=>x.on);
// ultima volta che si è registrato un movimento: gli identificativi cominciano con il momento della creazione. Quelli automatici non contano
function promUltimoMov(){let m=0;for(const t of kbS()?.tx||[]){if(t.auto)continue;const n=parseInt(String(t.id).replace(/^(w-mv-|w-|q)/,'').slice(0,8),36);if(n>m&&n>15e11&&n<=Date.now())m=n}return m}
const promAt=(d,ora)=>new Date(d+'T'+ora+':00').getTime();
// tutto quello che va ricordato nel giorno d: {k, ora, nome, fatto}
function promGiorno(d,c=promCfg(),mv=promUltimoMov()){const out=[];
 if(c.sonno.on)out.push({k:'sonno',ora:c.sonno.ora,nome:'sonno',uso:c.sonno.modo==='uso',fatto:of('sonno').some(x=>x.data===addD(d,-1)||x.data===d)});
 if(c.mov.on)for(let m=tmin(c.mov.dalle);m<=tmin(c.mov.alle);m+=c.mov.ogni*60){const ora=fmin(m);out.push({k:'mov',ora,nome:'movimenti',fatto:mv>promAt(d,ora)-c.mov.ogni*36e5})}
 if(c.pasti.on){const ps=new Set(of('alimentazione').filter(x=>x.data===d).map(x=>x.pasto));for(const[k,n]of PASTI)if(c.pasti[k])out.push({k:'pasti',ora:c.pasti[k],nome:k,pasto:n,fatto:ps.has(n)})}
 if(c.allen.on&&tags(c.allen.giorni).includes(String(wdOf(d))))out.push({k:'allen',ora:c.allen.ora,nome:'allenamento',fatto:autoMaps().allen.has(d)});
 if(c.farm.on){const h=new Map();for(const[,sl,preso]of medDay(d).rows){const ora=promOra(sl)||c.farm.ora;h.set(ora,(h.get(ora)??true)&&preso)}for(const[ora,fatto]of h)out.push({k:'farm',ora,nome:'farmaci',fatto})}
 return out.sort((a,b)=>a.ora.localeCompare(b.ora))}
// oggi: quello che a quest'ora doveva già esserci. Dei movimenti conta solo l'ultimo giro
function promMancano(){if(!ready||!promOn())return[];const now=Date.now(),t=today(),L=promGiorno(t).filter(v=>promAt(t,v.uso?'05:00':v.ora)<=now),lm=L.findLast(v=>v.k==='mov');
 return L.filter(v=>!v.fatto&&(v.k!=='mov'||v===lm))}
const promElenco=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' e '+l.at(-1);
// testo sullo schermo del telefono: dice solo che cosa registrare, mai nomi di farmaci, importi o altri dati
function promTesto(L){const f=L.some(v=>v.k==='farm'),r=L.filter(v=>v.k!=='farm');
 const T={sonno:()=>'Come hai dormito? Registra il sonno.',mov:()=>'Hai speso o incassato qualcosa? Registra i movimenti.',pasti:v=>`Che cosa hai mangiato? Registra ${v.pasto==='Pranzo'?'il pranzo':'la '+v.nome}.`,allen:()=>'Hai fatto allenamento oggi? Registralo.'};
 const da=promElenco(r.map(v=>v.nome));if(f)return'È ora dei farmaci: segna quelli presi.'+(r.length?` Da registrare anche: ${da}.`:'');
 return r.length===1?T[r[0].k](r[0]):`Da registrare: ${da}.`}
// avvisi dei prossimi giorni, uno per orario. Il sonno con il rilevamento resta separato, così si può annullare da solo
function promPiano(giorni=14){if(!promOn())return[];const c=promCfg(),mv=promUltimoMov(),now=Date.now(),out=[];
 for(let i=0;i<giorni;i++){const d=addD(today(),i),h=new Map();for(const v of promGiorno(d,c,mv)){if(v.fatto||promAt(d,v.ora)<=now)continue;const k=v.uso?'uso':v.ora;h.set(k,[...(h.get(k)||[]),v])}
  for(const L of h.values())out.push({at:promAt(d,L[0].ora),d,uso:!!L[0].uso,testo:promTesto(L),apri:L.length>1?'hub':L[0].k==='pasti'?'pasti:'+L[0].pasto:L[0].k})}
 return out.sort((a,b)=>a.at-b.at)}
