// Tastiera: palette «Vai a», ricerca nella sezione, frecce nelle schede, guida.
const test=require('node:test');const assert=require('node:assert');const {open}=require('./helpers');
test('⌘K/Ctrl+K apre «Vai a» e porta alla sezione scelta',async()=>{
 const {pg,errors,close}=await open({viewport:{width:1440,height:900}});
 try{await pg.keyboard.press('Control+k');assert.ok(await pg.isVisible('#pal'));
  await pg.keyboard.type('libretto');await pg.keyboard.press('Enter');
  await pg.waitForFunction(()=>location.hash==='#carriera');
  assert.match(await pg.textContent('#a-leaves [aria-pressed=true]'),/Libretto esami/);
  await pg.screenshot({path:'out/keys-desktop.png'});
  await pg.keyboard.press('/');assert.strictEqual(await pg.evaluate(()=>document.activeElement.id),'q','/ mette il focus sulla ricerca');
  await pg.focus('#a-leaves button[aria-pressed=true]');await pg.keyboard.press('ArrowRight');
  assert.match(await pg.evaluate(()=>document.activeElement.textContent),/Piano di studi/);
  await pg.keyboard.press('Escape');await pg.evaluate(()=>document.activeElement.blur());
  await pg.keyboard.press('?');assert.ok(await pg.isVisible('#kh'));
  assert.deepStrictEqual(errors,[]);}finally{await close()}});
test('su telefono la lente in alto apre «Vai a»',async()=>{
 const {pg,errors,close}=await open();
 try{await pg.click('.ab-go');assert.ok(await pg.isVisible('#pal'));await pg.keyboard.type('sonno');
  await pg.screenshot({path:'out/keys-phone.png'});
  await pg.click('#pal-l li >> nth=0');await pg.waitForFunction(()=>location.hash==='#salute');assert.deepStrictEqual(errors,[])}finally{await close()}});
