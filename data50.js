/* Central database adapter, stable identities and reservation-aware edits. */
let loaded50=false,lastSync50='',central50=null,recent50=[],reserve50=false,format50='Casual',opened50=null,missing50=[],baseline50='',pending50=0,writeBusy50=false,knownValue50=null;
const count50=Core50.count, norm50=Core50.norm, safe50=s=>safeImage44(s);
const readAPI50=api;
api=async function(...args){pending50++;if(typeof syncBadge50==='function')syncBadge50();try{return await readAPI50(...args)}finally{pending50--;if(typeof syncBadge50==='function')syncBadge50()}};
function entriesOf50(obj){return Object.entries(obj).map(([r,n])=>[deckCard43(r),count50(n)]).filter(([c,n])=>c&&n)}
function stateSignature50(){return JSON.stringify({name:draftName48||'',format:format50,size:format3,commander:commander3,strategy:strategy3,reserve:reserve50,main:entriesOf50(deck).map(([c,n])=>[key4(c),n]).sort(),side:entriesOf50(side4).map(([c,n])=>[key4(c),n]).sort(),missing:missing50})}
function dirty50(){return stateSignature50()!==baseline50&&(Core50.sum(deck)>0||Core50.sum(side4)>0||draftName48||activeDeck4||missing50.length)}
function resetDraft50(size=60){deck={};side4={};activeDeck4='';lastActive48='';draftName48='';commander3='';strategy3='Automatisch';anchor49='';focus4='';missing50=[];reserve50=false;opened50=null;format3=size;format50=size===100?'Commander':'Casual';baseline50=stateSignature50()}
function reservations50(exclude=''){return central50?Core50.reservationMap(cards,central50.meta.slice(1),central50.lines.slice(1),central50.products,exclude):{assigned:{},used:{},unclear:[],reserved:new Set()}}
function free50(c,exclude=activeDeck4,r=reservations50(exclude)){return Core50.available(c,r)}
function candidates50(exclude=''){const r=reservations50(exclude);return cards.map(c=>({...c,v:c.v.map((v,i)=>i===1&&!free43(c)?free50(c,exclude,r):v)}))}
function usedName50(c){let k=norm50(c.v[0]);return [...entriesOf50(deck),...entriesOf50(side4)].filter(([x])=>norm50(x.v[0])===k).reduce((s,[,n])=>s+n,0)}
function canAdd50(c,qty=1,r=reservations50(activeDeck4)){if(!c||!Number.isSafeInteger(qty)||qty<1)return false;if(free43(c))return true;return free50(c,activeDeck4,r)>=(deck[c.row]||0)+(side4[c.row]||0)+qty&&usedName50(c)+qty<=(format3===100?1:4)}
function add50(row,qty=1,r=reservations50(activeDeck4)){const c=deckCard43(row);if(!canAdd50(c,qty,r))throw Error('Nicht genug freie Exemplare oder Kopienlimit erreicht.');deck[row]=(deck[row]||0)+qty}
add=function(row){try{add50(row);status(deckCard43(row).v[0]+' zum Deck hinzugefügt.','success')}catch(e){status(e.message)}};
reloadCards=async function(){
 const snap=obj=>Object.entries(obj).map(([r,n])=>{let c=deckCard43(r);return c?[c,n]:null}).filter(Boolean);
 const oldMain=snap(deck),oldSide=snap(side4);let response=await api(range("'Sammlung'!A1:R"));
 const next=(response.values||[]).slice(1).map((v,i)=>({v,row:i+2})).filter(c=>c.v[0]);let lost=[];
 function remap(items,zone){let out={};for(const [c,n] of items){let matches=[...next,...basics43].filter(x=>key4(x)===key4(c));if(matches.length===1)out[matches[0].row]=(out[matches[0].row]||0)+n;else lost.push({name:c.v[0],qty:n,zone,reason:'Variante fehlt / mehrdeutig'})}return out}
 deck=remap(oldMain,'Main');side4=remap(oldSide,'Sideboard');cards=next;missing50.push(...lost);if(lost.length)status('Deck enthält fehlende Varianten. Vor dem Speichern prüfen.');
 loaded50=true;lastSync50=new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});if(typeof syncBadge50==='function')syncBadge50();
};
productDeck47=function(r){const entries=Core50.parseProduct(r).filter(x=>x.zone!=='Token');const name=r[6]||r[1]+' – '+r[0].slice(0,8);const main=entries.filter(x=>x.zone!=='Sideboard'),size=main.reduce((s,x)=>s+count50(x.v[1]),0),cmd=main.find(x=>x.zone==='Commander')?.v[0]||'';return {name,meta:[name,cmd?'Commander':'Casual',size,size,'Precon',cmd,r[7]||'Nein'],rows:entries.map(x=>[name,x.v[0],count50(x.v[1]),x.zone,key4({v:x.v})])}};
async function readCentral50(){const [[meta,lines],products]=await Promise.all([cloudRows4(),records50()]);central50={meta,lines,products};library47=libraryModel47(meta,lines,products);error47='';return central50}
async function refreshInventory50(){await reloadCards();await readCentral50()}
refresh47=async function(){if(loading47)return;loading47=true;error47='';paint47();try{await readCentral50()}catch(e){error47=e.message}finally{loading47=false;paint47();if(typeof refreshBadges50==='function')refreshBadges50()}};
load=async function(){try{await refreshInventory50();try{let r=await api(range("'Erfassungsprotokoll'!A:J"));recent50=(r.values||[]).slice(1).slice(-5).reverse()}catch{}status('Live-Bestand synchronisiert: '+total4()+' Karten','success');render()}catch(e){loaded50=false;status(e.message);if(typeof syncBadge50==='function')syncBadge50();throw e}};
async function records50(){let m=await sheets4();if(!m.Produkte)return [];return ((await api(range("'Produkte'!A:Z"))).values||[]).slice(1).filter(r=>r[0])}
records41=records50;
function deckRevision50(name,meta,lines){return Core50.signature([...meta.slice(1).filter(r=>norm50(r[0])===norm50(name)),...lines.slice(1).filter(r=>norm50(r[0])===norm50(name))])}
function resolveRows50(rows){let main={},side={},missing=[];for(const r of rows){let n=count50(r[2]),to=r[3]==='Sideboard'?side:main;let matches=r[4]?[...cards,...basics43].filter(c=>key4(c)===r[4]):[...cards,...basics43].filter(c=>norm50(c.v[0])===norm50(r[1]));if(!matches.length&&['plains','island','swamp','mountain','forest','wastes'].includes(norm50(r[1])))matches=basics43.filter(c=>norm50(c.v[0])===norm50(r[1]));if(r[4]&&matches.length!==1)matches=[];for(const c of matches){let take=r[4]?n:Math.min(n,Math.max(0,available43(c)-(main[c.row]||0)-(side[c.row]||0)));if(take)to[c.row]=(to[c.row]||0)+take;n-=take;if(!n)break}if(n)missing.push({name:r[1],qty:n,zone:r[3],reason:'Druckvariante fehlt / Bestand nicht zuordenbar'})}return {main,side,missing}}
async function confirmReplace50(){return !dirty50()||!!(await dialog4('Entwurf wechseln','<p>Ungespeicherte Änderungen verwerfen? Gespeicherte Decks bleiben unverändert.</p>'))}
async function openDeck50(name,{copy=false,skipConfirm=false}={}){
 if(!skipConfirm&&!await confirmReplace50())return false;await refreshInventory50();
 const meta=central50.meta.slice(1).filter(r=>norm50(r[0])===norm50(name));if(meta.length!==1)throw Error('Deck nicht eindeutig gefunden.');
 let m=meta[0],r=resolveRows50(central50.lines.slice(1).filter(x=>norm50(x[0])===norm50(name)));
 deck=r.main;side4=r.side;missing50=r.missing;format3=Number(m[2])||60;format50=String(m[1]||'Casual');commander3=m[5]||'';strategy3=m[4]||'Automatisch';anchor49=m[8]||'';reserve50=copy?false:reservations50().reserved.has(norm50(m[0]));activeDeck4=copy?'':m[0];lastActive48=activeDeck4;draftName48=m[0]+(copy?' – Kopie':'');opened50=copy?null:deckRevision50(name,central50.meta,central50.lines);workspace48='edit';tab48='Übersicht';page='Decks';baseline50=copy?'':stateSignature50();render();status(missing50.length?'Fehlende Varianten: '+missing50.length+' – zentrale Liste unverändert.':copy?'Kopie als ungespeicherter Entwurf.':'Deck aus Google Sheets geladen.',missing50.length?'info':'success');return true
}
openNamed47=async name=>openDeck50(name);
async function saveDeck50(remove=false){
 if(writeBusy50)throw Error('Speicherung läuft bereits.');writeBusy50=true;try{
 const name=remove?activeDeck4:String(draftName48||$('#deckName')?.value||'').trim();
 await refreshInventory50();const {meta,lines,products}=central50;Core50.checkName(meta.slice(1),name,activeDeck4,remove);
 if(activeDeck4&&opened50!==null&&opened50!==deckRevision50(activeDeck4,meta,lines))throw Error('Das gespeicherte Deck hat sich geändert. Bitte neu öffnen.');
 if(!remove&&missing50.length)throw Error('Erst fehlende Karten klären oder ausdrücklich aus Entwurf entfernen.');
 const r=reservations50(activeDeck4), rows=[], quantities=new Map();
 if(!remove)for(const [zone,obj] of [['Main',deck],['Sideboard',side4]])for(const [c,n] of entriesOf50(obj)){const k=key4(c);quantities.set(k,(quantities.get(k)||0)+n);if(!free43(c)&&quantities.get(k)>free50(c,activeDeck4,r))throw Error('Nicht genug freie Exemplare: '+c.v[0]);rows.push([name,c.v[0],n,zone==='Main'&&norm50(c.v[0])===norm50(commander3)?'Commander':zone,k])}
 let headers=(meta[0]||['Deckname','Format','Größe','Anzahl','Strategie','Commander']).slice();headers[6]='Reserviert';headers[7]='Geändert am';headers[8]='Zentrale Karte';
 let lineHead=(lines[0]||['Deckname','Karte','Anzahl','Zone']).slice();lineHead[4]='Varianten-ID';
 let aa=[headers,...meta.slice(1).filter(x=>!activeDeck4||norm50(x[0])!==norm50(activeDeck4))],bb=[lineHead,...lines.slice(1).filter(x=>!activeDeck4||norm50(x[0])!==norm50(activeDeck4))];
 if(!remove){const old=meta.slice(1).find(x=>norm50(x[0])===norm50(activeDeck4))||[];let next=old.slice();[name,format3===100?'Commander':format50,format3,Core50.sum(deck),strategy3,commander3,reserve50?'Ja':'Nein',new Date().toISOString(),anchor49||''].forEach((v,i)=>next[i]=v);aa.push(next);bb.push(...rows)}
 const sheets=await sheets4(),requests=[];await replaceRows4('Deckverwaltung',aa,sheets,requests);await replaceRows4('Decklisten',bb,sheets,requests);
 const [checkA,checkB]=await cloudRows4();if(Core50.signature(meta)!==Core50.signature(checkA)||Core50.signature(lines)!==Core50.signature(checkB))throw Error('Deckdaten wurden zwischenzeitlich geändert. Bitte erneut synchronisieren.');
 try{await api(':batchUpdate','POST',{requests})}catch(e){throw Error('Schreibstatus unklar. Bitte zuerst synchronisieren, nicht erneut speichern: '+e.message)}
 await readCentral50();const actual=central50.lines.slice(1).filter(x=>norm50(x[0])===norm50(name));
 if(Core50.signature(actual.map(x=>x.slice(0,5)))!==Core50.signature(rows)||(!remove&&!central50.meta.slice(1).some(x=>norm50(x[0])===norm50(name)))||(remove&&central50.meta.slice(1).some(x=>norm50(x[0])===norm50(name))))throw Error('Speicherung nicht eindeutig bestätigt. Bitte synchronisieren.');
 if(remove){resetDraft50();workspace48='library'}else{activeDeck4=name;draftName48=name;lastActive48=name;opened50=deckRevision50(name,central50.meta,central50.lines);baseline50=stateSignature50()}
 status(remove?'Decklöschung bestätigt, Sammlung unverändert.':'Deck in Google Sheets gespeichert und erneut geprüft.','success');render()
 }finally{writeBusy50=false}
}
saveDeck4=saveDeck50;saveCloud3=()=>saveDeck50(false);
loadCloud3=async()=>{await readCentral50();let v=await dialog4('Deck öffnen','<label>Gespeichertes Deck<select name="name">'+central50.meta.slice(1).map(r=>'<option>'+esc(r[0])+'</option>').join('')+'</select></label>');if(v)await openDeck50(v.name)};
async function changeQuantity50(c,desired){
 if(writeBusy50)throw Error('Ein Schreibvorgang läuft bereits.');writeBusy50=true;
 try{const original=key4(c),before=count50(c.v[1]);if(!Number.isSafeInteger(desired)||desired<0)throw Error('Ungültige Menge.');
 await refreshInventory50();const matches=cards.filter(x=>key4(x)===original);if(matches.length!==1||count50(matches[0].v[1])!==before)throw Error('Bestandskonflikt – bitte erneut prüfen.');
 const now=matches[0],reserved=reservations50().assigned[original]||0;if(desired<reserved)throw Error(reserved+' Exemplare sind in Decks reserviert. Reservierung zuerst lösen.');
 const m=await sheets4(),total=total4();await api(':batchUpdate','POST',{requests:[{updateCells:{start:{sheetId:m.Sammlung.sheetId,rowIndex:now.row-1,columnIndex:1},rows:[{values:cells4([desired])}],fields:'userEnteredValue'}},append41(m.Erfassungsprotokoll.sheetId,[[new Date().toISOString(),'App',now.v[0],...now.v.slice(2,6),desired-before,'Korrektur','V5']])]});
 await reloadCards();if(cards.filter(x=>key4(x)===original).length!==1||Number(cards.find(x=>key4(x)===original).v[1])!==desired||total4()!==total+desired-before)throw Error('Bestandsänderung nicht eindeutig bestätigt. Bitte nicht blind wiederholen.');
 status('Bestand bestätigt: '+now.v[0]+' × '+desired+' · Gesamt '+total4(),'success');render()
 }finally{writeBusy50=false}}
editQty=async row=>{const c=deckCard43(row);if(!c||c.virtual)return;let v=await dialog4('Bestand ändern','<p>'+esc(c.v[0])+'</p><label>Physische Exemplare<input name="qty" type="number" min="0" step="1" required value="'+count50(c.v[1])+'"></label>');if(v)await changeQuantity50(c,Number(v.qty))};
async function importText50(text){if(token)await refreshInventory50();let next={},missing=[],names={},r=reservations50(activeDeck4);for(const line of text.split(/\r?\n/)){if(!line.trim())continue;const m=line.trim().match(/^(\d+)\s+(.+)$/);if(!m||!Number.isSafeInteger(Number(m[1]))||Number(m[1])<1||Number(m[1])>1000){missing.push(line);continue}let n=Number(m[1]),name=norm50(m[2]);for(const c of candidates43(m[2])){let take=Math.min(n,Math.max(0,free50(c,activeDeck4,r)-(next[c.row]||0)-(side4[c.row]||0)),free43(c)?Infinity:Math.max(0,(format3===100?1:4)-(names[name]||0)));if(take){next[c.row]=(next[c.row]||0)+take;names[name]=(names[name]||0)+take;n-=take}if(!n)break}if(n)missing.push(n+' '+m[2])}return {next,missing}}
importDeck=async()=>{let v=await dialog4('Deckliste importieren','<label>Eine Karte je Zeile, z. B. 20 Plains<textarea name="list" rows="10" required></textarea></label>');if(!v)return;let r=await importText50(v.list);if(Object.keys(deck).length&&!await dialog4('Entwurf ersetzen','<p>Die bisherige Kartenliste wird durch den Import ersetzt.</p>'))return;deck=r.next;side4={};missing50=[];workspace48='edit';tab48='Karten';page='Decks';render();status(r.missing.length?'Nicht verfügbar: '+r.missing.join(', '):'Deckliste übernommen – noch nicht gespeichert.',r.missing.length?'info':'success')};
function exactIdentifier50(c){return c?.v?.[2]&&c.v[3]?{set:String(c.v[2]).toLowerCase(),collector_number:String(c.v[3])}:null}
const dataCache50=new Map();let publicQueue50=Promise.resolve();
try{for(const [k,v] of JSON.parse(localStorage.getItem('mtgPublicCards50')||'[]'))if(Date.now()-v.time<3600000)dataCache50.set(k,v)}catch{}
function persistPublic50(){try{const xs=[...dataCache50].slice(-350);localStorage.setItem('mtgPublicCards50',JSON.stringify(xs))}catch{}}

async function publicCards50(ids){const unique=new Map(ids.filter(Boolean).map(id=>[JSON.stringify(id),id])),out=new Map(),requests=[];for(const [k,id] of unique){const cached=dataCache50.get(k);if(cached&&Date.now()-cached.time<3600000)out.set(k,cached.data);else requests.push([k,id])}
 for(let i=0;i<requests.length;i+=75){const chunk=requests.slice(i,i+75);const request=async()=>{const res=await fetch('https://api.scryfall.com/cards/collection',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({identifiers:chunk.map(x=>x[1])})});if(!res.ok)throw Error('Scryfall: HTTP '+res.status);const j=await res.json();for(const [k,id] of chunk){let d=(j.data||[]).find(c=>id.id?c.id===id.id:id.set?c.set===id.set&&String(c.collector_number)===String(id.collector_number):norm50(c.name)===norm50(id.name));if(d){dataCache50.set(k,{time:Date.now(),data:d});out.set(k,d)}}persistPublic50();await new Promise(r=>setTimeout(r,120))};let task=publicQueue50.then(request);publicQueue50=task.catch(()=>{});await task}
 return out
}
async function exactValue50(list){const ids=list.map(c=>exactIdentifier50(c)).filter(Boolean);let data=await publicCards50(ids),total=0,known=0,unknown=0;for(const c of list){let id=exactIdentifier50(c),d=id?data.get(JSON.stringify(id)):null,n=count50(c.v[1]),f=String(c.v[5]||'').toLowerCase();let p=d&&norm50(d.name)===norm50(c.v[0])?(/^(ja|yes|foil)$/.test(f)?d.prices?.eur_foil:/^(nein|no|nonfoil)$/.test(f)?d.prices?.eur:null):null;if(p!=null&&Number.isFinite(Number(p))){total+=Number(p)*n;known+=n}else unknown+=n}return {total,known,unknown}}
value3=async()=>{await reloadCards();status('Eindeutige Druckvarianten werden abgeglichen …');knownValue50=await exactValue50(cards);const el=$('#priceResult');if(el)el.textContent='Bestätigter Teilwert: '+knownValue50.total.toFixed(2)+' € · '+knownValue50.unknown+' Exemplare ohne eindeutigen Preis.';status('Preisabgleich abgeschlossen. Keine Preis-Historie gespeichert.','success')};

/* Repeated scan batches: fingerprint only the verified variants and amounts. */
commitScans=async function(){
 const selected=batch.filter(x=>x.ok&&x.card);if(!selected.length)throw Error('Keine bestätigten Karten.');
 if(selected.some(x=>!Number.isSafeInteger(+x.qty)||+x.qty<1))throw Error('Ungültige Stückzahl.');
 const rows=group41(selected.map(scanRow)),fingerprint=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(rows.map(v=>[key4({v}),v[1]]).sort())));
 const mark='Scan V5 '+Array.from(new Uint8Array(fingerprint),b=>b.toString(16).padStart(2,'0')).join('');
 const beforeStock=Core50.signature(cards.map(c=>[key4(c),c.v[1]])),logs=(await api(range("'Erfassungsprotokoll'!A:J"))).values||[];
 if(logs.some(r=>r[9]===mark)&&!await dialog4('Möglicher Doppelimport','<p>Eine Erfassung mit genau diesen Varianten und Mengen existiert bereits. Nur bestätigen, wenn es sich um weitere physische Karten handelt.</p>'))return;
 await reloadCards();if(beforeStock!==Core50.signature(cards.map(c=>[key4(c),c.v[1]])))throw Error('Bestand geändert; Vorschau erneut erstellen.');
 const before=total4(),m=await sheets4(),requests=[],expected=new Map(),added=rows.reduce((s,v)=>s+v[1],0);
 for(const v of rows){let k=key4({v}),matches=cards.filter(c=>key4(c)===k);if(matches.length>1)throw Error('Mehrdeutige Bestandsvariante: '+v[0]);let desired=(matches.length?count50(matches[0].v[1]):0)+v[1];expected.set(k,desired);if(matches.length)requests.push({updateCells:{start:{sheetId:m.Sammlung.sheetId,rowIndex:matches[0].row-1,columnIndex:1},rows:[{values:cells4([desired])}],fields:'userEnteredValue'}});else requests.push(append41(m.Sammlung.sheetId,[v]))}
 requests.push(append41(m.Erfassungsprotokoll.sheetId,rows.map(v=>[new Date().toISOString(),'App',v[0],v[2],v[3],v[4],v[5],v[1],'Erfasst',mark])));
 await api(':batchUpdate','POST',{requests});batch=batch.filter(x=>!selected.includes(x));
 await reloadCards();let check=(await api(range("'Erfassungsprotokoll'!A:J"))).values||[];
 if(total4()!==before+added||[...expected].some(([k,n])=>cards.filter(c=>key4(c)===k).length!==1||count50(cards.find(c=>key4(c)===k)?.v[1])!==n)||!check.some(r=>r[9]===mark))throw Error('Import nicht eindeutig verifiziert – nicht erneut importieren.');
 drawBatch();status(added+' Karten bestätigt · Gesamtbestand '+total4()+' · Protokoll ergänzt.','success');
}
