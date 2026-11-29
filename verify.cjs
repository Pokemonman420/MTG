const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const root=path.join(__dirname,'..'), Core=require('../core50.js');
const card=(name,n,type,cost='',value=0,identity='',row=2)=>({row,v:[name,n,'TST','1','EN','Nein',identity?'Mehrfarbig':'Farblos',identity,cost,value,type,type,'Common','','','']});
const plains={...card('Plains',0,'Basic Land','',0,'W',-101),virtual:true};
const commander=card('Commander A',1,'Legendary Creature','{1}{W}',2,'W',2),spell=card('Spell A',3,'Instant','{W}',1,'W',3);
let passed=0;function test(name,fn){fn();console.log('PASS '+name);passed++}
test('reservations exclude current deck, no shortage for basic lands',()=>{let r=Core.reservationMap([commander,spell], [['A','Commander',100,100,'','', 'Ja'],['B','Casual',60,60,'','','Nein']],[['A',spell.v[0],2,'Main',Core.key(spell)],['B',spell.v[0],1,'Main',Core.key(spell)]],[]);assert.equal(Core.available(spell,r),1);assert.equal(Core.available(plains,r),Infinity);assert.throws(()=>Core.checkName([['Existing']],'existing',''));assert.doesNotThrow(()=>Core.checkName([['Existing']],'Existing','Existing'))});
test('legacy product reservation and chunked payload',()=>{let r=Core.reservationMap([spell],[['P']], [['P',spell.v[0],1,'Main',Core.key(spell)]],[['id','name','','',1,'EN','P','Ja']]);assert.equal(Core.available(spell,r),2);let entries=[{v:[('🐉').repeat(30000)],zone:'Main'}],p=Core.productPayload(entries);let row=Array(12).fill('');row[8]=p.cell;row.push(...p.chunks);assert.deepEqual(Core.parseProduct(row),entries)});
test('mana generic, hybrid, colorless and unsupported costs',()=>{assert.deepEqual(Core.payCost({W:1,U:1},'{1}{W}'),{W:0,U:0,B:0,R:0,G:0,C:0});assert.equal(Core.payCost({W:3},'{C}'),null);assert.equal(Core.payCost({W:2},'{W/P}'),null);assert.equal(Core.payCost({W:1},'{U/W}').W,0)});
test('Commander outside library, 40 life, first multiplayer mulligan free',()=>{let g=Core.game([[commander,1],[plains,20],[spell,1]],{format:'Commander',commander:commander.v[0],multiplayer:true},()=>0.5);assert.equal(g.life,40);assert.equal(g.zones.command.length,1);assert.equal(g.zones.library.length,14);g=Core.action(g,{type:'mulligan'},()=>0.4);assert.equal(g.bottom,0);g=Core.action(g,{type:'mulligan'},()=>0.3);assert.equal(g.bottom,1);assert.throws(()=>Core.action(g,{type:'keep'}));g=Core.action(g,{type:'bottom',id:g.zones.hand[0].id});g=Core.action(g,{type:'keep'});assert.equal(g.zones.hand.length,7)});
test('landdrop, mana payment, tax, phases, original state unmodified',()=>{let g=Core.game([[commander,1],[plains,20]],{format:'Commander',commander:commander.v[0]},()=>0.5),base=g;g=Core.action(g,{type:'keep'});let id=g.zones.hand[0].id;g=Core.action(g,{type:'play',id});assert.throws(()=>Core.action(g,{type:'play',id:g.zones.hand[0].id}));g=Core.action(g,{type:'mana',id,color:'W'});assert.throws(()=>Core.action(g,{type:'mana',id,color:'W'}));g=Core.action(g,{type:'mana',color:'W'});g=Core.action(g,{type:'play',id:g.zones.command[0].id});assert.equal(g.tax,1);assert.equal(g.pool.W,0);g=Core.action(g,{type:'turn'});assert.equal(g.turn,2);assert.equal(g.landsPlayed,0);assert.equal(base.zones.board.length,0);assert.equal(base.kept,false)});
test('normal format starts at 20 and commander is not removed',()=>{let g=Core.game([[commander,1],[plains,20]],{format:'Casual',commander:commander.v[0]});assert.equal(g.life,20);assert.equal(g.zones.command.length,0);assert.equal(g.zones.library.length,14)});
class Element{constructor(){this.innerHTML='';this.textContent='';this.value='';this.dataset={};this.style={};this.hidden=false;this.classList={toggle(){},contains(){return false},add(){},remove(){}}}querySelector(){return new Element()}querySelectorAll(){return []}append(){}appendChild(){}before(){}after(){}insertAdjacentHTML(){}setAttribute(){}addEventListener(){}focus(){}remove(){}insertBefore(){}}
const els=new Map(),events=[],doc={body:new Element(),querySelector(s){if(!els.has(s))els.set(s,new Element());return els.get(s)},querySelectorAll(){return []},createElement(){return new Element()},addEventListener(t,fn,capture){events.push({t,fn,capture})}};
const local=new Map(),context=vm.createContext({console,document:doc,window:{addEventListener(){},scrollTo(){},confirm(){return true}},navigator:{},localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v)},IntersectionObserver:class{observe(){}unobserve(){}},MutationObserver:class{observe(){}},matchMedia:()=>({matches:true}),setTimeout,clearTimeout,URL,URLSearchParams,structuredClone,crypto:require('node:crypto').webcrypto,fetch:async()=>{throw Error('Network disabled in tests')}});
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"?]+)\?v=51"/g)].map(x=>x[1]);const run=s=>vm.runInContext(s,context);
test('all shipped scripts initialize in browser-like execution order',()=>{for(let script of scripts)vm.runInContext(fs.readFileSync(path.join(root,script),'utf8'),context,{filename:script});assert.match(doc.querySelector('#main').innerHTML,/Schnellaktionen/);assert.ok(doc.querySelector('#nav').innerHTML.includes('<svg'));});
test('dashboard, sample collection, deck library, all five editor tabs and product/play screens render',()=>{run("cards="+JSON.stringify([commander,spell])+";loaded50=true;central50={meta:[['Deckname'],['Example','Commander',100,100,'','Commander A','Ja']],lines:[['Deckname']],products:[]};page='Sammlung';render()");assert.match(doc.querySelector('#main').innerHTML,/Filter und Sortierung/);assert.match(doc.querySelector('#main').innerHTML,/Spell A/);run("page='Decks';workspace48='library';render()");assert.match(doc.querySelector('#library47').innerHTML,/Example/);run("workspace48='edit';draftName48='Draft';deck={2:1,3:1,'-101':20};commander3='Commander A';format3=100;format50='Commander'");for(const tab of ['Übersicht','Karten','Manabasis','Optimieren','Testen']){run('tab48='+JSON.stringify(tab)+';render()');assert.match(doc.querySelector('#main').innerHTML,/id="saveDeck50"/)}run("page='Produkte';prodMode50='owned';render()");assert.match(doc.querySelector('#main').innerHTML,/Erfasste Produkte/);run("page='Spieltest';render()");assert.match(doc.querySelector('#main').innerHTML,/Spiel starten/);});
test('Monte Carlo statistics use actual local engine',()=>{let a=run("Core50.stats(entriesOf50(deck),{commander:'Commander A',trials:100,engine:DeckEngine49})");assert.equal(a.trial,100);assert.equal(a.by.length,4);assert.ok(a.good>=0&&a.good<=1)});
test('cache manifest contains every shipped script and versioned stylesheet',()=>{let sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');for(const f of scripts)assert.ok(sw.includes(f+'?v=51'));assert.ok(sw.includes('style.css?v=51'));});
test('5.1 date-only release states, including invalid and unknown dates',()=>{
 assert.equal(run("releaseStatus51('2026-11-29',new Date(2026,10,29,0,1))"),'released');
 assert.equal(run("releaseStatus51('2026-11-30',new Date(2026,10,29,23,59))"),'upcoming');
 assert.equal(run("releaseStatus51('2026-02-30',new Date(2026,10,29))"),'unknown');
 assert.equal(run("releaseStatus51('',new Date(2026,10,29))"),'unknown');
 run("pCatalog50=[{name:'Announced Deck',releaseDate:'2099-01-01',code:'TST'},{name:'Released Deck',releaseDate:'2000-01-01',code:'TST'},{name:'Unknown Deck',code:'TST'}];pQuery50='';pType50='';pRelease51='';pPage50=1;pResults50()");
 let html=doc.querySelector('#pResults50').innerHTML;
 assert.ok(html.indexOf('Released Deck')<html.indexOf('Announced Deck'));
 assert.match(html,/Noch nicht erschienen/);assert.match(html,/Termin unbekannt/);
 run("pRelease51='upcoming';pResults50()");html=doc.querySelector('#pResults50').innerHTML;
 assert.match(html,/Announced Deck/);assert.doesNotMatch(html,/Released Deck/);assert.doesNotMatch(html,/Unknown Deck/);
});
test('5.1 success status dismisses, later error stays visible, explicit close works',()=>{
 const originalTimeout=context.setTimeout,originalClear=context.clearTimeout;let callbacks=[],cleared=[];
 try{context.setTimeout=(fn,ms)=>{assert.equal(ms,4500);callbacks.push(fn);return callbacks.length};context.clearTimeout=id=>cleared.push(id);
 run("status('Erfolg','success')");assert.equal(doc.querySelector('#statusWrap51').hidden,false);assert.equal(doc.querySelector('#status').dataset.kind,'success');
 callbacks[0]();assert.equal(doc.querySelector('#statusWrap51').hidden,true);
 run("status('Erfolg 2','success');status('Fehler bleibt sichtbar')");assert.ok(cleared.includes(2));callbacks[1]();assert.equal(doc.querySelector('#status').textContent,'Fehler bleibt sichtbar');assert.equal(doc.querySelector('#statusWrap51').hidden,false);
 run("status('')");assert.equal(doc.querySelector('#statusWrap51').hidden,true)
 }finally{context.setTimeout=originalTimeout;context.clearTimeout=originalClear}
});
test('5.1 scan uses one confirmation path and grouped preview; compact header preserves all actions',()=>{
 const u=fs.readFileSync(path.join(root,'upgrade.js'),'utf8'),s=fs.readFileSync(path.join(root,'scan.js'),'utf8'),ui=fs.readFileSync(path.join(root,'ui50.js'),'utf8');
 assert.doesNotMatch(u,/id="confirm4"|id="preview4"|b.id==='confirm4'|b.id==='preview4'/);
 assert.match(s,/Bestandsvorschau &amp; Import/);assert.match(ui,/Bestätigte Einzelvarianten anzeigen/);assert.match(ui,/id="scanBulk50"/);
 run("page='Decks';workspace48='edit';tab48='Karten';render()");
 const html=doc.querySelector('#main').innerHTML;assert.match(html,/deckheader51/);assert.match(html,/deckmenu51/);
 for(const id of ['saveDeck50','togglePicker50','importDeck','exportDeck','saveLocalDeck','loadLocal50','clearDeck50','copyDraft50'])assert.ok(html.includes('id="'+id+'"'));
 assert.match(html,/<\/div><p class="decknotice51/);
});
console.log(passed+' checks passed (logic and simulated DOM; not a live browser or Google account).');

(async()=>{
 // Mock Google Sheets entirely in memory: real adapter code, no live network.
 const sample=card('Spell A',3,'Instant','{W}',1,'W',3);
 context.memory={Sammlung:[['Name','Anzahl'],sample.v],Deckverwaltung:[['Deckname','Format','Größe','Anzahl','Strategie','Commander','Reserviert']],Decklisten:[['Deckname','Karte','Anzahl','Zone','Varianten-ID']],Produkte:[['Import-ID']],Erfassungsprotokoll:[['Datum']]};
 context.writes=0;
 run(`token='test-only';cards=[];deck={};side4={};missing50=[];activeDeck4='';opened50=null;
 api=async function(path,method,body){
   let names=Object.keys(memory);
   if(path.startsWith('?fields'))return {sheets:names.map((name,i)=>({properties:{title:name,sheetId:i+1,gridProperties:{rowCount:1000,columnCount:26}}}))};
   if(path.startsWith('/values/')){let name=decodeURIComponent(path.slice(8)).split('!')[0].replace(/'/g,'');return {values:structuredClone(memory[name])}}
   if(path===':batchUpdate'&&method==='POST'){writes++;for(const req of body.requests){let q=req.updateCells||req.appendCells;if(!q)continue;let target=memory[names[(q.start?.sheetId||q.range?.sheetId||q.sheetId)-1]],rows=q.rows.map(r=>r.values.map(c=>c.userEnteredValue.numberValue??c.userEnteredValue.stringValue??''));if(req.appendCells)target.push(...rows);else if(q.range){let end=q.range.endRowIndex;target.splice(0,end,...rows)}else{let i=q.start.rowIndex,j=q.start.columnIndex;while(target.length<=i)target.push([]);rows.forEach((r,k)=>{r.forEach((v,l)=>target[i+k][j+l]=v)})}}return {replies:[]}}
   throw Error('Unexpected mock API '+path);
 };page='Decks';workspace48='edit';`);
 await run('refreshInventory50()');
 run("draftName48='Fixture';format3=60;format50='Casual';deck={2:2};reserve50=true");
 await run('saveDeck50()');
 assert.equal(context.memory.Deckverwaltung[1][0],'Fixture');assert.equal(context.memory.Deckverwaltung[1][6],'Ja');assert.equal(context.memory.Decklisten[1][2],2);assert.equal(run('reservations50().assigned[key4(cards[0])]'),2);assert.equal(context.writes,1);
 run("activeDeck4='';opened50=null;draftName48='fixture'");
 await assert.rejects(run('saveDeck50()'),/existiert bereits/);assert.equal(context.writes,1);
 await run("openDeck50('Fixture',{skipConfirm:true})");
 run("memory.Deckverwaltung[1][7]='concurrent edit'");
 await assert.rejects(run('saveDeck50()'),/geändert/);assert.equal(context.writes,1);
 await assert.rejects(run('changeQuantity50(cards[0],1)'),/reserviert/);assert.equal(context.writes,1);
 await run('changeQuantity50(cards[0],4)');assert.equal(context.memory.Sammlung[1][1],4);assert.equal(context.memory.Erfassungsprotokoll.length,2);
 run("pSelected50={name:'Product',code:'TST'};pPlan50={options:'stale'}");
 await assert.rejects(run('commitProduct50()'),/Vorschau/);assert.equal(context.writes,2);
 run("pSelected50={name:'Product',code:'TST'};pOpts50={n:1,lang:'EN',make:true,reserve:true,tokens:false,access:'',cover:''};let fixture=cards[0].v.slice();fixture[1]=1;pPlan50={...pOpts50,name:'Product',code:'TST',pid:'Product|TST',entries:[{v:fixture,zone:'Main',id:'fixture'}],rows:[fixture],before:total4(),signature:pStock50(),options:pState50()};page='Produkte'");
 await run('commitProduct50()');
 assert.equal(context.memory.Sammlung[1][1],5);assert.equal(context.memory.Produkte[1][1],'Product');assert.equal(context.memory.Deckverwaltung[2][6],'Ja');assert.equal(context.memory.Decklisten[2][2],1);assert.equal(context.writes,3);
 console.log('PASS fixed-content product import: stock, product, original deck + reservation verified');
 console.log('PASS mock Sheets: save + verify, name conflict, stale revision, reservation, quantity + log, stale product preview (no live writes)');run("status('')");
})().catch(e=>{console.error(e);process.exitCode=1});
