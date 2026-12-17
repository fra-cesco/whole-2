// Le conferme usano il dialogo interno e funzionano (confirm() nel visualizzatore è bloccato).
const test=require('node:test');const assert=require('node:assert');const {open}=require('./helpers');
const answer=async(pg,sel)=>{await pg.click(sel);await pg.waitForSelector('#ask',{state:'hidden'});await pg.waitForTimeout(30)};
test('allenamento: sostituire, rimuovere e scartare passano dal dialogo',async()=>{
 const {pg,errors,close}=await open({hash:'#salute'});
 try{
  await pg.evaluate(()=>{window.confirm=()=>{throw new Error('confirm usato')};go('workout')});
  await pg.evaluate(()=>hvStart(null));const ini1=await pg.evaluate(()=>LV.ini);
  await pg.waitForTimeout(20);
  await pg.evaluate(()=>hvStart(null));assert.ok(await pg.isVisible('#ask'),'il dialogo appare');
  await answer(pg,'#ask-no');assert.strictEqual(await pg.evaluate(()=>LV.ini),ini1,'Annulla lascia tutto com’era');
  await pg.evaluate(()=>hvStart(null));await answer(pg,'#ask-ok');
  assert.notStrictEqual(await pg.evaluate(()=>LV.ini),ini1,'Conferma sostituisce');
  await pg.evaluate(()=>{render()});await pg.click('[data-hv=discard]');assert.ok(await pg.isVisible('#ask'));
  await answer(pg,'#ask-ok');assert.strictEqual(await pg.evaluate(()=>LV),null,'allenamento scartato');
  assert.deepStrictEqual(errors,[]);
 }finally{await close()}});
