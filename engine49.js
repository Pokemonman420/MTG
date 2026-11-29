/* MTG deck engine 4.9 – deterministic, local heuristics, not a rules engine. */
const DeckEngine49=(()=>{
  const COLORS=['W','U','B','R','G','C'], BASICS={W:'Plains',U:'Island',B:'Swamp',R:'Mountain',G:'Forest',C:'Wastes'};
  const ROLES={creature:'Kreaturen',early:'Frühes Spiel (MV ≤ 2)',draw:'Kartenvorteil',ramp:'Mana-Beschleunigung',removal:'Interaktion / Removal',protect:'Schutz',recursion:'Wiederverwertung',win:'Mögliche Siegbedingungen'};
  const THEMES={Tokens:'Token-Erzeuger ↔ Token-Verstärker',Lifegain:'Lebensgewinn ↔ Lebensgewinn-Auslöser',Sacrifice:'Opfermaterial ↔ Opfer-/Sterbeeffekte',Counters:'+1/+1-Marken ↔ Marken-Verstärker',Spells:'Spontanzauber/Hexereien ↔ Zauber-Auslöser',Keywords:'Schlüsselwort-Fähigkeiten ↔ Fähigkeits-Verstärker',Tribal:'Kreaturentyp ↔ Typ-Unterstützung'};
  const PROFILES={Aggro:{lands:.37,curve:[.25,.40,.23,.09,.03],roles:{creature:.65,early:.53,draw:.12,removal:.16,protect:.10,win:.19}},Control:{lands:.43,curve:[.11,.30,.30,.17,.12],roles:{creature:.26,early:.30,draw:.24,removal:.31,protect:.09,win:.13}},Ramp:{lands:.41,curve:[.10,.32,.23,.14,.21],roles:{creature:.46,early:.33,ramp:.23,draw:.16,removal:.14,win:.19}},Midrange:{lands:.40,curve:[.13,.31,.29,.17,.10],roles:{creature:.49,early:.32,draw:.17,ramp:.09,removal:.20,protect:.09,recursion:.06,win:.15}}};
  function baseStrategy(strategy){return PROFILES[strategy]?strategy:strategy==='Spells'?'Control':strategy==='Tokens'||strategy==='Keywords'?'Aggro':'Midrange'}
  const nameKey=s=>String(s??'').trim().toLowerCase().replace(/\s+/g,' ');
  const typeKey=t=>({elves:'elf',dwarves:'dwarf',wolves:'wolf',faeries:'faerie',mice:'mouse',oxen:'ox'}[t]||t.replace(/s$/,''));
  const has=(s,r)=>r.test(s);
  function identity(c){
    const raw=String(c.v[7]??'').trim().toUpperCase().replace(/[\s,;\/|{}\[\]"']/g,'');
    if(!/^[WUBRGC]*$/.test(raw))return null;
    if(raw)return [...new Set(raw)].filter(x=>x!=='C');
    const inferred=[...new Set([...manaSymbols(c.v[8]),...String(c.v[15]||'').replace(/\([^)]*\)/g,'').matchAll(/\{([^}]+)\}/g)].flatMap(m=>String(Array.isArray(m)?m[1]:m).split('/').filter(x=>'WUBRG'.includes(x)&&x.length===1)))];
    const color=String(c.v[6]||'').toLowerCase();
    return !inferred.length&&/^(farblos|colorless)$/.test(color)?[]:null;
  }
  // Legacy spreadsheet entries use 2B, WW, W/U, alongside Scryfall's {2}{B}.
  function manaSymbols(raw){
    const text=String(raw||'').trim().toUpperCase();
    if(!text)return [];
    const braces=[...text.matchAll(/\{([^}]+)\}/g)].map(m=>m[1]);
    if(braces.length)return braces;
    const compact=text.replace(/\s+/g,'').replace(/\(([^)]+)\)/g,'$1');
    if(!/^(?:[0-9WUBRGCPXS/])+$/i.test(compact))return [];
    return [...compact.matchAll(/(?:[2WUBRGC]\/[WUBRGCP](?:\/P)?|\d+|[WUBRGCXS])/g)].map(m=>m[0]);
  }
  function manaValue(c){
    if(c.v[9]!==undefined&&String(c.v[9]).trim()!==''&&Number.isFinite(Number(c.v[9]))&&Number(c.v[9])>=0)return Number(c.v[9]);
    const cost=String(c.v[8]||'');
    if(!cost)return null;
    const symbols=manaSymbols(cost);return symbols.length?symbols.reduce((n,m)=>n+(/^\d+$/.test(m)?Number(m):m==='X'?0:m.startsWith('2/')?2:1),0):null;
  }
  function profile(c){
    const v=c.v, name=String(v[0]||''), type=String(v[10]||''), sub=String(v[11]||''), text=String(v[15]||'').replace(/\([^)]*\)/g,'').toLowerCase(), kw=String(v[16]||'').toLowerCase();
    const land=/\bland\b|standardland|landkarte/i.test(type), creature=/creature|kreatur/i.test(type), spell=/instant|sorcery|spontanzauber|hexerei/i.test(type), mv=manaValue(c);
    const roles=new Set(), makes=new Set(), wants=new Set();
    const tribes=creature?sub.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu,' ').split(/\s+/).filter(Boolean).map(typeKey):[];
    const tribeWants=new Set(), tokenTypes=new Set(), tokenNeeds=new Set(), sacrificeTypes=new Set(), sacrificeNeeds=new Set();
    if(creature)roles.add('creature');
    if(!land&&mv!==null&&mv<=2)roles.add('early');
    if(!land){
      if(/\b(draw(s)? (?:a|one|two|three|four|five|x|\d+) card|draw cards|draw a card|investigate|create (?:a|one|two|three|x|\d+) clue|ziehe .*karte)/i.test(text)&&!/(?:target opponent|each opponent) draws/.test(text))roles.add('draw');
      if(/(?:add (?:\{|[wubrgc]\b|one mana|two mana|three mana|x mana)|search your library for .*land.*(?:onto|on) the battlefield|spells .*cost .* less|create .*treasure token)/.test(text)&&!/(?:opponent adds|each opponent adds)/.test(text))roles.add('ramp');
      if(/(?:destroy|exile|return|counter) (?:up to \w+ )?target (?:nonland |nonartifact |nonblack |attacking |blocking |tapped |untapped |other )*(?:creature|artifact|enchantment|permanent|spell|planeswalker)|destroy all (?:creatures|artifacts|enchantments|nonland permanent)|exile all (?:creatures|nonland permanent)|deals? .*damage to (?:any target|target creature|each creature)|target creature gets -|target opponent sacrifices|counter that spell|zerstör.*kreatur/.test(text))roles.add('removal');
      if(/(?:hexproof|indestructible|protection from|ward \{|phases? out|unzerstörbar)/.test(text+' '+kw))roles.add('protect');
      if(/return .* (?:card|creature|permanent).*from (?:your|a) graveyard|cast .* from your graveyard|return .*from your graveyard/.test(text))roles.add('recursion');
      if(/you win the game|creatures you control get \+\d+\/\+\d+|creatures you control have (?:double strike|trample)|double the (?:power|number) of/.test(text)||(/each opponent loses .*life|deals? .*damage to each opponent/.test(text)&&/whenever|at the beginning|\bx\b|that much|for each|\d{2,} life/.test(text)))roles.add('win');
      const power=Number(v[13]);
      if(creature&&Number.isFinite(power)&&power>=4&&(/flying|trample|menace|double strike|cannot be blocked|can't be blocked/.test(text+' '+kw)||power>=6))roles.add('win');
    }
    if(/create\b[^.\n]*\btoken(s)?\b|amass|populate|offspring/.test(text+' '+kw)){
      makes.add('Tokens');
      if(/(?:\d+\/\d+[^.\n]*\btoken|creature tokens?|offspring|amass|populate)/.test(text+' '+kw))tokenTypes.add('creature');
      for(const t of ['blood','food','clue','treasure','map','powerstone','incubator','role','shard'])if(new RegExp('create[^.\\n]*\\b'+t+' tokens?').test(text))tokenTypes.add(t);
      if(!tokenTypes.size)tokenTypes.add('unknown');
    }
    if(/(?:tokens you control|creature tokens? (?:you control|enter)|whenever (?:a|one or more) tokens?|if one or more tokens|twice that many tokens|for each token)/.test(text)){
      wants.add('Tokens');
      if(/creature tokens?/.test(text))tokenNeeds.add('creature');
      for(const t of ['blood','food','clue','treasure','map','powerstone','incubator','role','shard'])if(new RegExp('\\b'+t+' tokens?').test(text))tokenNeeds.add(t);
      if(!tokenNeeds.size)tokenNeeds.add('any');
    }
    if(/\b(?:you gain|gain \d+|gain x|gain life|lifelink|lebensverknüpfung)\b/.test(text+' '+kw)&&!/(?:opponent gains|each opponent gains)/.test(text))makes.add('Lifegain');
    if(/whenever you gain life|if you gained life|for each life you gained|life you gain/.test(text))wants.add('Lifegain');
    if(makes.has('Tokens')){
      makes.add('Sacrifice');sacrificeTypes.add('token');sacrificeTypes.add('permanent');
      if(tokenTypes.has('creature'))sacrificeTypes.add('creature');
      if([...tokenTypes].some(t=>['blood','food','clue','treasure','map','powerstone','incubator','shard'].includes(t)))sacrificeTypes.add('artifact');
    }
    if(creature&&(/return .*from your graveyard|when this creature dies|when it dies/.test(text)||roles.has('recursion'))){makes.add('Sacrifice');sacrificeTypes.add('creature');sacrificeTypes.add('permanent')}
    if(/sacrifice (?:another |a |an |one or more )?(?:creature|artifact|token|permanent)[^:]*:|when(?:ever)? .* (?:dies|sacrifice)|whenever you sacrifice|if .* died this turn|for each .* sacrificed|as an additional cost, sacrifice/.test(text)){
      wants.add('Sacrifice');
      for(const t of ['creature','artifact','token','permanent'])if(new RegExp('(?:sacrifice[^.:]{0,32}|when(?:ever)?[^.]{0,32})'+t+'s?(?: you control)?(?: dies| die|[^.:]{0,24}:|\\b)').test(text))sacrificeNeeds.add(t);
      if(!sacrificeNeeds.size)sacrificeNeeds.add('any');
    }
    if(/put (?:a|one|two|three|four|x|\d+|that many) \+1\/\+1 counter|enters .*with .*\+1\/\+1 counter|proliferate/.test(text))makes.add('Counters');
    if(/(?:creatures? with .*\+1\/\+1 counter|whenever .*counter.*(?:put|placed)|if .*\+1\/\+1 counters? .*put|for each \+1\/\+1 counter|double .*counters|proliferate)/.test(text))wants.add('Counters');
    if(spell)makes.add('Spells');
    if(/whenever you cast (?:an? )?(?:instant|sorcery|noncreature) spell|instant and sorcery spells|mages?craft|magecraft|prowess/.test(text+' '+kw))wants.add('Spells');
    const keywords=['flying','first strike','double strike','deathtouch','haste','hexproof','indestructible','lifelink','menace','reach','skulk','trample','vigilance','fliegend','erstschlag','doppelschlag','todesberührung','eile','wachsamkeit'];
    if(creature&&keywords.some(k=>new RegExp('(?:^|[,;\\n])\\s*'+k+'(?:\\b|$)','i').test(text)||kw.includes(k)))makes.add('Keywords');
    if(/if a creature you control has (?:flying|first strike|double strike|deathtouch|haste|lifelink)|creatures you control gain each|for each (?:keyword|ability)/.test(text))wants.add('Keywords');
    // Only explicit type support, not mere matching subtypes.
    for(const m of text.matchAll(/(?:other |all |whenever an? )?([a-z][a-z-]+)s? (?:you control (?:get|have|gain)|spells you cast cost|you control (?:attacks?|dies|enters)|creatures you control get)/g)){
      const t=typeKey(m[1]);if(!['creature','token','permanent','artifact','land','spell','opponent','other','all','you'].includes(t))tribeWants.add(t);
    }
    for(const m of text.matchAll(/for each (?:other )?([a-z][a-z-]+)s? you control/g)){
      const t=typeKey(m[1]);if(!['creature','token','permanent','artifact','land','spell','opponent'].includes(t))tribeWants.add(t);
    }
    const qty=Number(v[1]), count=Number.isSafeInteger(qty)&&qty>0?qty:0;
    return {c,name,key:nameKey(name),land,creature,spell,mv,identity:identity(c),roles,makes,wants,tribes,tribeWants,tokenTypes,tokenNeeds,sacrificeTypes,sacrificeNeeds,count,text,kw,basic:!!c.virtual||Object.values(BASICS).includes(name)};
  }
  function tribeMatches(a,b){return a.tribes.some(t=>b.tribeWants.has(t))}
  function compatible(maker,payoff,t){
    if(!maker.makes.has(t)||!payoff.wants.has(t))return false;
    if(t==='Tokens')return payoff.tokenNeeds.has('any')||[...maker.tokenTypes].some(x=>payoff.tokenNeeds.has(x));
    if(t==='Sacrifice')return payoff.sacrificeNeeds.has('any')||[...maker.sacrificeTypes].some(x=>payoff.sacrificeNeeds.has(x));
    return true;
  }
  function links(a,b){
    let out=[];for(const t of Object.keys(THEMES))if(t!=='Tribal'&&(compatible(a,b,t)||compatible(b,a,t)))out.push(t);
    if(tribeMatches(a,b)||tribeMatches(b,a))out.push('Tribal');
    return out;
  }
  function power(p){
    let n=1.4+(p.roles.has('draw')?.8:0)+(p.roles.has('removal')?.85:0)+(p.roles.has('ramp')?.6:0)+(p.roles.has('win')?.7:0)+(p.roles.has('recursion')?.45:0)+(p.roles.has('protect')?.35:0);
    if(p.creature&&p.mv!==null){const a=Number(p.c.v[13]),b=Number(p.c.v[14]);if(String(p.c.v[13]??'')!==''&&String(p.c.v[14]??'')!==''&&Number.isFinite(a)&&Number.isFinite(b))n+=Math.max(-.6,Math.min(.9,(a+b-2*p.mv)*.14))}
    if(!p.text&&!p.creature)n-=.6;
    if(p.mv===null)n-=.8;
    if(p.mv!==null&&p.mv>=7&&!p.roles.has('win'))n-=.6;
    return n;
  }
  function themeStrength(pool,t,cap){
    const distinct=new Map();for(const p of pool){const prev=distinct.get(p.key);if(prev)prev.n=Math.min(cap,prev.n+p.count);else distinct.set(p.key,{p,n:Math.min(cap,p.count)})}
    const arr=[...distinct.values()];
    if(t==='Tribal'){
      let best=0;
      for(const {p} of arr)for(const ty of p.tribeWants){let en=0,pa=0;for(const f of arr){if(f.p.tribes.some(x=>x===ty))en+=f.n;if(f.p.tribeWants.has(ty))pa+=f.n}best=Math.max(best,Math.min(en,pa*2)+Math.min(en,pa)*.4)}
      return best;
    }
    const makers=arr.filter(({p})=>p.makes.has(t)), payoffs=arr.filter(({p})=>p.wants.has(t));
    const en=makers.filter(({p})=>payoffs.some(({p:q})=>p.key!==q.key&&compatible(p,q,t))).reduce((n,x)=>n+x.n,0);
    const pa=payoffs.filter(({p})=>makers.some(({p:q})=>p.key!==q.key&&compatible(q,p,t))).reduce((n,x)=>n+x.n,0);
    return Math.min(en,pa*2)+Math.min(en,pa)*.4;
  }
  function chooseTheme(pool,requested,cap,anchor){
    if(requested&&requested!=='Automatisch'&&requested!=='Precon')return requested;
    const ranks=Object.keys(THEMES).map(t=>{const strength=themeStrength(pool,t,cap);return [t,strength+(strength>0&&anchor&&(anchor.makes.has(t)||anchor.wants.has(t)||(t==='Tribal'&&anchor.tribeWants.size))?4:0)]}).sort((a,b)=>b[1]-a[1]);
    if(ranks[0][1]>=3)return ranks[0][0];
    return 'Midrange';
  }
  function inferColors(pool,size,focus,strategy){
    const colors=COLORS.slice(0,5), choices=[[],...colors.map(x=>[x])];
    for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)choices.push([colors[i],colors[j]]);
    if(focus?.identity?.length>2)choices.push(focus.identity);
    const need=Math.round(size*(1-(PROFILES[baseStrategy(strategy)]||PROFILES.Midrange).lands));
    let best=null;
    for(const c of choices){
      if(focus?.identity?.some(x=>!c.includes(x)))continue;
      const legal=pool.filter(p=>!p.land&&p.identity!==null&&p.identity.every(x=>c.includes(x))&&p.count>0);
      const cap=size===100?1:4, counts=new Map();for(const p of legal)counts.set(p.key,Math.min(cap,(counts.get(p.key)||0)+p.count));
      const copies=[...counts.values()].reduce((a,b)=>a+b,0);
      const candidates=legal.map(p=>({p,s:power(p)})).sort((a,b)=>b.s-a.s);
      let quality=0,n=0,used={};for(const {p,s} of candidates){const q=Math.min(need-n,p.count,cap-(used[p.key]||0));if(q>0){quality+=q*s;n+=q;used[p.key]=(used[p.key]||0)+q}}
      const theme=chooseTheme(legal,strategy,cap,focus), sy=THEMES[theme]?themeStrength(legal,theme,cap):0;
      const score=Math.min(copies,need)*8+quality+Math.min(sy,need)*.35-c.length*1.5;
      if(!best||score>best.score)best={c,score};
    }
    return best?.c||[];
  }
  const bucket=m=>m===null?2:m<=1?0:m===2?1:m===3?2:m===4?3:4;
  function targets(size,strategy){
    const p=PROFILES[baseStrategy(strategy)]||PROFILES.Midrange;
    let lands=Math.round(size*p.lands);if(size===100)lands=Math.min(40,Math.max(35,lands-2));if(size===40)lands=Math.max(16,lands);
    return {lands,spells:size-lands,p};
  }
  function manaDemand(spells,colors){
    const d=Object.fromEntries(COLORS.map(x=>[x,0]));
    for(const [p,n] of spells){
      if(p.land)continue;
      for(const m of manaSymbols(p.c.v[8])){
        const opts=m.split('/').filter(x=>COLORS.includes(x)&&(x==='C'||colors.includes(x)));
        for(const x of opts)d[x]+=n/opts.length*(p.mv!==null&&p.mv<=2?1.5:1);
      }
      for(const line of String(p.c.v[15]||'').split('\n'))if(line.includes(':')){
        const costPart=line.split(':')[0].split(',')[0].trim();
        for(const m of manaSymbols(costPart)){
          const opts=m.split('/').filter(x=>COLORS.includes(x)&&(x==='C'||colors.includes(x)));
          for(const x of opts)d[x]+=n*.28/opts.length;
        }
      }
    }
    if(!Object.values(d).some(Boolean))for(const x of colors.length?colors:['C'])d[x]=1;
    return d;
  }
  function safeLandColors(p){
    if(p.basic){const x=Object.keys(BASICS).find(k=>BASICS[k]===p.name);return x?[x]:[]}
    // Restrict automatic replacement to unconditional untapped tap abilities,
    // with no alternate rules lines, conditions, costs, or sacrifices.
    if(!p.land||!p.text.trim())return [];
    const lines=p.text.trim().split(/\n+/).map(x=>x.trim().replace(/^(?:tap|t):/i,'{t}:').replace(/^(\{t\}: add )([wubrgc](?:(?:,? or |, )[wubrgc])*)(\.?)$/i,(_,prefix,seq,suffix)=>prefix+seq.replace(/\b([wubrgc])\b/gi,'{$1}')+suffix)).filter(Boolean);
    const out=new Set();
    for(const l of lines){
      if(/^\{t\}: add one mana of any color\.?$/i.test(l)){for(const x of COLORS.slice(0,5))out.add(x);continue}
      if(!/^\{t\}: add \{[wubrgc]\}(?:(?:,? or |, )\{[wubrgc]\})*\.?$/i.test(l))return [];
      for(const m of l.matchAll(/\{([wubrgc])\}/gi))out.add(m[1].toUpperCase());
    }
    return [...out];
  }
  function build(cards,basics,opts){
    const size=Number(opts.size);if(![40,60,100].includes(size))throw Error('Deckgröße 40, 60 oder 100 wählen.');
    const cap=size===100?1:4, all=cards.map(profile).filter(p=>p.name&&p.count>0), selected=new Map(), used=new Map();
    const commander=opts.commander?all.find(p=>p.key===nameKey(opts.commander)):null, focus=opts.focus?all.find(p=>p.key===nameKey(opts.focus)):null;
    if(size===100&&(!commander||commander.land))throw Error('Einen vorhandenen, geprüften Commander angeben.');
    if(opts.focus&&!focus)throw Error('Zentrale Karte fehlt im aktuellen Bestand.');
    let colors=[...new Set(opts.colors||[])].filter(x=>COLORS.slice(0,5).includes(x));
    if(size!==100&&!colors.length&&opts.autoColors!==false)colors=inferColors(all,size,focus,opts.strategy);
    if(size===100&&!Array.isArray(opts.colors))throw Error('Commander-Farbidentität fehlt.');
    const allow=p=>p.identity!==null&&p.identity.every(x=>colors.includes(x));
    if(focus&&!allow(focus))throw Error('Die zentrale Karte passt nicht zur gewählten Farbidentität.');
    // Commander identity was verified by the existing Scryfall lookup.
    const pool=all.filter(allow), spells=pool.filter(p=>!p.land), anchor=focus||commander;
    const strategy=chooseTheme(spells,opts.strategy,cap,anchor), plan=targets(size,strategy);
    const tallies={}, curve=[0,0,0,0,0], locked=new Set(), linkCache=new Map();
    function pairLinks(a,b){const k=a.c.row<b.c.row?a.c.row+'|'+b.c.row:b.c.row+'|'+a.c.row;if(!linkCache.has(k))linkCache.set(k,links(a,b));return linkCache.get(k)}
    function can(p){return p.c.virtual||((selected.get(p)||0)<p.count&&(used.get(p.key)||0)<cap)}
    function add(p,lock=false){if(!selected.has(p))selected.set(p,0);selected.set(p,selected.get(p)+1);used.set(p.key,(used.get(p.key)||0)+1);if(lock)locked.add(p.key);if(!p.land){curve[bucket(p.mv)]++;for(const r of p.roles)tallies[r]=(tallies[r]||0)+1}}
    if(commander)add(commander,true);
    if(focus&&focus.key!==commander?.key){if(!can(focus))throw Error('Zentrale Karte kann nicht hinzugefügt werden.');add(focus,true)}
    const countSpells=()=>[...selected].reduce((n,[p,q])=>n+(!p.land?q:0),0);
    function rank(p){
      let s=power(p);
      for(const [r,f] of Object.entries(plan.p.roles)){
        const target=Math.max(1,Math.round(plan.spells*f));if(p.roles.has(r))s+=1.35*Math.max(0,1-(tallies[r]||0)/target);
      }
      const k=bucket(p.mv), target=Math.max(1,plan.spells*plan.p.curve[k]);s+=1.25*Math.max(0,1-curve[k]/target)-1.1*Math.max(0,curve[k]/target-1);
      if(p.mv===null)s-=.7;
      if(THEMES[strategy]){
        let en=p.makes.has(strategy)||(strategy==='Tribal'&&p.tribes.length>0), pay=p.wants.has(strategy)||(strategy==='Tribal'&&p.tribeWants.size>0);
        if(en||pay)s+=.85;
      }
      let complement=0;for(const [other,n] of selected){if(other.key===p.key)continue;for(const t of pairLinks(p,other))complement+=(t===strategy?.7:.32)*Math.min(n,2)}
      s+=Math.min(2.1,complement);
      if(anchor&&anchor.key!==p.key)s+=Math.min(3.6,pairLinks(p,anchor).length*1.8);
      s-=.12*(used.get(p.key)||0);
      return s;
    }
    while(countSpells()<plan.spells){
      let best=null, bestScore=-Infinity;
      for(const p of spells)if(can(p)){const s=rank(p);if(s>bestScore||(s===bestScore&&p.key<(best?.key||'~'))){best=p;bestScore=s}}
      if(!best)break;add(best);
    }
    const demands=manaDemand([...selected],colors), currentLands=[...selected].filter(([p])=>p.land).reduce((n,[,q])=>n+q,0);
    const totalD=Object.values(demands).reduce((a,b)=>a+b,0), remaining=Math.max(0,plan.lands-currentLands);
    const base=basics.map(profile), allocation=[], supply=Object.fromEntries(COLORS.map(c=>[c,0]));
    for(const [p,q] of selected)if(p.land)for(const x of safeLandColors(p))supply[x]+=q;
    for(let i=0;i<remaining;i++){
      const x=COLORS.filter(c=>demands[c]>0).sort((a,b)=>(demands[b]/totalD*(plan.lands-remaining+i+1)-supply[b])-(demands[a]/totalD*(plan.lands-remaining+i+1)-supply[a]))[0]||'C';
      const p=base.find(b=>b.name===BASICS[x]);if(!p)throw Error('Virtuelle Basisländer fehlen.');allocation.push(p);supply[x]++;
    }
    const lands=pool.filter(p=>p.land&&!p.basic).map(p=>({p,prod:safeLandColors(p).filter(x=>demands[x]>0)})).filter(x=>x.prod.length>=2);
    // A replacement preserves the previous basic land's color and adds another
    // useful color. Tapped, conditional and unclear lands are deliberately skipped.
    for(let i=0;i<allocation.length;i++){
      const old=allocation[i], oldColor=safeLandColors(old)[0];
      const options=lands.filter(x=>x.prod.includes(oldColor)&&can(x.p));
      options.sort((a,b)=>b.prod.filter(x=>x!==oldColor).reduce((n,x)=>n+demands[x]/(1+supply[x]),0)-a.prod.filter(x=>x!==oldColor).reduce((n,x)=>n+demands[x]/(1+supply[x]),0));
      const best=options[0];if(best){add(best.p);for(const x of best.prod)if(x!==oldColor)supply[x]++}else add(old);
    }
    const entries=[...selected].map(([p,n])=>[p.c,n]), count=entries.reduce((sum,[,n])=>sum+n,0);
    return {entries,colors,strategy,landTarget:plan.lands,count,missing:size-count,excludedUnknown:all.filter(p=>p.identity===null).length,focus:focus?.name||'',commander:commander?.name||''};
  }
  function analyze(entries,size,strategy,anchorName=''){
    const ps=entries.filter(([c,n])=>c&&n>0).map(([c,n])=>[profile(c),n]), spells=ps.filter(([p])=>!p.land), lands=ps.filter(([p])=>p.land);
    const total=ps.reduce((a,[,n])=>a+n,0), landCount=lands.reduce((a,[,n])=>a+n,0), spellCount=total-landCount;
    const detected=chooseTheme(spells.map(([p,n])=>({...p,count:n})),strategy,1,spells.find(([p])=>p.key===nameKey(anchorName))?.[0]), t=targets([40,60,100].includes(Number(size))?Number(size):60,detected);
    const roles=Object.fromEntries(Object.keys(ROLES).map(r=>[r,{label:ROLES[r],actual:spells.reduce((a,[p,n])=>a+(p.roles.has(r)?n:0),0),target:Math.round(t.spells*(t.p.roles[r]||0))}]));
    const curve=[0,0,0,0,0], unknown=spells.reduce((a,[p,n])=>a+(p.mv===null||!p.text?n:0),0);
    for(const [p,n] of spells)if(p.mv!==null)curve[bucket(p.mv)]+=n;
    const colors=[...new Set(ps.flatMap(([p])=>p.identity||[]))], demand=manaDemand(ps,colors), supply=Object.fromEntries(COLORS.map(c=>[c,0]));
    let uncertainLands=0;for(const [p,n] of lands){const prod=safeLandColors(p);if(!prod.length)uncertainLands+=n;for(const x of prod)supply[x]+=n}
    let synergies=[];
    for(let i=0;i<spells.length;i++)for(let j=i+1;j<spells.length;j++){
      let [a]=spells[i],[b]=spells[j];if(a.key===b.key)continue;
      for(const theme of links(a,b))synergies.push({a:a.name,b:b.name,theme,label:THEMES[theme],priority:(theme===detected?2:0)+(a.key===nameKey(anchorName)||b.key===nameKey(anchorName)?3:0)});
    }
    synergies.sort((a,b)=>b.priority-a.priority);
    const seenPairs=new Set();synergies=synergies.filter(x=>{const k=[nameKey(x.a),nameKey(x.b)].sort().join('|')+'|'+x.theme;if(seenPairs.has(k))return false;seenPairs.add(k);return true});
    const warnings=[];
    if(total!==Number(size))warnings.push('Deckgröße: '+total+'/'+size+' Karten.');
    if(landCount<t.lands-2)warnings.push('Wenig Länder im Vergleich zum Richtwert '+t.lands+'.');
    if(landCount>t.lands+3)warnings.push('Viele Länder im Vergleich zum Richtwert '+t.lands+'.');
    if(spellCount)for(const r of ['early','draw','removal','win'])if(roles[r].actual<Math.max(1,Math.floor(roles[r].target*.60)))warnings.push('Wenig erkennbare Karten für: '+ROLES[r]+'.');
    for(const c of COLORS)if(demand[c]>0&&supply[c]===0)warnings.push('Keine eindeutig erkannte Land-Manaquelle für '+c+'.');
    if(uncertainLands)warnings.push(uncertainLands+' Land/Länder mit bedingter oder nicht eindeutig interpretierbarer Manaerzeugung.');
    if(unknown)warnings.push(unknown+' Zauber mit unvollständigen auswertbaren Daten; Bewertung eingeschränkt.');
    return {total,landCount,spellCount,landTarget:t.lands,strategy:detected,roles,curve,colors,demand,supply,uncertainLands,synergies:synergies.slice(0,12),wins:spells.filter(([p])=>p.roles.has('win')).map(([p,n])=>({name:p.name,n})).slice(0,12),warnings};
  }
  function suggestions(cards,entries,side,size,strategy,commander,focus){
    const report=analyze(entries,size,strategy,focus||commander), owned=new Map(), names=new Map(), cap=Number(size)===100?1:4;
    for(const [c,n] of [...entries,...side]){if(!c)continue;owned.set(String(c.row),(owned.get(String(c.row))||0)+n);const k=nameKey(c.v[0]);names.set(k,(names.get(k)||0)+n)}
    const ps=entries.map(([c])=>profile(c)), cmd=commander&&cards.find(c=>nameKey(c.v[0])===nameKey(commander)), allowed=Number(size)===100?cmd?identity(cmd):null:report.colors;
    if(!allowed)return [];
    const missing=Object.entries(report.roles).filter(([r,v])=>r!=='creature'&&v.target>0&&v.actual<v.target).map(([r])=>r);
    let result=[];
    for(const c of cards){let p=profile(c);if(p.land||!p.name||!p.count||p.identity===null||!p.identity.every(x=>allowed.includes(x))||p.count<=(owned.get(String(c.row))||0)||(names.get(p.key)||0)>=cap)continue;
      const helps=missing.filter(r=>p.roles.has(r)), matches=ps.filter(q=>q.key!==p.key&&links(p,q).length>0);
      if(!helps.length&&!matches.length)continue;
      let reasons=helps.map(r=>ROLES[r]);if(matches.length)reasons.push('Synergie-Hinweis mit '+matches.slice(0,2).map(q=>q.name).join(', '));
      result.push({name:p.name,count:Math.min(p.count-(owned.get(String(c.row))||0),cap-(names.get(p.key)||0)),reasons,score:helps.length*2+Math.min(3,matches.length)+power(p)});
    }
    const used=new Set();return result.sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name)).filter(x=>{const k=nameKey(x.name);if(used.has(k))return false;used.add(k);return true}).slice(0,5);
  }
  return {profile,identity,links,build,analyze,suggestions,safeLandColors,targets,manaSymbols};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=DeckEngine49;
