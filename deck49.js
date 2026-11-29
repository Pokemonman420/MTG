/* 4.9 integration: no AI API, only the existing live inventory read. */
let busy49=false, anchor49='', wizardColors49=[], wizardStrategy49='Automatisch', wizardCommander49=null, wizardFocus49='';
const entries49=obj=>Object.entries(obj).map(([r,n])=>[deckCard43(r),Number(n)]).filter(([c,n])=>c&&n>0);
const strategyNames49={Automatisch:'Automatisch',Midrange:'Ausgewogen / Midrange',Aggro:'Aggro',Control:'Control',Ramp:'Ramp',Tokens:'Tokens',Lifegain:'Lebensgewinn',Sacrifice:'Opfern',Tribal:'Kreaturentypen',Counters:'+1/+1-Marken',Spells:'Spontanzauber & Hexereien',Keywords:'Schlüsselwort-Fähigkeiten'};
const manaName49={W:'Weiß',U:'Blau',B:'Schwarz',R:'Rot',G:'Grün',C:'Farblos {C}'};
function labelStrategy49(s){return strategyNames49[s]||s||'Automatisch'}
function anchorName49(){return commander3||((!activeDeck4&&entries49(deck).some(([c])=>c.v[0]===anchor49))?anchor49:'')}
function reportHtml49(){
  const entries=entries49(deck);
  if(!entries.length)return '<section class="panel"><h3>Deckanalyse</h3><p>Füge zunächst Karten zum Deck hinzu oder erstelle einen Entwurf.</p></section>';
  const a=DeckEngine49.analyze(entries,format3,strategy3,anchorName49());
  return `<section class="panel analysis49"><div class="analysis-head49"><div><small>Lokale, regelbasierte Analyse</small><h3>${esc(labelStrategy49(a.strategy))}</h3></div><strong>${a.total}/${esc(format3)} Karten</strong></div>
    <p>${a.spellCount} Zauber · ${a.landCount} Länder (Richtwert: ${a.landTarget}). Eine Karte kann mehrere Rollen erfüllen.</p>
    <h4>Kartenrollen</h4><div class="rolegrid49">${Object.values(a.roles).map(r=>`<div class="role49"><span>${esc(r.label)}</span><b>${r.actual}${r.target?' / '+r.target:''}</b>${r.target?`<progress max="${Math.max(r.actual,r.target,1)}" value="${r.actual}" aria-label="${esc(r.label)}">${r.actual}</progress>`:''}${r.target&&r.actual<r.target?'<small>unter Richtwert</small>':'<small>erkannte Kartenkopien</small>'}</div>`).join('')}</div>
    <h4>Konkrete Synergie-Hinweise</h4>${a.synergies.length?`<div class="synergies49">${a.synergies.map(s=>`<article><strong>${esc(s.a)} + ${esc(s.b)}</strong><small>${esc(s.label)}</small></article>`).join('')}</div>`:'<p>Keine eindeutigen komplementären Textmuster erkannt. Das schließt andere Synergien nicht aus.</p>'}
    <h4>Mögliche Siegbedingungen</h4>${a.wins.length?`<ul>${a.wins.map(c=>`<li>${esc(c.name)}${c.n>1?' × '+c.n:''}</li>`).join('')}</ul>`:'<p>Keine klaren Finisher-Muster erkannt.</p>'}
    <h4>Manabasis – erkannte, eindeutige Quellen</h4><p class="muted49">Mehrfarbenländer können in mehreren Spalten zählen. Die Anzahl ist keine Ziehwahrscheinlichkeit.</p><div class="mana49">${Object.keys(manaName49).filter(c=>a.demand[c]>0||a.supply[c]>0).map(c=>`<div><span>${manaName49[c]}</span><strong>${a.supply[c]}</strong><small>Quellen · ${a.demand[c].toFixed(1)} gewichteter Bedarf</small></div>`).join('')}</div>
    <h4>Was sich verbessern lässt</h4>${a.warnings.length?`<ul class="warnings49">${a.warnings.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`:'<p>In den geprüften Kategorien keine offensichtlichen Lücken.</p>'}
    <div class="tools"><button id="suggest49" class="primary">Vorschläge aus aktuellem Bestand</button></div><div id="suggestOutput49" aria-live="polite"></div>
    <details><summary>Wie entsteht die Bewertung?</summary><p>Oracle-Text, erkannte Rollen, Manakurve, Fähigkeiten, Farbidentität und komplementäre Textmuster. Seltenheit ist kein Stärke-Bonus. Richtwerte sind Strategie-abhängige Heuristiken, keine garantierte Spielstärke, keine Combo- oder vollständige Legalitätsprüfung. Bedingte Manaquellen werden konservativ ausgelassen.</p></details></section>`;
}
function setupWizard49(){
  const strategy=$('#strategy'), panel=$('#main .panel'), commander=$('#commander'), focus=$('#focus4');
  if(!strategy||!panel)return;
  strategy.innerHTML=Object.entries(strategyNames49).map(([k,v])=>`<option value="${esc(k)}">${esc(v)}</option>`).join('');
  strategy.value=wizardStrategy49;
  if(wizardCommander49!==null)commander.value=wizardCommander49;
  if(method48==='center')focus.value=wizardFocus49||focus4;
  const opts=panel.querySelector('.color-options');
  opts.insertAdjacentHTML('beforeend','<label><input type="checkbox" name="recColor" value="C"> Farblos</label>');
  for(const input of opts.querySelectorAll('input'))input.checked=wizardColors49.includes(input.value);
  const p=panel.querySelector('p');if(p)p.textContent='Neue Deckanalyse: Kartenrollen, Synergien, Manakurve und Siegbedingungen werden gemeinsam bewertet. Ohne Farbauswahl sucht die App bei 40/60 Karten passende ein- oder zweifarbige Decks (bzw. farblos). Bei Commander gilt die Farbidentität des Commanders.';
  if(method48==='center')focus.placeholder='Exakter Kartenname aus deiner Sammlung';
  const b=$('#recommend');b.textContent='Deck intelligent erstellen';b.classList.add('primary');b.disabled=busy49;
  const hint=document.createElement('p');hint.className='muted49';hint.textContent='Kostenlos, lokale Heuristik. Der aktuelle Bestand wird vor jeder Empfehlung aus Google Sheets gelesen. Basisländer sind nur im Deckbauer unbegrenzt.';
  hint.hidden=['manual','import'].includes(method48);panel.append(hint);
}
document.addEventListener('input',e=>{
  const t=e.target;
  if(page!=='Empfehlung')return;
  if(t.id==='commander')wizardCommander49=t.value;
  if(t.id==='focus4')wizardFocus49=t.value;
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(page!=='Empfehlung')return;
  if(t.id==='strategy')wizardStrategy49=t.value;
  if(t.name==='recColor'){
    if(t.checked&&t.value==='C'){for(const i of document.querySelectorAll('[name=recColor]'))if(i!==t)i.checked=false}
    else if(t.checked){const c=document.querySelector('[name=recColor][value=C]');if(c)c.checked=false}
    wizardColors49=[...document.querySelectorAll('[name=recColor]:checked')].map(i=>i.value);
  }
});
const beforeRender49=render;
render=function(){
  beforeRender49();
  if(page==='Empfehlung')setupWizard49();
  if(page==='Decks'&&workspace48==='edit'){
    const panel=document.querySelector('[data-panel48="Optimieren"]');
    if(panel)panel.insertAdjacentHTML('afterbegin',reportHtml49());
    const ov=document.querySelector('[data-panel48="Übersicht"]');
    if(ov&&entries49(deck).length){
      const a=DeckEngine49.analyze(entries49(deck),format3,strategy3,anchorName49());
      ov.insertAdjacentHTML('beforeend',`<div class="panel"><h3>Deckstrategie: ${esc(labelStrategy49(a.strategy))}</h3><p>${a.synergies.length?'Komplementäre Kartenmuster erkannt.':'Keine eindeutigen komplementären Kartenmuster erkannt.'} Details zu Kartenrollen, Synergien und Manabasis findest du unter „Optimieren“.</p><button data-dtab48="Optimieren">Deckanalyse öffnen</button></div>`);
    }
  }
};
recommend3=async function(){
  if(busy49)return;
  const button=$('#recommend'),size=Number($('#size').value),strategy=$('#strategy').value,commander=$('#commander').value.trim(),focus=method48==='center'?$('#focus4').value.trim():'';
  const selected=[...document.querySelectorAll('[name=recColor]:checked')].map(x=>x.value), forceColorless=selected.includes('C'), method=method48;
  let colors=selected.filter(x=>x!=='C');
  if(method48==='center'&&!focus){status('Bitte die zentrale Karte eingeben.');return}
  if(size===100&&!commander){status('Bitte einen vorhandenen Commander eingeben.');return}
  busy49=true;button.disabled=true;
  try{
    if(Object.keys(deck).length&&!await dialog4('Neuer Entwurf','<p>Aktuellen Entwurf ersetzen? Gespeicherte Decks bleiben unverändert.</p>'))return;
    status('Aktuellen Kartenbestand laden und Synergien analysieren …');
    await refreshInventory50();
    if(size===100){
      const c=cards.find(c=>String(c.v[0]).toLowerCase()===commander.toLowerCase()&&Number(c.v[1])>0);
      if(!c)throw Error('Commander fehlt im aktuellen Kartenbestand.');
      const d=await lookup(c.v[0]);
      if(!/Legendary.*Creature|can be your commander/i.test((d.type_line||'')+' '+(d.oracle_text||'')))throw Error('Commander nicht als geeignet erkannt. Partner- und Sonderfälle bitte manuell prüfen.');
      if(d.legalities?.commander&&d.legalities.commander!=='legal')throw Error('Commander hat laut Scryfall keinen legalen Commander-Formatstatus.');
      if(!Array.isArray(d.color_identity))throw Error('Farbidentität des Commanders konnte nicht geprüft werden.');
      colors=d.color_identity;
    }
    const result=DeckEngine49.build(candidates50(),basics43,{size,colors,autoColors:!forceColorless,strategy,focus,commander:size===100?commander:''});
    if(page!=='Empfehlung')return;
    if(method48!==method||Number($('#size').value)!==size||$('#strategy').value!==strategy||$('#commander').value.trim()!==commander||(method==='center'&&$('#focus4').value.trim()!==focus)||JSON.stringify([...document.querySelectorAll('[name=recColor]:checked')].map(x=>x.value))!==JSON.stringify(selected)){status('Deine Angaben wurden während der Berechnung verändert. Starte die Empfehlung erneut.');return}
    deck=Object.fromEntries(result.entries.map(([c,n])=>[c.row,n]));side4={};format3=size;commander3=result.commander;strategy3=result.strategy;
    activeDeck4='';draftName48='';lastActive48='';reserve50=false;opened50=null;missing50=[];baseline50='';format50=size===100?'Commander':($('#formatChoice50')?.value||'Casual');anchor49=result.focus;workspace48='edit';tab48='Übersicht';page='Decks';
    render();window.scrollTo(0,0);
    status('Entwurf: '+result.count+'/'+size+' · '+labelStrategy49(result.strategy)+' · '+(result.colors.map(c=>manaName49[c]).join(' / ')||'Farblos')+(result.missing?' · '+result.missing+' Karten fehlen im geeigneten Bestand.':'')+(result.excludedUnknown?' · '+result.excludedUnknown+' Varianten mit ungeklärter Farbidentität nicht berücksichtigt.':'')+' · Noch nicht gespeichert.');
  }catch(err){status(err.message)}finally{busy49=false;if($('#recommend'))$('#recommend').disabled=false}
};
let suggesting49=false;
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(b?.id!=='suggest49'||suggesting49)return;
  suggesting49=true;b.disabled=true;
  try{
    const box=$('#suggestOutput49');box.textContent='Bestand wird aktuell geladen …';
    await refreshInventory50();
    if(page!=='Decks'||workspace48!=='edit')return;
    const suggestions=DeckEngine49.suggestions(candidates50(activeDeck4),entries49(deck),entries49(side4),format3,strategy3,commander3,anchorName49());
    render();
    const target=$('#suggestOutput49');if(!target)return;
    target.innerHTML=suggestions.length?`<p><strong>Verfügbare Kandidaten</strong> – füge eine Karte über „Karte hinzufügen“ hinzu und entferne bei Bedarf eine andere. Es wird nichts automatisch verändert.</p>${suggestions.map(s=>`<article><strong>${esc(s.name)}</strong> · bis zu ${s.count} weitere Kopie(n)<small>${esc(s.reasons.join(' · '))}</small></article>`).join('')}`:'<p>Keine klar passenden zusätzlichen Kandidaten im aktuell geladenen Bestand erkannt.</p>';
    status('Verbesserungsvorschläge aus dem aktuellen Bestand berechnet – keine Änderungen gespeichert.','success');
  }catch(err){if($('#suggestOutput49'))$('#suggestOutput49').textContent=err.message;status(err.message)}finally{suggesting49=false;if($('#suggest49'))$('#suggest49').disabled=false}
});
render();
