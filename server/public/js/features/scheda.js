// WHOLE 3.0 · js/features/scheda.js
// Creare e modificare una scheda con la stessa schermata dell'allenamento: SK è la bozza, ED() quello che si sta compilando.
// Nella scheda salvata `ex` ha una riga per serie; `es` è lo stesso contenuto in testo. Se il testo cambia da solo (`exDa` diverso) vale il testo.
let SK=null;
const ED=()=>HV.sk&&SK||LV;
const skCampi=t=>fields(t).flatMap(k=>k==='rep'?['rmin','rmax']:[k]);
const skPieno=v=>has(v)&&v!=='';
const skSerie=({t,tg})=>({t,...Object.fromEntries(Object.entries(tg||{}).filter(([,v])=>num(v)))});
function rtEx(r){if(Array.isArray(r.ex)&&r.exDa===r.es&&r.ex.every(e=>e?.n&&Array.isArray(e.sets)))return JSON.parse(JSON.stringify(r.ex));return parseRt(r.es).map(e=>{const x=mkEx(e.n,e);return{...x,sets:x.sets.map(skSerie)}})}
const rtVoce=ex=>{const es=ex.map(rtLine).join('\n');return{ex,es,exDa:es}};
// valore che una casella vuota prende dalla serie di lavoro sopra
function skSopra(e,j,k){if(setK(e.sets[j])!=='N')return'';for(let i=j-1;i>=0;i--){const s=e.sets[i];if(setK(s)!=='N')continue;if(k==='rmin'||k==='rmax'){if(skPieno(s.rmin)||skPieno(s.rmax))return skPieno(s[k])?s[k]:s[k==='rmin'?'rmax':'rmin']}else if(skPieno(s[k]))return s[k]}return''}
function skVuoto(e,j,k){const s=e.sets[j];if(k==='rmax'&&skPieno(s.rmin))return s.rmin;if(k==='rmin'&&skPieno(s.rmax))return s.rmax;if(k==='kg'&&isCoda(s))return'auto';return skSopra(e,j,k)}
function skPulisci(e){const t=exInfo(e.n).t,F=skCampi(t),tu=e.tut&&REPT.includes(t);
 const sets=e.sets.map((s,j)=>{const o={t:s.t};for(const k of F){const v=skPieno(s[k])?s[k]:skVuoto(e,j,k);if(num(v))o[k]=num(v)}if(o.rmin>o.rmax)[o.rmin,o.rmax]=[o.rmax,o.rmin];return o});
 return{n:e.n,rest:num(e.rest),ss:e.ss||'',note:String(e.note||'').trim(),...(tu?{tut:true}:{}),...(tu&&tempoS(e.tempo)?{tempo:e.tempo}:{}),sets}}
// da un allenamento fatto: con lo stesso carico le ripetizioni diventano un intervallo, altrimenti ogni serie tiene le sue
function rtDaW(w){return w.ex.map(e=>{const N=e.sets.filter(s=>setK(s)==='N'),R=N.map(s=>num(s.rep)).filter(Boolean),un=new Set(N.map(s=>num(s.kg))).size<2&&R.length;
 return{n:e.n,rest:num(e.rest),ss:e.ss||'',note:e.note||'',...(e.tut?{tut:true}:{}),...(e.tempo?{tempo:e.tempo}:{}),sets:e.sets.map(s=>{if(isCoda(s))return{t:s.t};const g=un&&setK(s)==='N';return skSerie({t:s.t,tg:{kg:s.kg,sec:s.sec,km:s.km,rmin:g?Math.min(...R):s.rep,rmax:g?Math.max(...R):s.rep}})})}})}
const skFirma=s=>JSON.stringify([s.nome,s.cartella,s.note,s.ex]);
// porta in vista la schermata senza dover scorrere oltre la testata della sezione
const skSu=()=>setTimeout(()=>document.querySelector('.hevy')?.scrollIntoView({block:'start'}),0);
function skVai(){HV.sk=true;HV.tab='allena';HV.ex=null;HV.sum=null;HV.pick=false;lvSave();if(state.area&&curLeaf()==='workout')render();else go('workout');skSu()}
// le caselle uguali alla serie sopra si riaprono vuote: così cambiando la prima cambiano tutte
function skSnella(e){const F=skCampi(exInfo(e.n).t);for(let j=e.sets.length-1;j>0;j--){const s=e.sets[j];if(setK(s)!=='N')continue;for(const G of[['rmin','rmax'],['kg'],['sec'],['km']])if(F.includes(G[0])&&G.every(k=>skPieno(s[k])&&num(s[k])===num(skSopra(e,j,k))))for(const k of G)delete s[k]}return e}
async function skApri(id){if(SK&&!(id&&SK.editId===id)&&skFirma(SK)!==SK.base){const v=await choose(`La scheda «${SK.nome||'senza nome'}» non è ancora salvata.`,[['r','Riprendila'],['n','Eliminala e continua','danger']]);if(!v)return;if(v==='r')return skVai()}
 else if(SK&&id&&SK.editId===id)return skVai();
 const r=id&&items.get(id)||{};SK={nome:r.nome||'',cartella:r.cartella||'',note:r.note||'',editId:id||'',ex:id?rtEx(r).map(skSnella):[]};SK.base=skFirma(SK);skVai()}
function skFine(){SK=null;HV.sk=false;HV.pick=false;KV.removeItem('whole-scheda')}
function skSalva(){const ex=SK.ex.filter(e=>e.sets.length).map(skPulisci);ssClean(ex);if(!ex.length){toast('Aggiungi almeno un esercizio prima di salvare',false);return}
 const id=SK.editId||uid(),old=items.get(id),o={...(old||{}),leaf:'routine',nome:SK.nome.trim()||'Scheda',...rtVoce(ex),ts:old?.ts||Date.now()};for(const k of['cartella','note'])if(SK[k].trim())o[k]=SK[k].trim();else delete o[k];
 put(id,o,1);skFine();render();skSu();toast(`Scheda «${o.nome}» salvata`,false)}
function skAnnulla(){if(skFirma(SK)===SK.base){skFine();render();return}ask(SK.editId?'Annullare le modifiche a questa scheda?':'Eliminare questa scheda non salvata?',{ok:SK.editId?'Annulla le modifiche':'Elimina',no:'Continua a scrivere',danger:true}).then(y=>{if(y&&SK){skFine();render()}})}
const skAvviso=()=>SK&&!HV.sk?`<div class="hv-sg sk-av"><span><b>Scheda non salvata</b> ${esc(SK.nome||'Senza nome')}</span><button type="button" class="btn ghost sm" data-hv="skgo">Continua</button></div>`:'';
const skNs=()=>SK.ex.reduce((n,e)=>n+e.sets.filter(s=>setK(s)==='N').length,0);
function skTesta(){const F=[...new Set(['Le mie schede',...of('routine').map(r=>r.cartella).filter(Boolean)])];
 return`<div class="hv-top"><div class="hv-tt"><input id="hv-name" data-hf="nome" value="${esc(SK.nome)}" placeholder="Nome della scheda" aria-label="Nome della scheda"><div class="row"><button type="button" class="btn" data-hv="sksave">Salva</button><button type="button" class="btn ghost" data-hv="skx">Annulla</button></div></div>
 <div class="hv-kp"><div><span>Esercizi</span><b id="sk-ne">${SK.ex.length}</b></div><div><span>Serie</span><b id="sk-ns">${skNs()}</b></div></div></div>
 <details class="hv-more sk-c"><summary>Cartella e note</summary><label>Cartella<input data-hf="cartella" list="sk-dl" value="${esc(SK.cartella)}" placeholder="Le mie schede" autocomplete="off"></label><datalist id="sk-dl">${F.map(f=>`<option value="${esc(f)}">`).join('')}</datalist><label>Note<textarea data-hf="note" rows="2">${esc(SK.note)}</textarea></label></details>`}
// la sezione Schede: elenco, più il vecchio modulo a righe di testo per chi vuole incollarne una
const rtTesta=()=>`<div class="box sk-t"><h3>Nuova scheda</h3><p class="mutd">Aggiungi esercizi, serie, carichi e recuperi con la stessa schermata dell’allenamento.</p><div class="row"><button type="button" class="btn" data-hv="newrt">Crea una scheda</button><button type="button" class="btn ghost" data-hv="rttx" aria-expanded="${!!HV.rtx}">Incolla come testo</button></div></div>`;
