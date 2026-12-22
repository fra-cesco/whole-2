// Asset: «Portafoglio» e patrimonio netto vengono dal portafoglio della Finanza.
const test=require('node:test');const assert=require('node:assert');const {open}=require('./helpers');
let app;test.before(async()=>{app=await open({hash:'#finanza'})});test.after(()=>app.close());
const ev=(fn,...a)=>app.pg.evaluate(fn,...a);
test('aggiungo un investimento: il Portafoglio in Asset si aggiorna',async()=>{
 const {pg,errors}=app;await ev(()=>go('fin-inv'));await pg.waitForFunction(()=>kbWin());
 const box=pg.locator('#a-extra .box',{hasText:'Portafoglio'}).first();
 assert.match(await box.innerText(),/0\s€/);
 // come l'utente: + Nuovo, nome e capitale
 await ev(()=>document.querySelector('[data-open="c-inv"]').click());
 await pg.fill('#iName','ETF Mondo');await ev(()=>{const s=document.getElementById('iType');s.value='ETF e fondi';s.dispatchEvent(new Event('change',{bubbles:true}))});
 await ev(()=>document.getElementById('iDQ').open=true);await pg.fill('#iCap','2.500');
 await ev(()=>document.querySelector('#fInv [type=submit]').click());await pg.waitForTimeout(500);
 assert.strictEqual(await ev(()=>kbWin().S.inv.length),1);
 await pg.waitForTimeout(600); // nessun aggiornamento manuale: il riquadro si aggiorna da solo
 const t=await pg.locator('#a-extra').innerText();
 assert.match(t,/Portafoglio\s+2500\s€/);assert.match(t,/1 posizione/);
 assert.match(t,/Investimenti\s+2500\s€/);
 assert.strictEqual(await ev(()=>patrimonio()),await ev(()=>{const K=kbNums();return K.liq+K.ex+K.inv}));
 await pg.screenshot({path:'out/asset.png'});
 assert.deepStrictEqual(errors,[])});
test('investimenti della versione precedente: importazione nel portafoglio',async()=>{
 const {pg}=app;
 await ev(()=>{put(uid(),{leaf:'azioni',nome:'Enel',qty:100,pmc:6,val:700,div:45});put(uid(),{leaf:'btp',nome:'BTP 2030',inv:1000,val:1020,ced:3});render()});
 await pg.waitForSelector('#kb-impinv');await ev(()=>document.getElementById('kb-impinv').click());await pg.waitForTimeout(400);
 const inv=await ev(()=>kbWin().S.inv.filter(i=>i.id.startsWith('wi-')).map(i=>({n:i.name,t:i.type,q:i.qty,px:i.px,c:i.cost,dy:i.dy})));
 assert.deepStrictEqual(inv.sort((a,b)=>a.n.localeCompare(b.n)),[{n:'BTP 2030',t:'Titoli di Stato',q:1,px:1020,c:1000,dy:3},{n:'Enel',t:'Azioni',q:100,px:7,c:6,dy:6.43}]);
 await ev(()=>document.getElementById('kb-impinv')?.click());
 assert.strictEqual(await ev(()=>kbWin().S.inv.filter(i=>i.id.startsWith('wi-')).length),2,'una seconda importazione non duplica')});
