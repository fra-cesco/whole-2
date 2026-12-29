// WHOLE 3.0 · js/core/pwa.js
// App installabile e utilizzabile offline su qualsiasi indirizzo https. Dentro il visualizzatore di Claude i service worker non sono ammessi.
// Una versione nuova non interrompe chi sta scrivendo: si applica alla prossima apertura.
// Se i file dell'app sono incompleti: li butta via e li riscarica. I dati dell'utente stanno nel Vault e non si toccano.
async function appFix(){try{await Vault.flush()}catch(e){}try{for(const k of await caches.keys())if(k.startsWith('whole3-'))await caches.delete(k);for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister()}catch(e){}location.reload()}
document.addEventListener('click',e=>{if(e.target.closest?.('[data-appfix]'))appFix()});
if('serviceWorker' in navigator&&location.protocol==='https:'&&!window.claude&&window.top===window){
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})});
  r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller&&typeof toast==='function')toast('È pronta una nuova versione: la trovi alla prossima apertura',false)})})}).catch(()=>{}));
}
