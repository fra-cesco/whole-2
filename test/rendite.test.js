// Asset: rendita annua stimata e campi decimali con la virgola nella Finanza.
const test=require('node:test');const assert=require('node:assert');const {open}=require('./helpers');
let app;test.before(async()=>{app=await open({hash:'#finanza'})});test.after(()=>app.close());
const ev=(fn,...a)=>app.pg.evaluate(fn,...a);
test('aliquota scritta con la virgola: la rendita si calcola',async()=>{
 const {pg,errors}=app;await ev(()=>go('fin-inv'));await pg.waitForFunction(()=>kbWin());
 await ev(()=>kbMut(S=>{S.inv.push({id:'p1',name:'Enel',type:'Azioni',qty:100,px:7,cost:6,ops:[{id:'o1',date:'2026-01-10',k:'buy',q:100,p:6,f:0}]})}));
 await pg.locator('[data-pos="p1"]').click();
 await pg.locator('[data-pf="p1|dv"]').check();
 const dy=pg.locator('[data-pf="p1|dy"]');await dy.waitFor();
 assert.strictEqual(await dy.getAttribute('type'),'text');assert.strictEqual(await dy.getAttribute('inputmode'),'decimal');
 await dy.fill('6,5');await dy.dispatchEvent('change');
 const i=await ev(()=>kbWin().S.inv.find(x=>x.id==='p1'));assert.strictEqual(i.dy,6.5);
 assert.match(await pg.locator('#posBody').innerText(),/Su base annua: lordo 45,50/);
 await ev(()=>kbWin().render());
 const txt=await pg.locator('#kb-wrap').innerText();
 assert.match(txt,/Rendita annua stimata/);assert.match(txt,/33,67/,'45,50 lordi − 26% = 33,67 netti');
 await pg.screenshot({path:'out/rendite.png'});
 assert.deepStrictEqual(errors,[])});
test('numeri: virgola, punto delle migliaia e importi impostati dal motore',async()=>{
 const r=await ev(()=>[kbNorm('3,5'),kbNorm('1.234,56'),kbNorm('10.000'),kbNorm('7.25'),kbNorm(' 12 € ')]);
 assert.deepStrictEqual(r,['3.5','1234.56','10000','7.25','12'])});
