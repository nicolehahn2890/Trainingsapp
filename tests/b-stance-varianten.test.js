// B-Stance in vier Varianten (05.12.2026): in Glute & Hams "B-Stance RDL Maschine", "B-Stance Belt Squat",
// "B-Stance KH" und "B-Stance LH" (alle mit Stern und eigenem Tipp) an der Stelle der allgemeinen "B-Stance RDL".
// Die bisherigen Werte waren an der RDL Maschine (Wunsch): migBStance benennt alte Eintraege (exercise + base),
// Einstellung und Notiz auf "B-Stance RDL Maschine" um — Vorwerte laufen weiter. Der alte Name bleibt in
// RETIRED (Kategorie + Tipp). Auch beim Backup-Import. Die Ueberkopfmaschine nutzt dieselbe Umbenennung (renameEx).
// Peach-App Browser-Test — Aufruf ueber tests/run.sh (startet den lokalen Server).
const { chromium } = (()=>{try{return require('playwright')}catch(e){return require('/opt/node22/lib/node_modules/playwright')}})();
const PEACH_URL=process.env.PEACH_URL||'http://127.0.0.1:8765/index.html';
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const sortKeys=o=>JSON.stringify(Object.keys(o).sort().map(k=>[k,o[k]]));
(async()=>{const b=await chromium.launch();const page=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
const errs=[];page.on('pageerror',e=>errs.push(e.message));
await page.goto(PEACH_URL);
// cycle2 = aktueller 4-Tage-Plan: Tag C e3 Glute & Hams 3x6-10, Tag D e3 Glute & Hams 2x8-12.
// cycle1 = alter 4-Tage-Plan (Marker 1, Tag A e4 = Glute & Hams) — auch dort wird umbenannt.
const OLD='B-Stance RDL',MA='B-Stance RDL Maschine',V=[MA,'B-Stance Belt Squat','B-Stance KH','B-Stance LH'];
const M={pv__done:1,pv__v3:1,pv__bb3:1,pv__gm3:1,pv__gx48:1};
const d={...M,pv__cycle1:1,
 'cycle1__w12__d0__e4':{exercise:OLD,extraSets:0,weight:'30',reps:['12','11','10']},
 'cycle2__w1__d2__e3':{exercise:OLD,extraSets:1,weight:'40',reps:['8','8','7','7']},
 ['set__ex__'+OLD]:'Griffe 3',['tip__ex__'+OLD]:'links schwaecher'};
const setData=async(data,ui)=>{await page.evaluate(([d,u])=>{localStorage.clear();localStorage.setItem('peach_mig_add','1');localStorage.setItem('peach_v4',JSON.stringify(d));localStorage.setItem('peach_ui',JSON.stringify(u));},[data,ui]);await page.reload();await page.waitForTimeout(300);};
await setData(d,{view:'training',week:2,cy:'cycle2',pt:'p4',openDays:{2:true}});
// Auswahl + Stammdaten
ok(await page.evaluate(([OLD,V])=>{const g=EXERCISES['Glute & Hams'];const i=g.indexOf(V[0]);return g.length===12&&!g.includes(OLD)&&i>0&&g[i-1]==='Good Mornings'&&V.every((v,j)=>g[i+j]===v)&&g[i+4]==='Trap Bar Deadlift'},[OLD,V]),'Glute & Hams: 12 Uebungen, vier B-Stance-Varianten an der Stelle der allgemeinen, allgemeine raus');
ok(await page.evaluate(([OLD,V])=>RETIRED[OLD]==='Glute & Hams'&&CATOF[OLD]==='Glute & Hams'&&V.every(v=>CATOF[v]==='Glute & Hams'),[OLD,V]),'Allgemeiner Name in RETIRED, Kategorie bleibt bekannt');
ok(await page.evaluate(([OLD,V])=>!!TIPS[OLD]&&V.every(v=>/Stand:/.test(TIPS[v])&&/Ausführung:/.test(TIPS[v]))&&new Set(V.map(v=>TIPS[v])).size===4,[OLD,V]),'Eigener Tipp (Stand + Ausfuehrung) fuer jede Variante');
ok(await page.evaluate(([OLD,V])=>/Einstellung:/.test(TIPS[V[0]])&&/Gurt/.test(TIPS[V[1]])&&/pro Hantel/.test(TIPS[V[2]])&&/Stange/.test(TIPS[V[3]]),[OLD,V]),'Tipps passen zum Geraet (Maschine, Gurt, Kurzhanteln, Stange)');
ok(await page.evaluate(([OLD,V])=>!REC.has(OLD)&&V.every(v=>REC.has(v)&&!isAssist(v)),[OLD,V]),'Alle vier mit Stern, nicht assistiert; alter Name ohne Stern');
// Umbenennung
let st=await page.evaluate(()=>JSON.parse(localStorage.getItem('peach_v4')));
ok(JSON.stringify(st['cycle2__w1__d2__e3'])===JSON.stringify({...d['cycle2__w1__d2__e3'],exercise:MA}),'Z2 W1: Eintrag heisst jetzt B-Stance RDL Maschine, Werte + Zusatzsatz unveraendert');
ok(JSON.stringify(st['cycle1__w12__d0__e4'])===JSON.stringify({...d['cycle1__w12__d0__e4'],exercise:MA}),'Alter Zyklus (Marker) ebenfalls umbenannt, Werte unveraendert');
ok(st['set__ex__'+MA]==='Griffe 3'&&st['tip__ex__'+MA]==='links schwaecher'&&!(('set__ex__'+OLD) in st)&&!(('tip__ex__'+OLD) in st),'Einstellung und Notiz auf die Maschine uebertragen');
ok(!Object.values(st).some(v=>v&&typeof v==='object'&&(v.exercise===OLD||v.base===OLD)),'Kein Eintrag mehr mit dem allgemeinen Namen');
ok(await page.evaluate(d=>{const c=JSON.parse(localStorage.getItem('peach_v4_pre_bst')||'null');return c&&c['cycle2__w1__d2__e3'].exercise===d['cycle2__w1__d2__e3'].exercise},d),'Sicherheitskopie peach_v4_pre_bst mit dem Stand davor');
ok(await page.evaluate(()=>localStorage.getItem('peach_v4_pre_ukm')===null),'Ueberkopf-Umbenennung ohne Ueberkopf-Daten: keine Kopie (gemeinsame Funktion)');
// Anzeige Woche 2: Maschine vererbt, Vorwert aus Woche 1, Einstellung sichtbar
const txt=async sel=>(await page.textContent(sel).catch(()=>''));
ok((await txt('#pw-2-3 .pick-btn-txt'))===MA,'Z2 W2: Zeile zeigt "B-Stance RDL Maschine"');
const row=await page.$eval('#pw-2-3',e=>e.closest('.ex-row').textContent);
ok(row.includes('(zuletzt 40)')&&row.includes('Z2 W1'),'Z2 W2: Vorwert 40 aus Z2 W1 laeuft weiter');
ok(await page.$eval('#pw-2-3',e=>{const i=e.closest('.ex-row').querySelector('.set-input');return !!i&&i.value==='Griffe 3'}),'Z2 W2: Einstellung "Griffe 3" steht im Feld');
ok((await page.$$eval('#pw-2-3',e=>e[0].closest('.ex-row').querySelectorAll('.rep-inp').length))===4,'Z2 W2: Zusatzsatz vererbt (4 Saetze)');
// Dropdown
await page.click('#pw-2-3 .pick-btn');await page.waitForTimeout(120);
const opts=await page.$$eval('.dropdown .drop-opt:not(.drop-empty-opt)',e=>e.map(x=>({v:x.getAttribute('data-val'),t:x.textContent})));
ok(opts.length===12&&V.every(v=>opts.some(o=>o.v===v&&o.t.includes('★')))&&!opts.some(o=>o.v===OLD),'Glute-&-Hams-Auswahl: '+opts.map(o=>o.v).join(', '));
// KH-Variante waehlen: fragt ab Woche 2, startet ohne Vorwert der Maschine
await page.click('.dropdown .drop-opt[data-val="B-Stance KH"]');await page.waitForTimeout(150);
if(await page.isVisible('#sheet .sheet').catch(()=>false)){await page.click('#sheet .sheet-btn.pri');await page.waitForTimeout(120);}
ok((await txt('#pw-2-3 .pick-btn-txt'))==='B-Stance KH','"B-Stance KH" gespeichert');
ok(!(await page.$eval('#pw-2-3',e=>e.closest('.ex-row').textContent)).includes('(zuletzt'),'B-Stance KH: kein Vorwert von der Maschine');
// Belt Squat + LH in der zweiten Glute-&-Hams-Zeile (Tag D) waehlbar
await page.evaluate(()=>{S.openDays={3:true};render()});
for(const v of ['B-Stance Belt Squat','B-Stance LH']){
  await page.click('#pw-3-3 .pick-btn');await page.waitForTimeout(120);
  await page.click('.dropdown .drop-opt[data-val="'+v+'"]');await page.waitForTimeout(150);
  if(await page.isVisible('#sheet .sheet').catch(()=>false)){await page.click('#sheet .sheet-btn.pri');await page.waitForTimeout(120);}
  ok((await txt('#pw-3-3 .pick-btn-txt'))===v,'Tag D: "'+v+'" waehlbar und gespeichert');
}
// neuer Zyklus: Maschine (letzter Stand Tag C ist KH ab W2 -> KH) wird uebernommen, nie der alte Name
await page.evaluate(()=>{S.cy='cycle3';S.week=1;S.openDays={2:true};render()});
const z3=await txt('#pw-2-3 .pick-btn-txt');
ok(z3!==OLD&&V.includes(z3),'Z3 W1: Tag C uebernimmt eine Variante ('+z3+')');
// Zweiter Start aendert nichts mehr
st=await page.evaluate(()=>JSON.parse(localStorage.getItem('peach_v4')));
await page.reload();await page.waitForTimeout(300);
const st2=await page.evaluate(()=>JSON.parse(localStorage.getItem('peach_v4')));
ok(sortKeys(st)===sortKeys(st2),'Zweiter Start: Daten unveraendert (idempotent)');
// Maschine hat schon eigene Einstellung -> alte bleibt unter altem Namen; einmaliger Wechsel (base)
await setData({...M,
 'cycle2__w1__d2__e3':{exercise:OLD,extraSets:0,weight:'40',reps:['8','8','8']},
 'cycle2__w2__d2__e3':{exercise:'RDL Langhantel',base:OLD,extraSets:0,weight:'50',reps:['8','8','8']},
 'cycle2__w3__d2__e3':{exercise:MA,base:OLD,extraSets:0,weight:'42',reps:['8','8','8']},
 ['set__ex__'+OLD]:'Griffe 3',['set__ex__'+MA]:'Griffe 4',['tip__ex__'+OLD]:'links schwaecher'},
 {view:'training',week:4,cy:'cycle2',pt:'p4',openDays:{2:true}});
st=await page.evaluate(()=>JSON.parse(localStorage.getItem('peach_v4')));
ok(st['set__ex__'+MA]==='Griffe 4'&&st['set__ex__'+OLD]==='Griffe 3','Vorhandene Maschinen-Einstellung bleibt, alte bleibt unter altem Namen (nichts verloren)');
ok(st['tip__ex__'+MA]==='links schwaecher'&&!(('tip__ex__'+OLD) in st),'Notiz ohne Konflikt uebertragen');
ok(st['cycle2__w2__d2__e3'].exercise==='RDL Langhantel'&&st['cycle2__w2__d2__e3'].base===MA,'Einmaliger Wechsel: base auf die Maschine umbenannt');
ok(st['cycle2__w3__d2__e3'].exercise===MA&&!('base' in st['cycle2__w3__d2__e3']),'base = gleiche Uebung wie exercise -> base entfernt');
ok((await txt('#pw-2-3 .pick-btn-txt'))===MA,'Z2 W4: Maschine vererbt');
// Backup-Import mit altem Namen
await setData({...M},{view:'overview',week:1,cy:'cycle2',pt:'p4',openDays:{}});
await page.evaluate(([OLD,M])=>{window.confirm=()=>true;document.getElementById('bk-ta').value=JSON.stringify({app:'peach',v:1,data:{...M,'cycle2__w1__d2__e3':{exercise:OLD,extraSets:0,weight:'40',reps:['8','8','8']},['set__ex__'+OLD]:'Griffe 3'}});impBackup()},[OLD,M]);
await page.waitForTimeout(200);
st=await page.evaluate(()=>JSON.parse(localStorage.getItem('peach_v4')));
ok(st['cycle2__w1__d2__e3']&&st['cycle2__w1__d2__e3'].exercise===MA&&st['set__ex__'+MA]==='Griffe 3'&&!(('set__ex__'+OLD) in st),'Backup-Import: alter Name wird auf die Maschine umbenannt');
// Ohne betroffene Daten: keine Sicherheitskopie
await setData({...M,'cycle2__w1__d2__e3':{exercise:'RDL Maschine',extraSets:0,weight:'60',reps:['8','8','8']}},{view:'training',week:1,cy:'cycle2',pt:'p4',openDays:{2:true}});
ok(await page.evaluate(()=>localStorage.getItem('peach_v4_pre_bst')===null),'Ohne B-Stance-Daten: keine Sicherheitskopie');
ok(errs.length===0,'keine JS-Fehler '+errs.join(' | '));console.log(fails?'FAILS '+fails:'ALL PASS');process.exitCode=fails?1:0;await b.close();})();
