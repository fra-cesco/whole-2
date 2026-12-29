// WHOLE 3.0 · js/core/store.js
// ===== store: i dati vivono in memoria mentre l'account è aperto; ogni modifica va subito nel Vault, cifrata, su questo dispositivo
const items=new Map();let scores={};let cfg={};let kv={};let ready=false;let saveState='ok';
let IV=0;
const KB_ITEM='kibby-state';
function put(id,obj,quiet){items.set(id,obj);IV++;Vault.mark(id,()=>items.get(id));if(!quiet)render()}
function del(id){items.delete(id);IV++;Vault.mark(id,()=>items.get(id));render()}
const putScores=()=>Vault.mark('_scores',()=>scores);
const putCfg=()=>Vault.mark('_cfg',()=>cfg);
const putKv=()=>Vault.mark('_kv',()=>kv);
// piccolo deposito chiave→testo dell'account (timer di studio, allenamento in corso, Finanza): stessa forma di localStorage, ma cifrato e separato per account
const KBK='famiglia-beta-v1';
const KV={getItem:k=>k===KBK?items.get(KB_ITEM)?.json??null:Object.hasOwn(kv,k)?kv[k]:null,
 setItem(k,v){v=String(v);if(k===KBK){if(items.get(KB_ITEM)?.json===v)return;put(KB_ITEM,{leaf:'_kibby',json:v,ts:Date.now()},1);return}if(kv[k]===v)return;kv={...kv,[k]:v};putKv()},
 removeItem(k){if(k===KBK){if(items.has(KB_ITEM)){items.delete(KB_ITEM);IV++;Vault.mark(KB_ITEM,()=>items.get(KB_ITEM))}return}if(Object.hasOwn(kv,k)){const{[k]:_,...r}=kv;kv=r;putKv()}}};
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
function storeFill(m){SYV.clear();items.clear();scores={};cfg={};kv={};for(const[k,v]of m){if(k.startsWith('_sync'))SYV.set(k,v);else if(k==='_scores')scores=v||{};else if(k==='_cfg')cfg=v||{};else if(k==='_kv')kv=v||{};else if(isObj(v))items.set(k,v)}IV++}
const storeEntries=()=>[...items,['_scores',scores],['_cfg',cfg],['_kv',kv]];
// voci di una sezione: indice per sezione ricostruito solo quando i dati cambiano (IV), copie fresche a ogni chiamata
let ofIdx=null,ofIV=-1;
const of=leaf=>{if(ofIV!==IV){ofIdx=new Map();for(const[id,v]of items){let a=ofIdx.get(v.leaf);if(!a)ofIdx.set(v.leaf,a=[]);a.push([id,v])}ofIV=IV}
 return(ofIdx.get(leaf)||[]).map(([id,v])=>({...v,id}))};
const C=(k,d)=>has(cfg[k])?cfg[k]:d;
