// Server statico minimo per i controlli locali.
const http=require('http'),fs=require('fs'),path=require('path');
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json'};
module.exports=(root,port=8765)=>new Promise(r=>{const s=http.createServer((q,res)=>{let p=decodeURIComponent(q.url.split(/[?#]/)[0]);if(p==='/')p='/index.html';
 const f=path.join(root,path.normalize(p));if(!f.startsWith(root)){res.writeHead(403);return res.end()}
 fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});res.end(d)})}).listen(port,()=>{s.port=s.address().port;r(s)})});
