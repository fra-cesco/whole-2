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
// Piano completo: capitale, tasso, data di inizio e di fine → rata, residuo, costi, TAEG
test('piano: mutuo 100.000 € al 3% dal 2020-01-15 al 2040-01-15',async()=>{
 const p=await ev(()=>pianoDebito({cap:100000,tasso:3,ini:'2020-01-15',fine:'2040-01-15',istr:1000,inc:2},'2026-12-18'));
 assert.strictEqual(p.n,240);assert.strictEqual(p.R,554.6);assert.strictEqual(p.prima,'2020-02-15');
 assert.strictEqual(p.k,83,'da feb 2020 a dic 2026 = 83 rate');assert.strictEqual(p.rest,157);
 assert.strictEqual(p.res,71942.79,'residuo');
 assert.strictEqual(p.interessi,33104);assert.strictEqual(p.costo,33104+1000+480);
 assert.ok(p.taeg>3.04&&p.taeg<3.4,'TAEG '+p.taeg);
 const z=await ev(()=>pianoDebito({cap:1200,tasso:0,ini:'2026-01-10',fine:'2027-01-10'},'2026-12-18'));
 assert.strictEqual(z.R,100);assert.strictEqual(z.k,11);assert.strictEqual(z.res,100);
 const e=await ev(()=>pianoDebito({cap:1200,tasso:0,ini:'2020-01-10',fine:'2021-01-10'},'2026-12-18'));assert.strictEqual(e.res,0,'estinto');
 assert.strictEqual(await ev(()=>pianoDebito({cap:1000,tasso:5,fine:'2030-01-01'})),null,'senza inizio niente piano')});
test('piano nel modulo: rata e residuo si compilano, il totale debiti usa il residuo di oggi',async()=>{
 const {pg,errors}=app;await ev(()=>{state.edit=null;go('debiti')});await pg.waitForSelector('#f-cap');
 const ini=await ev(()=>addM(today(),-12)),fine=await ev(()=>addM(today(),228));
 await pg.fill('#f-nome','Casa');await pg.fill('#f-cap','100.000');await pg.fill('#f-tasso','3');await pg.fill('#f-ini',ini);await pg.fill('#f-fine',fine);
 await pg.fill('#f-istr','1000');await pg.fill('#f-inc','2,50');
 assert.strictEqual(await pg.inputValue('#f-rata'),'554,60');
 const exp=await ev(([i,f])=>pianoDebito({cap:100000,tasso:3,ini:i,fine:f}),[ini,fine]);
 assert.strictEqual(exp.k,12);assert.strictEqual(await pg.inputValue('#f-residuo'),exp.res.toFixed(2).replace('.',','));
 const h=await pg.textContent('#f-rata-h');assert.match(h,/240 rate mensili al 3% annuo/);assert.match(h,/rata \+ 2,50/);assert.match(h,/TAEG circa/);
 await pg.screenshot({path:'out/debiti-piano.png'});
 const before=await ev(()=>debTot());
 await pg.locator('#f [type=submit]').first().click();
 const s=await ev(()=>of('debiti').find(x=>x.nome==='Casa'));assert.strictEqual(s.rata,554.6);assert.strictEqual(s.inc,2.5);assert.strictEqual(s.residuo,exp.res);
 assert.ok(Math.abs(await ev(()=>debTot())-before-exp.res)<0.01);
 assert.deepStrictEqual(errors,[])});
