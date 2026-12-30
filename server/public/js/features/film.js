// WHOLE 3.0 · js/features/film.js
// Film: piattaforma su cui guardarli e importazione di una lista (CSV) con le copertine prese da file. Tutto resta sul dispositivo.

// ===== piattaforma: una o più, separate da virgola (x.piat). «dove» invece dice dove l'hai visto
const PIAT=['Netflix','Prime Video','Disney+','Apple TV+','HBO Max','NOW','Sky','Paramount+','RaiPlay','Mediaset Infinity','MUBI','YouTube'];
const piatK=s=>s.toLowerCase().replace(/\+/g,'plus').replace(/[^\p{L}\p{N}]/gu,'');
const PIATM=new Map([...PIAT.map(p=>[piatK(p),p]),...Object.entries({amazonprimevideo:'Prime Video',amazonprime:'Prime Video',primevideoamazon:'Prime Video',disney:'Disney+',appletv:'Apple TV+',hbo:'HBO Max',max:'HBO Max',nowtv:'NOW',paramount:'Paramount+',rai:'RaiPlay',infinity:'Mediaset Infinity'})]);
const piatNorm=v=>[...new Set(tags(String(v||'').replace(/[;|/]/g,',')).map(p=>PIATM.get(piatK(p))||p))].join(', ');
// ===== genere: uno o più (x.gen), con nomi uguali per tutti i film così il filtro e la scelta a caso li trovano
const GEN=['Animazione','Avventura','Azione','Biografico','Commedia','Crime','Documentario','Drammatico','Fantascienza','Fantasy','Guerra','Horror','Musicale','Romantico','Sportivo','Storico','Supereroi','Thriller','Western'];
const GENM=new Map([...GEN.map(g=>[piatK(g),g]),...Object.entries({animation:'Animazione',adventure:'Avventura',action:'Azione',biography:'Biografico',biografia:'Biografico',comedy:'Commedia',crimine:'Crime',poliziesco:'Crime',gangster:'Crime',documentary:'Documentario',drama:'Drammatico',dramma:'Drammatico',scifi:'Fantascienza',sciencefiction:'Fantascienza',war:'Guerra',orrore:'Horror',music:'Musicale',musical:'Musicale',musica:'Musicale',romance:'Romantico',romantic:'Romantico',sentimentale:'Romantico',sport:'Sportivo',history:'Storico',storia:'Storico',superhero:'Supereroi'})]);
const genNorm=v=>[...new Set(tags(String(v||'').replace(/[;|/]/g,',')).map(g=>GENM.get(piatK(g))||g))].join(', ');
addF('film','aut',[['gen','Genere','g']]);
addF('film','stato',[['piat','Piattaforma dove guardarlo','g']]);
// titolo con cui il film era salvato prima di quello italiano: serve a riconoscerlo se si reimporta la stessa lista
addF('film','aut',[['orig','Titolo originale','t']]);
{const h=HOOK.film;HOOK.film=(o,old)=>{h(o,old);if(o.piat)o.piat=piatNorm(o.piat);if(o.gen)o.gen=genNorm(o.gen)}}

// ===== lettura della lista. Vanno bene Letterboxd, il CSV esportato da WHOLE o un foglio con almeno la colonna Titolo
const FCOL={tit:['name','title','titolo','film'],orig:['titolo originale','original title'],gen:['genere','generi','genre','genres'],anno:['year','anno'],aut:['regia','regista','director','directors'],stato:['stato'],visto:['watched date','visto il'],data:['date','data'],voto:['rating','voto'],rew:['rewatch','rivisto'],like:['mi è piaciuto'],
 tag:['tags','liste: tocca quelle che hai già o scrivine una nuova','liste'],rec:['review','recensione'],piat:['piattaforma dove guardarlo','piattaforma','piattaforme','platform','streaming'],dove:['dove l’hai visto','dove'],con:['con chi'],img:['copertina','cover','poster','locandina','immagine']};
const fData=s=>{const m=String(s||'').trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);return m?`${m[3]}-${p2(+m[2])}-${p2(+m[1])}`:dslash(s)};
// {films:[{o,img,boh}]}: boh = il file non dice se il film è già visto (succede con watched.csv e watchlist.csv, che hanno le stesse colonne)
function filmCsv(txt){const R=csvParse(txt),low=r=>r.map(h=>h.trim().toLowerCase());// le liste di Letterboxd hanno prima la descrizione della lista, poi le colonne «Position, Name…»
 const el=/^letterboxd list/i.test((R[0]?.[0]||'').trim()),hi=R.findIndex(r=>(!el||low(r).includes('position'))&&low(r).some(h=>FCOL.tit.includes(h))&&(R.length<2||low(r).some(h=>Object.entries(FCOL).some(([k,v])=>k!=='tit'&&k!=='tag'&&v.includes(h)))));
 const h1=hi>=0?hi:R.length&&low(R[0]).some(h=>FCOL.tit.includes(h))?0:-1;if(h1<0)return{err:'Non trovo i titoli: la prima riga deve contenere i nomi delle colonne, per esempio Titolo, Anno, Piattaforma.'};
 const H=low(R[h1]),g=(r,k)=>{for(const n of FCOL[k]){const v=String(r[H.indexOf(n)]??'').trim();if(v)return v}return''},si=v=>/^(yes|true|s[iì]|1|x)$/i.test(v),B=R.slice(h1+1),dieci=B.some(r=>num(g(r,'voto'))>5),films=[];
 for(const r of B){const tit=g(r,'tit');if(!tit)continue;const s=g(r,'stato').toLowerCase(),v=fData(g(r,'visto')),voto=Math.min(5,Math.round(num(g(r,'voto'))/(dieci?2:1)*2)/2);
  const stato=/^(visto|watched|seen)$/.test(s)?'Visto':/^(watchlist|da vedere|to watch)$/.test(s)?'Watchlist':s==='non finito'?s[0].toUpperCase()+s.slice(1):v||voto>0?'Visto':'';
  const im=g(r,'img'),dimg=/^data:image\/(jpeg|png|webp);base64,/.test(im)?im:'';// la copertina può stare già dentro il file
  films.push({boh:!stato,img:dimg?'':im,dimg,o:{leaf:'film',tit,anno:(g(r,'anno').match(/\d{4}/)||[''])[0],aut:g(r,'aut'),orig:g(r,'orig'),stato,data:v||fData(g(r,'data')),voto:voto||'',like:si(g(r,'like')),rew:si(g(r,'rew')),tag:g(r,'tag'),rec:g(r,'rec'),piat:piatNorm(g(r,'piat')),gen:genNorm(g(r,'gen')),dove:g(r,'dove'),con:g(r,'con')}})}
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
// stesso film: titolo o titolo originale uguali e anno compatibile; se ce n'è più d'uno, prima quello col titolo di partenza, poi quello con lo stesso anno
const fiDup=(o,F)=>{const n=[o.tit,o.orig].filter(Boolean).map(normC),w=normC(o.orig||o.tit),l=F.filter(x=>(n.includes(normC(x.tit))||x.orig&&n.includes(normC(x.orig)))&&(!x.anno||!o.anno||String(x.anno)===String(o.anno)));const p=x=>(normC(x.tit)===w||normC(x.orig||'')===w?2:0)+(o.anno&&String(x.anno)===String(o.anno)?1:0);return l.sort((a,b)=>p(b)-p(a))[0]};
// che cosa la lista aggiunge a un film già presente: riempie i campi vuoti; il titolo cambia solo se il file dice qual era («Titolo originale»)
function fiAgg(d,o){const a={};for(const k of['piat','anno','aut','gen','orig'])if(!d[k]&&o[k]&&!(k==='orig'&&normC(o.orig)===normC(o.tit)))a[k]=o[k];if(o.orig&&o.tit!==d.tit&&normC(d.tit)===normC(o.orig))a.tit=o.tit;return a}
function fiFilms(){const E=of('film'),F=E.map(x=>({id:x.id,tit:x.tit||'',anno:String(x.anno||''),cov:x.cov,piat:x.piat,aut:x.aut,gen:x.gen,orig:x.orig,img:''}));
 for(const c of FI.csv||[]){const d=fiDup(c.o,F);if(d){d.img=d.img||c.img;d.dimg=d.dimg||c.dimg;if(!d.nuovo){const a=fiAgg(d,c.o);if(Object.keys(a).length){if(a.tit)d.era=d.tit;d.agg={...d.agg,...a};Object.assign(d,a)}}}else F.push({id:c.id,tit:c.o.tit,anno:c.o.anno,orig:c.o.orig,img:c.img,dimg:c.dimg,nuovo:c})}
 const seen={};for(const f of F){f.k=fKey(f.tit);const l=f.tit+(f.anno?` (${f.anno})`:'');seen[l]=(seen[l]||0)+1;f.lab=l+(seen[l]>1?` · ${seen[l]}`:'')}
 return F}
const fiFind=v=>{const t=normC(v);if(!t)return null;const l=FI.F.filter(f=>normC(f.lab)===t);if(l.length===1)return l[0];const s=FI.F.filter(f=>normC(f.tit)===t);return s.length===1?s[0]:null};
function fiMatch(){FI.F=fiFilms();const used=new Set();for(const m of FI.imgs)if(m.man){const f=fiFind(m.val);if(f)used.add(f.id)}
 for(const m of FI.imgs){if(m.man)continue;const f=covMatch(m.file.name,FI.F);m.val='';m.msg='';m.ok=false;if(!f)continue;
  if(used.has(f.id))m.msg=`Hai già scelto un’immagine per «${f.lab}».`;else if(f.cov)m.msg=`«${f.lab}» ha già una copertina: scrivi il titolo per sostituirla.`;else{m.val=f.lab;m.ok=true;used.add(f.id)}}}
const fiRow=(m,i)=>`<li><img src="${m.url}" alt="" loading="lazy" decoding="async"><label for="fi-${i}"><span>${esc(m.file.name)}</span><input id="fi-${i}" data-fii="${i}" type="text" list="fi-dl" autocomplete="off" placeholder="Scrivi il titolo del film" value="${esc(m.val)}"><small role="status">${esc(m.msg||'')}</small></label></li>`;
const nFilm=n=>n===1?'1 film':n+' film',nCop=n=>n===1?'1 copertina':n+' copertine';
function fiDraw(){const nu=FI.F.filter(f=>f.nuovo),ag=FI.F.filter(f=>f.agg),boh=nu.some(f=>f.nuovo.boh),no=FI.imgs.map((m,i)=>[m,i]).filter(([m])=>!m.ok),si=FI.imgs.map((m,i)=>[m,i]).filter(([m])=>m.ok);
 $('fi-csvm').textContent=FI.err||(FI.csv?`${nu.length===1?'1 film nuovo':nu.length+' film nuovi'}${FI.csv.length>nu.length?`, ${FI.csv.length-nu.length} già presenti`:''}.${ag.length?` Completo i dati di ${nFilm(ag.length)}.`:''}${fiDentro().length?` Il file contiene ${nCop(fiDentro().length)}.`:''}`:'Da Letterboxd o da un foglio con Titolo, Anno e, se vuoi, Piattaforma. Se i film sono già in WHOLE, salta questo passaggio.');
 $('fi-agg').innerHTML=ag.length?`<details><summary>Che cosa cambia: ${nFilm(ag.length)}</summary><ul class="fia">${ag.map(f=>`<li>${f.era?`${esc(f.era)} → `:''}<b>${esc(f.tit)}</b>${[f.agg.anno,f.agg.aut,f.agg.gen,f.agg.piat].filter(Boolean).map(v=>' · '+esc(v)).join('')}</li>`).join('')}</ul></details>`:'';
 $('fi-st').hidden=!boh;$('fi-st').querySelector(`[value="${FI.stato}"]`).checked=true;
 $('fi-imgm').textContent=FI.imgs.length?`${si.length} di ${FI.imgs.length} abbinate da sole.`:'Scegline quante vuoi insieme. Se il file ha il nome del film, per esempio «Il padrino.jpg», l’abbinamento è automatico.';
 $('fi-dl').innerHTML=FI.F.map(f=>`<option value="${esc(f.lab)}">`).join('');
 $('fi-list').innerHTML=(no.length?`<h3>Da abbinare: ${no.length}</h3><p class="mutd">Quelle senza titolo non vengono importate.</p><ul class="fil">${no.map(([m,i])=>fiRow(m,i)).join('')}</ul>`:'')+(si.length?`<details><summary>Abbinate: ${si.length}. Controlla</summary><ul class="fil">${si.map(([m,i])=>fiRow(m,i)).join('')}</ul></details>`:'');fiBtn()}
function fiBtn(){const n=FI.F.filter(f=>f.nuovo).length,a=FI.F.filter(f=>f.agg).length,c=new Set([...FI.imgs.map(m=>fiFind(m.val)?.id).filter(Boolean),...fiDentro().map(f=>f.id)]).size,b=$('fi-go');b.disabled=!(n||a||c);b.textContent=n||c?'Importa '+[n&&nFilm(n),c&&nCop(c)].filter(Boolean).join(' e '):a?'Aggiorna '+nFilm(a):'Importa'}
const fiDentro=()=>FI.F.filter(f=>f.dimg&&!f.cov);// film senza copertina che la trovano nel file
const fiFree=()=>{for(const m of FI?.imgs||[])URL.revokeObjectURL(m.url);FI=null};
function filmImport(){fiFree();FI={csv:null,err:'',imgs:[],stato:'Watchlist',F:[],busy:false};FI.F=fiFilms();let d=$('fid');
 if(!d){d=document.createElement('dialog');d.id='fid';d.className='syd';d.setAttribute('aria-labelledby','fi-t');document.body.appendChild(d);d.addEventListener('cancel',e=>{if(FI?.busy)e.preventDefault()});d.addEventListener('close',fiFree)}
 d.innerHTML=`<form><h2 id="fi-t">Importa film e copertine</h2>
 <section><h3>1. La lista</h3><button type="button" class="btn ghost" data-fi="csv">Scegli il file CSV</button><p class="mutd" id="fi-csvm" role="status"></p><div id="fi-agg"></div><fieldset id="fi-st" hidden><legend>Il file non dice se li hai già visti. Questi film sono:</legend><label class="chk"><input type="radio" name="fi-s" value="Watchlist">Da vedere</label><label class="chk"><input type="radio" name="fi-s" value="Visto">Già visti</label></fieldset></section>
 <section><h3>2. Le copertine</h3><button type="button" class="btn ghost" data-fi="img">Scegli le immagini</button><p class="mutd" id="fi-imgm" role="status"></p><datalist id="fi-dl"></datalist><div id="fi-list"></div></section>
 <p id="fi-msg" role="status"></p><div class="row"><button class="btn" type="submit" id="fi-go">Importa</button><button class="btn ghost" type="button" data-fi="no">Annulla</button></div>${PRIVN}</form>`;fiDraw();if(!d.open)d.showModal()}
const fiPick=(accept,multiple,fn)=>{const i=Object.assign(document.createElement('input'),{type:'file',accept,multiple});i.onchange=()=>{if(FI&&!FI.busy&&i.files.length)fn([...i.files])};i.click()};
const fiTxt=async f=>{const b=await f.arrayBuffer();try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){return new TextDecoder('windows-1252').decode(b)}};
async function fiCsv(f){const s=FI,r=filmCsv(await fiTxt(f));if(FI!==s)return;FI.err=r.err||'';FI.csv=r.films?r.films.map(c=>({...c,id:uid()})):null;
 if(FI.csv)FI.stato=/watch-?_?list|da.?vedere/i.test(f.name)?'Watchlist':/watched|vist[io]/i.test(f.name)||FI.csv.some(c=>c.boh&&c.o.data)?'Visto':'Watchlist';fiMatch();fiDraw()}
function fiImgs(fs){for(const file of fs)if(/^image\//.test(file.type||'image/')&&!FI.imgs.some(m=>m.file.name===file.name&&m.file.size===file.size&&m.file.lastModified===file.lastModified))FI.imgs.push({file,url:URL.createObjectURL(file),val:''});fiMatch();fiDraw()}
const dBlob=u=>{const b=atob(u.slice(u.indexOf(',')+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a],{type:u.slice(5,u.indexOf(';'))})};
async function fiGo(){if(!ready||!FI||FI.busy)return;const s=FI,I=new Map();for(const m of s.imgs){const f=fiFind(m.val);if(!f)continue;if(I.has(f.id)){$('fi-msg').textContent=`Hai scelto due immagini per «${f.lab}»: lasciane una.`;return}I.set(f.id,m)}
 for(const f of fiDentro())if(!I.has(f.id))I.set(f.id,{dimg:f.dimg,file:{name:f.lab}});
 s.busy=true;for(const b of $('fid').querySelectorAll('button,input'))b.disabled=true;let n=0,a=0,c=0,ko=[],pieno=false;
 // prima i film, poi le copertine: se un'immagine non si apre, la lista è comunque salva
 for(const f of s.F){if(f.nuovo){const o={...f.nuovo.o,ts:Date.now()+n};if(f.nuovo.boh){o.stato=s.stato;if(o.stato==='Visto'&&!o.data)o.nod=true}HOOK.film(o);for(const k of Object.keys(o))if(o[k]===''||o[k]===undefined||o[k]===false)delete o[k];put(f.id,o,1);n++}
  else if(f.agg&&items.get(f.id)){put(f.id,{...items.get(f.id),...f.agg},1);a++}}
 let i=0;for(const[id,m]of I){$('fi-msg').textContent=`Preparo le copertine: ${++i} di ${I.size}…`;
  try{const d=await covImg(m.dimg?dBlob(m.dimg):m.file),k='cv-'+uid();if(!items.has(id))continue;covC.set(k,d);await Vault.filePut(k,d);if(items.has(id)){put(id,{...items.get(id),cov:k},1);c++}}
  catch(e){if(e?.name==='QuotaExceededError'){pieno=true;break}ko.push(m.file.name)}}
 s.busy=false;$('fid').close();render();
 toast((n||c||a?`Importati ${[n&&nFilm(n),c&&nCop(c)].filter(Boolean).join(' e ')||'gli aggiornamenti'}.`:'Nessuna copertina importata.')+(a?` Dati completati per ${nFilm(a)}.`:''),false);
 if(pieno)show('Lo spazio sul dispositivo è finito: alcune copertine non sono state salvate.');else if(ko.length)show(`Non riesco ad aprire ${ko.length===1?'questa immagine':'queste immagini'}: ${ko.map(esc).join(', ')}. Prova con file JPG o PNG.`)}
document.addEventListener('click',e=>{const k=e.target.closest?.('[data-fi]')?.dataset.fi;if(!k||!FI||FI.busy)return;if(k==='no')$('fid').close();else if(k==='csv')fiPick('.csv,text/csv,text/comma-separated-values',false,f=>fiCsv(f[0]));else fiPick('image/*',true,fiImgs)});
document.addEventListener('input',e=>{const i=e.target.dataset?.fii;if(i===undefined||!FI)return;const m=FI.imgs[i],v=e.target.value,f=fiFind(v);m.val=v;m.man=true;e.target.closest('li').querySelector('small').textContent=!v.trim()?'':!f?'Non trovo un solo film con questo titolo: sceglilo dai suggerimenti.':f.cov?'Sostituisce la copertina di adesso.':'Abbinata.';fiBtn()});
document.addEventListener('change',e=>{if(e.target.name==='fi-s'&&FI)FI.stato=e.target.value});
document.addEventListener('submit',e=>{if(!e.target.closest('#fid'))return;e.preventDefault();fiGo()});
// ===== scheda del film: tutto quello che c'è, con le stesse azioni dell'elenco
let FS='';
function filmScheda(id){const x=items.get(id);if(!x)return;FS=id;let d=$('fsd');if(!d){d=document.createElement('dialog');d.id='fsd';d.className='syd';d.setAttribute('aria-labelledby','fs-t');document.body.appendChild(d)}
 const st=stOf('film',x),riga=(l,v)=>v?`<div><dt>${l}</dt><dd>${v}</dd></div>`:'',tg=(v,p='')=>tags(v).map(t=>`<span class="tag">${p}${esc(t)}</span>`).join(' ');
 d.innerHTML=`<div class="fs-h">${poster({...x,id},1)}<div><h2 id="fs-t">${esc(x.tit||'Senza titolo')}</h2><p class="mutd">${[x.anno,x.aut&&'di '+x.aut].filter(Boolean).map(esc).join(' · ')}</p><p><span class="tag">${esc(st==='Watchlist'?'Da vedere':st||'Senza stato')}</span>${num(x.voto)?` <span class="st">${stars(x.voto)}</span>`:''}${x.like?' <span class="hrt" title="Mi è piaciuto">♥</span>':''}</p></div></div>
 <dl class="fs-d">${riga('Genere',tg(x.gen))}${riga('Dove guardarlo',tg(x.piat,'▶ '))}${riga('Titolo originale',normC(x.orig)!==normC(x.tit)?esc(x.orig):'')}${riga('Visto il',x.data&&st!=='Watchlist'?fdate(x.data):'')}${riga('Dove l’hai visto',esc(x.dove))}${riga('Con chi',esc(x.con))}${riga('Liste',tg(x.tag))}</dl>${x.rec?`<p class="rv">${esc(x.rec)}</p>`:''}
 <div class="row">${(L.film.acts||[]).map(([l,ok],i)=>ok({...x,id})?`<button type="button" class="btn" data-fsa="${i}">${esc(typeof l==='function'?l({...x,id}):l)}</button>`:'').join('')}<button type="button" class="btn ghost" data-fsm="1">Modifica</button><button type="button" class="btn ghost" data-fsx="1">Chiudi</button></div>`;
 covLoad(d);if(!d.open)d.showModal()}
document.addEventListener('click',e=>{const t=e.target.closest?.('[data-fsc],[data-fsa],[data-fsm],[data-fsx]');if(!t||!ready)return;if(t.dataset.fsc)return filmScheda(t.dataset.fsc);
 const d=$('fsd'),x=items.get(FS);if(t.dataset.fsx||!x)return d.close();
 if(t.dataset.fsa!==undefined){const r=L.film.acts[+t.dataset.fsa][2]({...x,id:FS});if(r)put(FS,{...x,...r});return filmScheda(FS)}
 d.close();state.edit=FS;area();$('f').scrollIntoView({block:'start'});$('f-tit')?.focus({preventScroll:true})});
// la copertina cambiata dalla scheda si vede subito
document.addEventListener('close',e=>{if(e.target.id==='cvd'&&$('fsd')?.open)filmScheda(FS)},true);

// ===== ricerca: tutte le parole, in qualsiasi ordine, in titolo, titolo originale, regia, anno, genere, piattaforma, liste, con chi
let FQ='';
function filmCerca(q){const w=normC(q).split(' ').filter(Boolean);if(!w.length)return null;const T=normC(q);
 const p=x=>{const t=normC(x.tit),o=normC(x.orig);return t===T||o===T?0:t.startsWith(T)||o&&o.startsWith(T)?1:t.includes(T)||o.includes(T)?2:3};
 return of('film').filter(x=>{const s=normC([x.tit,x.orig,x.aut,x.anno,x.gen,x.piat,x.tag,x.con].filter(Boolean).join(' '));return w.every(k=>s.includes(k))}).sort((a,b)=>p(a)-p(b)||String(a.tit).localeCompare(String(b.tit),'it'))}
function filmTrovati(){const R=filmCerca(FQ);if(!R)return'';return`<p class="mutd" role="status">${R.length?nFilm(R.length)+(R.length>40?': i primi 40':''):'Nessun film trovato.'}</p>`+(R.length?`<ul class="fq-l">${R.slice(0,40).map(x=>`<li><button type="button" data-fsc="${esc(x.id)}"><span class="pst" aria-hidden="true" style="--h:230">${covTag(x.cov)}</span><span><b>${esc(x.tit||'Senza titolo')}</b><small>${[x.anno,x.aut,x.gen].filter(Boolean).map(esc).join(' · ')}</small><small>${esc(stOf('film',x)==='Watchlist'?'Da vedere':stOf('film',x)||'')}${num(x.voto)?' · '+stars(x.voto):''}</small></span></button></li>`).join('')}</ul>`:'')}
{const E=EXTRA.film;EXTRA.film=leaf=>(of('film').length?`<div class="fq"><label for="fq">Cerca tra i tuoi film<input id="fq" type="search" autocomplete="off" placeholder="Titolo, regista, genere, piattaforma…" value="${esc(FQ)}"></label><div id="fq-r">${filmTrovati()}</div></div>`:'')+E(leaf)}
$('v-area').addEventListener('input',e=>{if(e.target.id!=='fq')return;FQ=e.target.value;$('fq-r').innerHTML=filmTrovati();covLoad($('fq-r'))});
addEventListener('hashchange',()=>{FQ=''});
// ===== scelta a caso: genere e, se si vuole, anche i film già visti
let FP={gen:'',visti:false};
function filmCaso(){const G=[...new Set(of('film').filter(x=>isWatch(x)||x.stato==='Visto').flatMap(x=>tags(x.gen)))].sort((a,b)=>a.localeCompare(b,'it'));if(!G.includes(FP.gen))FP.gen='';
 show(`<div class="fcaso"><label for="fc-g">Genere<select id="fc-g"><option value="">Tutti i generi</option>${G.map(g=>`<option${g===FP.gen?' selected':''}>${esc(g)}</option>`).join('')}</select></label><label class="chk" for="fc-v"><input type="checkbox" id="fc-v"${FP.visti?' checked':''}>Anche film già visti</label><button class="btn" type="button" id="fc-go">Scegli un film</button><p id="fc-r" role="status"></p></div>`);
 let ult='';const lista=()=>of('film').filter(x=>(isWatch(x)||FP.visti&&x.stato==='Visto')&&(!FP.gen||tags(x.gen).includes(FP.gen)));
 const agg=()=>{FP={gen:$('fc-g').value,visti:$('fc-v').checked};const n=lista().length;$('fc-go').disabled=!n;$('fc-go').textContent='Scegli un film';$('fc-r').textContent=n?`${nFilm(n)} tra cui scegliere.`:FP.gen?`Nessun film ${FP.visti?'':'da vedere '}di questo genere.`:'La watchlist è vuota.'};
 $('fc-g').onchange=$('fc-v').onchange=agg;$('fc-go').onclick=()=>{const l=lista(),r=l.length>1?l.filter(x=>x.id!==ult):l;if(!r.length)return agg();const x=r[Math.floor(Math.random()*r.length)];ult=x.id;
  $('fc-r').innerHTML=`Stasera: <b>${esc(x.tit)}</b>${[x.anno,x.aut,x.gen].filter(Boolean).map(v=>' · '+esc(v)).join('')}${x.piat?' · su '+esc(x.piat):''}${x.stato==='Visto'?' · già visto':''}<br><button type="button" class="btn ghost sm" data-fsc="${esc(x.id)}" style="margin-top:10px">Apri la scheda del film</button>`;$('fc-go').textContent='Scegline un altro'};agg()}
TOOLS.film=(TOOLS.film||[]).concat([['Scegli a caso dalla watchlist',filmCaso],['Importa film e copertine',filmImport]]);
