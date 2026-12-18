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
test('quota già compresa nel saldo del conto: non contata due volte',async()=>{
 const {pg,errors}=app;
 await ev(()=>kbMut(S=>{S.acc=[{id:'a1',name:'Banca',type:'corrente',bal:1000,fee:{}},{id:'a3',name:'Conto deposito',type:'deposito',bal:10000,fee:{}}];S.grp=[];S.tx=[];
  S.inv=[{id:'q1',name:'Polizza',type:'Polizze e gestioni',qty:1,px:4000,cost:4000,acc:'a3',ops:[{id:'o1',date:'2026-01-01',type:'buy',q:1,p:4000,fee:0,init:1}]}]}));
 await ev(()=>{go('fin-inv');kbWin().render()});
 assert.strictEqual(await pg.textContent('#nw'),await ev(()=>eur2.format(15000)),'prima: contata due volte');
 await ev(()=>document.querySelector('[data-pos="q1"]').click());
 const cb=pg.locator('[data-pf="q1|inSaldo"]');await cb.waitFor();
 await ev(()=>{const c=document.querySelector('[data-pf="q1|inSaldo"]');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))});
 assert.strictEqual(await ev(()=>kbWin().S.inv[0].inSaldo),true);
 assert.strictEqual(await pg.textContent('#liq'),await ev(()=>eur2.format(7000)),'liquidità: 1000 + (10000 − 4000)');
 assert.strictEqual(await pg.textContent('#invt'),await ev(()=>eur2.format(4000)));
 assert.strictEqual(await pg.textContent('#nw'),await ev(()=>eur2.format(11000)),'patrimonio: niente doppio conteggio');
 await ev(()=>kbSave());await pg.waitForTimeout(900);
 const K=await ev(()=>kbNums());assert.strictEqual(K.liq,7000);assert.strictEqual(K.inv,4000);
 // il valore sale oltre il saldo: la liquidità di quel conto si ferma a zero
 await ev(()=>{kbWin().S.inv[0].px=12000;kbWin().render()});
 assert.strictEqual(await pg.textContent('#liq'),await ev(()=>eur2.format(1000)));
 assert.deepStrictEqual(errors,[])});
