// WHOLE 3.0 · js/features/film.js
// Film: piattaforma su cui guardarli e importazione di una lista (CSV) con le copertine prese da file. Tutto resta sul dispositivo.

// ===== piattaforma: una o più, separate da virgola (x.piat). «dove» invece dice dove l'hai visto
const PIAT=['Netflix','Prime Video','Disney+','Apple TV+','HBO Max','NOW','Sky','Paramount+','RaiPlay','Mediaset Infinity','MUBI','YouTube'];
const piatK=s=>s.toLowerCase().replace(/\+/g,'plus').replace(/[^\p{L}\p{N}]/gu,'');
const PIATM=new Map([...PIAT.map(p=>[piatK(p),p]),...Object.entries({amazonprimevideo:'Prime Video',amazonprime:'Prime Video',primevideoamazon:'Prime Video',disney:'Disney+',appletv:'Apple TV+',hbo:'HBO Max',max:'HBO Max',nowtv:'NOW',paramount:'Paramount+',rai:'RaiPlay',infinity:'Mediaset Infinity'})]);
const piatNorm=v=>[...new Set(tags(String(v||'').replace(/[;|/]/g,',')).map(p=>PIATM.get(piatK(p))||p))].join(', ');
addF('film','stato',[['piat','Piattaforma dove guardarlo','g']]);
{const h=HOOK.film;HOOK.film=(o,old)=>{h(o,old);if(o.piat)o.piat=piatNorm(o.piat)}}

// ===== lettura della lista. Vanno bene Letterboxd, il CSV esportato da WHOLE o un foglio con almeno la colonna Titolo
const FCOL={tit:['name','title','titolo','film'],anno:['year','anno'],aut:['regia','regista','director','directors'],stato:['stato'],visto:['watched date','visto il'],data:['date','data'],voto:['rating','voto'],rew:['rewatch','rivisto'],like:['mi è piaciuto'],
 tag:['tags','liste: tocca quelle che hai già o scrivine una nuova','liste'],rec:['review','recensione'],piat:['piattaforma dove guardarlo','piattaforma','piattaforme','platform','streaming'],dove:['dove l’hai visto','dove'],con:['con chi'],img:['copertina','cover','poster','locandina','immagine']};
const fData=s=>{const m=String(s||'').trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);return m?`${m[3]}-${p2(+m[2])}-${p2(+m[1])}`:dslash(s)};
// {films:[{o,img,boh}]}: boh = il file non dice se il film è già visto (succede con watched.csv e watchlist.csv, che hanno le stesse colonne)
function filmCsv(txt){const R=csvParse(txt),low=r=>r.map(h=>h.trim().toLowerCase());// le liste di Letterboxd hanno prima la descrizione della lista, poi le colonne «Position, Name…»
 const el=/^letterboxd list/i.test((R[0]?.[0]||'').trim()),hi=R.findIndex(r=>(!el||low(r).includes('position'))&&low(r).some(h=>FCOL.tit.includes(h))&&(R.length<2||low(r).some(h=>Object.entries(FCOL).some(([k,v])=>k!=='tit'&&k!=='tag'&&v.includes(h)))));
 const h1=hi>=0?hi:R.length&&low(R[0]).some(h=>FCOL.tit.includes(h))?0:-1;if(h1<0)return{err:'Non trovo i titoli: la prima riga deve contenere i nomi delle colonne, per esempio Titolo, Anno, Piattaforma.'};
 const H=low(R[h1]),g=(r,k)=>{for(const n of FCOL[k]){const v=String(r[H.indexOf(n)]??'').trim();if(v)return v}return''},si=v=>/^(yes|true|s[iì]|1|x)$/i.test(v),B=R.slice(h1+1),dieci=B.some(r=>num(g(r,'voto'))>5),films=[];
 for(const r of B){const tit=g(r,'tit');if(!tit)continue;const s=g(r,'stato').toLowerCase(),v=fData(g(r,'visto')),voto=Math.min(5,Math.round(num(g(r,'voto'))/(dieci?2:1)*2)/2);
  const stato=/^(visto|watched|seen)$/.test(s)?'Visto':/^(watchlist|da vedere|to watch)$/.test(s)?'Watchlist':s==='non finito'?s[0].toUpperCase()+s.slice(1):v||voto>0?'Visto':'';
  films.push({boh:!stato,img:g(r,'img'),o:{leaf:'film',tit,anno:(g(r,'anno').match(/\d{4}/)||[''])[0],aut:g(r,'aut'),stato,data:v||fData(g(r,'data')),voto:voto||'',like:si(g(r,'like')),rew:si(g(r,'rew')),tag:g(r,'tag'),rec:g(r,'rec'),piat:piatNorm(g(r,'piat')),dove:g(r,'dove'),con:g(r,'con')}})}
 return films.length?{films}:{err:'In questo file non ci sono film.'}}

// ===== abbinamento tra nome del file e film: solo nomi uguali, a meno di accenti, maiuscole, punteggiatura e anno. Nel dubbio decide l'utente
const fKey=s=>normC(s).replace(/\s(&|and|e)\s/g,' e ').replace(/[^\p{L}\p{N}]/gu,'');
const fBase=n=>String(n||'').split(/[\\/]/).pop().replace(/\.(jpe?g|png|webp|heic|heif|gif|avif|bmp)$/i,'');
function covMatch(name,F){const b=fBase(name),lx=b.match(/^\d+-(.+?)-0-\d+-0-\d+-crop/),w=lx?lx[1]:b;
 const byImg=F.filter(f=>f.img&&fKey(fBase(f.img))===fKey(b));if(byImg.length===1)return byImg[0];
 const pul=w.replace(/\s*\(\d{1,2}\)$/,'').replace(/[\s_-]+(copia|copy)$/i,''),nud=pul.replace(/(^|[\s_.-]+)(poster|locandina|copertina|cover)([\s_.-]+|$)/ig,' ').trim();
 for(const v of new Set([w,pul,nud])){const k=fKey(v);if(!k)continue;
  const full=F.filter(f=>f.anno&&(k===f.k+f.anno||k===f.anno+f.k));if(full.length)return full.length===1?full[0]:null;
  const same=F.filter(f=>f.k===k);if(same.length)return same.length===1?same[0]:null;
  const m=v.match(/^(.*\S)[\s_.([-]+((?:19|20)\d\d)[)\]]?$/);if(m){const t=F.filter(f=>f.k===fKey(m[1])&&!f.anno);if(t.length===1)return t[0]}}
 return null}

// ===== finestra: lista e immagini, insieme o una sola delle due
let FI=null;
const fiDup=(o,F)=>F.find(x=>normC(x.tit)===normC(o.tit)&&(!x.anno||!o.anno||String(x.anno)===String(o.anno)));
function fiFilms(){const E=of('film'),F=E.map(x=>({id:x.id,tit:x.tit||'',anno:String(x.anno||''),cov:x.cov,piat:x.piat,img:''}));
 for(const c of FI.csv||[]){const d=fiDup(c.o,F);if(d){d.img=d.img||c.img;if(!d.nuovo&&!d.piat&&c.o.piat)d.addPiat=c.o.piat}else F.push({id:c.id,tit:c.o.tit,anno:c.o.anno,img:c.img,nuovo:c})}
 const seen={};for(const f of F){f.k=fKey(f.tit);const l=f.tit+(f.anno?` (${f.anno})`:'');seen[l]=(seen[l]||0)+1;f.lab=l+(seen[l]>1?` · ${seen[l]}`:'')}
 return F}
const fiFind=v=>{const t=normC(v);if(!t)return null;const l=FI.F.filter(f=>normC(f.lab)===t);if(l.length===1)return l[0];const s=FI.F.filter(f=>normC(f.tit)===t);return s.length===1?s[0]:null};
function fiMatch(){FI.F=fiFilms();const used=new Set();for(const m of FI.imgs)if(m.man){const f=fiFind(m.val);if(f)used.add(f.id)}
 for(const m of FI.imgs){if(m.man)continue;const f=covMatch(m.file.name,FI.F);m.val='';m.msg='';m.ok=false;if(!f)continue;
  if(used.has(f.id))m.msg=`Hai già scelto un’immagine per «${f.lab}».`;else if(f.cov)m.msg=`«${f.lab}» ha già una copertina: scrivi il titolo per sostituirla.`;else{m.val=f.lab;m.ok=true;used.add(f.id)}}}
const fiRow=(m,i)=>`<li><img src="${m.url}" alt="" loading="lazy" decoding="async"><label for="fi-${i}"><span>${esc(m.file.name)}</span><input id="fi-${i}" data-fii="${i}" type="text" list="fi-dl" autocomplete="off" placeholder="Scrivi il titolo del film" value="${esc(m.val)}"><small role="status">${esc(m.msg||'')}</small></label></li>`;
const nFilm=n=>n===1?'1 film':n+' film',nCop=n=>n===1?'1 copertina':n+' copertine';
function fiDraw(){const nu=FI.F.filter(f=>f.nuovo),ag=FI.F.filter(f=>f.addPiat).length,boh=nu.some(f=>f.nuovo.boh),no=FI.imgs.map((m,i)=>[m,i]).filter(([m])=>!m.ok),si=FI.imgs.map((m,i)=>[m,i]).filter(([m])=>m.ok);
 $('fi-csvm').textContent=FI.err||(FI.csv?`${nu.length===1?'1 film nuovo':nu.length+' film nuovi'}${FI.csv.length>nu.length?`, ${FI.csv.length-nu.length} già presenti`:''}.${ag?` Aggiungo la piattaforma a ${nFilm(ag)} che non l’avevano.`:''}`:'Da Letterboxd o da un foglio con Titolo, Anno e, se vuoi, Piattaforma. Se i film sono già in WHOLE, salta questo passaggio.');
 $('fi-st').hidden=!boh;$('fi-st').querySelector(`[value="${FI.stato}"]`).checked=true;
 $('fi-imgm').textContent=FI.imgs.length?`${si.length} di ${FI.imgs.length} abbinate da sole.`:'Scegline quante vuoi insieme. Se il file ha il nome del film, per esempio «Il padrino.jpg», l’abbinamento è automatico.';
 $('fi-dl').innerHTML=FI.F.map(f=>`<option value="${esc(f.lab)}">`).join('');
 $('fi-list').innerHTML=(no.length?`<h3>Da abbinare: ${no.length}</h3><p class="mutd">Quelle senza titolo non vengono importate.</p><ul class="fil">${no.map(([m,i])=>fiRow(m,i)).join('')}</ul>`:'')+(si.length?`<details><summary>Abbinate: ${si.length}. Controlla</summary><ul class="fil">${si.map(([m,i])=>fiRow(m,i)).join('')}</ul></details>`:'');fiBtn()}
function fiBtn(){const n=FI.F.filter(f=>f.nuovo).length,a=FI.F.filter(f=>f.addPiat).length,c=FI.imgs.filter(m=>fiFind(m.val)).length,b=$('fi-go');b.disabled=!(n||a||c);b.textContent=n||c?'Importa '+[n&&nFilm(n),c&&nCop(c)].filter(Boolean).join(' e '):a?'Aggiorna '+nFilm(a):'Importa'}
const fiFree=()=>{for(const m of FI?.imgs||[])URL.revokeObjectURL(m.url);FI=null};
function filmImport(){fiFree();FI={csv:null,err:'',imgs:[],stato:'Watchlist',F:[],busy:false};FI.F=fiFilms();let d=$('fid');
 if(!d){d=document.createElement('dialog');d.id='fid';d.className='syd';d.setAttribute('aria-labelledby','fi-t');document.body.appendChild(d);d.addEventListener('cancel',e=>{if(FI?.busy)e.preventDefault()});d.addEventListener('close',fiFree)}
 d.innerHTML=`<form><h2 id="fi-t">Importa film e copertine</h2>
 <section><h3>1. La lista</h3><button type="button" class="btn ghost" data-fi="csv">Scegli il file CSV</button><p class="mutd" id="fi-csvm" role="status"></p><fieldset id="fi-st" hidden><legend>Il file non dice se li hai già visti. Questi film sono:</legend><label class="chk"><input type="radio" name="fi-s" value="Watchlist">Da vedere</label><label class="chk"><input type="radio" name="fi-s" value="Visto">Già visti</label></fieldset></section>
 <section><h3>2. Le copertine</h3><button type="button" class="btn ghost" data-fi="img">Scegli le immagini</button><p class="mutd" id="fi-imgm" role="status"></p><datalist id="fi-dl"></datalist><div id="fi-list"></div></section>
 <p id="fi-msg" role="status"></p><div class="row"><button class="btn" type="submit" id="fi-go">Importa</button><button class="btn ghost" type="button" data-fi="no">Annulla</button></div>${PRIVN}</form>`;fiDraw();if(!d.open)d.showModal()}
const fiPick=(accept,multiple,fn)=>{const i=Object.assign(document.createElement('input'),{type:'file',accept,multiple});i.onchange=()=>{if(FI&&!FI.busy&&i.files.length)fn([...i.files])};i.click()};
const fiTxt=async f=>{const b=await f.arrayBuffer();try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){return new TextDecoder('windows-1252').decode(b)}};
async function fiCsv(f){const s=FI,r=filmCsv(await fiTxt(f));if(FI!==s)return;FI.err=r.err||'';FI.csv=r.films?r.films.map(c=>({...c,id:uid()})):null;
 if(FI.csv)FI.stato=/watch-?_?list|da.?vedere/i.test(f.name)?'Watchlist':/watched|vist[io]/i.test(f.name)||FI.csv.some(c=>c.boh&&c.o.data)?'Visto':'Watchlist';fiMatch();fiDraw()}
function fiImgs(fs){for(const file of fs)if(/^image\//.test(file.type||'image/')&&!FI.imgs.some(m=>m.file.name===file.name&&m.file.size===file.size&&m.file.lastModified===file.lastModified))FI.imgs.push({file,url:URL.createObjectURL(file),val:''});fiMatch();fiDraw()}
async function fiGo(){if(!ready||!FI||FI.busy)return;const s=FI,I=new Map();for(const m of s.imgs){const f=fiFind(m.val);if(!f)continue;if(I.has(f.id)){$('fi-msg').textContent=`Hai scelto due immagini per «${f.lab}»: lasciane una.`;return}I.set(f.id,m)}
 s.busy=true;for(const b of $('fid').querySelectorAll('button,input'))b.disabled=true;let n=0,a=0,c=0,ko=[],pieno=false;
 // prima i film, poi le copertine: se un'immagine non si apre, la lista è comunque salva
 for(const f of s.F){if(f.nuovo){const o={...f.nuovo.o,ts:Date.now()+n};if(f.nuovo.boh){o.stato=s.stato;if(o.stato==='Visto'&&!o.data)o.nod=true}HOOK.film(o);for(const k of Object.keys(o))if(o[k]===''||o[k]===undefined||o[k]===false)delete o[k];put(f.id,o,1);n++}
  else if(f.addPiat&&items.get(f.id)&&!items.get(f.id).piat){put(f.id,{...items.get(f.id),piat:f.addPiat},1);a++}}
 let i=0;for(const[id,m]of I){$('fi-msg').textContent=`Preparo le copertine: ${++i} di ${I.size}…`;
  try{const d=await covImg(m.file),k='cv-'+uid();if(!items.has(id))continue;covC.set(k,d);await Vault.filePut(k,d);if(items.has(id)){put(id,{...items.get(id),cov:k},1);c++}}
  catch(e){if(e?.name==='QuotaExceededError'){pieno=true;break}ko.push(m.file.name)}}
 s.busy=false;$('fid').close();render();
 toast((n||c||a?`Importati ${[n&&nFilm(n),c&&nCop(c)].filter(Boolean).join(' e ')||'gli aggiornamenti'}.`:'Nessuna copertina importata.')+(a?` Piattaforma aggiunta a ${nFilm(a)}.`:''),false);
 if(pieno)show('Lo spazio sul dispositivo è finito: alcune copertine non sono state salvate.');else if(ko.length)show(`Non riesco ad aprire ${ko.length===1?'questa immagine':'queste immagini'}: ${ko.map(esc).join(', ')}. Prova con file JPG o PNG.`)}
document.addEventListener('click',e=>{const k=e.target.closest?.('[data-fi]')?.dataset.fi;if(!k||!FI||FI.busy)return;if(k==='no')$('fid').close();else if(k==='csv')fiPick('.csv,text/csv,text/comma-separated-values',false,f=>fiCsv(f[0]));else fiPick('image/*',true,fiImgs)});
document.addEventListener('input',e=>{const i=e.target.dataset?.fii;if(i===undefined||!FI)return;const m=FI.imgs[i],v=e.target.value,f=fiFind(v);m.val=v;m.man=true;e.target.closest('li').querySelector('small').textContent=!v.trim()?'':!f?'Non trovo un solo film con questo titolo: sceglilo dai suggerimenti.':f.cov?'Sostituisce la copertina di adesso.':'Abbinata.';fiBtn()});
document.addEventListener('change',e=>{if(e.target.name==='fi-s'&&FI)FI.stato=e.target.value});
document.addEventListener('submit',e=>{if(!e.target.closest('#fid'))return;e.preventDefault();fiGo()});
TOOLS.film=(TOOLS.film||[]).concat([['Importa film e copertine',filmImport]]);
