// WHOLE 2.0 · js/core/store.js
// ===== store
const items=new Map();let scores={};let cfg={};let mode='load';let col=null;let ready=false;
const LS='wol-v1';
const lsLoad=()=>{try{const o=JSON.parse(localStorage.getItem(LS)||'{}');for(const[k,v]of Object.entries(o.items||{}))items.set(k,v);IV++;scores=o.scores||{};cfg=o.cfg||{}}catch(e){}};
const lsSave=()=>{try{localStorage.setItem(LS,JSON.stringify({items:Object.fromEntries(items),scores,cfg}))}catch(e){}};
let IV=0;
async function put(id,obj,quiet){items.set(id,obj);IV++;if(!quiet)render();if(mode==='db'){try{await col.doc(id).set(obj)}catch(e){fail()}}else lsSave()}
async function del(id){items.delete(id);IV++;render();if(mode==='db'){try{await col.doc(id).delete()}catch(e){fail()}}else lsSave()}
const timers={};
function putMeta(key,obj){if(mode==='db'){clearTimeout(timers[key]);timers[key]=setTimeout(()=>{timers[key]=null;col.doc(key).set(obj).catch(fail)},500)}else lsSave()}
const putScores=()=>putMeta('_scores',{leaf:'_scores',s:scores});
const putCfg=()=>putMeta('_cfg',{leaf:'_cfg',c:cfg});
function fail(){$('status').textContent='Non sono riuscito a salvare l’ultima modifica. Ricarica la pagina e riprova.'}
// voci di una sezione: indice per sezione ricostruito solo quando i dati cambiano (IV), copie fresche a ogni chiamata
let ofIdx=null,ofIV=-1;
const of=leaf=>{if(ofIV!==IV){ofIdx=new Map();for(const[id,v]of items){let a=ofIdx.get(v.leaf);if(!a)ofIdx.set(v.leaf,a=[]);a.push([id,v])}ofIV=IV}
 return(ofIdx.get(leaf)||[]).map(([id,v])=>({id,...v}))};
const C=(k,d)=>has(cfg[k])?cfg[k]:d;

