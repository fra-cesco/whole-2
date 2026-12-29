// WHOLE 3.0 · js/ui/cover.js
// Copertine di film, serie TV e libri: l'immagine si rimpicciolisce, si cifra e resta sul dispositivo (Vault, archivio «file»).
// Nella voce c'è solo il riferimento: cov:'cv-…'. Ogni immagine ha un riferimento nuovo, così Annulla e le copie interne funzionano.
const COV=['film','serietv','libri'],covC=new Map();
async function covImg(file){const url=URL.createObjectURL(file);try{const im=new Image();im.src=url;await im.decode();const w=im.naturalWidth||400,h=im.naturalHeight||600,s=Math.min(1,400/w,600/h),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82)}finally{URL.revokeObjectURL(url)}}
const covUrl=async id=>{if(!covC.has(id)){const d=await Vault.fileGet(id).catch(()=>undefined);if(!d)return'';covC.set(id,d)}return covC.get(id)};
// le immagini si decifrano solo quando stanno per comparire
const covIO=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){covIO.unobserve(e.target);covUrl(e.target.dataset.cvi).then(d=>{if(d)e.target.src=d;else e.target.remove()})}},{rootMargin:'400px'});
const covTag=id=>id?`<img alt="" data-cvi="${esc(id)}"${covC.has(id)?` src="${esc(covC.get(id))}"`:''}>`:'';
const covLoad=root=>{for(const i of root.querySelectorAll('img[data-cvi]:not([src])'))covIO.observe(i)};
// campo del modulo: anteprima, scelta del file, incolla e trascina
const covField=(id,v)=>`<div class="cvf"><div class="pst" style="--h:230">${covTag(v)}</div><div class="cvt"><span>Copertina</span><input type="hidden" id="${id}" value="${esc(v||'')}"><div class="row"><button type="button" class="btn ghost sm" data-cvp="1">${v?'Cambia immagine':'Scegli immagine'}</button><button type="button" class="btn ghost sm" data-cvx="1"${v?'':' hidden'}>Togli</button></div><p class="mutd cvm" role="status">Una foto o un’immagine salvata.<span class="cvk"> Puoi anche incollarla o trascinarla qui.</span></p></div></div>`;
const covSay=(box,t)=>{box.querySelector('.cvm').textContent=t};
function covSet(box,id){box.querySelector('input').value=id;box.querySelector('.pst').innerHTML=covTag(id);box.querySelector('[data-cvp]').textContent=id?'Cambia immagine':'Scegli immagine';box.querySelector('[data-cvx]').hidden=!id}
async function covUse(box,file){if(!ready||!file||box.dataset.busy)return;if(!/^image\//.test(file.type||'image/')){covSay(box,'Questo file non è un’immagine.');return}
 const sb=box.closest('form')?.querySelector('[type=submit]');box.dataset.busy='1';if(sb)sb.disabled=true;covSay(box,'Preparo l’immagine…');
 try{const d=await covImg(file),id='cv-'+uid();await Vault.filePut(id,d);covC.set(id,d);covSet(box,id);covSay(box,'Copertina pronta: premi '+(sb?.textContent||'Salva')+'.')}
 catch(e){covSay(box,e?.name==='QuotaExceededError'?'Lo spazio sul dispositivo è finito.':'Non riesco ad aprire questa immagine: prova con un file JPG o PNG.')}
 finally{delete box.dataset.busy;if(sb)sb.disabled=false}}
function covPick(box){const i=Object.assign(document.createElement('input'),{type:'file',accept:'image/*'});i.onchange=()=>covUse(box,i.files[0]);i.click()}
// finestra che si apre toccando la locandina: cambia la copertina senza passare dal modulo
let covId='';
function covOpen(id){const x=items.get(id);if(!x)return;covId=id;let d=$('cvd');
 if(!d){d=document.createElement('dialog');d.id='cvd';d.setAttribute('aria-labelledby','cvd-t');document.body.appendChild(d)}
 d.innerHTML=`<form><h3 id="cvd-t">${esc(x.tit||'Senza titolo')}</h3>${covField('cvd-v',x.cov)}<div class="row"><button class="btn" type="submit">Salva</button><button class="btn ghost" type="button" data-cvc="1">Annulla</button></div>${PRIVN}</form>`;covLoad(d);if(!d.open)d.showModal()}
document.addEventListener('submit',e=>{if(!e.target.closest('#cvd'))return;e.preventDefault();const x=items.get(covId),v=$('cvd-v').value;$('cvd').close();if(!x||(x.cov||'')===v)return;const o={...x};if(v)o.cov=v;else delete o.cov;put(covId,o);toast(v?'Copertina salvata':'Copertina tolta',false)});
document.addEventListener('click',e=>{const t=e.target.closest?.('[data-cvp],[data-cvx],[data-cvo],[data-cvc]');if(!t||!ready)return;if(t.dataset.cvo)return covOpen(t.dataset.cvo);if(t.dataset.cvc)return $('cvd').close();const box=t.closest('.cvf');if(t.dataset.cvp)return covPick(box);covSet(box,'');covSay(box,'Copertina tolta.')});
// il riquadro attivo: quello della finestra aperta, altrimenti quello del modulo in pagina
const covBox=()=>{const d=[...document.querySelectorAll('dialog[open]')].pop();return d?d.querySelector('.cvf'):$('v-area').hidden?null:$('f').querySelector('.cvf')};
document.addEventListener('paste',e=>{const f=[...e.clipboardData?.files||[]].find(f=>/^image\//.test(f.type)),b=covBox();if(!f||!b)return;if(e.target.matches?.('input,textarea')&&e.clipboardData.getData('text/plain'))return;e.preventDefault();covUse(b,f)});
document.addEventListener('dragover',e=>{if(e.target.closest?.('.cvf'))e.preventDefault()});
document.addEventListener('drop',e=>{const b=e.target.closest?.('.cvf');if(!b)return;e.preventDefault();const f=e.dataTransfer.files[0];if(f)covUse(b,f);else covSay(b,'Da qui arriva solo un link: salva prima l’immagine sul dispositivo.')});
// all'avvio: elimina le immagini non più usate, né dalle voci né dalle copie interne
async function covClean(){const ks=Object.keys(await Vault.fileAll()).filter(k=>k.startsWith('cv-'));const use=new Set([...items.values()].map(x=>x.cov).filter(Boolean));let old=ks.filter(k=>!use.has(k));if(!old.length)return;
 for(const s of await Vault.snapList()){const o=await Vault.snapGet(s.day);for(const x of Object.values(o.items||{}))if(x.cov)use.add(x.cov)}
 for(const k of old)if(!use.has(k)&&!covC.has(k)&&![...items.values()].some(x=>x.cov===k))await Vault.fileDel(k)}
