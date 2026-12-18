// Finanza → Ricorrenti: la modifica di una regola funziona (il pulsante non viene intercettato da WHOLE).
const test=require('node:test');const assert=require('node:assert');const {open}=require('./helpers');
let app;test.before(async()=>{app=await open({hash:'#finanza'})});test.after(()=>app.close());
const ev=(fn,...a)=>app.pg.evaluate(fn,...a);
test('modifica di un movimento ricorrente',async()=>{
 const {pg,errors}=app;await ev(()=>go('fin-tx'));await pg.waitForFunction(()=>kbWin());
 await ev(()=>{kbMut(S=>{S.rec=[{id:'r1',name:'Netflix',kind:'abbonamento',dir:'out',amt:12.99,acc:S.acc[0].id,cat:'Abbonamenti',freq:'m',start:addM(today(),1),n:0}]});kbWin().tab='tx';kbWin().render()});
 const pen=pg.locator('button[data-e="r1"]');await pen.waitFor();
 await pen.evaluate(e=>e.scrollIntoView({block:'center'}));const box=await pen.boundingBox();await pg.mouse.click(box.x+box.width/2,box.y+6); // tocco sul bordo del pulsante, non sull'icona
 await pg.waitForTimeout(300);
 assert.strictEqual(await pg.inputValue('#rName'),'Netflix','il modulo si riempie');
 assert.match(await pg.textContent('#rSub'),/Salva modifiche/);
 assert.strictEqual(await ev(()=>state.edit),null,'WHOLE non apre un suo modulo');
 await pg.fill('#rAmt','15,99');await pg.locator('#rSub').click();await pg.waitForTimeout(300);
 const r=await ev(()=>kbWin().S.rec);assert.strictEqual(r.length,1);assert.strictEqual(r[0].amt,15.99);assert.strictEqual(r[0].name,'Netflix');
 assert.strictEqual(await ev(()=>document.body.classList.contains('sheet')),false,'il pannello si chiude dopo il salvataggio');
 await pg.screenshot({path:'out/ricorrenti.png'});
 assert.deepStrictEqual(errors,[])});
test('elimina in Finanza non mostra «Voce eliminata» di WHOLE',async()=>{
 const {pg}=app;await ev(()=>{kbMut(S=>{S.rec.push({id:'r2',name:'Spotify',kind:'abbonamento',dir:'out',amt:10.99,acc:S.acc[0].id,cat:'Abbonamenti',freq:'m',start:addM(today(),1),n:0})});kbWin().tab='tx';kbWin().render()});
 const x=pg.locator('button[data-r="r2"]');await x.waitFor();await x.evaluate(e=>e.scrollIntoView({block:'center'}));const b=await x.boundingBox();await pg.mouse.click(b.x+b.width/2,b.y+6);await pg.waitForTimeout(200);
 assert.ok(!(await ev(()=>kbWin().S.rec.some(r=>r.id==='r2'))));
 assert.ok(!/Voce eliminata/.test(await ev(()=>$('toast').hidden?'':$('toast').textContent)))});
