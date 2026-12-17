// Logica di dominio, eseguita nel browser sugli stessi file dell'app (nessuna copia della logica nei test).
const test=require('node:test');const assert=require('node:assert');const {open}=require('./helpers');
let app;test.before(async()=>{app=await open()});test.after(()=>app.close());
const ev=(fn,...a)=>app.pg.evaluate(fn,...a);
test('date: fine mese, intervalli, anniversari',async()=>{
 assert.strictEqual(await ev(()=>addM('2026-01-31',1)),'2026-02-28');
 assert.strictEqual(await ev(()=>addM('2024-01-31',1)),'2024-02-29');
 assert.strictEqual(await ev(()=>addD('2026-12-31',1)),'2027-01-01');
 assert.strictEqual(await ev(()=>daysBetween('2026-03-28','2026-03-30')),2,'ora legale non sposta i giorni');
 assert.strictEqual(await ev(()=>fmin(-30)),'23:30')});
test('importi: virgola, migliaia, somme',async()=>{
 assert.strictEqual(await ev(()=>calcV('12,50')),12.5);
 assert.strictEqual(await ev(()=>calcV('1.234,5')),1234.5);
 assert.strictEqual(await ev(()=>calcV('10+2,5')),12.5)});
test('esc neutralizza il markup',async()=>{assert.strictEqual(await ev(()=>esc('<img src=x onerror="a">')),'&lt;img src=x onerror=&quot;a&quot;&gt;')});
test('of(): l’indice per sezione segue aggiunte, modifiche e cancellazioni',async()=>{
 const r=await ev(async()=>{const n0=of('libri').length;await put('t1',{leaf:'libri',titolo:'A'},1);const n1=of('libri').length;
  await put('t1',{leaf:'film',titolo:'A'},1);const n2=[of('libri').length,of('film').some(x=>x.id==='t1')];await del('t1');const n3=of('film').some(x=>x.id==='t1');
  const c=of('esami');if(c[0])c[0].esame='X';return{n0,n1,n2,n3}});
 assert.strictEqual(r.n1,r.n0+1);assert.deepStrictEqual(r.n2,[r.n0,true]);assert.strictEqual(r.n3,false)});
test('libretto: media ponderata sui CFU, esclusi gli esami senza voto',async()=>{
 const lb=await ev(async()=>{for(const[i,[v,c]]of[[28,6],[30,12],['',9]].entries())await put('e'+i,{leaf:'esami',esame:'E'+i,cfu:c,stato:v?'Superato':'Da sostenere',voto:String(v),data:'2026-01-0'+(i+1)},1);const r=libretto();for(const i of[0,1,2])await del('e'+i);return{w:r.w,n:r.n}});
 assert.strictEqual(lb.n,2);assert.ok(Math.abs(lb.w-(28*6+30*12)/18)<1e-9,String(lb.w))});
test('CSV: separatore ;, virgolette e decimali con la virgola',async()=>{
 const csv=await ev(async()=>{await put('c1',{leaf:'libri',tit:'Uno; "due"',ts:1},1);const s=csvLeaf('libri');await del('c1');return s});
 assert.ok(csv.startsWith('\ufeff'));assert.match(csv,/"Uno; ""due"""/)});
test('Finanza: liquidità con giroconti e movimenti futuri esclusi',async()=>{
 const liq=await ev(()=>{const S={acc:[{id:'a',bal:100},{id:'b',bal:0}],tx:[{date:'2026-01-01',type:'out',amt:30,acc:'a',cat:'Svago'},{date:'2026-01-02',type:'tr',amt:50,acc:'a',to:'b'},{date:'2999-01-01',type:'in',amt:999,acc:'a'}],inv:[]};
  localStorage.setItem('famiglia-beta-v1',JSON.stringify(S));KBC={r:null,s:null};const r=kbNums();localStorage.removeItem('famiglia-beta-v1');KBC={r:null,s:null};return r.liq});
 assert.strictEqual(liq,70)});
