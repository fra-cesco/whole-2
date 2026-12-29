// WHOLE 3.0 · js/features/debiti.js
// Debiti e mutui. Imposti capitale iniziale, tasso annuo, data di inizio (erogazione) e data dell'ultima rata:
// rata mensile (ammortamento alla francese, rata costante) e debito residuo di oggi si calcolano da soli.
// Spese di istruttoria (una tantum) e di incasso rata (ogni mese) entrano nel costo totale e nel TAEG.
// Rimborsi anticipati ed estinzione cambiano il piano da quella data (sviluppo); schede e finestra in js/features/estinzione.js.
// I debiti inseriti prima, senza piano (solo residuo + ultima rata), continuano a funzionare come prima.

// mesi tra due date AAAA-MM-GG (rate mensili dalla data di inizio all'ultima rata)
function mesiTra(a,b){if(!a||!b)return 0;const[ay,am]=a.split('-').map(Number),[by,bm]=b.split('-').map(Number);return Math.max(0,(by-ay)*12+(bm-am))}
// numero di rate mensili ancora da pagare fino all'ultima rata compresa (debiti senza piano)
function rateRestanti(fine,da=today()){if(!fine)return 0;const[fy,fm,fd]=fine.split('-').map(Number),[ty,tm,td]=da.split('-').map(Number);
 return Math.max(0,(fy-ty)*12+(fm-tm)+(fd>=td?1:0))}
// rata costante: P·i / (1 − (1+i)^−n), con i tasso mensile; senza interessi P / n
function rataFrancese(P,tasso,n){if(!(P>0)||!(n>0))return null;const i=num(tasso)/1200;const r=i?P*i/(1-(1+i)**-n):P/n;return Math.round(r*100)/100}
// capitale ancora da restituire dopo k rate da R
function residuoDopo(P,tasso,R,k){const i=num(tasso)/1200;const b=i?P*(1+i)**k-R*((1+i)**k-1)/i:P-R*k;return Math.max(0,Math.round(b*100)/100)}
// TAEG: tasso annuo effettivo che eguaglia quanto ricevi (capitale − istruttoria) a quanto paghi (rata + incasso, n volte)
function taeg(P,R,n,istr=0,inc=0){const net=P-num(istr),pay=R+num(inc);if(!(net>0)||!(pay>0)||!(n>0)||pay*n<net)return null;
 const vp=x=>x?pay*(1-(1+x)**-n)/x:pay*n;let lo=0,hi=1;for(let k=0;k<100;k++){const m=(lo+hi)/2;if(vp(m)>net)lo=m;else hi=m}
 return Math.round(((1+lo)**12-1)*10000)/100}
// ciò che cambia il piano dopo l'inizio, in ordine di data: rimborsi anticipati (anticipi) e residuo corretto a mano (corr)
// anticipi: [{id,tipo:'tot'|'parz',data,cap,int,pen,modo:'rata'|'durata',ts}]   corr: {data,res,ts}
const debAnt=o=>(Array.isArray(o.anticipi)?o.anticipi:[]).filter(e=>isObj(e)&&/^\d{4}-\d\d-\d\d$/.test(e.data));
const debEventi=o=>[...debAnt(o),...(isObj(o.corr)&&o.corr.data?[{...o.corr,tipo:'corr'}]:[])].sort((a,b)=>a.data.localeCompare(b.data)||num(a.ts)-num(b.ts));
const cent=v=>Math.round(v*100)/100;
// rata per rata: {j,d,R,int}. stati = residuo e rata dopo ogni rata o evento, per sapere com'era il debito in una data
function sviluppo(o,P,n,R){const i=num(o.tasso)/1200,E=debEventi(o),rows=[],stati=[];let b=P,e=0,chiuso='';
 const eventi=lim=>{for(;e<E.length&&(!lim||E[e].data<lim)&&!chiuso;e++){const x=E[e],b0=b;
  if(x.tipo==='tot'){b=0;chiuso=x.data}
  else if(x.tipo==='corr')b=Math.max(0,num(x.res));
  else{b=Math.max(0,b-num(x.cap));if(x.modo!=='durata'&&b0>0)R=cent(R*b/b0)}
  stati.push({d:x.data,b,R})}};
 for(let j=1;j<=n;j++){const d=addM(o.ini,j);eventi(d);if(chiuso||E.length&&b<0.005)break;
  const int=b*i,dov=b+int,ult=E.length&&(j===n||dov<=R*1.005),r=ult?cent(dov):R;
  b=ult||j===n?0:Math.max(0,dov-r);rows.push({j,d,R:r,int});stati.push({d,b,R})}
 return{rows,stati,chiuso,ev:E}}
// il piano completo di un debito: null se mancano capitale, inizio o fine
function pianoDebito(o,da=today()){const P=num(o.cap),n0=mesiTra(o.ini,o.fine);if(!(P>0)||!(n0>0))return null;
 const auto=rataFrancese(P,o.tasso,n0),R=num(o.rata)>0?num(o.rata):auto,{rows,stati,chiuso,ev}=sviluppo(o,P,n0,R),n=rows.length;
 let k=0;while(k<n&&rows[k].d<=da)k++;
 let res=P,rata=R;for(const s of stati)if(s.d<=da){res=s.b;rata=s.R}
 const istr=num(o.istr),inc=num(o.inc),pen=cent(ev.reduce((s,e)=>s+num(e.pen),0));
 const interessi=ev.length?cent(rows.reduce((s,r)=>s+r.int,0)+ev.reduce((s,e)=>s+num(e.int),0)):Math.max(0,cent(R*n-P));
 return{P,n,R,auto,k,rest:n-k,res:cent(res),rata:rows[k]?.R??rata,prima:addM(o.ini,1),fine:rows[n-1]?.d||'',chiuso,rows,istr,inc,pen,interessi,
  costo:cent(interessi+istr+inc*n+pen),taeg:taeg(P,R,n0,istr,inc)}}
// debito residuo oggi: dal piano se c'è, altrimenti quello scritto
const debRes=x=>{const p=pianoDebito(x);return p?p.res:num(x.residuo)};
const rataOra=x=>{const p=pianoDebito(x);return p?p.rata:num(x.rata)};
// quanto esce dal conto ogni mese (rata + incasso), solo per i debiti non ancora estinti
const debUscita=x=>debRes(x)>0?rataOra(x)+num(x.inc):0;
function rataDebito(o){const n=rateRestanti(o.fine);const r=rataFrancese(num(o.residuo),o.tasso,n);return r?{r,n}:null}
const fmtImp=v=>v.toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:false});
// al salvataggio: rata vuota → calcolata; residuo → quello del piano. Se scrivi un residuo diverso vale il tuo, da oggi in poi;
// se lo svuoti si torna al piano
HOOK.debiti=o=>{if(!pianoDebito(o)){delete o.corr;if(!has(o.rata)){const c=rataDebito(o);if(c)o.rata=c.r}return}
 if(!has(o.rata))o.rata=pianoDebito(o).auto;
 if(!has(o.residuo))delete o.corr;
 else if(Math.abs(num(o.residuo)-pianoDebito(o).res)>=0.01)o.corr={data:today(),res:num(o.residuo),ts:Date.now()};
 o.residuo=pianoDebito(o).res};
// ===== rata del mese: una sola per mese, registrata come uscita e riportata in Finanza → Movimenti
// la rata che scade nel mese di «da»: con il piano è la j-esima dalla data di inizio, senza piano quella del mese
function rataDelMese(x,da=today()){const m=da.slice(0,7),mid='mv-'+x.id+'-'+m,p=pianoDebito(x,da);
 let j=0,n=0,scad,R=num(x.rata);
 if(p){j=mesiTra(x.ini,m+'-01');n=p.n;if(j<1||j>n)return null;scad=p.rows[j-1].d;R=p.rows[j-1].R}
 else{if(!(num(x.rata)>0&&num(x.residuo)>0))return null;const g=x.fine?+x.fine.slice(8):+da.slice(8),last=new Date(+m.slice(0,4),+m.slice(5,7),0).getDate();scad=m+'-'+p2(Math.min(g,last))}
 const imp=cent(R+num(x.inc));if(!(imp>0))return null;
 return{m,mid,j,n,scad,data:scad<=da?scad:da,imp,R}}
// già pagata? la registrazione di WHOLE, una vecchia registrata a mano dai Debiti, o una spesa uguale messa in Finanza
function rataPagata(x,r){if(items.has(r.mid))return true;
 if(of('movimenti').some(y=>!y.ant&&(y.src===x.id||y.ref===x.id)&&(y.data||'').slice(0,7)===r.m))return true;
 const S=kbS(),R=r.R;return!!(S?.tx||[]).some(t=>t.type==='out'&&!String(t.id).startsWith('w-')&&(t.date||'').slice(0,7)===r.m&&(Math.abs(t.amt-r.imp)<0.01||Math.abs(t.amt-R)<0.01))}
const meseIt=m=>new Date(+m.slice(0,4),+m.slice(5,7)-1,1).toLocaleDateString('it-IT',{month:'long'});
function pagaRata(x){const r=rataDelMese(x);if(!r||rataPagata(x,r))return null;
 put(r.mid,{leaf:'movimenti',data:r.data,tipo:'Uscita',imp:r.imp,conto:x.conto||conti()[0],cat:pickCat('Mutuo e prestiti'),desc:'Rata '+(r.j?r.j+'/'+r.n+' ':'')+x.nome,src:x.id,ts:Date.now()},1);
 toast(`Rata di ${meseIt(r.m)} registrata: la trovi in Finanza → Movimenti`,false);
 if(pianoDebito(x))return{residuo:debRes(x)};
 return{residuo:Math.max(0,Math.round((num(x.residuo)-(num(x.rata)-num(x.residuo)*num(x.tasso)/1200))*100)/100)}}
// prossima rata non ancora pagata, per l'agenda
function prossimaRata(x){const t=today();let r=rataDelMese(x,t);if(r&&!rataPagata(x,r))return r;const nx=addM(t.slice(0,7)+'-01',1);return rataDelMese(x,nx)}
// una volta: le rate registrate prima (senza collegamento) diventano una per mese e vanno in Finanza; i doppioni si tolgono
let debMigrato=false;
function debMigra(){if(debMigrato)return;debMigrato=true;const seen=new Set();let tolti=0;
 const old=of('movimenti').filter(y=>y.ref&&!y.src&&items.get(y.ref)?.leaf==='debiti').sort((a,b)=>(a.ts||0)-(b.ts||0));
 for(const y of old){const m=(y.data||'').slice(0,7),mid='mv-'+y.ref+'-'+m;const{id,...o}=y;
  if(seen.has(mid)||items.has(mid)){del(id);tolti++;continue}seen.add(mid);delete o.ref;put(mid,{...o,src:y.ref},1);del(id)}
 if(tolti)toast(`Tolte ${tolti} rate registrate più volte nello stesso mese`,false)}
// nel modulo (anche nell'inserimento veloce): calcolo dal vivo
const debLive=e=>{const t=e.target;const m=/^(f|qi)-(cap|tasso|ini|fine|istr|inc|residuo|rata)$/.exec(t.id||'');if(!m)return;
 const p=m[1]+'-',form=t.closest('form');const leaf=form?.id==='qf'?$('qf-leaf').value:curLeaf();if(leaf!=='debiti')return;
 const R=$(p+'rata');if(!R)return;const v=k=>$(p+k)?.value||'';
 const Rs=$(p+'residuo');if(m[2]==='rata')R.dataset.auto=R.value.trim()?'':'1';if(m[2]==='residuo')Rs.dataset.man=Rs.value.trim()?'1':'';
 // a mano = scritta in questo modulo; aprendo un debito con piano la rata salvata si ricalcola se cambi i dati
 const piano=num(calcV(v('cap')))>0||!!v('ini');
 const manual=!!R.value.trim()&&(R.dataset.auto===''||(R.dataset.auto===undefined&&!piano));
 const o={cap:calcV(v('cap')),tasso:calcV(v('tasso')),ini:v('ini'),fine:v('fine'),istr:calcV(v('istr')),inc:calcV(v('inc')),rata:manual?calcV(R.value):''};
 const old=p==='f-'&&state.edit&&items.get(state.edit);if(old){o.anticipi=old.anticipi;if(old.corr)o.corr=old.corr}
 if(m[2]==='residuo'&&!Rs.value.trim())delete o.corr;if(piano&&Rs?.dataset.man)o.corr={data:today(),res:calcV(Rs.value),ts:Date.now()};
 const pl=pianoDebito(o);
 if(pl){if(!manual){R.value=fmtImp(pl.auto);R.dataset.auto='1'}if(Rs&&!Rs.dataset.man&&m[2]!=='residuo')Rs.value=fmtImp(pl.res);debHint(p,pl,o);return}
 if(num(o.cap)>0||o.ini){debHint(p,null);return}   // piano a metà: aspetto gli altri dati
 if(manual||m[2]==='rata'){debHint(p,null);return}
 const c=rataDebito({residuo:calcV(v('residuo')),tasso:o.tasso,fine:o.fine});
 R.value=c?fmtImp(c.r):'';R.dataset.auto='1';debHint(p,c?{legacy:1,n:c.n,R:c.r}:null,o)};
// 'change' oltre a 'input': su alcuni telefoni il selettore della data notifica solo alla chiusura
document.addEventListener('input',debLive);document.addEventListener('change',debLive);
const pctIt=x=>String(Math.round(x*100)/100).replace('.',',');
function debHint(p,c,o){const R=$(p+'rata');let h=$(p+'rata-h');
 if(!c){h?.remove();return}
 if(!h){h=document.createElement('p');h.id=p+'rata-h';h.className='mutd';h.setAttribute('aria-live','polite');h.style.margin='4px 0 0';R.closest('label').after(h)}
 const tas=num(o.tasso),al=tas?` al ${pctIt(tas)}% annuo`:' senza interessi';
 if(c.legacy){h.textContent=`Calcolata: ${c.n} ${c.n===1?'rata':'rate'} mensili${al}, totale ${eur2.format(c.R*c.n)}. Puoi correggerla.`;return}
 const s=[`${c.n} rate mensili${al}, la prima il ${fdate(c.prima)}${c.chiuso?`, estinto il ${fdate(c.chiuso)}`:`, l’ultima il ${fdate(c.fine)}`}.`];
 if(debAnt(o).length&&!c.chiuso)s.push(`Con i rimborsi anticipati la rata attuale è ${eur2.format(c.rata)}.`);
 if(o.corr)s.push(`Il residuo parte da quello scritto da te il ${fdate(o.corr.data)}: svuota il campo per tornare al piano.`);
 if(c.inc)s.push(`Addebito mensile ${eur2.format(c.rata+c.inc)} (rata + ${eur2.format(c.inc)} di incasso).`);
 s.push(`Pagate ${c.k}, ne restano ${c.rest}: residuo oggi ${eur2.format(c.res)}.`);
 s.push(`Interessi ${eur2.format(c.interessi)}${c.istr?`, istruttoria ${eur2.format(c.istr)}`:''}${c.inc?`, incasso rate ${eur2.format(c.inc*c.n)}`:''}${c.pen?`, penali ${eur2.format(c.pen)}`:''}: costo totale ${eur2.format(c.costo)}${c.taeg!=null?`, TAEG circa ${pctIt(c.taeg)}%`:''}.`);
 if(num(o.rata)>0&&Math.abs(num(o.rata)-c.auto)>=0.01)s.push(`Rata scritta da te (calcolata: ${eur2.format(c.auto)}).`);else s.push('Puoi correggere la rata.');
 h.textContent=s.join(' ')}
