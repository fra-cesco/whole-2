// WHOLE 2.0 · js/core/pwa.js
// App installabile e offline quando è aperta da GitHub Pages. Nel visualizzatore di Claude i service worker non sono ammessi.
if('serviceWorker' in navigator&&location.protocol==='https:'&&/\.github\.io$/.test(location.hostname)){
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
 try{navigator.storage?.persist?.()}catch(e){}
}
