// Genera dati di prova per WHOLE (formato del backup / localStorage 'wol-v1').
// Uso: node tools/seed.js N > seed.json
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'..',process.env.SRC||'js/domain/schema.js'),'utf8');
const N=+process.argv[2]||5000;
const leaves=[...src.matchAll(/^ '([a-z0-9-]+)':\{[^\n]*?f:\[\[\s*'([a-z0-9]+)','[^']*','([a-z])'/gm)].map(m=>({leaf:m[1],k:m[2],t:m[3]}));
const items={};let s=1;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
const d0=Date.UTC(2023,0,1);
for(let i=0;i<N;i++){const L=leaves[i%leaves.length];const d=new Date(d0+Math.floor(rnd()*1400)*864e5).toISOString().slice(0,10);
 const o={leaf:L.leaf,data:d,dal:d,ts:Date.now()-i};o[L.k]=L.t==='n'||L.t==='m'?Math.round(rnd()*500):L.t==='d'?d:'Voce '+i;items['seed'+i]=o}
process.stdout.write(JSON.stringify({items,scores:{studio:6,lavoro:7,salute:5},cfg:{}}));
process.stderr.write(leaves.length+' sezioni\n');
