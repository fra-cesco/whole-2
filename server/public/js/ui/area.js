// WHOLE 3.0 · js/ui/area.js
// ===== area
// riquadri di una sezione: diventano elementi singoli della pagina (pz), così ognuno si sposta dove si vuole. Modulo, elenco e impostazioni non si ricreano
function extra(html){document.querySelectorAll('#v-area [data-gx]').forEach(e=>e.remove());const t=document.createElement('template');t.innerHTML=html;
 const flat=n=>[...n.children].flatMap(e=>{if(!e.matches('.sum,.cy-top,.cy-ins'))return[e];const k=flat(e);if(e.matches('.gym'))k.forEach(x=>x.classList.add('gyb'));return k});
 const L=flat(t.content);L.forEach((e,i)=>{e.dataset.gx='1';e.gn=i});$('a-extra').prepend(...L);covLoad($('a-extra'))}
function curSub(){const a=state.area;if(!a.subs.find(s=>s.k===state.sub[a.k]))state.sub[a.k]=a.subs[0].k;return a.subs.find(s=>s.k===state.sub[a.k])}
const vis=l=>!(L[l].opt&&C(L[l].opt,'No')!=='Sì');
function curLeaf(){const s=curSub();const ls=s.l.filter(vis);if(!ls.includes(state.leaf[s.k]))state.leaf[s.k]=ls[0];return state.leaf[s.k]}
function area(){
 const a=state.area,sub=curSub(),leaf=curLeaf(),def=L[leaf];
 document.documentElement.style.setProperty('--a',a.c);$('v-area').style.setProperty('--c',a.c);
 $('a-title').textContent=a.n;$('a-lead').textContent=a.lead;
 $('a-kpis').innerHTML=kpis(a.k).map(([l,v])=>`<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('');
 $('a-subs').innerHTML=a.subs.map(s=>`<button type="button" data-sub="${s.k}" aria-pressed="${s.k===sub.k}">${s.n}</button>`).join('');
 $('a-leaves').innerHTML=sub.l.filter(vis).map(l=>`<button type="button" data-l="${l}" aria-pressed="${l===leaf}">${L[l].n}${L[l].custom?'':`<small>${of(l).length}</small>`}</button>`).join('');
 $('a-cfg').innerHTML=sub.cfg?`<details class="cfg" id="cfgd"${state.cfgOpen?' open':''}><summary>Impostazioni di ${esc(sub.n)}</summary><div class="cfgform">${sub.cfg.map(([k,l,t,o,d])=>{const dv=t==='s'?d:o;const v=k==='goalLibri'?goalCult('libri'):k==='goalFilm'?goalCult('film'):C(k,dv);return t==='s'?`<label for="c-${k}">${l}<select id="c-${k}" data-c="${k}">${o.map(x=>{const[a,b]=Array.isArray(x)?x:[x,x];return`<option value="${esc(a)}"${String(a)===String(v)?' selected':''}>${esc(b)}</option>`}).join('')}</select></label>`:`<label for="c-${k}">${l}<input id="c-${k}" data-c="${k}" type="${t==='h'?'time':'text'}"${t==='n'?' inputmode="decimal" autocomplete="off"':''} value="${esc(t==='n'?String(v??'').replace('.',','):v)}"></label>`}).join('')}</div></details>`:'';
 extra((EXTRA[leaf]||EXTRA[sub.k]||(()=>''))(leaf));kbShow(leaf);
 $('l-title').textContent=def.n;
 $('tools').innerHTML=(TOOLS[leaf]||[]).map(([l],i)=>`<button class="btn ghost sm" type="button" data-t="${i}">${l}</button>`).join('')+(of(leaf).length?`<button class="btn ghost sm" type="button" data-csv="1">Esporta CSV</button>`:'');
 document.querySelector('#v-area .leaf').hidden=!!def.custom;$('a-priv').hidden=!def.custom;if(def.custom){$('tools').innerHTML='';return}form(leaf,def);$('f').hidden=leaf==='routine'&&!HV.rtx;if($('f').hidden)$('a-priv').hidden=false;list(leaf,def)}
function input(f,v){const[k,l,t,o]=f;const id='f-'+k;
 if(t==='w'){const sel=tags(v);return`<fieldset class="wdf" style="border:0;padding:0;margin:0;display:grid;gap:6px"><legend style="font-size:14px;margin-bottom:6px">${l}</legend><input type="hidden" id="${id}" value="${esc(v||'')}"><div class="wdays">${['lun','mar','mer','gio','ven','sab','dom'].map((d,i)=>`<label><input type="checkbox" data-wd="${i}"${sel.includes(String(i))?' checked':''}>${d}</label>`).join('')}</div></fieldset>`}
 if(t==='gm'){const sel=tags(v),op=n=>[...Array(31)].map((_,i)=>`<option${i+1===n?' selected':''}>${i+1}</option>`).join('');return`<fieldset class="wdf gmf"><legend>${l}</legend><input type="hidden" id="${id}" value="${esc(v||'')}"><div class="gmd">${[...Array(31)].map((_,i)=>String(i+1)).concat('u').map(g=>`<label><input type="checkbox" data-wd="${g}"${sel.includes(g)?' checked':''}><span>${g==='u'?'Ultimo del mese':g}</span></label>`).join('')}</div><div class="gmr"><span>Dal</span><select aria-label="Dal giorno">${op(1)}</select><span>al</span><select aria-label="Al giorno">${op(10)}</select><button type="button" class="btn ghost sm" data-gmr="1">Segna</button></div><p class="mutd" style="margin:0">Il 29, 30 e 31 valgono solo nei mesi che li hanno. Per la fine di ogni mese scegli «Ultimo del mese».</p></fieldset>`}
 if(t==='s'){const opts=(typeof o==='function'?o():o).map(x=>Array.isArray(x)?x:[x,x]);if(k==='stato'&&v==='Da vedere'&&!opts.some(([x])=>x===v))v='Watchlist';if(has(v)&&!opts.some(([x])=>String(x)===String(v)))opts.push([v,v]);return`<label for="${id}">${l}<select id="${id}">${opts.map(([x,y])=>`<option value="${esc(x)}"${String(x)===String(v??'')?' selected':''}>${esc(y||'—')}</option>`).join('')}</select></label>`}
 if(t==='p')return covField(id,v);
 if(t==='c')return`<label class="chk" for="${id}"><input type="checkbox" id="${id}"${v?' checked':''}>${l}</label>`;
 if(t==='x')return`<label for="${id}">${l}<textarea id="${id}" rows="4">${esc(v)}</textarea></label>`;
 // numeri e importi: campo di testo con tastiera decimale, così la virgola funziona su ogni tastiera (type=number la scarta su Android)
 const type={d:'date',h:'time',u:'url'}[t]||'text';const step='nm'.includes(t)&&t?' inputmode="decimal" autocomplete="off"':'';
 if('nm'.includes(t)&&t&&/^-?\d+\.\d+$/.test(String(v??'')))v=String(v).replace('.',',');
 const dl=o==='ex'?' list="dl-ex"':'';
 return`<label for="${id}">${l}${t==='m'?' (€)':''}<input id="${id}" type="${type}"${step}${dl} value="${esc(v)}"${k==='tag'?' placeholder="es. preferiti, estate"':''}></label>${t==='g'?tgPick(id,k,v):''}`}
let TGL='';
function tgPick(id,k,v){const cnt={},cur=tags(v).map(x=>x.toLowerCase());for(const x of of(TGL))for(const g of tags(x[k])){const key=g.toLowerCase();(cnt[key]=cnt[key]||{n:0,g}).n++}
 if(k==='piat'||k==='gen')for(const g of k==='gen'?GEN:PIAT)cnt[g.toLowerCase()]=cnt[g.toLowerCase()]||{n:0,g};const all=Object.values(cnt).sort((a,b)=>b.n-a.n||a.g.localeCompare(b.g));if(!all.length)return'';
 return`<div class="tg-pick" data-for="${id}" role="group" aria-label="${k==='piat'?'Piattaforme':k==='gen'?'Generi':'Le tue liste'}: tocca per aggiungere o togliere">${all.map(o=>`<button type="button" data-tgp="${esc(o.g)}" aria-pressed="${cur.includes(o.g.toLowerCase())}">${esc(o.g)}${o.n?`<small>${o.n}</small>`:''}</button>`).join('')}</div>`}
function tgSync(inp){const box=document.querySelector(`.tg-pick[data-for="${inp.id}"]`);if(!box)return;const cur=tags(inp.value).map(x=>x.toLowerCase());box.querySelectorAll('[data-tgp]').forEach(b=>b.setAttribute('aria-pressed',cur.includes(b.dataset.tgp.toLowerCase())))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tgp]');if(!b)return;const inp=$(b.closest('.tg-pick').dataset.for);if(!inp)return;const g=b.dataset.tgp,cur=tags(inp.value),i=cur.findIndex(x=>x.toLowerCase()===g.toLowerCase());if(i>=0)cur.splice(i,1);else cur.push(g);inp.value=cur.join(', ');tgSync(inp)});
document.addEventListener('input',e=>{if(e.target.matches?.('input[id^="f-"],input[id^="qi-"]'))tgSync(e.target)});
function form(leaf,def){TGL=leaf;
 let ed=state.edit&&items.get(state.edit);if(ed&&def.apri)ed=def.apri(ed);const pre=state.prefill||{};state.prefill=null;
 const dflt=f=>ed?ed[f[0]]:has(pre[f[0]])?pre[f[0]]:(f[2]==='d'&&f[0]==='data'?today():f[0]==='pregresse'?true:'');
 const exl=leaf==='serie'?`<datalist id="dl-ex">${[...new Set([...of('serie').map(x=>x.es).filter(Boolean),...EX])].map(e=>`<option value="${esc(e)}">`).join('')}</datalist>`:'';
 $('f').innerHTML=`<h3>${ed?'Modifica':'Aggiungi'}: ${esc(def.n)}</h3>`+def.f.map(f=>input(f,dflt(f))).join('')+exl+`<div class="row"><button class="btn" type="submit">${ed?'Salva':'Aggiungi'}</button>${ed?'<button class="btn ghost" type="button" id="f-cancel">Annulla</button>':''}</div>${leaf==='spese-viaggio'?'<p class="mutd" style="margin:0">Se hai pagato tu, l’importo intero entra in Finanza → Movimenti; la tua parte serve a calcolare chi deve cosa.</p>':leaf==='casa'?'<p class="mutd" style="margin:0">Ogni volta che premi «Fatto oggi», il costo entra in Finanza → Movimenti. Cambiare qui la data dell’ultima volta la corregge, senza creare un nuovo pagamento.</p>':LINKED.includes(leaf)?'<p class="mutd" style="margin:0">Con un importo, la spesa compare anche in Finanza → Movimenti.</p>':''}<p class="mutd" id="f-msg" style="margin:0"></p>${PRIVN}`;nodFx(leaf);covLoad($('f'))}
function cell(f,v){if(!has(v)||v===false)return'';const t=f[2];if(t==='m')return eur2.format(num(v));if(t==='d')return fdate(v);if(t==='c')return'sì';if(t==='g')return tags(v).map(x=>`<span class="tag">${esc(x)}</span>`).join('');if(t==='u')return/^https:\/\//.test(v)?`<a href="${esc(v)}" target="_blank" rel="noopener">apri</a>`:esc(v);if(t==='s'&&Array.isArray(f[3])&&Array.isArray(f[3][0]))return esc((f[3].find(o=>o[0]===String(v))||[0,v])[1]);return esc(v)}
// filtri sopra l'elenco: le liste e, per i film, i generi e le piattaforme
const piatOf=x=>x.leaf==='film'?tags(x.piat):[];const genOf=x=>x.leaf==='film'?tags(x.gen):[];const chipsOf=x=>[...tags(x.tag),...genOf(x),...piatOf(x).map(p=>'▶ '+p)];
const piatTag=x=>(genOf(x).length?`<p class="mutd">${genOf(x).map(esc).join(', ')}</p>`:'')+piatOf(x).map(p=>`<span class="tag">▶ ${esc(p)}</span>`).join('');
function filtered(leaf,def){const q=state.q.toLowerCase();let rows=of(leaf);
 if(q)rows=rows.filter(r=>def.f.some(f=>f[2]!=='p'&&String(r[f[0]]??'').toLowerCase().includes(q)));
 if(state.tag)rows=rows.filter(r=>chipsOf(r).includes(state.tag));
 if(def.cmp)return rows.sort(def.cmp);
 return def.asc?rows.sort((a,b)=>((a.data||'')+(a.ora||'')).localeCompare((b.data||'')+(b.ora||''))):rows.sort(def.sort?(a,b)=>(b[def.sort]||'').localeCompare(a[def.sort]||'')||(b.ts||0)-(a.ts||0):(a,b)=>(b.ts||0)-(a.ts||0))}
function list(leaf,def){
 const tg=def.f.some(f=>f[2]==='g')?[...new Set([...of(leaf).flatMap(x=>tags(x.tag)),...of(leaf).flatMap(genOf).sort((a,b)=>a.localeCompare(b,'it')),...of(leaf).flatMap(chipsOf)])]:[];
 $('chips').innerHTML=tg.length?`<button type="button" data-tag="" aria-pressed="${!state.tag}">Tutti</button>`+tg.map(t=>`<button type="button" data-tag="${esc(t)}" aria-pressed="${state.tag===t}">${esc(t)}</button>`).join(''):'';
 const rows=filtered(leaf,def);
 document.querySelector('#v-area .leaf').classList.toggle('prima',!!def.render&&of(leaf).length>0);
 if(def.media)return media(leaf,rows);
 if(!rows.length){$('list').innerHTML=`<div class="empty">${state.q||state.tag?'Nessun risultato.':`Ancora niente in ${esc(def.n)}. Usa il modulo per aggiungere la prima voce.`}</div>`;return}
 if(def.render){$('list').innerHTML=def.render(rows);return}
 const cols=def.show?def.f.filter(f=>def.show.includes(f[0])):def.f.filter(f=>f[2]!=='c'||leaf==='ricorrenti');const ex=def.cols||[];
 $('list').innerHTML=`<div class="scroll"><table class="stack"><thead><tr>${cols.map(f=>`<th${'mn'.includes(f[2])?' class="n"':''}>${esc(f[1].replace(/ \(.*\)$/,''))}</th>`).join('')}${ex.map(([l])=>`<th>${esc(l)}</th>`).join('')}<th><span hidden>Azioni</span></th></tr></thead><tbody>${rows.map(r=>`<tr>${cols.map(f=>{let c=cell(f,r[f[0]]);let cls='mn'.includes(f[2])?'n':'';if(leaf==='movimenti'&&f[0]==='imp'){if(r.tipo==='Giroconto')c='⇄ '+c;else{cls+=r.tipo==='Entrata'?' pos':' neg';c=(r.tipo==='Entrata'?'+':'−')+c}}if(f[2]==='x'&&c)c=`<span style="white-space:pre-line">${c}</span>`;return`<td class="${cls}">${c}</td>`}).join('')}${ex.map(([,fn])=>`<td>${fn(r)}</td>`).join('')}<td class="act">${(def.acts||[]).map(([l,ok],i)=>ok(r)?`<button type="button" class="do" data-a="${i}" data-id="${esc(r.id)}">${typeof l==='function'?esc(l(r)):l}</button>`:'').join('')}<button type="button" data-e="${esc(r.id)}">Modifica</button><button type="button" data-d="${esc(r.id)}">Elimina</button></td></tr>`).join('')}</tbody></table></div>`}

// ===== libri, film, musica: diario a locandine
const MEDIA={
 film:{done:'Visto',dk:'data',sh:[['Non finito','Non finiti'],['Watchlist','Watchlist']]},
 musica:{done:'Ascoltato',dk:'data',sq:1,sh:[['Da ascoltare','Da ascoltare']]},
 libri:{done:'Letto',dk:'al',sh:[['In lettura','In lettura'],['Da leggere','Da leggere'],['Abbandonato','Abbandonati']]}};
const stOf=(leaf,x)=>leaf==='film'&&x.stato==='Da vedere'?'Watchlist':x.stato||(leaf==='musica'?'Ascoltato':'');
function poster(x,big,sq){let h=0;for(const ch of String(x.tit||''))h=(h*31+ch.charCodeAt(0))%360;const c=COV.includes(x.leaf),k=`class="pst${big?' big':''}${sq?' sq':''}" style="--h:${h}"`,b=`<span>${esc(x.tit)}</span>${covTag(x.cov)}`;return c?`<button type="button" ${k} data-cvo="${esc(x.id)}" aria-label="${esc((x.cov?'Cambia':'Aggiungi')+' la copertina di '+(x.tit||'senza titolo'))}">${b}${x.cov?'':'<i aria-hidden="true">+</i>'}</button>`:`<div ${k}>${b}</div>`}
const acts=x=>`<span class="fa">${(L[x.leaf]?.acts||[]).map(([l,ok],i)=>ok(x)?`<button type="button" class="do" data-a="${i}" data-id="${esc(x.id)}">${esc(typeof l==='function'?l(x):l)}</button>`:'').join('')}<button type="button" data-e="${esc(x.id)}">Modifica</button><button type="button" data-d="${esc(x.id)}">Elimina</button></span>`;
// il titolo di un film apre la sua scheda
const titM=x=>x.leaf==='film'?`<button type="button" class="titb" data-fsc="${esc(x.id)}"><strong>${esc(x.tit)}</strong></button>`:`<strong>${esc(x.tit)}</strong>`;
function media(leaf,rows){const M=MEDIA[leaf];
 if(!rows.length){$('list').innerHTML=`<div class="empty">${state.q||state.tag?'Nessun risultato.':'Ancora vuoto. Registra la prima voce con il modulo.'}</div>`;return}
 const dia=rows.filter(x=>stOf(leaf,x)===M.done).sort((a,b)=>(b[M.dk]||'').localeCompare(a[M.dk]||'')||(b.ts||0)-(a.ts||0));
 let h='',cur='';
 for(const[st,lab]of M.sh){const r=rows.filter(x=>stOf(leaf,x)===st);if(!r.length||DROP.includes(st))continue;
  h+=`<h3 class="fh">${lab} <span>${r.length}</span></h3><div class="wl">${r.map(x=>`<div class="wi">${poster(x,1,M.sq)}<p>${titM(x)}${x.anno?' '+esc(x.anno):''}${x.aut?`<br><span class="mutd">${esc(x.aut)}</span>`:''}</p>${piatTag(x)}${x.leaf==='serietv'&&(num(x.st)||num(x.ep))?`<p class="mutd">S${num(x.st)||1} · E${num(x.ep)}${num(x.eptot)?' di '+num(x.eptot):''}</p>`:''}${(st==='In lettura'||st==='In pausa')&&num(x.pag)?`<div class="prog" title="${esc(x.let||0)} di ${esc(x.pag)}"><span style="width:${Math.min(100,num(x.let)/num(x.pag)*100)}%"></span></div><p class="mutd">${pct(num(x.let)/num(x.pag)*100)} · pag. ${esc(x.let||0)}</p>`:''}${acts(x)}</div>`).join('')}</div>`}
 if(dia.length){h+='<h3 class="fh">Diario</h3><ol class="diary">';
  for(const x of dia){const d=pd(x[M.dk]);const m=d?d.toLocaleDateString('it-IT',{month:'long',year:'numeric'}):'Senza data';
   if(m!==cur){cur=m;h+=`<li class="mon">${esc(m)}</li>`}
   h+=`<li class="ent"><b class="day">${d?d.getDate():'–'}</b>${poster(x,0,M.sq)}<div class="fi"><p class="ft">${titM(x)} ${x.anno?`<span>${esc(x.anno)}</span>`:''}</p>${x.aut?`<p class="fd">${leaf==='film'?'di ':''}${esc(x.aut)}${x.tipo&&leaf==='musica'?' · '+esc(x.tipo):''}${leaf==='libri'&&x.pag?' · '+esc(x.pag)+' pagine':''}</p>`:''}<p class="fm"><span class="st">${stars(x.voto)}</span>${x.like?'<span class="hrt" title="Mi è piaciuto">♥</span>':''}${x.rew?`<span class="mutd">↻ ${leaf==='libri'?'riletto':leaf==='musica'?'riascoltato':leaf==='serietv'?'rivista':'rivisto'}</span>`:''}${x.bozza?'<span class="tag">recensione in bozza</span>':''}</p>${piatTag(x)}${tags(x.tag).map(t=>`<span class="tag">${esc(t)}</span>`).join('')}${x.rec?`<p class="rv">${esc(x.rec)}</p>`:''}${acts(x)}</div></li>`}
  h+='</ol>'}
 for(const[st,lab]of M.sh){if(!DROP.includes(st))continue;const r=rows.filter(x=>stOf(leaf,x)===st);if(!r.length)continue;
  h+=`<h3 class="fh">${lab} <span>${r.length}</span></h3><div class="wl">${r.map(x=>`<div class="wi">${poster(x,1,M.sq)}<p>${titM(x)}</p>${x.rec?`<p class="mutd">${esc(x.rec)}</p>`:''}${acts(x)}</div>`).join('')}</div>`}
 $('list').innerHTML=h;covLoad($('list'))}
function mediaStats(leaf){const M=MEDIA[leaf],all=of(leaf),done=all.filter(x=>stOf(leaf,x)===M.done),y=yr();
 const thisY=done.filter(x=>inY(x[M.dk])).length,rated=done.filter(x=>num(x.voto)>0);
 const avg=rated.length?rated.reduce((s,x)=>s+num(x.voto),0)/rated.length:0;
 const hist=[1,2,3,4,5,6,7,8,9,10].map(i=>rated.filter(x=>Math.round(num(x.voto)*2)===i).length),mx=Math.max(1,...hist);
 const goal=goalCult(leaf);
 const pages=leaf==='libri'?done.filter(x=>inY(x.al)).reduce((s,x)=>s+num(x.pag),0):0;
 const dnf=leaf==='libri'?all.filter(x=>x.stato==='Abbandonato').length:leaf==='film'?all.filter(x=>x.stato==='Non finito').length:0;
 return`<div class="sum"><div class="box"><h3>${leaf==='libri'?'Letti':leaf==='film'?'Visti':leaf==='serietv'?'Finite':'Ascoltati'} nel ${y}</h3><p class="big">${thisY}${goal?` <small>di ${goal}</small>`:''}</p>${goal?`<div class="prog" style="margin-top:8px"><span style="width:${Math.min(100,thisY/goal*100)}%"></span></div><p class="mutd" style="margin-top:6px">${dnf?`${dnf} ${leaf==='libri'?'abbandonati':'non finiti'}, esclusi dal conteggio`:'Solo quelli finiti contano'}</p>`:''}</div>
 ${leaf==='libri'?`<div class="box"><h3>Pagine lette nel ${y}</h3><p class="big">${pages.toLocaleString('it-IT')}</p></div>`:`<div class="box"><h3>In tutto</h3><p class="big">${done.length}</p></div>`}
 <div class="box"><h3>Voto medio</h3><p class="big">${avg?n1(avg):'–'} <span class="st" style="font-size:18px">${avg?stars(Math.round(avg*2)/2):''}</span></p></div>
 <div class="box"><h3>Distribuzione dei voti</h3><div class="hist" aria-label="Distribuzione dei voti da mezza a cinque stelle">${hist.map((n,i)=>`<i style="height:${Math.max(3,n/mx*100)}%" title="${stars((i+1)/2)}: ${n}"></i>`).join('')}</div><p class="hl"><span class="st">½</span><span class="st">★★★★★</span></p></div></div>`}

// ===== riepiloghi per sezione
let SG=[];
// ===== finanza (vecchia versione): conti, gruppi, sfide
let BC={v:-1,m:{}};
function bals(){const kv=IV+'|'+items.size;if(BC.v===kv)return BC.m;const m={},ini={};for(const c of of('conti')){m[c.nome]=num(c.saldoIni);ini[c.nome]=c.dal||''}const t=today();
 for(const x of of('movimenti')){if(!x.data||x.data>t)continue;const v=num(x.imp);const ok=n=>n&&!(ini[n]&&x.data<ini[n]);
  if(x.tipo==='Giroconto'){if(ok(x.conto))m[x.conto]=(m[x.conto]||0)-v;if(ok(x.verso))m[x.verso]=(m[x.verso]||0)+v}
  else if(x.tipo==='Entrata'){if(ok(x.conto))m[x.conto]=(m[x.conto]||0)+v}
  else{if(ok(x.conto))m[x.conto]=(m[x.conto]||0)-v;const D=tags(x.dividi);for(const n of D)m[n]=(m[n]||0)+v/(D.length+1)}}
 BC={v:kv,m};return m}
const accTipo=n=>(of('conti').find(c=>c.nome===n)||{}).tipo;
const contiTot=()=>{const b=bals();return Object.entries(b).reduce((s,[n,v])=>s+v,0)};
const liquidita=()=>{const b=bals();return of('conti').filter(c=>!c.chiuso&&LIQ.includes(c.tipo||'Conto corrente')).reduce((s,c)=>s+(b[c.nome]||0),0)};
const opTot=o=>o.tipo==='Dividendo o cedola'?num(o.imp)||num(o.qty)*num(o.prezzo):o.tipo==='Acquisto'?num(o.qty)*num(o.prezzo)+num(o.comm):Math.max(0,num(o.qty)*num(o.prezzo)-num(o.comm));
const POST={
 operazioni:(id,o,old)=>{if(old)return;const L2={Azioni:'azioni',ETF:'etf','Altri investimenti':'altri'};let pos=null,pl=null;for(const l of ASSET){const f=of(l).find(x=>(x.nome||'').toLowerCase()===(o.tit||'').toLowerCase());if(f){pos=f;pl=l;break}}
  const q=num(o.qty),pr=num(o.prezzo),cm=num(o.comm);
  if(o.tipo==='Dividendo o cedola'){put(uid(),{leaf:'proventi',data:o.data,tit:o.tit,tipo:'Dividendo',lordo:opTot(o),netto:opTot(o),ts:Date.now()},1);render();return}
  if(!pos){if(o.tipo!=='Acquisto')return toast('Titolo non trovato tra le posizioni: aggiornale a mano',false);pl=L2[o.dove]||'azioni';put(uid(),pl==='altri'?{leaf:pl,nome:o.tit,tipo:'Altro',inv:q*pr+cm,val:q*pr,agg:o.data,ts:Date.now()}:{leaf:pl,nome:o.tit,qty:q,pmc:Math.round((q*pr+cm)/q*10000)/10000,val:q*pr,agg:o.data,ts:Date.now()});return}
  const{id:pid,...P}=pos;
  if(has(P.qty)){const Q=num(P.qty);if(o.tipo==='Acquisto'){const nq=Q+q;P.pmc=Math.round((Q*num(P.pmc)+q*pr+cm)/nq*10000)/10000;P.qty=nq;P.val=Math.round((num(P.val)+q*pr)*100)/100}
   else{const g=q*pr-cm-num(P.pmc)*q;P.qty=Math.max(0,Q-q);P.val=Math.max(0,Math.round((num(P.val)-q*pr)*100)/100);if(Math.abs(g)>0.004)put(uid(),{leaf:'realizzi',data:o.data,tit:o.tit,strum:pl==='etf'?ZSTR[1]:pl==='btp'?ZSTR[2]:ZSTR[0],esito:g<0?'Minusvalenza':'Plusvalenza',imp:Math.round(Math.abs(g)*100)/100,note:'Da operazione',ts:Date.now()},1)}}
  else{if(o.tipo==='Acquisto'){P.inv=num(P.inv)+q*pr+cm;P.val=num(P.val)+q*pr}else{const f=num(P.val)?Math.min(1,q*pr/num(P.val)):0;P.inv=Math.max(0,num(P.inv)*(1-f));P.val=Math.max(0,num(P.val)-q*pr)}}
  P.agg=o.data||today();put(pid,P);toast('Posizione «'+o.tit+'» aggiornata',false)},
 conti:(id,o,old)=>{if(old&&old.nome&&old.nome!==o.nome){for(const[k,v]of[...items]){let ch=null;for(const f of['conto','verso','da','a','spicA','cbA'])if(v[f]===old.nome){ch=ch||{...v};ch[f]=o.nome}if(v.dividi&&tags(v.dividi).includes(old.nome)){ch=ch||{...v};ch.dividi=tags(v.dividi).map(n=>n===old.nome?o.nome:n).join(', ')}if(ch)put(k,ch,1)}}
  const fee=(k,name,amt,freq,prox)=>{const ex=items.get(k);if(!num(amt)){if(ex)del(k);return}put(k,{...(ex||{}),leaf:'ricorrenti',desc:name,tipo:'Uscita',imp:num(amt),cat:pickCat('Commissioni e costi'),conto:o.nome,freq,prox:ex?.prox||prox,ts:ex?.ts||Date.now()},1)};
  fee('rc-'+id,'Canone '+o.nome,o.canone,o.cfreq||'Mensile',addM(mo()+'-01',1));fee('rb-'+id,'Imposta di bollo '+o.nome,o.bollo,'Annuale',yr()+'-12-31');render()},
 desideri:()=>{}};
function grpPeople(o){const g=of('gruppi').find(x=>x.nome===o.gruppo);const all=tags(g?.persone);if(!all.some(x=>x.toLowerCase()==='io'))all.unshift('Io');const t=tags(o.tra);return t.length?t:all}
function grpBal(name){const g=of('gruppi').find(x=>x.nome===name);const P=tags(g?.persone);if(!P.some(x=>x.toLowerCase()==='io'))P.unshift('Io');const b={};for(const p of P)b[p]=0;const key=n=>P.find(p=>p.toLowerCase()===String(n||'').trim().toLowerCase())||String(n||'').trim();
 for(const x of of('spese-gruppo').filter(x=>x.gruppo===name)){const v=num(x.imp);const pg=key(x.pag);if(x.tipo==='Rimborso'){const to=key(tags(x.tra)[0]);b[pg]=(b[pg]||0)+v;b[to]=(b[to]||0)-v;continue}const T=grpPeople(x).map(key);b[pg]=(b[pg]||0)+v;for(const t of T)b[t]=(b[t]||0)-v/T.length}
 const cr=Object.entries(b).filter(x=>x[1]>0.004).map(x=>[...x]),de=Object.entries(b).filter(x=>x[1]<-0.004).map(x=>[x[0],-x[1]]);const pay=[];cr.sort((a,b)=>b[1]-a[1]);de.sort((a,b)=>b[1]-a[1]);let i=0,j=0;while(i<de.length&&j<cr.length){const v=Math.min(de[i][1],cr[j][1]);pay.push([de[i][0],cr[j][0],Math.round(v*100)/100]);de[i][1]-=v;cr[j][1]-=v;if(de[i][1]<0.005)i++;if(cr[j][1]<0.005)j++}return{b,pay}}
function sfida(x){const t=today(),a=x.dal||mo()+'-01',b=x.al||monthR()[1],e=b<t?b:t,ob=num(x.obi);let v=0,p=0,txt='',won=false;
 if(x.tipo==='Spendi meno in una categoria'){v=flows(a,e).byCat[x.cat]||0;p=ob?v/ob*100:0;txt=`${eur.format(v)} di ${eur.format(ob)} in ${esc(x.cat||'—')}`;won=e===b&&v<=ob}
 else if(x.tipo==='Investi una cifra'){v=of('versamenti').filter(y=>y.data>=a&&y.data<=e&&y.tipo!=='Prelievo').reduce((s,y)=>s+num(y.imp),0)+of('operazioni').filter(y=>y.data>=a&&y.data<=e&&y.tipo==='Acquisto').reduce((s,y)=>s+opTot(y),0);p=ob?v/ob*100:0;txt=`${eur.format(v)} di ${eur.format(ob)}`;won=v>=ob}
 else if(x.tipo==='Giorni senza spese'){const sp=new Set(of('movimenti').filter(y=>y.tipo==='Uscita'&&!y.src&&!y.ref&&!y.ric&&y.data>=a&&y.data<=e).map(y=>y.data));let n=0;for(let d=a;d<=e;d=addD(d,1))if(!sp.has(d))n++;v=n;p=ob?n/ob*100:0;txt=`${n} di ${ob} giorni`;won=n>=ob}
 else{const f=flows(a,e);v=f.i-f.o;p=ob?v/ob*100:0;txt=`${eur.format(v)} di ${eur.format(ob)}`;won=v>=ob}
 return{p:Math.max(0,p),txt,won}}
function affordShort(price){if(!(price>0))return'';const liq=liquidita();let sv=0;for(let k=1;k<=3;k++){const f=flows(...monthR(-k));sv+=f.i-f.o}sv/=3;
 if(of('conti').length&&liq-price>=num(C('cuscino',0)))return'già ora';if(sv<=0)return'serve prima un margine di risparmio';const m=Math.ceil((price-Math.max(0,of('conti').length?liq-num(C('cuscino',0)):0))/sv);return m<=0?'già ora':'tra circa '+m+' mes'+(m===1?'e':'i')}
