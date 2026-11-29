/* Pure helpers for central reservations and a reversible solo playtest. */
const Core50=(()=>{
const key=c=>JSON.stringify([0,2,3,4,5].map(i=>String(c.v[i]??'').trim().toLowerCase()));
const norm=s=>String(s??'').trim().toLowerCase();
const basic=c=>!!c?.virtual||['plains','island','swamp','mountain','forest','wastes'].includes(norm(c?.v?.[0]));
const count=n=>Number.isSafeInteger(Number(n))&&Number(n)>0?Number(n):0;
const yes=x=>/^(ja|yes|true|1)$/i.test(String(x||''));
const sum=o=>Object.values(o||{}).reduce((n,q)=>n+count(q),0);
const signature=(rows)=>JSON.stringify(rows.map(r=>r.map(x=>String(x??''))));
function reservationMap(cards,meta,list,products,exclude=''){
 const productReserved=new Set(products.filter(r=>yes(r[7])&&r[6]).map(r=>norm(r[6])));
 const reserved=new Set(meta.filter(r=>norm(r[0])!==norm(exclude)&&(r[6]!==undefined&&r[6]!==''?yes(r[6]):productReserved.has(norm(r[0])))).map(r=>norm(r[0])));
 const assigned={},used={},unclear=[],byKey=new Map(cards.map(c=>[key(c),c])), byName=new Map();
 for(const c of cards){const k=norm(c.v[0]);if(!byName.has(k))byName.set(k,[]);byName.get(k).push(c)}
 const relevant=list.filter(r=>norm(r[0])!==norm(exclude)&&count(r[2]));
 function allocate(r,out,track=false){let left=count(r[2]),c=byKey.get(String(r[4]||''));
   if(c&&!basic(c)){out[key(c)]=(out[key(c)]||0)+left;return}
   if(c&&basic(c)||['plains','island','swamp','mountain','forest','wastes'].includes(norm(r[1])))return;
   if(r[4]){if(track)unclear.push({deck:r[0],name:r[1],qty:left,reason:'Variante fehlt'});return}
   for(const v of byName.get(norm(r[1]))||[]){if(basic(v))continue;let k=key(v),take=Math.min(left,Math.max(0,count(v.v[1])-(out[k]||0)));if(take){out[k]=(out[k]||0)+take;left-=take}if(!left)break}
   if(track){unclear.push({deck:r[0],name:r[1],qty:count(r[2]),reason:'Alte Deckzeile ohne Varianten-ID'});if(left)unclear.push({deck:r[0],name:r[1],qty:left,reason:'Nicht ausreichend zuordenbar'})}
 }
 // Exact variants first; legacy name-only reservations use remaining variants.
 for(const r of relevant.filter(x=>x[4])){allocate(r,used);if(reserved.has(norm(r[0])))allocate(r,assigned,true)}
 for(const r of relevant.filter(x=>!x[4])){allocate(r,used);if(reserved.has(norm(r[0])))allocate(r,assigned,true)}
 return {assigned,used,unclear,reserved};
}
const available=(c,res)=>basic(c)?Infinity:Math.max(0,count(c?.v?.[1])-(res?.assigned?.[key(c)]||0));
function checkName(meta,name,active,remove=false){const matches=meta.filter(r=>norm(r[0])===norm(name));if(remove){if(!active||norm(active)!==norm(name)||matches.length!==1)throw Error('Nur ein eindeutig geöffnetes gespeichertes Deck kann gelöscht werden.');return}if(!name.trim())throw Error('Decknamen eingeben.');if(matches.some(r=>norm(r[0])!==norm(active))||matches.length>1||(!active&&matches.length))throw Error('Ein Deck mit diesem Namen existiert bereits. Bitte einen anderen Namen wählen.');if(active&&!meta.some(r=>norm(r[0])===norm(active)))throw Error('Das geöffnete Deck wurde zwischenzeitlich verändert oder gelöscht. Bitte synchronisieren.');}
function parseProduct(r){const raw=JSON.parse(r[8]||'[]');if(Array.isArray(raw))return raw;if(raw.chunks&&Number.isSafeInteger(raw.chunks))return JSON.parse(r.slice(12,12+raw.chunks).join(''));throw Error('Produktliste nicht lesbar.')}
function productPayload(entries){const json=JSON.stringify(entries);if(json.length<=45000)return {cell:json,chunks:[]};let chunks=[],off=0;while(off<json.length){let end=Math.min(off+44000,json.length);if(end<json.length&&/[\uD800-\uDBFF]/.test(json[end-1]))end--;chunks.push(json.slice(off,end));off=end}return {cell:JSON.stringify({chunks:chunks.length}),chunks}}
const mana=['W','U','B','R','G','C'], phases=['Hauptphase 1','Kampf','Hauptphase 2','Endphase'];
const shuffle=(arr,rng=Math.random)=>{let a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function costSymbols(raw){let s=String(raw??'').trim().toUpperCase();if(!s)return [];const br=[...s.matchAll(/\{([^}]+)\}/g)].map(m=>m[1]);if(br.length)return br;s=s.replace(/\s+/g,'').replace(/\(([^)]+)\)/g,'$1');return /^[0-9WUBRGCXS/P]+$/.test(s)?[...s.matchAll(/(?:[2WUBRGC]\/[WUBRGCP](?:\/P)?|\d+|[WUBRGCXS])/g)].map(m=>m[0]):null}
function payCost(pool,cost,tax=0){
 let symbols=costSymbols(cost),p={...pool};if(!symbols||symbols.some(x=>/X|S|P/.test(x)))return null;
 const generics=symbols.filter(x=>/^\d+$/.test(x)).reduce((n,x)=>n+Number(x),tax),req=symbols.filter(x=>!/^\d+$/.test(x));
 function solve(i,a,g){if(i===req.length){if(mana.reduce((n,k)=>n+(a[k]||0),0)<g)return null;for(const k of [...mana].sort((x,y)=>(a[y]||0)-(a[x]||0))){const q=Math.min(g,a[k]||0);a[k]=(a[k]||0)-q;g-=q}return a}
   for(const x of req[i].split('/')){let next={...a};if(x==='2'){const r=solve(i+1,next,g+2);if(r)return r}else if((next[x]||0)>0){next[x]--;const r=solve(i+1,next,g);if(r)return r}}return null}
 return solve(0,p,generics)
}
function game(entries,opts={},rng=Math.random){let id=0,all=[];for(const [c,n] of entries)for(let i=0;i<count(n);i++)all.push({id:++id,c,tapped:false,counters:0,commander:false});
 const cmd=opts.commander&&all.find(x=>norm(x.c.v[0])===norm(opts.commander));if(opts.format==='Commander'&&!cmd)throw Error('Commander fehlt im Deck.');
 if(cmd&&opts.format==='Commander')cmd.commander=true;let library=shuffle(all.filter(x=>!x.commander),rng);if(library.length<7)throw Error('Mindestens sieben Bibliothekskarten erforderlich.');
 return {zones:{library:library.slice(7),hand:library.slice(0,7),board:[],grave:[],exile:[],command:all.filter(x=>x.commander),stack:[]},id,life:opts.format==='Commander'?40:20,commanderMode:opts.format==='Commander',multiplayer:!!opts.multiplayer,play:opts.play!==false,turn:1,phase:0,landsPlayed:0,landLimit:1,pool:Object.fromEntries(mana.map(c=>[c,0])),mulligans:0,bottom:0,kept:false,tax:0,damage:0,opponentLife:opts.format==='Commander'?40:20,log:['Starthand gezogen'],attacks:[]}
}
const clone=o=>structuredClone(o);
function find(g,id){for(const [zone,items] of Object.entries(g.zones)){const i=items.findIndex(c=>c.id===Number(id));if(i>=0)return {zone,i,x:items[i]}}return null}
function move(g,id,to,pos='end'){let f=find(g,id);if(!f||!g.zones[to])throw Error('Karte oder Ziel fehlt.');if(f.zone===to)return;
 f.x.tapped=false;f.x.counters=to==='board'?f.x.counters:0;g.zones[f.zone].splice(f.i,1);g.zones[to][pos==='top'?'unshift':'push'](f.x);g.attacks=g.attacks.filter(x=>x!==f.x.id);g.log.push(f.x.c.v[0]+' → '+to);}
function action(g,a,rng=Math.random){let n=clone(g),f=a.id!=null?find(n,a.id):null;
 if(a.type==='mulligan'){if(n.kept)throw Error('Starthand bereits bestätigt.');if(n.bottom>=7)throw Error('Maximale Mulligan-Zahl erreicht.');n.mulligans++;n.bottom=Math.max(0,n.mulligans-(n.commanderMode&&n.multiplayer?1:0));n.zones.library=shuffle([...n.zones.library,...n.zones.hand],rng);n.zones.hand=n.zones.library.splice(0,7);n.log.push('Mulligan '+n.mulligans);return n}
 if(a.type==='bottom'){if(n.kept||!n.bottom||f?.zone!=='hand')throw Error('Keine Mulligan-Karte abzulegen.');move(n,a.id,'library');n.bottom--;return n}
 if(a.type==='keep'){if(n.bottom)throw Error('Noch '+n.bottom+' Karten unter die Bibliothek legen.');n.kept=true;if(n.commanderMode&&n.multiplayer||!n.play){if(n.zones.library.length)move(n,n.zones.library[0].id,'hand')}n.log.push('Starthand behalten');return n}
 if(a.type==='life'){n.life+=Number(a.delta)||0;return n}if(a.type==='oppLife'){n.opponentLife+=Number(a.delta)||0;return n}if(a.type==='damage'){n.damage=Math.max(0,n.damage+(Number(a.delta)||0));return n}
 if(a.type==='shuffle'){n.zones.library=shuffle(n.zones.library,rng);n.log.push('Bibliothek gemischt');return n}
 if(!n.kept)throw Error('Zuerst die Starthand bestätigen.');
 if(a.type==='draw'){if(!n.zones.library.length)throw Error('Bibliothek ist leer.');move(n,n.zones.library[0].id,'hand');return n}
 if(a.type==='phase'){n.phase=(n.phase+1)%phases.length;n.pool=Object.fromEntries(mana.map(c=>[c,0]));if(n.phase===0){n.turn++;n.landsPlayed=0;n.attacks=[];n.zones.board.forEach(x=>x.tapped=false);if(n.zones.library.length)move(n,n.zones.library[0].id,'hand');n.log.push('Runde '+n.turn)}return n}
 if(a.type==='turn'){n.phase=3;return action(n,{type:'phase'},rng)}
 if(a.type==='mana'){if(!mana.includes(a.color))throw Error('Ungültiges Mana.');if(f){if(f.zone!=='board'||f.x.tapped)throw Error('Karte liegt nicht bereit im Spiel.');f.x.tapped=true}n.pool[a.color]=Math.max(0,(n.pool[a.color]||0)+(Number(a.delta)||1));return n}
 if(a.type==='tap'){if(f?.zone!=='board')throw Error('Karte liegt nicht im Spiel.');f.x.tapped=!f.x.tapped;return n}
 if(a.type==='counter'){if(f?.zone!=='board')throw Error('Karte liegt nicht im Spiel.');f.x.counters=Math.max(0,f.x.counters+(Number(a.delta)||1));return n}
 if(a.type==='attack'){if(f?.zone!=='board')throw Error('Karte liegt nicht im Spiel.');if(n.attacks.includes(f.x.id))n.attacks=n.attacks.filter(x=>x!==f.x.id);else{n.attacks.push(f.x.id);if(!/vigilance|wachsamkeit/i.test(String(f.x.c.v[15])+' '+String(f.x.c.v[16])))f.x.tapped=true}return n}
 if(a.type==='landLimit'){n.landLimit=Math.max(1,Math.min(20,Number(a.value)||1));return n}
 if(a.type==='token'){let name=String(a.name||'Token').trim().slice(0,80);n.zones.board.push({id:++n.id,c:{virtualToken:true,v:[name,1,'','','','', 'Farblos','','',0,'Kreatur','Token','','', '', 'Token']},tapped:false,counters:0,commander:false});return n}
 if(a.type==='play'){if(!f||!['hand','command'].includes(f.zone))throw Error('Karte nicht auf Hand oder in Kommandozone.');let isLand=/\bland\b|standardland/i.test(f.x.c.v[10]),type=String(f.x.c.v[10]||'');
   if(isLand){if(n.landsPlayed>=n.landLimit&&!a.override)throw Error('Landdrop bereits genutzt. Zusatz-Landdrop bei Bedarf manuell freigeben.');n.landsPlayed++;move(n,a.id,'board');if(/enters tapped/i.test(String(f.x.c.v[15]||'')))find(n,a.id).x.tapped=true;return n}
   if(!a.override){const raw=f.x.c.v[8];if((raw===undefined||String(raw).trim()==='')&&Number(f.x.c.v[9])!==0)throw Error('Manakosten nicht eindeutig – manuell wirken.');const paid=payCost(n.pool,raw,f.zone==='command'?n.tax*2:0);if(!paid)throw Error('Mana reicht nicht oder Sonderkosten – Mana hinzufügen bzw. manuell wirken.');n.pool=paid}
   if(f.zone==='command')n.tax++;move(n,a.id,/instant|sorcery|spontanzauber|hexerei/i.test(type)?'stack':'board');return n}
 if(a.type==='resolve'){if(f?.zone!=='stack')throw Error('Kein Zauber auf dem Stapel.');move(n,a.id,'grave');return n}
 if(a.type==='move'){if(!f)throw Error('Karte fehlt.');if(a.to==='command'&&!f.x.commander)throw Error('Nur Commander in die Kommandozone.');if(f.x.c.virtualToken&&a.to!=='board'){n.zones[f.zone].splice(f.i,1);return n}move(n,a.id,a.to,a.pos);return n}
 throw Error('Unbekannte Spielaktion.')
}
function stats(entries,{commander='',trials=1000,play=true,multiplayer=false,strategy='',engine}={}){
 const pool=entries.flatMap(([c,n])=>Array(count(n)-(commander&&norm(c.v[0])===norm(commander)?1:0)).fill(c));if(pool.length<7)throw Error('Mindestens sieben Bibliothekskarten erforderlich.');
 let good=0,avg=0,by=[0,0,0,0,0],theme=0,cast=0,cmd=commander&&entries.find(([c])=>norm(c.v[0])===norm(commander))?.[0];
 const land=c=>engine.profile(c).land;
 for(let i=0;i<trials;i++){let p=shuffle(pool),l=p.slice(0,7).filter(land).length;avg+=l;if(l>=2&&l<=4)good++;for(let t=1;t<=4;t++){const seen=p.slice(0,7+t-(play&&!multiplayer?1:0));if(seen.filter(land).length>=t)by[t]++}
   if(p.slice(0,7).some(c=>{let x=engine.profile(c);return x.makes.has(strategy)||x.wants.has(strategy)}))theme++;
   if(cmd){let seen=p.slice(0,7+4-(play&&!multiplayer?1:0)).filter(land),landSets=seen.map(c=>engine.safeLandColors(engine.profile(c))).filter(x=>x.length),cost=cmd.v[8];if(landSets.length>=Number(cmd.v[9]||0)){
     let ok=false,attempts=0;
     function visit(j,pool,used){if(ok||attempts++>700)return;if(payCost(pool,cost)){ok=true;return}if(used>=4||j>=landSets.length)return;visit(j+1,pool,used);for(const color of landSets[j])visit(j+1,{...pool,[color]:(pool[color]||0)+1},used+1)}
     visit(0,{},0);if(ok)cast++}}
 }
 return {good:good/trials,avg:avg/trials,by:by.slice(1).map(x=>x/trials),theme:theme/trials,cast:cmd?cast/trials:null,trial:trials}
}
return {key,norm,basic,count,yes,sum,signature,reservationMap,available,checkName,parseProduct,productPayload,game,action,find,stats,payCost,costSymbols,phases,mana};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Core50;
