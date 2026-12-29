// WHOLE 3.0 · js/core/pwa.js
// App installabile e utilizzabile offline su qualsiasi indirizzo https. Dentro il visualizzatore di Claude i service worker non sono ammessi.
// Una versione nuova non interrompe chi sta scrivendo: si applica alla prossima apertura.
if('serviceWorker' in navigator&&location.protocol==='https:'&&!window.claude&&window.top===window){
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})});
  r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller&&typeof toast==='function')toast('È pronta una nuova versione: la trovi alla prossima apertura',false)})})}).catch(()=>{}));
}
