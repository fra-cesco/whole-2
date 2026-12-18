// WHOLE 2.0 · js/core/pwa.js
// App installabile e offline quando è aperta da GitHub Pages. Nel visualizzatore di Claude i service worker non sono ammessi.
// Quando arriva una versione nuova, la pagina si ricarica una volta da sola: niente file vecchi mescolati ai nuovi.
if('serviceWorker' in navigator&&location.protocol==='https:'&&/\.github\.io$/.test(location.hostname)){
 const had=!!navigator.serviceWorker.controller;let done=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!done){done=true;location.reload()}});
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})}).catch(()=>{}));
 try{navigator.storage?.persist?.()}catch(e){}
}
