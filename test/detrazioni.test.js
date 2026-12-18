// Detrazioni 730: le spese mediche arrivano da Salute e da Finanza, gli interessi dal mutuo, senza doppioni.
const test=require('node:test');const assert=require('node:assert');const {open}=require('./helpers');
let app;test.before(async()=>{app=await open({hash:'#finanza'})});test.after(()=>app.close());
const ev=(fn,...a)=>app.pg.evaluate(fn,...a);
test('visita in Salute + farmacia in Finanza: contate una volta, franchigia e 19%',async()=>{
 const y=await ev(()=>yr());
 const r=await ev(y=>{const vid=uid();const v={leaf:'clinica',data:y+'-01-10',tipo:'Visita',desc:'Cardiologo',costo:150,pagam:'Tracciabile (carta, bancomat, bonifico)'};syncMv(vid,v);put(vid,v);
  kbMut(S=>{const c=S.acc.find(a=>a.type==='contanti')?.id||S.acc[0].id;S.tx.push({id:'far1',date:y+'-01-12',type:'out',amt:40,acc:c,cat:'Salute',note:'Farmacia'},{id:'sp1',date:y+'-01-12',type:'out',amt:30,acc:S.acc[0].id,cat:'Svago',note:'Cinema'})});
  kbMirror();return det730(y)},y);
 assert.deepStrictEqual(r.rows.map(x=>[x.desc,x.imp,x.orig]),[['Visita · Cardiologo',150,'Visite ed esami'],['Farmacia',40,'Finanza']]);
 assert.strictEqual(r.S,190);assert.strictEqual(r.det,Math.round((190-129.11)*19)/100);
 assert.strictEqual(r.cash.length,1,'la farmacia in contanti è segnalata')});
test('visita segnata «non detraibile» e spesa esclusa con la spunta',async()=>{
 const y=await ev(()=>yr());
 const r=await ev(y=>{const id=uid();const v={leaf:'clinica',data:y+'-02-01',tipo:'Visita',desc:'Estetica',costo:300,detr:'No'};syncMv(id,v);put(id,v);
  cfg={...cfg,det730ex:['f:far1']};return det730(y)},y);
 assert.ok(!r.rows.some(x=>x.desc.includes('Estetica')));assert.strictEqual(r.S,150);
 await ev(()=>{cfg={...cfg,det730ex:[]}})});
test('mutuo per l’abitazione principale: interessi dell’anno + istruttoria, al massimo 4.000 €',async()=>{
 const r=await ev(()=>{const x={id:'mx',leaf:'debiti',nome:'Casa',primaCasa:true,cap:100000,tasso:3,ini:'2025-01-15',fine:'2045-01-15',istr:800};
  return{y25:interessiAnno(x,'2025','2026-12-18'),y26:interessiAnno(x,'2026','2026-12-18')}});
 assert.ok(r.y25>3500&&r.y25<3700,'2025: 11 rate di interessi + 800 di istruttoria → '+r.y25);
 assert.ok(r.y26>2800&&r.y26<2950,'2026: 12 rate → '+r.y26)});
test('il riquadro compare in Finanza e in Salute, la spunta funziona',async()=>{
 const {pg,errors}=app;await ev(()=>go('fin-home'));await pg.waitForSelector('.det730');
 assert.match(await pg.textContent('.det730'),/Detrazioni 730/);
 await ev(()=>{detY=yr();detOpen=true;render()});await pg.waitForSelector('#det730d[open]');
 const before=await ev(()=>det730(yr()).S);
 await pg.locator('[data-det730="f:far1"]').uncheck();await pg.waitForTimeout(200);
 assert.strictEqual(await ev(()=>det730(yr()).S),before-40);
 await pg.screenshot({path:'out/det730.png',fullPage:true});
 await ev(()=>go('clinica'));await pg.waitForSelector('.det730');
 assert.deepStrictEqual(errors,[])});
