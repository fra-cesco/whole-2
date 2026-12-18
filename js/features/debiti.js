// WHOLE 2.0 · js/features/debiti.js
// Debiti e mutui: rata mensile calcolata da debito residuo, tasso annuo e data dell'ultima rata
// (ammortamento alla francese: rata costante). Si compila mentre scrivi; se la correggi a mano resta la tua.
// numero di rate mensili ancora da pagare fino all'ultima rata compresa
function rateRestanti(fine,da=today()){if(!fine)return 0;const[fy,fm,fd]=fine.split('-').map(Number),[ty,tm,td]=da.split('-').map(Number);
 return Math.max(0,(fy-ty)*12+(fm-tm)+(fd>=td?1:0))}
// rata costante: P·i / (1 − (1+i)^−n), con i tasso mensile; senza interessi P / n
function rataFrancese(P,tasso,n){if(!(P>0)||!(n>0))return null;const i=num(tasso)/1200;const r=i?P*i/(1-(1+i)**-n):P/n;return Math.round(r*100)/100}
function rataDebito(o){const n=rateRestanti(o.fine);const r=rataFrancese(num(o.residuo),o.tasso,n);return r?{r,n}:null}
const fmtImp=v=>v.toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:false});
// al salvataggio: rata vuota → calcolata
HOOK.debiti=o=>{if(!has(o.rata)){const c=rataDebito(o);if(c)o.rata=c.r}};
// nel modulo (anche nell'inserimento veloce): calcolo dal vivo
document.addEventListener('input',e=>{const t=e.target;const m=/^(f|qi)-(residuo|tasso|fine|rata)$/.exec(t.id||'');if(!m)return;
 const p=m[1]+'-',form=t.closest('form');const leaf=form?.id==='qf'?$('qf-leaf').value:curLeaf();if(leaf!=='debiti')return;
 const R=$(p+'rata');if(!R)return;
 if(m[2]==='rata'){R.dataset.auto=R.value.trim()?'':'1';debHint(p,null);return}
 if(R.value.trim()&&R.dataset.auto!=='1')return;
 const c=rataDebito({residuo:calcV($(p+'residuo')?.value||''),tasso:calcV($(p+'tasso')?.value||''),fine:$(p+'fine')?.value||''});
 R.value=c?fmtImp(c.r):'';R.dataset.auto='1';debHint(p,c)});
function debHint(p,c){const R=$(p+'rata');let h=$(p+'rata-h');
 if(!c){h?.remove();return}
 if(!h){h=document.createElement('p');h.id=p+'rata-h';h.className='mutd';h.setAttribute('aria-live','polite');h.style.margin='4px 0 0';R.closest('label').after(h)}
 const tas=num($(p+'tasso')?.value?.replace(',','.'));
 h.textContent=`Calcolata: ${c.n} ${c.n===1?'rata':'rate'} mensili${tas?` al ${String(tas).replace('.',',')}% annuo`:' senza interessi'}, totale ${eur2.format(c.r*c.n)}. Puoi correggerla.`}
