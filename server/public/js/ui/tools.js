// WHOLE 3.0 · js/ui/tools.js
// ===== strumenti
const show=h=>{$('out').innerHTML=h;$('out').hidden=false};
const copy=t=>copyText(t);
const importer=(help,fn)=>()=>{show(`<label for="imp-t" style="display:grid;gap:6px">${help}<textarea id="imp-t" rows="6"></textarea></label><div class="row" style="margin-top:10px"><button class="btn" type="button" id="imp-go">Importa</button><span class="mutd" id="imp-m"></span></div>`);$('imp-go').onclick=()=>{const n=fn(String($('imp-t').value).split('\n').map(r=>r.split(/[;\t]/).map(s=>s.trim())).filter(r=>r.join('')));$('imp-m').textContent=n+' righe importate';render()}};
const pick=(leaf,st,lab)=>()=>{const r=of(leaf).filter(x=>stOf(leaf,x)===st);if(!r.length)return show(`${lab} è vuota.`);const x=r[Math.floor(Math.random()*r.length)];show(`Stasera: <b>${esc(x.tit)}</b>${x.aut?' · '+esc(x.aut):''}${x.piat?' · su '+esc(x.piat):''}`)};
const dnum=s=>{s=String(s||'').replace(/[€\s]/g,'');return num(s.includes(',')?s.replace(/\./g,'').replace(',','.'):s)};
const ddate=s=>{s=String(s||'').trim();let m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[0];m=s.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/);return m&&+m[2]<=12&&+m[1]<=31?(m[3].length===2?'20'+m[3]:m[3])+'-'+p2(+m[2])+'-'+p2(+m[1]):''};
const TOOLS={
 cv:[['Copia il CV come testo',()=>copy(of('cv').sort((a,b)=>(b.dal||'').localeCompare(a.dal||'')).map(x=>`${x.ruolo||''} · ${x.az||''} (${x.dal?x.dal.slice(0,7):''} – ${x.al?x.al.slice(0,7):'oggi'})${x.note?'\n'+x.note:''}`).join('\n\n'))]],
 movimenti:[['Importa l’estratto conto (CSV)',()=>bankImport()],['Copia il riepilogo 730 dell’anno scorso',()=>{const y=String(+yr()-1);if(!det730(y).rows.length)return show('Nessuna spesa detraibile nel '+y+'.');copy(det730Text(y))}],['Copia come CSV',()=>copy('data;tipo;importo;categoria;conto;descrizione\n'+of('movimenti').map(x=>[x.data,x.tipo,x.imp,x.cat,x.conto,x.desc].join(';')).join('\n'))]],
 ricorrenti:[['Registra tutti quelli del mese',()=>{let n=0;const e=monthR()[1];for(const x0 of of('ricorrenti')){let x=x0,g=0;while(!x.off&&recDue(x)&&recDue(x)<=e&&g++<60){const r=regRic(x);const{id,...o}=x;x={id,...o,...r};put(id,{...o,...r},1);n++;if(!x.prox)break}}render();toast(quanti(n,'movimento registrato','movimenti registrati'),false)}]],
 azioni:[['Importa dal broker',importer('Incolla una riga per titolo: nome; quantità; prezzo di carico; valore attuale totale.',rows=>{let n=0;for(const r of rows){if(!r[0])continue;put(uid(),{leaf:state.leaf.asset||'azioni',nome:r[0],qty:dnum(r[1]),pmc:dnum(r[2]),val:dnum(r[3]),agg:today(),ts:Date.now()+n++},1)}return n})]],
 storico:[['Registra il patrimonio di oggi',()=>{put(uid(),{leaf:'storico',data:today(),val:Math.round(patrimonio()),ts:Date.now()})}]],
 clinica:[['Copia il riepilogo per il medico',()=>{const t=today(),y1=addD(t,-365);const f=of('farmaci').filter(x=>!x.al||x.al>=t);const v={};for(const x of of('valori').sort((a,b)=>(a.data||'').localeCompare(b.data||'')))v[x.esame]=x;
  copy([`Riepilogo al ${fdate(t)}`,`Gruppo sanguigno: ${C('sangue','—')}`,`Allergie: ${C('allergie','—')}`,`Condizioni: ${C('condizioni','—')}`,'',`Farmaci in corso:`,...f.map(x=>`- ${x.nome} ${x.dose||''} ${x.prn?'(al bisogno)':[medMese(x)?medPlan({...x,dose:x.dose2?x.dose:''}):'',x.orari].filter(Boolean).join(', ')}`),'',`Ultimi valori:`,...Object.values(v).map(x=>`- ${x.esame}: ${x.val} ${x.unita||''} (${fdate(x.data)})`),'',`Visite ed esami dell’ultimo anno:`,...of('clinica').filter(x=>x.data>=y1).map(x=>`- ${fdate(x.data)} ${x.tipo}: ${x.desc}${x.note?' — '+x.note:''}`),'',`Sintomi ultimi 30 giorni:`,...of('sintomi').filter(x=>x.data>=addD(t,-30)).map(x=>`- ${fdate(x.data)} ${x.sint}${x.int?' ('+x.int+'/10)':''}`)].join('\n'))}],
  ['Copia la scheda di emergenza',()=>copy(`Gruppo sanguigno: ${C('sangue','—')}\nAllergie: ${C('allergie','—')}\nCondizioni: ${C('condizioni','—')}\nFarmaci: ${of('farmaci').filter(x=>!x.al||x.al>=today()).map(x=>x.nome).join(', ')||'—'}\nContatto di emergenza: ${C('emerg','—')}`)]],
 serie:[['Ripeti l’ultimo allenamento',()=>{const s=of('serie').filter(x=>x.data);if(!s.length)return show('Non ci sono serie da ripetere.');const d=s.map(x=>x.data).sort().pop();let n=0;for(const x of s.filter(x=>x.data===d)){const{id,...o}=x;put(uid(),{...o,data:today(),ts:Date.now()+n++},1)}render();toast(quanti(n,'serie copiata','serie copiate')+' a oggi',false)}]],
 alimentazione:[['Copia i pasti di ieri',()=>{const y=addD(today(),-1);let n=0;for(const x of of('alimentazione').filter(x=>x.data===y)){const{id,...o}=x;put(uid(),{...o,data:today(),ts:Date.now()+n++},1)}render();toast(n?quanti(n,'voce copiata','voci copiate')+' a oggi':'Ieri non hai registrato niente',false)}]],
 libri:[['Scegli a caso il prossimo libro',pick('libri','Da leggere','La lista da leggere')]],
 musica:[['Scegli a caso cosa ascoltare',pick('musica','Da ascoltare','La lista da ascoltare')]]
};
TOOLS.etf=TOOLS.azioni;
TOOLS.valigia=[['Aggiungi la lista base',()=>{const V=of('viaggi').filter(x=>x.stato!=='Fatto'&&x.stato!=='Sogno').map(x=>x.nome).filter(Boolean);if(!V.length)return show('Crea prima un viaggio pianificato o prenotato nella scheda Viaggi.');
 show(`<label for="vb-t" style="display:grid;gap:6px">Per quale viaggio?<select id="vb-t">${V.map(v=>`<option>${esc(v)}</option>`).join('')}</select></label><div class="row" style="margin-top:10px"><button class="btn" type="button" id="vb-go">Aggiungi ${Object.values(BASE).flat().length} cose</button></div>`);
 $('vb-go').onclick=()=>{const v=$('vb-t').value,have=new Set(of('valigia').filter(x=>x.viaggio===v).map(x=>x.ogg));let n=0;for(const[c,l]of Object.entries(BASE))for(const o of l)if(!have.has(o))put(uid(),{leaf:'valigia',viaggio:v,ogg:o,cat:c,ts:Date.now()+n++},1);$('out').hidden=true;render();toast(quanti(n,'cosa aggiunta','cose aggiunte')+' alla valigia',false)}}]];
TOOLS.viaggi=[['Copia l’itinerario',()=>{const V=of('viaggi').filter(x=>x.stato!=='Sogno').sort((a,b)=>(b.dal||'').localeCompare(a.dal||''));if(!V.length)return show('Nessun viaggio.');const x=V.find(v=>(v.al||v.dal||'')>=today())||V[0];
 copy([`${x.nome}${x.dest?' · '+x.dest:''} (${fdate(x.dal)} – ${fdate(x.al)})`,...of('itinerario').filter(i=>i.viaggio===x.nome).sort((a,b)=>((a.data||'')+(a.ora||'')).localeCompare((b.data||'')+(b.ora||''))).map(i=>`${fdate(i.data)}${i.ora?' '+i.ora:''} · ${i.tipo}: ${i.cosa||''}${i.dove?' — '+i.dove:''}${i.pren?' (pren. '+i.pren+')':''}`)].join('\n'))}]];

// ===== import estratto conto con profili e deduplica
function parseCSV(txt){txt=String(txt||'').replace(/^\ufeff/,'');const first=txt.split(/\r?\n/).find(l=>l.trim())||'';const sep=[';','\t',','].map(c=>[c,first.split(c).length]).sort((a,b)=>b[1]-a[1])[0][0];
 const rows=[];let row=[],cur='',q=false;for(let i=0;i<txt.length;i++){const c=txt[i];if(q){if(c==='"'){if(txt[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}else if(c==='"')q=true;else if(c===sep){row.push(cur.trim());cur=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&txt[i+1]==='\n')i++;row.push(cur.trim());if(row.join(''))rows.push(row);row=[];cur=''}else cur+=c}
 row.push(cur.trim());if(row.join(''))rows.push(row);return rows}
const isDate=s=>/^\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}$|^\d{4}-\d{2}-\d{2}/.test(String(s||'').trim());
let BI={rows:[]};
function bankImport(){const P=C('bank',{})||{};show(`<div style="display:grid;gap:10px"><p style="margin:0">Esporta i movimenti dall’home banking in CSV, poi caricalo o incollalo qui. Scegli una volta quali colonne usare e salvale come profilo della tua banca: i movimenti già presenti non vengono importati due volte.</p>
 <label for="bi-f">File CSV<input id="bi-f" type="file" accept=".csv,.txt,text/csv"></label><label for="bi-t">Oppure incolla il testo<textarea id="bi-t" rows="4"></textarea></label>
 <div class="row"><button class="btn ghost" type="button" id="bi-read">Leggi</button>${Object.keys(P).length?`<label for="bi-p">Profilo<select id="bi-p"><option value="">—</option>${Object.keys(P).map(k=>`<option>${esc(k)}</option>`).join('')}</select></label>`:''}</div><div id="bi-map"></div></div>`);
 $('bi-f').onchange=e=>{const f=e.target.files[0];if(f)f.text().then(t=>{$('bi-t').value=t;biRead()})};$('bi-read').onclick=biRead;if($('bi-p'))$('bi-p').onchange=biRead}
function biRead(){const rows=parseCSV($('bi-t').value);if(!rows.length){$('bi-map').innerHTML='<p class="mutd">Nessuna riga trovata.</p>';return}
 const P=(C('bank',{})||{})[$('bi-p')?.value||'']||null;const hi=rows.findIndex(r=>r.some(isDate));const head=hi>0?rows[hi-1]:null;const W=Math.max(...rows.map(r=>r.length));
 const cols=[...Array(W)].map((_,i)=>[String(i),(head&&head[i]?head[i]:'Colonna '+(i+1))+(rows[Math.max(0,hi)][i]?' · es. '+rows[Math.max(0,hi)][i].slice(0,24):'')]);
 const guess=(...res)=>{if(!head)return'';for(const re of res){const i=head.findIndex(h=>re.test(h)&&!/^data|date/i.test(h));if(i>=0)return String(i)}return''};
 const g={d:P?.d??((head?String(head.findIndex(h=>/^data|date/i.test(h))).replace('-1',''):'')||String(Math.max(0,rows[Math.max(0,hi)].findIndex(isDate)))),desc:P?.desc??guess(/descr/i,/causale|dettagl|benefic|operaz/i),imp:P?.imp??guess(/^importo|amount|^valore/i),ent:P?.ent??guess(/entrat|avere|accredit/i),usc:P?.usc??guess(/uscit|dare|addebit/i),conto:P?.conto??conti()[0]};
 const sel=(id,l,v,opt=true)=>`<label for="${id}">${l}<select id="${id}">${opt?'<option value="">—</option>':''}${cols.map(([k,t])=>`<option value="${k}"${k===v?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
 BI={rows:hi>=0?rows.slice(hi):rows};
 $('bi-map').innerHTML=`<p class="mutd" style="margin:0">${BI.rows.length} righe con una data.</p><div class="two">${sel('bi-d','Data',g.d,false)}${sel('bi-desc','Descrizione',g.desc)}</div><div class="two">${sel('bi-imp','Importo (con segno)',g.imp)}<label for="bi-c">Conto<select id="bi-c">${conti().map(c=>`<option${c===g.conto?' selected':''}>${esc(c)}</option>`).join('')}</select></label></div><div class="two">${sel('bi-ent','Oppure: colonna Entrate',g.ent)}${sel('bi-usc','e colonna Uscite',g.usc)}</div>
 <div class="two"><label for="bi-n">Salva come profilo (nome della banca)<input id="bi-n" type="text" value="${esc($('bi-p')?.value||'')}" placeholder="es. Fineco"></label></div><div class="row"><button class="btn" type="button" id="bi-go">Importa</button><span class="mutd" id="bi-m"></span></div>`;
 const prev=()=>{const r=biRows();$('bi-m').textContent=`${r.filter(x=>!x.dup).length} nuovi, ${r.filter(x=>x.dup).length} già presenti (saltati)`};$('bi-map').onchange=prev;prev();$('bi-go').onclick=biGo}
function biRows(){const g=id=>$(id).value,d=+g('bi-d'),ds=g('bi-desc'),im=g('bi-imp'),en=g('bi-ent'),us=g('bi-usc');const ex={};const key=(dt,tp,v)=>dt+'|'+tp+'|'+v.toFixed(2);
 for(const m of of('movimenti'))if(m.data){const k=key(m.data,m.tipo,num(m.imp));ex[k]=(ex[k]||0)+1}
 const learn={};for(const m of of('movimenti').sort((a,b)=>(a.data||'').localeCompare(b.data||'')))if(m.cat&&m.cat!=='Altro')learn[normD(m.desc)]=m.cat;
 const out=[];for(const r of BI.rows){if(!isDate(r[d]))continue;let v=0;if(im!=='')v=dnum(r[+im]);else{const a=en!==''?Math.abs(dnum(r[+en])):0,b=us!==''?Math.abs(dnum(r[+us])):0;v=a-b}const dt=ddate(r[d]);if(!v||!dt)continue;
  const o={leaf:'movimenti',data:dt,desc:ds!==''?r[+ds]:'',imp:Math.abs(v),tipo:v<0?'Uscita':'Entrata',conto:g('bi-c')};o.cat=learn[normD(o.desc)]||pickCat('Altro');
  const k=key(o.data,o.tipo,o.imp);if(ex[k]>0){ex[k]--;out.push({...o,dup:true})}else out.push(o)}return out}
function biGo(){const r=biRows().filter(x=>!x.dup);let n=0;for(const o of r)put(uid(),{...o,ts:Date.now()+n++},1);const nm=$('bi-n').value.trim();if(nm){cfg={...cfg,bank:{...(C('bank',{})||{}),[nm]:{d:$('bi-d').value,desc:$('bi-desc').value,imp:$('bi-imp').value,ent:$('bi-ent').value,usc:$('bi-usc').value,conto:$('bi-c').value}}};putCfg()}
 $('out').hidden=true;render();toast(`${n} movimenti importati${nm?' · profilo «'+nm+'» salvato':''}. Le categorie sono riprese dai movimenti simili: controllale.`,false)}

// ===== spese di Proprietà riportate nel Cash flow
const LINKED=['spese-veicolo','spese-casa','casa','spese-viaggio','clinica','versamenti','proventi','operazioni','spese-gruppo'];
const pickCat=want=>{const c=cats();return c.includes(want)?want:c.includes('Altro')?'Altro':c[0]};
function syncMv(id,o,quiet=1){
 if(XSYNC[o.leaf])return XSYNC[o.leaf](id,o,quiet);
 if(o.leaf==='movimenti'){if(o.src||o.auto)return 0;const A=of('conti').find(c=>c.nome===o.conto);const mk=(k,obj)=>{const mid=k+id;if(obj)put(mid,{...obj,src:id,auto:1,ts:items.get(mid)?.ts||Date.now()},quiet);else if(items.has(mid))del(mid)};let sp=null,cb=null,fe=null;
  if(A&&o.tipo==='Uscita'){const ar=num(A.arr);if(ar&&A.spicA&&A.spicA!==o.conto){const r=Math.ceil(num(o.imp)/ar-1e-9)*ar-num(o.imp);const v=Math.round(r*(num(A.molt)||1)*100)/100;if(v>0.004)sp={leaf:'movimenti',data:o.data,tipo:'Giroconto',imp:v,conto:o.conto,verso:A.spicA,cat:'Spiccioli',desc:'Spiccioli: '+(o.desc||o.cat||'')}}
   if(num(A.cb))cb={leaf:'movimenti',data:o.data,tipo:'Entrata',imp:Math.round(num(o.imp)*num(A.cb))/100,conto:A.cbA||o.conto,cat:pickCat('Cashback'),desc:'Cashback: '+(o.desc||o.cat||'')}}
  if(A&&o.tipo==='Giroconto'&&num(A.feeBon))fe={leaf:'movimenti',data:o.data,tipo:'Uscita',imp:num(A.feeBon),conto:o.conto,cat:pickCat('Commissioni e costi'),desc:'Commissione bonifico'};
  mk('sp-',sp);mk('cb-',cb);mk('fe-',fe);return 0}
 if(o.leaf==='versamenti'){const mid='mv-'+id,prev=items.get(mid);if(!num(o.imp)||!o.da){if(prev)del(mid);return 0}const pre=o.tipo==='Prelievo';const base={leaf:'movimenti',data:o.data||today(),imp:num(o.imp),cat:'Investimenti',desc:(pre?'Prelievo':'Versamento')+(o.note?' · '+o.note:''),src:id,ts:prev?.ts||Date.now()};
  put(mid,o.a?{...base,tipo:'Giroconto',conto:pre?o.a:o.da,verso:pre?o.da:o.a}:{...base,tipo:pre?'Entrata':'Uscita',conto:o.da,nostat:true},quiet);return 1}
 if(o.leaf==='proventi'){const mid='mv-'+id,prev=items.get(mid),v=num(o.netto)||num(o.lordo);if(!v||!o.conto){if(prev)del(mid);return 0}put(mid,{leaf:'movimenti',data:o.data||today(),tipo:'Entrata',imp:v,conto:o.conto,cat:pickCat('Dividendi'),desc:(o.tipo||'Provento')+' '+(o.tit||''),src:id,ts:prev?.ts||Date.now()},quiet);return 1}
 if(o.leaf==='operazioni'){const mid='mv-'+id,prev=items.get(mid),v=opTot(o);if(!v||!o.conto){if(prev)del(mid);return 0}const dv=o.tipo==='Dividendo o cedola';put(mid,{leaf:'movimenti',data:o.data||today(),tipo:o.tipo==='Acquisto'?'Uscita':'Entrata',imp:v,conto:o.conto,cat:pickCat(dv?'Dividendi':'Investimenti'),desc:o.tipo+' '+(o.tit||''),...(dv?{}:{nostat:true}),src:id,ts:prev?.ts||Date.now()},quiet);return 1}
 if(o.leaf==='spese-gruppo'){const mid='mv-'+id,prev=items.get(mid);const g=of('gruppi').find(x=>x.nome===o.gruppo);const cn=o.conto||g?.conto||conti()[0];const io=s=>String(s||'').trim().toLowerCase()==='io';
  if(o.tipo==='Rimborso'){const to=tags(o.tra)[0];if(io(o.pag)||io(to)){put(mid,{leaf:'movimenti',data:o.data||today(),tipo:io(o.pag)?'Uscita':'Entrata',imp:num(o.imp),conto:cn,cat:pickCat('Rimborsi'),desc:'Rimborso '+(io(o.pag)?'a '+to:'da '+o.pag)+' · '+(o.gruppo||''),nostat:true,src:id,ts:prev?.ts||Date.now()},quiet);return 1}if(prev)del(mid);return 0}
  if(io(o.pag)&&num(o.imp)){const P=grpPeople(o);const mine=P.some(io)?num(o.imp)/P.length:0;put(mid,{leaf:'movimenti',data:o.data||today(),tipo:'Uscita',imp:num(o.imp),altri:Math.round((num(o.imp)-mine)*100)/100,conto:cn,cat:o.cat||pickCat('Altro'),desc:(o.desc||'Spesa')+' · '+(o.gruppo||''),src:id,ts:prev?.ts||Date.now()},quiet);return 1}
  if(prev)del(mid);return 0}
 if(!LINKED.includes(o.leaf))return 0;
 if(o.leaf==='casa'){if(!o.ultima)return 0;const mid='mv-'+id+'-'+o.ultima,prev=items.get(mid);if(!num(o.costo)){if(prev)del(mid);return 0}
  put(mid,{leaf:'movimenti',data:o.ultima,tipo:'Uscita',imp:num(o.costo),cat:prev?.cat||pickCat('Casa'),conto:o.conto||prev?.conto||conti()[0],desc:['Manutenzione',o.att,o.imm].filter(Boolean).join(' · '),src:id,ts:prev?.ts||Date.now()},quiet);return 1}
 const mid='mv-'+id,prev=items.get(mid);
 if(o.leaf==='clinica'){if(!num(o.costo)){if(prev)del(mid);return 0}put(mid,{leaf:'movimenti',data:o.data||today(),tipo:'Uscita',imp:num(o.costo),cat:prev?.cat||pickCat('Salute'),conto:o.conto||prev?.conto||conti()[0],desc:[o.tipo,o.desc,o.chi&&o.chi!=='Io'?o.chi:''].filter(Boolean).join(' · '),det:o.detr==='No'?'':'Spesa sanitaria',pagam:o.pagam||prev?.pagam||'',src:id,ts:prev?.ts||Date.now()},quiet);return 1}
 if(!num(o.imp)){if(prev)del(mid);return 0}
 if(o.leaf==='spese-viaggio'){if(o.pag!=='Io'){if(prev)del(mid);return 0}put(mid,{leaf:'movimenti',data:o.data||today(),tipo:'Uscita',imp:num(o.imp),altri:has(o.quota)?Math.max(0,num(o.imp)-num(o.quota)):0,cat:prev?.cat||pickCat('Viaggi'),conto:o.conto||prev?.conto||conti()[0],desc:['Viaggio',o.viaggio,o.cat,o.desc].filter(Boolean).join(' · '),src:id,ts:prev?.ts||Date.now()},quiet);return 1}
 const auto=o.leaf==='spese-veicolo';
 put(mid,{leaf:'movimenti',data:o.data||today(),tipo:'Uscita',imp:num(o.imp),cat:prev?.cat||pickCat(auto?'Trasporti':'Casa'),conto:o.conto||prev?.conto||conti()[0],desc:[o.tipo,auto?o.veicolo:o.imm].filter(Boolean).join(' · ')+(o.note?' — '+o.note:''),src:id,ts:prev?.ts||Date.now()},quiet);return 1}
const linkedOf=id=>[...items.entries()].filter(([,v])=>v.src===id);
// ===== le sezioni si collegano per nome (viaggio, veicolo, immobile, persona, esame, libro…): se il nome cambia, cambia ovunque è usato
const LEG_P=[['interazioni','regali','prestiti','date','clinica','farmaci','valori','pressione','glicemia','vaccini'],'chi',['famiglia','amici','amore']];
const LEGAMI={viaggi:[['spese-viaggio','itinerario','valigia','diario-viaggio','prepartenza'],'viaggio'],veicoli:[['spese-veicolo'],'veicolo'],immobili:[['spese-casa','casa','lavori'],'imm'],famiglia:LEG_P,amici:LEG_P,amore:LEG_P,
 esami:[['piano','ripasso'],'esame',['esami'],'esame'],piano:[['esami','ripasso'],'esame',['piano'],'esame'],libri:[['letture','citazioni'],'libro',['libri'],'tit'],candidature:[['colloqui'],'az',['candidature'],'az'],alimenti:[['alimentazione'],'alim'],esercizi:[['serie'],'es']};
function rinomina(leaf,id,o,old){const G=LEGAMI[leaf];if(!G||!old)return 0;const[sez,campo,fam=[leaf],k='nome']=G,da=old[k],a=o[k];if(!da||!a||da===a||fam.flatMap(of).some(x=>x.id!==id&&x[k]===da))return 0;let n=0;
 for(const[i,v]of[...items])if(sez.includes(v.leaf)&&v[campo]===da){const w={...v,[campo]:a};put(i,w,1);syncMv(i,w);n++}
 // gli esercizi personali compaiono anche negli allenamenti fatti e, all'inizio di una riga, nelle schede
 if(leaf==='esercizi')for(const[i,v]of[...items]){if(v.leaf==='workout'&&Array.isArray(v.ex)&&v.ex.some(e=>e.n===da)){put(i,{...v,ex:v.ex.map(e=>e.n===da?{...e,n:a}:e)},1);n++}
  if(v.leaf==='routine'&&v.es){const es=v.es.split('\n').map(r=>r.startsWith(da+' ')||r===da?a+r.slice(da.length):r).join('\n');if(es!==v.es){put(i,{...v,es},1);n++}}}
 return n}
// un conto rinominato nella Finanza: le spese e i debiti che lo usano ne seguono il nome
function contoRinominato(S,da,a){if(!da||da===a||S.acc.some(x=>x.name===da))return;
 for(const[i,v]of[...items]){if(KB_OLD.has(v.leaf)&&!v.src)continue;let w=null;for(const f of['conto','verso'])if(v[f]===da){w=w||{...v};w[f]=a}if(!w)continue;put(i,w,1);if(S.whole?.['w-'+i])S.whole['w-'+i]=kbSig(w)}}
const backfill=leaf=>()=>{let n=0;for(const x of of(leaf))if(!linkedOf(x.id).length){const{id,...o}=x;n+=syncMv(id,o)}render();toast(n?`${quanti(n,'spesa riportata','spese riportate')} in Finanza → Movimenti`:'Erano già tutte nel cash flow',false)};
TOOLS['spese-veicolo']=[['Porta nel cash flow le spese già inserite',backfill('spese-veicolo')]];
TOOLS['spese-casa']=[['Porta nel cash flow le spese già inserite',backfill('spese-casa')]];
TOOLS['spese-viaggio']=[['Porta nel cash flow le spese già inserite',backfill('spese-viaggio')]];
TOOLS.vaccini=[['Aggiungi i richiami degli adulti',()=>{const W=whoOpts().filter(Boolean);show(`<label for="vx-c" style="display:grid;gap:6px">Per chi?<select id="vx-c">${W.map(v=>`<option>${esc(v)}</option>`).join('')}</select></label><p class="mutd">Difterite-tetano-pertosse ogni 10 anni; antinfluenzale ogni autunno (raccomandata dai 60 anni e per chi è a rischio). Il calendario completo è quello del Piano nazionale prevenzione vaccinale.</p><div class="row"><button class="btn" type="button" id="vx-go">Aggiungi</button></div>`);
 $('vx-go').onclick=()=>{const c=$('vx-c').value;const y=+yr();const oct=(new Date().getMonth()>=9?y+1:y)+'-10-15';put(uid(),{leaf:'vaccini',vacc:'Difterite-tetano-pertosse (richiamo)',chi:c,note:'Inserisci la data dell’ultimo richiamo: il prossimo è 10 anni dopo',ts:Date.now()},1);put(uid(),{leaf:'vaccini',vacc:'Antinfluenzale',chi:c,prox:oct,ts:Date.now()+1},1);$('out').hidden=true;render();toast('Richiami aggiunti',false)}}]];
TOOLS.ricette=[['Lista della spesa del menu',()=>{const m=of('ricette').filter(x=>x.menu);if(!m.length)return show('Spunta «Nel menu di questa settimana» sulle ricette che vuoi cucinare.');const t={};for(const x of m)for(const[n,g]of recipe(x).list){const k=n.toLowerCase();t[k]=t[k]||[n,0];t[k][1]+=g}copy('Lista della spesa\n'+Object.values(t).sort((a,b)=>a[0].localeCompare(b[0])).map(([n,g])=>`- ${n}${g?' '+Math.round(g)+' g':''}`).join('\n'))}]];
TOOLS.clinica=(TOOLS.clinica||[]).concat([['Porta nel cash flow i costi già inseriti',backfill('clinica')]]);
TOOLS['casa']=[['Aggiungi la checklist stagionale',()=>{const I=['',...of('immobili').map(x=>x.nome).filter(Boolean)];show(`<label for="ck-i" style="display:grid;gap:6px">Per quale immobile?<select id="ck-i">${I.map(v=>`<option value="${esc(v)}">${esc(v||'Nessuno in particolare')}</option>`).join('')}</select></label><p class="mutd">${CHECK.map(c=>esc(c[0])).join(' · ')}</p><div class="row" style="margin-top:10px"><button class="btn" type="button" id="ck-go">Aggiungi ${CHECK.length} attività</button></div>`);
 $('ck-go').onclick=()=>{const im=$('ck-i').value,have=new Set(of('casa').filter(x=>(x.imm||'')===im).map(x=>(x.att||'').toLowerCase()));let n=0;for(const[a,m,nt]of CHECK)if(!have.has(a.toLowerCase()))put(uid(),{leaf:'casa',imm:im,att:a,ogni:m,note:nt,ts:Date.now()+n++},1);$('out').hidden=true;render();toast(n+' attività aggiunte: segna «Fatto oggi» o la data dell’ultima volta',false)}}],['Porta nel cash flow gli ultimi interventi già inseriti',backfill('casa')]];
const CHECK=[['Manutenzione e controllo fumi caldaia',12,'libretto di impianto: verifica la periodicità per la tua caldaia'],['Pulizia filtri climatizzatori',6,'a inizio estate e inizio inverno'],['Sanificazione climatizzatori',12,''],['Spurgo dei termosifoni',12,'prima dell’accensione'],['Pulizia grondaie e pluviali',12,'in autunno'],['Test salvavita (pulsante T)',6,''],['Controllo rilevatori di fumo e gas',6,'e cambio batterie'],['Decalcificare rubinetti e soffioni',3,''],['Pulizia filtri cappa',3,''],['Pulizia scarichi e sifoni',6,''],['Controllo guarnizioni di infissi e sanitari',12,''],['Pulizia filtro lavatrice e lavastoviglie',3,''],['Sbrinamento e pulizia frigorifero',6,'']];

// ===== salvataggio di una voce
// dosi passate considerate prese: dall'inizio (al massimo 365 giorni fa) a ieri, solo nei giorni previsti
function medBackfill(o){if(o.prn||!o.dal)return;const y=addD(today(),-1);let d=o.dal<addD(today(),-365)?addD(today(),-365):o.dal;const pr={...(o.prese||{})};const sl=slotsOf(o);while(d<=y){if(medOn(o,d)&&(!o.al||d<=o.al))pr[d]=[...new Set([...(pr[d]||[]),...sl])];d=addD(d,1)}o.prese=pr}
// «Non ricordo quando…»: vale solo per le voci finite e toglie la data
const NOD={libri:['al',['Letto','Abbandonato']],film:['data',['Visto','Non finito']],musica:['data',['Ascoltato']],serietv:['data',['Vista']]};
function nodHook(o){const n=NOD[o.leaf];if(!n)return;const[k,done]=n;if(!done.includes(o.stato||done[0])){delete o.nod;if(k==='data')delete o[k]}else if(o.nod)delete o[k]}
function nodFx(leaf,p='f-'){if(leaf==='regali')return regFx(p);if(leaf==='farmaci')return medFx($(p+'quando'));const n=NOD[leaf];if(!n||!$(p+'nod'))return;const done=n[1].includes($(p+'stato').value);$(p+'nod').closest('label').hidden=!done;$(p+n[0]).closest('label').hidden=!done||$(p+'nod').checked}
$('f').addEventListener('change',e=>{if(e.target.id==='f-stato'||e.target.id==='f-nod')nodFx(curLeaf())});
$('qf-fields').addEventListener('change',e=>{if(e.target.id==='qi-stato'||e.target.id==='qi-nod')nodFx($('qf-leaf').value,'qi-')});
const HOOK={farmaci:(o,old)=>{medNorm(o);if(o.pregresse){medBackfill(o);delete o.pregresse}},
 candidature:(o,old)=>{const h={...(old?.hist||{})};if(o.stato&&!h[o.stato])h[o.stato]=o.stato==='Candidata'&&o.data?o.data:today();o.hist=h},
 interazioni:o=>{for(const l of['famiglia','amici','amore'])for(const p of of(l))if(p.nome===o.chi&&(!p.last||p.last<o.data)){const{id,...r}=p;put(id,{...r,last:o.data},1)}},
 alimentazione:o=>{const a=of('alimenti').find(x=>x.nome===o.alim);if(a&&num(o.g)){const k=num(o.g)/100;for(const f of['kcal','p','c','gr','fib','sale'])if(!has(o[f])&&has(a[f]))o[f]=Math.round(num(a[f])*k*10)/10;if(!o.desc)o.desc=a.nome}},
 movimenti:o=>{if(o.tipo==='Giroconto'){o.cat=o.cat&&!cats().includes(o.cat)?o.cat:'Trasferimento';o.split='';o.dividi=''}else if(o.verso)o.verso='';if(num(o.impv)&&num(o.cambio))o.imp=Math.round(num(o.impv)/num(o.cambio)*100)/100;if(o.split&&!splitOf(o).some(([c])=>c!==o.cat))delete o.split},
 libri:o=>{nodHook(o);if(o.stato==='Letto'&&!o.al&&!o.nod)o.al=today();if(o.stato==='In lettura'&&!o.dal)o.dal=today();if(o.stato==='Letto'&&num(o.pag))o.let=num(o.pag)},
 film:o=>{nodHook(o);if(o.stato==='Watchlist')for(const k of['data','voto','like','rew'])delete o[k]},
 musica:o=>{nodHook(o);if(o.stato==='Da ascoltare')for(const k of['data','voto','like','rew'])delete o[k]}
};
HOOK.desideri=(o,old)=>{const h=[...(old?.storico||[])];if(num(o.prezzo)&&(!h.length||h[h.length-1][1]!==num(o.prezzo)))h.push([today(),num(o.prezzo)]);o.storico=h.slice(-30)};
HOOK.ricorrenti=o=>{if(o.freq&&o.freq!=='Mensile'&&!o.prox){const d=mo()+'-'+p2(Math.min(28,Math.max(1,num(o.giorno)||1)));o.prox=d<today()?nextF(d,o.freq):d}if((!o.freq||o.freq==='Mensile')&&o.prox&&!o.giorno)o.giorno=+o.prox.slice(8)};
for(const l of ASSET)HOOK[l]=(o,old)=>{if(!has(o.val))return;if(!o.agg)o.agg=today();else if(old&&old.val!==o.val&&old.agg===o.agg)o.agg=today()};

