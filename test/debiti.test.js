// Debiti: rata calcolata in automatico (ammortamento alla francese).
const test=require('node:test');const assert=require('node:assert');const {open}=require('./helpers');
let app;test.before(async()=>{app=await open({hash:'#finanza'})});test.after(()=>app.close());
const ev=(fn,...a)=>app.pg.evaluate(fn,...a);
test('formula: mutuo 100.000 € al 3% in 20 anni = 554,60 €',async()=>{
 assert.strictEqual(await ev(()=>rataFrancese(100000,3,240)),554.6);
 assert.strictEqual(await ev(()=>rataFrancese(1200,0,12)),100,'senza interessi');
 assert.strictEqual(await ev(()=>rataFrancese(1000,5,0)),null)});
test('rate restanti: la rata di questo mese conta solo se non è già passata',async()=>{
 assert.strictEqual(await ev(()=>rateRestanti('2027-06-15','2026-12-18')),6);
 assert.strictEqual(await ev(()=>rateRestanti('2027-06-20','2026-12-18')),7);
 assert.strictEqual(await ev(()=>rateRestanti('2026-01-01','2026-12-18')),0)});
test('modulo: la rata si compila mentre scrivi, resta se la correggi, si salva',async()=>{
 const {pg,errors}=app;await ev(()=>go('debiti'));await pg.waitForSelector('#f-residuo');
 const fine=await ev(()=>addM(today(),24));
 await pg.fill('#f-nome','Auto');await pg.fill('#f-residuo','10.000');await pg.fill('#f-tasso','6');await pg.fill('#f-fine',fine);
 const exp=await ev(f=>rataFrancese(10000,6,rateRestanti(f)),fine);
 assert.strictEqual(await pg.inputValue('#f-rata'),exp.toFixed(2).replace('.',','));
 assert.match(await pg.textContent('#f-rata-h'),/rate mensili al 6% annuo/);
 await pg.fill('#f-tasso','4');assert.notStrictEqual(await pg.inputValue('#f-rata'),exp.toFixed(2).replace('.',','),'si ricalcola');
 await pg.fill('#f-rata','300');await pg.fill('#f-tasso','7');assert.strictEqual(await pg.inputValue('#f-rata'),'300','una rata scritta a mano non viene toccata');
 await pg.fill('#f-rata','');await pg.fill('#f-tasso','6');assert.strictEqual(await pg.inputValue('#f-rata'),exp.toFixed(2).replace('.',','),'svuotata torna automatica');
 await pg.screenshot({path:'out/debiti.png'});
 await pg.locator('#f [type=submit]').first().click();
 const saved=await ev(()=>of('debiti').find(x=>x.nome==='Auto'));assert.strictEqual(saved.rata,exp);
 assert.deepStrictEqual(errors,[])});
test('tastiera italiana: il tasso con la virgola resta un decimale',async()=>{
 const {pg}=app;await ev(()=>{state.edit=null;go('debiti')});await pg.waitForSelector('#f-tasso');
 await pg.fill('#f-tasso','3,5');assert.strictEqual(await pg.inputValue('#f-tasso'),'3,5');
 await pg.fill('#f-residuo','15000');await pg.fill('#f-fine',await ev(()=>addM(today(),12)));
 assert.match(await pg.textContent('#f-rata-h'),/al 3,5% annuo/)});
test('salvataggio senza rata: la calcola comunque',async()=>{
 const o={residuo:5000,tasso:0,fine:await ev(()=>addM(today(),10))};await ev(o=>HOOK.debiti(o),o);
 const r=await ev(o=>{HOOK.debiti(o);return o.rata},o);assert.ok(r>0)});
