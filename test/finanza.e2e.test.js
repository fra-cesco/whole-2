// Finanza incorporata: niente iframe, un movimento si registra, si salva in locale e nel blob sincronizzato.
const test=require('node:test');const assert=require('node:assert');const {open}=require('./helpers');
test('Finanza: nuovo movimento dal pulsante +',async()=>{
 const {pg,errors,close}=await open({hash:'#finanza'});
 try{await pg.evaluate(()=>go('fin-home'));await pg.waitForSelector('#fin');
  assert.strictEqual(await pg.locator('iframe').count(),0);
  await pg.click('#fab');await pg.waitForSelector('#c-tx',{state:'visible'});
  await pg.screenshot({path:'out/fin-sheet.png'});
  await pg.fill('#mAmt','12.5');await pg.click('[data-calcdone]');await pg.locator('#fTx [type=submit]').first().click();
  await pg.waitForFunction(()=>kbApi.S.tx.length===1);
  const tx=await pg.evaluate(()=>kbApi.S.tx[0]);assert.strictEqual(tx.amt,12.5);
  assert.match(await pg.evaluate(()=>localStorage.getItem('famiglia-beta-v1')),/12\.5/,'salvato in locale');
  await pg.waitForFunction(()=>/12\.5/.test(items.get('kibby-state')?.json||''),null,{timeout:5000});
  assert.deepStrictEqual(errors,[]);}finally{await close()}});
test('Finanza: i dati del blob sincronizzato vengono caricati su un dispositivo nuovo',async()=>{
 const S={acc:[{id:'a1',name:'Banca',type:'corrente',bal:100,fee:{}}],tx:[{id:'t1',date:'2026-01-02',type:'out',amt:7,acc:'a1',cat:'Svago',note:''}],rec:[],inv:[]};
 const seed=JSON.stringify({items:{'kibby-state':{leaf:'_kibby',json:JSON.stringify(S),ts:Date.now()}},scores:{},cfg:{}});
 const {pg,errors,close}=await open({hash:'#finanza',seed});
 try{await pg.evaluate(()=>go('fin-home'));await pg.waitForSelector('#fin');
  assert.strictEqual(await pg.evaluate(()=>kbApi.S.tx.length),1);assert.strictEqual(await pg.evaluate(()=>kbNums().liq),93);
  assert.deepStrictEqual(errors,[]);}finally{await close()}});
