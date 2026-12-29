// WHOLE 3.0 · js/features/timer.js
// Timer di lavoro e di studio, e il loro conteggio nelle abitudini.
// Le sessioni sono l'unica fonte delle ore: `ore-lavoro` e `ripasso`. Le abitudini con auto 'lavoro' o 'studio' le leggono da autoMaps, senza copiarle.
// Stato del timer nel KV cifrato: {t0 inizio, acc ms già contati, run ripartito alle (0 = in pausa), lim durata fissata (0 = libero), lab progetto o esame}
const TM={lavoro:{key:'whole-lavoro',leaf:'ore-lavoro',nome:'Timer di lavoro',lab:'Progetto o cliente (facoltativo)',vuoto:'Lavoro',abit:'Ore di lavoro',per:'di lavoro'},
 studio:{key:'whole-pomo',leaf:'ripasso',nome:'Timer di studio',lab:'Esame',vuoto:'Studio libero',abit:'Ore di studio',per:'di studio'}};
const tmOf=k=>{try{const s=JSON.parse(KV.getItem(TM[k].key)||'null');if(!s)return null;
 return s.end?{t0:s.start,acc:0,run:s.start,lim:s.end-s.start,lab:s.esame||''}:s}catch(e){return null}}; // `end`: timer avviato con la versione precedente
const tmPut=(k,s)=>s?KV.setItem(TM[k].key,JSON.stringify(s)):KV.removeItem(TM[k].key);
const tmMs=s=>{const v=s.acc+(s.run?Math.max(0,Date.now()-s.run):0);return s.lim?Math.min(v,s.lim):v};
const tmHms=ms=>{const s=Math.floor(ms/1e3),h=Math.floor(s/3600);return h?h+':'+p2(Math.floor(s/60)%60)+':'+p2(s%60):Math.floor(s/60)+':'+p2(s%60)};
const tmTxt=s=>tmHms(s.lim?Math.ceil((s.lim-tmMs(s))/1e3)*1e3:tmMs(s));
const oreMin=m=>{m=Math.round(m);return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+p2(m%60):'')};
const oraDi=ms=>{const d=new Date(ms);return p2(d.getHours())+':'+p2(d.getMinutes())};

function tmPausa(k){const s=tmOf(k);if(s?.run)tmPut(k,{...s,acc:tmMs(s),run:0})}
// una persona sola: quando ne parte uno, l'altro va in pausa, così le ore non si contano due volte
function tmVai(k,s){const altri=Object.keys(TM).filter(x=>x!==k&&tmOf(x)?.run);altri.forEach(tmPausa);tmPut(k,{...s,run:Date.now()});render();if(altri.length)toast(TM[altri[0]].nome+' in pausa: ne conta uno alla volta',false)}
const tmAvvia=(k,min=0,lab='')=>tmVai(k,{t0:Date.now(),acc:0,lim:min*6e4,lab});
// registra la sessione nel giorno in cui è cominciata, come i turni di notte; le pause non contano
function tmFine(k){const s=tmOf(k);if(!s)return;const ms=tmMs(s),min=Math.max(1,Math.round(ms/6e4)),fine=s.run?s.run+ms-s.acc:Date.now(),id=uid();tmPut(k,null);
 const o=k==='lavoro'?{dalle:oraDi(s.t0),alle:oraDi(fine),...(s.lab?{prog:s.lab}:{})}:{esame:s.lab||'',tipo:'Studio',note:'Timer'};
 put(id,{leaf:TM[k].leaf,data:ymd(new Date(s.t0)),min,...o,ts:Date.now()});last={id,obj:null,neu:true};
 toast(s.lim&&ms>=s.lim?`${oreMin(min)} ${TM[k].per} registrati: fai una pausa`:min>=720?`Registrate ${oreMin(min)}. Avevi dimenticato il timer? Correggi la sessione nell’elenco`:`${oreMin(min)} ${TM[k].per} registrati`,true)}
async function tmScarta(k){const s=tmOf(k);if(!s)return;if(tmMs(s)>=3e5&&!await ask(`Scartare ${oreMin(tmMs(s)/6e4)} ${TM[k].per} senza registrarli?`,{ok:'Scarta',danger:true}))return;tmPut(k,null);render()}
setInterval(()=>{if(!ready)return;for(const k of Object.keys(TM)){const s=tmOf(k);if(!s)continue;if(s.run&&s.lim&&tmMs(s)>=s.lim){tmFine(k);beep();continue}document.querySelectorAll(`[data-tmt="${k}"]`).forEach(e=>{e.textContent=tmTxt(s)})}},1000);

// ===== comandi, uguali nella sezione e nella scheda dell'abitudine
const tmBtn=(k,v,t,c='')=>`<button type="button" class="btn sm${c}" data-tm="${k}" data-tmv="${v}">${t}</button>`;
function tmCom(k,s=tmOf(k)){return s?`<div class="row">${s.run?tmBtn(k,'pausa','Pausa',' ghost'):tmBtn(k,'vai','Riprendi')}${tmBtn(k,'fine','Termina e registra',s.run?'':' ghost')}${tmBtn(k,'scarta','Scarta',' ghost')}</div>`
 :`<div class="row">${tmBtn(k,'0','Avvia')}${[25,50,90].map(m=>tmBtn(k,m,m+' min',' ghost')).join('')}</div>`}
const tmStato=(k,s)=>`<p class="big" data-tmt="${k}">${tmTxt(s)}</p><p class="mutd">${esc(s.lab||TM[k].vuoto)}${s.run?'':' · in pausa'} · iniziato alle ${oraDi(s.t0)}</p>`;
const tmProg=()=>[...new Set(of('ore-lavoro').sort((a,b)=>(b.ts||0)-(a.ts||0)).map(x=>x.prog).filter(Boolean))];
const tmAbit=k=>habits().find(h=>!h.arch&&!h.neg&&h.auto===k);
function tmBox(k){const s=tmOf(k),h=tmAbit(k);
 const lab=k==='studio'?`<label for="tm-l-studio" class="tml">${TM[k].lab}<select id="tm-l-studio" data-tml>${esamiOpt().map(v=>`<option value="${esc(v)}">${esc(v||TM[k].vuoto)}</option>`).join('')}</select></label>`
  :`<label for="tm-l-lavoro" class="tml">${TM[k].lab}<input id="tm-l-lavoro" data-tml type="text" autocomplete="off" list="tm-dl"></label><datalist id="tm-dl">${tmProg().map(v=>`<option value="${esc(v)}">`).join('')}</datalist>`;
 return`<div class="box tmb"><h3>${TM[k].nome}</h3>${s?tmStato(k,s):lab}${tmCom(k,s)}${s?'':'<p class="mutd">«Avvia» conta finché non lo fermi. Con un tempo fisso la sessione si registra da sola alla fine.</p>'}
 ${h?`<p class="mutd">Conta per l’abitudine <a href="#abitudini">«${esc(h.nome)}»</a>.</p>`:`<button type="button" class="btn sm ghost" data-tmh="${k}">Segui nelle abitudini</button>`}</div>`}

// ===== ore di lavoro: sezione e confronto con quelle previste
// durata fra due orari, anche oltre la mezzanotte; null se ne manca uno
const oreArco=x=>{const a=tmin(x.dalle),b=tmin(x.alle);return a===null||b===null?null:(b-a+1440)%1440};
L['ore-lavoro']={any:1,n:'Ore di lavoro',sort:'data',show:['data','dalle','alle','prog','note'],f:[['data','Data','d'],['dalle','Dalle','h'],['alle','Alle','h'],['min','Minuti effettivi, senza pause (vuoto = calcolati dagli orari)','n'],['prog','Progetto o cliente','t'],['note','Cosa hai fatto','t']],
 cols:[['Ore',x=>`<b>${oreMin(num(x.min))}</b>`]],chk:o=>num(o.min)>0?'':'Scrivi i minuti, oppure l’ora di inizio e quella di fine.'};
// se si correggono gli orari di una sessione, i minuti seguono e le pause già tolte restano tolte
HOOK['ore-lavoro']=(o,old)=>{if(!o.data)o.data=today();const n=oreArco(o),v=old?oreArco(old):null;if(!has(o.min)){if(n)o.min=n}else if(n&&v!==null&&n!==v&&num(o.min)===num(old.min))o.min=Math.max(1,num(o.min)+n-v)};
// ore previste in un giorno: turni se ci sono, altrimenti la giornata lavorativa delle impostazioni; ferie e permessi tolti
function orePreviste(d){const g=giornoLav(d);if(!g.lav||assenzaDi(d))return 0;const h=g.src==='std'?oreGiorno():g.T.reduce((s,x)=>s+turOre(x),0);return Math.max(0,h-assenzeDi(d).reduce((s,x)=>s+num(x.ore),0))}
const oreNel=(k,a,b=today())=>{let s=0;for(const[d,m]of Object.entries(autoMaps()[k]))if(d>=a&&d<=b)s+=m;return s};
EXTRA['ore-lavoro']=()=>{const t=today(),lu=wkS(t),M=autoMaps().lavoro;let pw=0;for(let i=0;i<7;i++)pw+=orePreviste(addD(lu,i));
 const og=M[t]||0,po=orePreviste(t),se=oreNel('lavoro',lu),D=[...Array(14)].map((_,i)=>{const d=addD(t,i-13);return[M[d]||0,fshort(d)]}),mx=Math.max(1,...D.map(d=>d[0])),per={};
 for(const x of of('ore-lavoro'))if(inM(x.data))per[x.prog||'Senza progetto']=(per[x.prog||'Senza progetto']||0)+num(x.min);
 const P=Object.entries(per).sort((a,b)=>b[1]-a[1]),prog=(v,p)=>p?`<div class="prog"><span style="width:${Math.min(100,v/60/p*100)}%"></span></div>`:'';
 return`<div class="sum">${tmBox('lavoro')}<div class="box"><h3>Oggi</h3><p class="big">${oreMin(og)}</p>${prog(og,po)}<p class="mutd">${po?`${n1(po)} ore previste`:'Oggi non sono previste ore di lavoro'}</p></div>
 <div class="box"><h3>Questa settimana</h3><p class="big">${oreMin(se)}</p>${prog(se,pw)}<p class="mutd">${pw?`${n1(pw)} ore previste · `:''}questo mese ${oreMin(oreNel('lavoro',mo()+'-01'))}</p><div class="hist" style="margin-top:10px" role="img" aria-label="Ore di lavoro negli ultimi 14 giorni">${D.map(([v,l])=>`<i style="height:${Math.max(3,v/mx*100)}%" title="${l}: ${oreMin(v)}"></i>`).join('')}</div></div>
 ${P.length>1||per['Senza progetto']===undefined&&P.length?`<div class="box"><h3>Progetti del mese</h3>${bars(P.slice(0,6),oreMin)}</div>`:''}</div>`};

// ===== abitudini a tempo
const isTm=h=>!h.neg&&!!TM[h.auto];
const tmUn=h=>/^min/i.test(h.unita||'')?1:60; // l'unità dell'abitudine: minuti oppure ore
const tmDay=(h,d)=>Math.round((autoMaps()[h.auto][d]||0)/tmUn(h)*10)/10;
// l'abitudine del lavoro non è dovuta nei giorni liberi (riposi, festivi, ferie). Con «volte a settimana» contano solo le assenze
const tmOff=(h,d)=>{if(h.auto!=='lavoro'||h.neg)return false;if(assenzaDi(d))return true;if(h.freq==='sett')return false;const g=giornoLav(d);return h.freq==='giorni'?!!g.f&&!g.lav:!g.lav};
function tmNuova(k){if(tmAbit(k))return;put(uid(),{leaf:'abitudini',nome:TM[k].abit,area:k,freq:'giorno',qta:k==='lavoro'?oreGiorno():1,unita:'ore',auto:k,log:{},ts:Date.now()});toast(`Abitudine «${TM[k].abit}» creata: puoi cambiare l’obiettivo in Abitudini`,false);document.querySelectorAll(`#hf [data-tmh="${k}"]`).forEach(b=>b.remove())}
// riquadro nella scheda dell'abitudine: timer, ore del giorno scelto, elenco delle sessioni
function tmHab(h,d){const k=h.auto,s=tmOf(k),v=lv(h,d),n=of(TM[k].leaf).filter(x=>x.data===d&&num(x.min)).length;
 return`<div class="tmh"><p><b>${n1(v==='s'?0:num(v))}</b> <span class="mutd">/ ${n1(tgt(h))} ${esc(h.unita||'ore')} · ${d===today()?'oggi':fdate(d)}${n?` · ${n} ${n===1?'sessione':'sessioni'}`:''}</span></p>${s?tmStato(k,s):''}${tmCom(k,s)}<button type="button" class="btn sm ghost" data-tmgo="${TM[k].leaf}">Vedi o correggi le sessioni</button></div>`}
// riga dell'Hub: un tocco avvia o mette in pausa
function tmTick(h,t){const k=h.auto,s=tmOf(k),lab=s?.run?'Metti in pausa':s?'Riprendi':'Avvia';
 return`<li><span>${esc(h.nome)} <span class="mutd">· ${n1(num(lv(h,t)))}/${n1(tgt(h))} ${esc(h.unita||'ore')}</span>${s?`<br><button type="button" class="btn sm ghost" data-tm="${k}" data-tmv="fine">Termina e registra</button>`:''}</span><button type="button" class="tick ${hCls(h,t)}" data-tm="${k}" data-tmv="${s?.run?'pausa':s?'vai':'0'}" aria-label="${lab}: ${esc(TM[k].nome.toLowerCase())}">${s?`<b data-tmt="${k}">${tmTxt(s)}</b>`:''}<span>${lab==='Metti in pausa'?'pausa':lab.toLowerCase()}</span></button></li>`}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-tm],[data-tmh],[data-tmgo]');if(!b||!ready)return;const{tm:k,tmv:v,tmh,tmgo}=b.dataset;
 if(tmh)return tmNuova(tmh);if(tmgo)return go(tmgo);const s=tmOf(k);
 if(v==='pausa'){tmPausa(k);render()}else if(v==='vai'){if(s)tmVai(k,s)}else if(v==='fine')tmFine(k);else if(v==='scarta')tmScarta(k);
 else if(!s)tmAvvia(k,num(v),b.closest('.tmb')?.querySelector('[data-tml]')?.value.trim()||'')});
