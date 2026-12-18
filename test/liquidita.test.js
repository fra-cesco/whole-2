// Conti esclusi dalla liquidità: fuori da liquidità e saldo previsto, dentro il patrimonio netto.
const test=require('node:test');const assert=require('node:assert');const {open}=require('./helpers');
let app;test.before(async()=>{app=await open({hash:'#finanza'})});test.after(()=>app.close());
const ev=(fn,...a)=>app.pg.evaluate(fn,...a);
test('spunta «Escludi dalla liquidità» su un conto',async()=>{
 const {pg,errors}=app;await ev(()=>go('fin-acc'));await pg.waitForFunction(()=>kbWin());
 await ev(()=>kbMut(S=>{S.acc=[{id:'a1',name:'Banca',type:'corrente',bal:1000,fee:{}},{id:'a2',name:'Fondo emergenze',type:'risparmi',bal:5000,fee:{}}];S.tx=[];S.inv=[]}));
 await ev(()=>kbWin().render());
 assert.strictEqual(await pg.textContent('#liq'),await ev(()=>eur2.format(6000)));
 await ev(()=>{let d=document.querySelector('[data-a="a2"][data-f="noliq"]').closest('details');while(d){d.open=true;d=d.parentElement.closest('details')}});
 const cb=pg.locator('[data-a="a2"][data-f="noliq"]');await cb.waitFor();await cb.click();await pg.waitForTimeout(200);
 assert.strictEqual(await ev(()=>kbWin().S.acc.find(a=>a.id==='a2').fee.noliq),1);
 assert.strictEqual(await pg.textContent('#liq'),await ev(()=>eur2.format(1000)),'liquidità senza il fondo');
 assert.strictEqual(await pg.textContent('#nw'),await ev(()=>eur2.format(6000)),'patrimonio netto con il fondo');
 await ev(()=>kbSave());await pg.waitForTimeout(900);
 const K=await ev(()=>kbNums());assert.strictEqual(K.liq,1000);assert.strictEqual(K.ex,5000);
 const kp=await ev(()=>kpis('finanza').map(x=>x.join(' ')).join(' | '));assert.match(kp,/Liquidità 1000\s€/);assert.match(kp,/Patrimonio netto 6000\s€/);
 assert.deepStrictEqual(errors,[])});
test('gruppo di spesa escluso dalla liquidità',async()=>{
 const {pg,errors}=app;
 await ev(()=>kbMut(S=>{S.acc=[{id:'a1',name:'Banca',type:'corrente',bal:1000,fee:{}},{id:'ga',name:'👥 Vacanza',type:'persona',gid:'g1',bal:300,fee:{}}];
  S.grp=[{id:'g1',name:'Vacanza',mem:[{id:'m1',name:'Io',me:true},{id:'m2',name:'Luca'}],exp:[],set:[],link:true,acc:'a1'}];S.tx=[];S.inv=[]}));
 await ev(()=>kbWin().render());
 assert.strictEqual(await pg.textContent('#liq'),await ev(()=>eur2.format(1300)));
 await ev(()=>{kbWin().tab='app';kbWin().render()});
 await ev(()=>document.querySelector('[data-gopen="g1"]').click());
 await ev(()=>document.querySelector('[data-gtab="opt"]').click());
 await ev(()=>{const c=document.querySelector('[data-gnoliq]');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))});
 await pg.waitForTimeout(200);
 assert.strictEqual(await ev(()=>kbWin().S.grp[0].noliq),true);
 assert.strictEqual(await pg.textContent('#liq'),await ev(()=>eur2.format(1000)),'liquidità senza il gruppo');
 assert.strictEqual(await pg.textContent('#nw'),await ev(()=>eur2.format(1300)),'patrimonio netto con il gruppo');
 await ev(()=>kbSave());await pg.waitForTimeout(900);
 const K=await ev(()=>kbNums());assert.strictEqual(K.liq,1000);assert.strictEqual(K.ex,300);
 assert.deepStrictEqual(errors,[])});
