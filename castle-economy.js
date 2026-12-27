/* Unmapped – Burgwirtschaft 0.3. Unverbindliche Simulationsparameter. */
(function(factory){const api=factory(typeof module==='object'?require('./castle-recipes.js'):globalThis.CastleRecipes);if(typeof module==='object')module.exports=api;else globalThis.CastleEconomy=api;})(function(recipes){
'use strict';
const people=[
['G01','Mara Steinwacht','Baumeisterin','bau','Bauplatz','Alte Brückenbaustelle','Stützkonstruktion prüfen','Kundige Planerin, defensiv'],
['G02','Toren Falkgrat','Baumeister','bau','Bauplatz','Steinbruch','Verlorenen Bauplan bergen','Pragmatischer Handwerker'],
['G03','Nela Abendhain','Händlerin','handel','Handelskontor','Marktplatz','Lieferstreit lösen','Verhandlung und Versorgung'],
['G04','Beren Halm','Feldbauer','feld','Nutzfelder','Bauernhof','Ernte schützen','Ackerbau'],
['G05','Liora Quellmoos','Gärtnerin','garten','Kräutergarten','Kräuterhain','Pflanzenprobe finden','Kräuterpflege'],
['G06','Siv Nebelblatt','Pflanzenkundige','magpfl','Spezialkulturen','Magischer Hain','Erkrankte Pflanze untersuchen','Spezialpflege'],
['G07','Jara Glutlöffel','Köchin','küche','Kochstation','Gasthaus','Gemeinsam ein Mahl zubereiten','Versorgung'],
['G08','Rovan Astspahn','Schreiner','holz','Holzwerkstatt','Holzlager','Liegendes Stammholz besorgen','Holzverarbeitung'],
['G09','Dagna Erzfunke','Hüttenmeisterin','ofen','Schmelzofen','Erzaufbereitung','Reine Erzprobe bringen','Metallverarbeitung'],
['G10','Evin Kieselorn','Stein- und Schmuckhandwerker','stein','Stein-/Schmuckwerkstatt','Steinbruch','Steinplatte liefern','Feinmechanik, Stein'],
['G11','Mira Tonquell','Töpferin','ton','Töpferei','Töpferdorf','Tonvorkommen finden','Keramik'],
['G12','Hagen Nietrad','Mechaniker','werk','Werkstatt','Verfallene Mühle','Mechanismus reparieren','Technik'],
['G13','Fenna Farbrau','Färberin','farbe','Farbenwerkstatt','Färberhaus','Pigmentprobe bringen','Farben und Lacke'],
['G14','Ilen Salzkraut','Alchemist','alchemie','Alchemiewerkstatt','Einsiedelei','Magisches Gift untersuchen','Stoffkunde, Neutralisierung'],
['G15','Ysa Fadenweide','Weberin','web','Webstuhl','Weberei','Fasermaterial besorgen','Textilien'],
['G16','Korrin Glutstahl','Schmied','schmied','Schmiede','Schmiede','Werkzeug instand setzen','Metallwaffen, Werkzeug'],
['G17','Oren Wegschrift','Berater','rat','Beratungsstube','Archiv','Eine Inschrift entschlüsseln','Buchhinweise'],
['G18','Veya Seelenkorn','Seelensteinherstellerin','seele','Seelensteinwerkstatt','Schrein','Steinfragment untersuchen','Seelensteindienst'],
['G19','Sael Grabeslicht','Herbeirufungspriester','ruf','Andachtsraum','Abgelegener Tempel','Vermissten Helfer finden','Herbeirufung'],
['G20','Tessa Sternpfad','Magierin','magie','Arkanes Studierzimmer','Magierturm','Anomalie erkunden','Magische Unterstützung'],
['G21','Jorek Windmaß','Talentlehrer','talent','Lehrraum Talente','Übungshof','Prüfung bestehen','Talent-Neuverteilung'],
['G22','Anwen Ruhestein','Wertetrainerin','werte','Lehrraum Werte','Kloster','Vertrauen erwerben','Werte-Neuverteilung'],
['G23','Neris Vorratswacht','Lagermeisterin','lager','Zentrallager','Siedlungslager','Fehlende Lieferung nachvollziehen','Lagerorganisation und Warenfluss'],
['G24','Elvar Münzgrund','Kämmerer','bank','Kämmerei','Kontor einer Stadt','Kassenbuch wiederbeschaffen','Festungskasse und Goldtransfer']
].map(([id,name,role,job,room,where,recruit,identity])=>({id,name,role,job,room,where,recruit,identity}));
const fac=(id,name,job,zone,gold,materials,time,tiered=false)=>({id,name,job,zone,gold,materials,time,tiered});
const stations=[
fac('lager','Zentrallager','lager','logistik',80,{Birke:4,Granit:4},2,true),
fac('bau','Bauhof','bau','logistik',40,{Birke:2,Granit:2},2),
fac('handel','Handelskontor','handel','logistik',60,{Birke:2,Granit:2},2),
fac('bank','Kämmerei','bank','logistik',35,{Birke:1,Granit:1},2),
fac('holz','Holzwerkstatt','holz','handwerk',40,{Birke:3,Granit:1},2,true),
fac('stein','Stein-/Schmuckwerkstatt','stein','handwerk',40,{Birke:1,Granit:3},2,true),
fac('ofen','Schmelzofen','ofen','handwerk',50,{Granit:4,Lehm:2},3,true),
fac('ton','Töpferei','ton','handwerk',35,{Lehm:3,Granit:2},2,true),
fac('werk','Werkstatt','werk','handwerk',40,{Birkenfurnier:2,Granitplatte:1},2,true),
fac('farbe','Farbenwerkstatt','farbe','handwerk',30,{Birkenfurnier:1,Lehmziegel:1},2,true),
fac('alchemie','Alchemiewerkstatt','alchemie','handwerk',55,{Granitplatte:1,Lehmziegel:1},3,true),
fac('web','Webstuhl','web','handwerk',30,{Birkenfurnier:2},2,true),
fac('schmied','Schmiede','schmied','handwerk',60,{Kupferbarren:2,Granitplatte:1},3,true),
fac('feld','Nutzfelder','feld','garten',30,{Birke:2,Granit:1},2),
fac('garten','Kräutergarten','garten','garten',30,{Birke:2,Lehm:1},2),
fac('magpfl','Spezialkulturen','magpfl','garten',35,{Lehmziegel:1,Granitplatte:1},2),
fac('küche','Kochstation','küche','versorgung',50,{Lehmziegel:2,Birkenfurnier:1},2,true),
fac('rat','Beratungsstube','rat','dienste',30,{Birkenfurnier:1},2),
fac('seele','Seelensteinwerkstatt','seele','dienste',45,{Granitplatte:2},2),
fac('ruf','Andachtsraum','ruf','dienste',30,{Granitplatte:1},2),
fac('magie','Arkanes Studierzimmer','magie','dienste',35,{Birkenfurnier:1,Granitplatte:1},2),
fac('talent','Lehrraum Talente','talent','dienste',30,{Birkenfurnier:1},2),
fac('werte','Lehrraum Werte','werte','dienste',30,{Birkenfurnier:1},2),
fac('training','Trainingsplatz',null,'dienste',40,{Birke:2,Granit:2},2),
fac('truhe','Private Heimkiste',null,'wohnen',20,{Birkenfurnier:1},1)
];
const byId=Object.fromEntries(stations.map(x=>[x.id,x]));
const roomCosts=Object.fromEntries([...stations.map(x=>[x.id,15]),...Array.from({length:10},(_,i)=>['quartier'+i,20])]);
const roomDeps={schmied:['ofen'],magpfl:['garten']};
const START_GOLD=2500;
const stationId=Object.fromEntries(stations.map(x=>[x.name,x.id]));stationId.Lagerfeuer='küche';
const recipeById=Object.fromEntries(recipes.map(r=>[r.id,r]));
const crops={
Karotte:{job:'feld',seed:'Saatgut:Karotte',time:3},
Weizen:{job:'feld',seed:'Saatgut:Weizen',time:4},
Zwiebel:{job:'feld',seed:'Saatgut:Zwiebel',time:3},
Kamille:{job:'garten',seed:'Saatgut:Kamille',time:3},
};
const buyPrices={Birke:3,Fichte:3,Granit:3,Lehm:2,Kupfer:4,Quarzsand:2,Torf:2,'Saatgut:Karotte':1,'Saatgut:Weizen':1,'Saatgut:Zwiebel':1,'Saatgut:Kamille':1,Brennnessel:2,Schmetterling:2,Honigbiene:2};
const sellPrices={Birke:1,Fichte:1,Granit:1,Lehm:1,Kupfer:2,Quarzsand:1,Torf:1,Karotte:1,Weizen:1,Zwiebel:1,Kamille:1,Birkenfurnier:8,Fichtensparren:8,Granitplatte:8,Lehmziegel:6,Kupferbarren:10,'Birken-Reisekiste':32,'Karotten-Kamillen-Suppe':7,Zwiebelbrot:7};
function rng(seed){let a=(Number(seed)>>>0)||1;return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
function shuffle(xs,random){xs=[...xs];for(let i=xs.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]];}return xs;}
function layout(seed){
 const random=rng(seed),floors=1+Math.floor(random()*4),rooms=[],edges=[];
 const add=(id,name,floor,zone)=>{rooms.push({id,name,floor,zone});return id;};
 add('tor','Burgtor',0,'zugang');add('halle0','Haupthalle',0,'zugang');edges.push(['tor','halle0']);add('thron','Thronsaal',0,'zugang');edges.push(['halle0','thron']);
 for(let f=1;f<floors;f++){add('halle'+f,'Treppenhalle '+f,f,'zugang');edges.push(['halle'+(f-1),'halle'+f]);}
 const zones={logistik:0,garten:0,handwerk:Math.floor(random()*floors),versorgung:Math.floor(random()*floors),dienste:Math.floor(random()*floors),wohnen:floors-1};
 for(const [zone,floor] of Object.entries(zones)){add('flügel-'+zone,({logistik:'Versorgungshof',garten:'Gartenhof',handwerk:'Werkstattflügel',versorgung:'Küchenflügel',dienste:'Diensteflügel',wohnen:'Wohnflügel'})[zone],floor,zone);edges.push(['halle'+floor,'flügel-'+zone]);}
 for(const s of shuffle(stations,random)){add(s.id,s.name,zones[s.zone],s.zone);edges.push(['flügel-'+s.zone,s.id]);}
 const slots=[];
 for(let i=0;i<10;i++){add('quartier'+i,'Quartier '+(i+1),zones.wohnen,'wohnen');edges.push(['flügel-wohnen','quartier'+i]);}
 for(let i=0;i<100;i++){slots.push({id:'W'+String(i+1).padStart(3,'0'),resident:people[i]?.id||null,room:'quartier'+Math.floor(i/10)});}
 return {floors,rooms,edges,slots};
}
const count=o=>Object.values(o).reduce((a,b)=>a+b,0);
const enough=(o,req)=>Object.entries(req).every(([k,n])=>(o[k]||0)>=n);
const mult=(o,n)=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v*n]));
const merge=(o,req,s=1)=>{for(const [k,n] of Object.entries(req)){o[k]=(o[k]||0)+s*n;if(o[k]<0)throw Error('Negativbestand '+k);if(o[k]===0)delete o[k];}};
function create(seed=230911,{dependencies=true}={}){
 const random=rng(seed^0x772bb),s={seed,time:0,plan:layout(seed),hostiles:7,boss:true,owned:false,roomsUnlocked:[],dependencies,phase:'empty',recruited:[],stationed:[],gold:0,personalGold:START_GOLD,personal:{Birke:24,Fichte:8,Granit:24,Lehm:14,Kupfer:8,Quarzsand:4,Torf:4},privateChest:{},stock:{},levels:Object.fromEntries(stations.map(x=>[x.id,0])),builds:[],jobs:[],trade:[],plots:[],unlocked:[],merchant:false,tradeBudget:100,skipBlocked:true,rareStock:3,events:[],ledger:[],stats:{buy:0,sell:0,buildGold:0,roomGold:0,personalBuy:0,personalSell:0,cookSuccess:0,craftSuccess:0,failures:0,harvest:0,bookMarks:0},personalResults:{},serial:0};
 const note=m=>{s.events.push({time:s.time,text:m});};
 const rej=m=>({ok:false,reason:m});
 const ok=()=>({ok:true});
 const record=(kind,items={},gold=0)=>s.ledger.push({time:s.time,kind,items:{...items},gold});
 const workers=job=>people.filter(p=>p.job===job&&s.stationed.includes(p.id)).length;
 const unlockedRoom=id=>s.roomsUnlocked.includes(id);
 const home=id=>s.plan.slots.find(x=>x.resident===id)?.room;
 const jobRoom=id=>people.find(p=>p.id===id)?.job;
 const housed=id=>s.owned&&s.recruited.includes(id)&&unlockedRoom(home(id))&&unlockedRoom(jobRoom(id));
 const active=id=>s.levels[id]>0;
 const staffed=id=>active(id)&&(!byId[id].job||workers(byId[id].job)>0);
 const capacity=()=>[0,140,400,Infinity][s.levels.lager];
 const reserved=()=>s.jobs.reduce((n,j)=>n+count(mult(j.recipe.inputs,j.remaining)),0);
 const used=()=>count(s.stock)+reserved();
 const fits=(n)=>used()+n<=capacity();
 const deposit=(items,kind)=>{if(!fits(count(items)))return false;merge(s.stock,items);record(kind,items);return true;};
 function defeat(boss=false){if(s.owned)return rej('Burg bereits sicher');if(boss){if(!s.boss)return rej('Endgegner besiegt');s.boss=false;}else{if(!s.hostiles)return rej('Keine regulären Gegner übrig');s.hostiles--;}return ok();}
 function throne(){if(s.hostiles||s.boss)return rej('Burg nicht gesäubert');if(s.owned)return rej('Bereits übernommen');s.owned=true;note('Thron persönlich aktiviert – Burg dauerhaft sicher.');return ok();}
 function recruit(id){if(!people.some(p=>p.id===id)||s.recruited.includes(id))return rej('Ungültiger Gefährte');s.recruited.push(id);note(people.find(p=>p.id===id).name+' rekrutiert (Testbegegnung).');return ok();}
 function freeRoom(id){if(!s.owned||!(id in roomCosts))return rej('Kein freikaufbarer Raum');if(unlockedRoom(id))return rej('Raum bereits freigekauft');if(s.dependencies&&(roomDeps[id]||[]).some(x=>!unlockedRoom(x)))return rej('Raumabhängigkeit fehlt: '+roomDeps[id].join(', '));if(s.gold<roomCosts[id])return rej('Nicht genug Festungsgold');s.gold-=roomCosts[id];s.stats.roomGold+=roomCosts[id];s.roomsUnlocked.push(id);record('Raumfreikauf '+id,{},-roomCosts[id]);note('Raum freigekauft: '+s.plan.rooms.find(r=>r.id===id).name);return ok();}
 function station(id,on=true){if(!s.owned||!s.recruited.includes(id))return rej('Nicht verfügbar');if(on&&!housed(id))return rej('Wohn- oder Funktionsraum noch unbenutzt');if(s.builds.length)return rej('Kein Wechsel während Bauzeit');if(!on&&(s.jobs.some(j=>j.worker===id)||s.plots.some(p=>p.worker===id)||s.trade.length&&people.find(p=>p.id===id).job==='handel'))return rej('Laufende Arbeitsaufträge');if(on&&!s.stationed.includes(id))s.stationed.push(id);if(!on)s.stationed=s.stationed.filter(x=>x!==id);return ok();}
 function moveGold(n,inCastle=true){if(!s.owned||!inCastle||!Number.isSafeInteger(n)||n<=0||s.personalGold<n)return rej('Einzahlung nicht möglich; Entnahme separat');s.personalGold-=n;s.gold+=n;note('Festungskasse: '+n+' G eingezahlt.');return ok();}
 function withdraw(n,route){if(!s.owned||!Number.isSafeInteger(n)||n<=0||s.gold<n)return rej('Kein verfügbarer Betrag');s.gold-=n;s.personalGold+=n;note(route+': '+n+' G ins Spielerinventar.');return ok();}
 function pickupGold(n,atTreasury=false){if(!atTreasury)return rej('Gold persönlich bei der Festungskasse abholen');return withdraw(n,'Persönliche Abholung an Festungskasse');}
 function bankTransfer(n,inCastle=true){if(!inCastle)return rej('Ferntransfer außerhalb der Burg im Prototyp noch nicht festgelegt');if(!staffed('bank'))return rej('Stationierter Kämmerer und aktive Kämmerei erforderlich');return withdraw(n,'Direkter Kämmerertransfer');}
 function transfer(items){if(!s.owned||!active('lager')||!Object.values(items).every(n=>Number.isInteger(n)&&n>=0)||!enough(s.personal,items)||!fits(count(items)))return rej('Transfer unmöglich');merge(s.personal,items,-1);deposit(items,'Einlagerung');return ok();}
 function upgrade(id){const f=byId[id];if(!s.owned||!f)return rej('Kein Besitz/Platz');if(!unlockedRoom(id))return rej('Raum zuerst mit Festungsgold freikaufen');let l=s.levels[id];if(l&&( !f.tiered||l>=3))return rej('Maximalausbau');if(s.builds.some(b=>b.id===id)||s.builds.length>=1+workers('bau'))return rej('Bauplätze belegt (keine Warteschlange)');if(f.job&&!workers(f.job))return rej('Passender stationierter Spezialist fehlt');// Vor dem Lager: mitgeführte Mittel, danach gemeinsame Wirtschaft.
 const cost=l?{Birkenfurnier:2*l,Granitplatte:2*l}:f.materials,gold=f.gold*(l+1);
 const stock=active('lager')?s.stock:s.personal, money='gold';
 if(s[money]<gold||!enough(stock,cost))return rej('Gold oder Material fehlt');
 merge(stock,cost,-1);s[money]-=gold;s.stats.buildGold+=gold;record('Bau '+id,mult(cost,-1),-gold);
 const time=Math.max(1,Math.ceil(f.time*(l+1)/(1+workers('bau')*.25)));
 s.builds.push({id,level:l+1,left:time});note('Bauauftrag: '+f.name+' → '+(l+1));return ok();}
 function firstHarvest(c){if(!crops[c]||s.unlocked.includes(c))return rej('Kein neuer persönlicher Erstfund');s.unlocked.push(c);merge(s.personal,{[c]:1});note('Persönlicher Natur-Erstfund (Test): '+c);return ok();}
 function discoverMerchant(){s.merchant=true;return ok();}
 function personalBuy(item,n){if(!s.merchant||!(item in buyPrices)||!Number.isInteger(n)||n<1||item.startsWith('Saatgut:')&&!s.unlocked.includes(item.slice(8))||s.personalGold<n*buyPrices[item]||item==='Honigbiene'&&n>s.rareStock)return rej('Persönlicher Einkauf gesperrt');s.personalGold-=n*buyPrices[item];s.stats.personalBuy+=n*buyPrices[item];if(item==='Honigbiene')s.rareStock-=n;merge(s.personal,{[item]:n});return ok();}
 function personalSell(item,n){if(!s.merchant||!(item in sellPrices)||!Number.isInteger(n)||n<1||!enough(s.personal,{[item]:n}))return rej('Persönlicher Verkauf gesperrt');merge(s.personal,{[item]:n},-1);s.personalGold+=n*sellPrices[item];s.stats.personalSell+=n*sellPrices[item];return ok();}
 function givePersonal(worker,items){if(active('lager')||!s.owned||!s.stationed.includes(worker)||!Object.values(items).every(n=>Number.isInteger(n)&&n>=0)||!enough(s.personal,items))return rej('Persönliche Übergabe nicht möglich');merge(s.personal,items,-1);merge(s.personalResults[worker]??={},items);record('Spieler übergibt an '+worker,items);return ok();}
 function giveFarmerSeed(c,n){const crop=crops[c];if(active('lager')||!crop||!s.unlocked.includes(c)||!staffed(crop.job)||!Number.isInteger(n)||n<1)return rej('Saatgutübergabe nicht möglich');const worker=people.find(p=>p.job===crop.job&&s.stationed.includes(p.id)).id;return givePersonal(worker,{[crop.seed]:n});}
 function manualBeforeWarehouse(id,skill=100){const r=recipeById[id],room=r&&stationId[r.station];if(active('lager')||!s.owned||!r||!staffed(room)||s.levels[room]<r.tier||skill<r.skill)return rej('Manueller Einzelauftrag nicht möglich');const worker=people.find(p=>p.job===byId[room].job&&s.stationed.includes(p.id)).id, inv=s.personalResults[worker]??={};if(!enough(inv,r.inputs))return rej('Material fehlt im persönlichen Gefährteninventar; Spieler muss es übergeben');merge(inv,r.inputs,-1);record('Manueller Verbrauch '+id,mult(r.inputs,-1));const fail=Math.max(0,30-3*(skill-r.skill));if(random()*100<fail)s.stats.failures++;else{merge(inv,{[r.product]:1});record('Manueller Gefährtenauftrag '+id,{[r.product]:1});s.stats[r.kind==='cook'?'cookSuccess':'craftSuccess']++;}return ok();}
  
 function orderTrade(kind,item,n,mode='fixed',keep=0){if(!s.owned||!active('lager')||!staffed('handel'))return rej('Handelskontor/Händler/Lager fehlt');if(!['buy','sell'].includes(kind)||!['fixed','target'].includes(mode)||!Number.isInteger(n)||n<=0||!Number.isInteger(keep)||keep<0)return rej('Ungültiger Auftrag');
 if(kind==='buy'&&(!s.merchant||!(item in buyPrices)||item.startsWith('Saatgut:')&&!s.unlocked.includes(item.slice(8))))return rej('Händlerangebot unbekannt oder Saatgut gesperrt');
 if(kind==='sell'&&!(item in sellPrices))return rej('Kein Test-Ankaufspreis');
 s.trade.push({kind,item,n,mode,keep,id:++s.serial});return ok();}
 function orderRecipe(id,n=1,skill=100,risk=30,mode='fixed',target=0){const r=recipeById[id],room=r&&stationId[r.station];if(!s.owned||!active('lager')||!r||!staffed(room)||s.levels[room]<r.tier||skill<r.skill||!Number.isInteger(n)||n<1||!['fixed','depleted','target'].includes(mode))return rej('Rezept/Station/Fertigkeit/Lager oder Zahl unzulässig');const worker=people.find(p=>p.job===byId[room].job&&s.stationed.includes(p.id))?.id;const fail=Math.max(0,30-3*(skill-r.skill));if(fail>risk)return rej('Risikolimit');if(r.kind==='cook'&&mode!=='fixed')return rej('Kochen nur feste Versuchszahl');
 if(mode==='depleted')n=Math.min(n,...Object.entries(r.inputs).map(([k,v])=>Math.floor((s.stock[k]||0)/v)));if(mode==='target')n=Math.min(n,Math.max(0,target-(s.stock[r.product]||0)-s.jobs.filter(j=>j.recipe.product===r.product).reduce((a,j)=>a+j.remaining,0)));
 if(n<1||!enough(s.stock,mult(r.inputs,n)))return rej('Zutaten fehlen oder Ziel erreicht');merge(s.stock,mult(r.inputs,n),-1);s.jobs.push({id:++s.serial,recipe:r,room,worker,remaining:n,fail});note('Arbeitsauftrag: '+n+' × '+r.product);return ok();}
 function cancel(id){const i=s.jobs.findIndex(j=>j.id===id);if(i<0)return rej('Kein Auftrag');const j=s.jobs.splice(i,1)[0];merge(s.stock,mult(j.recipe.inputs,j.remaining));return ok();}
 function sow(c){const crop=crops[c];if(!s.owned||!crop||!s.unlocked.includes(c)||!staffed(crop.job)||s.plots.filter(p=>p.crop===c).length>=4)return rej('Pflanzung nicht möglich');const worker=people.find(p=>p.job===crop.job&&s.stationed.includes(p.id)).id;const stock=active('lager')?s.stock:(s.personalResults[worker]??={});const seed={[crop.seed]:1};if(!enough(stock,seed))return rej('Saatgut fehlt');merge(stock,seed,-1);record('Aussaat',mult(seed,-1));s.plots.push({crop:c,worker,left:crop.time,care:true,ripe:0});return ok();}
 function tick(n=1){if(!Number.isInteger(n)||n<1||n>10000)throw Error('Ungültige Spielzeit');for(let z=0;z<n;z++){
 s.time++;if(s.time%5===0)s.rareStock=3;
 for(const b of [...s.builds])if(--b.left<=0){s.levels[b.id]=b.level;s.builds.splice(s.builds.indexOf(b),1);note(byId[b.id].name+' fertig (Stufe '+b.level+').');}
 // Je Station ein Einzelversuch pro Tick, in Erteilungsreihenfolge.
 const busy=new Set();for(const j of [...s.jobs]){if(busy.has(j.room)||!staffed(j.room))continue;busy.add(j.room);if(!fits(1-count(j.recipe.inputs)))continue;
 j.remaining--;record('Verbrauch '+j.recipe.id,mult(j.recipe.inputs,-1));if(random()*100<j.fail){s.stats.failures++;note('Fehlschlag: '+j.recipe.product);}else{deposit({[j.recipe.product]:1},'Produktion '+j.recipe.id);s.stats[j.recipe.kind==='cook'?'cookSuccess':'craftSuccess']++;}if(!j.remaining)s.jobs.splice(s.jobs.indexOf(j),1);}
 for(const p of [...s.plots]){if(!p.care||!staffed(crops[p.crop].job))continue;if(p.left>0){p.left--;if(p.left===0)p.yield=2+Math.floor(random()*4);}if(p.left===0){const y=p.yield,items={[p.crop]:y};if(active('lager')?deposit(items,'Ernte'):(merge(s.personalResults[p.worker]??={},items),record('Ernte vor Lager',items),true)){s.stats.harvest+=y;s.plots.splice(s.plots.indexOf(p),1);}else{if(!p.ripe)note('Ernte pausiert: Zentrallager voll.');p.ripe++;if(p.ripe>=5){s.plots.splice(s.plots.indexOf(p),1);note('Überreife verwelkt: '+p.crop);}}}}
 // Eine ausführbare Handelsposition pro Tick; blockierte Positionen überspringen, bleiben bestehen.
 if(staffed('handel')&&active('lager'))for(const t of [...s.trade]){let need=t.n;if(t.mode==='target')need=t.kind==='buy'?Math.max(0,t.n-(s.stock[t.item]||0)):Math.max(0,(s.stock[t.item]||0)-t.n);
 if(t.kind==='sell')need=Math.min(need,Math.max(0,(s.stock[t.item]||0)-t.keep));
 if(need<=0){if(!s.skipBlocked)break;continue;}
 if(t.kind==='buy'){let q=Math.min(need,Math.floor(Math.min(s.gold,s.tradeBudget)/buyPrices[t.item]),capacity()-used());if(t.item==='Honigbiene')q=Math.min(q,s.rareStock);if(q<1){if(!s.skipBlocked)break;continue;}const cost=q*buyPrices[t.item];s.gold-=cost;s.stats.buy+=cost;if(t.item==='Honigbiene')s.rareStock-=q;deposit({[t.item]:q},'Einkauf');record('Einkauf Gold',{},-cost);if(t.mode==='fixed')t.n-=q;}
 else {const q=need,rev=q*sellPrices[t.item];merge(s.stock,{[t.item]:q},-1);s.gold+=rev;s.stats.sell+=rev;record('Verkauf',{[t.item]:-q},rev);if(t.mode==='fixed')t.n-=q;}
 if(t.mode==='fixed'&&t.n===0)s.trade.splice(s.trade.indexOf(t),1);break;}
 }return s;}
 function claimPersonal(worker,items){if(!s.personalResults[worker]||!Object.values(items).every(n=>Number.isInteger(n)&&n>=0)||!enough(s.personalResults[worker],items))return rej('Keine Arbeitsergebnisse');merge(s.personalResults[worker],items,-1);merge(s.personal,items);record('Spieler holt bei '+worker,items);return ok();}
 return {s,capacity,used,workers,active,staffed,unlockedRoom,housed,home,jobRoom,freeRoom,defeat,throne,recruit,station,moveGold,pickupGold,bankTransfer,transfer,upgrade,firstHarvest,discoverMerchant,personalBuy,personalSell,givePersonal,giveFarmerSeed,manualBeforeWarehouse,orderTrade,orderRecipe,cancel,sow,tick,claimPersonal};
}
function requireOK(r){if(!r.ok)throw Error(r.reason);}
function settle(a,prop,max=600){let n=0;while(a.s[prop].length&&n++<max)a.tick();if(a.s[prop].length)throw Error('Aufträge blockiert: '+prop);}
function unlock(a,id){if(!a.unlockedRoom(id))requireOK(a.freeRoom(id));}
function arrive(a,id){const p=people.find(p=>p.id===id);if(!a.s.recruited.includes(id))requireOK(a.recruit(id));unlock(a,a.home(id));unlock(a,p.job);if(!a.s.stationed.includes(id))requireOK(a.station(id));}
function buildBatch(a,ids){for(const id of ids){unlock(a,id);if(a.active(id))continue;requireOK(a.upgrade(id));if(a.s.builds.length>=1+a.workers('bau'))settle(a,'builds');}settle(a,'builds');}
function begin(a){const s=a.s;if(s.owned||s.recruited.length)throw Error('Grundaufbau benötigt frischen Teststand.');while(s.hostiles)requireOK(a.defeat());if(s.boss)requireOK(a.defeat(true));requireOK(a.throne());requireOK(a.moveGold(s.personalGold));
 // Frühphase: nur fünf Spezialisten, ihre passenden Räume und Unterkünfte.
 for(const id of ['G01','G02','G08','G09','G10'])arrive(a,id);
 buildBatch(a,['bau','holz','ofen','stein']);
 requireOK(a.givePersonal('G09',{Kupfer:2}));requireOK(a.manualBeforeWarehouse('H-E030'));
 requireOK(a.claimPersonal('G09',{Kupferbarren:1}));requireOK(a.givePersonal('G08',{Kupferbarren:1,Birke:2,Fichte:2}));
 requireOK(a.manualBeforeWarehouse('H-E001'));requireOK(a.manualBeforeWarehouse('H-E002'));requireOK(a.manualBeforeWarehouse('H-E149'));
 requireOK(a.givePersonal('G10',{Granit:2}));requireOK(a.manualBeforeWarehouse('H-E044'));
 s.phase='early';return s;}
function openWarehouse(a){const s=a.s;if(s.phase!=='early')throw Error('Zuerst Grundaufbau ohne Lager.');arrive(a,'G23');buildBatch(a,['lager']);s.phase='warehouse';return s;}
function transportAll(a){if(!a.active('lager'))return {ok:false,reason:'Lager fehlt'};
 // Testaktion repräsentiert einzelne Abholungen ins Spielerinventar und Einlagerung.
 for(const [worker,items] of Object.entries(a.s.personalResults))if(count(items))requireOK(a.claimPersonal(worker,{...items}));
 requireOK(a.transfer({...a.s.personal}));return {ok:true};}
function complete(a){const s=a.s;if(s.phase!=='warehouse')throw Error('Zuerst Lagergefährten aufnehmen und Lager errichten.');requireOK(transportAll(a));
 for(const id of ['G03','G11'])arrive(a,id);
 buildBatch(a,['handel','ton']);a.discoverMerchant();
 for(const [item,n] of Object.entries({Birke:20,Granit:20,Lehm:8,Kupfer:8}))requireOK(a.orderTrade('buy',item,n));settle(a,'trade');
 for(const [id,n] of [['H-E001',13],['H-E044',11],['H-E030',3],['H-E059',5]])requireOK(a.orderRecipe(id,n));settle(a,'jobs');
 requireOK(a.upgrade('lager'));settle(a,'builds');
 for(const item of ['Birke','Granit'])requireOK(a.orderTrade('buy',item,6));settle(a,'trade');
 // Erst jetzt nach und nach weitere Räume freikaufen und passende Gefährten aufnehmen.
 const later=['werk','farbe','alchemie','web','schmied','feld','garten','magpfl','küche','rat','seele','ruf','magie','talent','werte','training','truhe','bank'];
 for(const id of later){const f=byId[id];if(f.job){settle(a,'builds');for(const p of people.filter(p=>p.job===f.job))arrive(a,p.id);}buildBatch(a,[id]);}
 for(let i=0;i<10;i++)unlock(a,'quartier'+i);
 for(const c of Object.keys(crops))requireOK(a.firstHarvest(c));requireOK(a.transfer({...s.personal}));s.phase='built';return s;}
function buildAll(a){if(a.s.phase==='empty')begin(a);if(a.s.phase==='early')openWarehouse(a);if(a.s.phase==='warehouse')complete(a);if(a.s.phase!=='built')throw Error('Unbekannter Aufbauzustand');return a.s;}
function cycle(a,rounds=1){const reports=[];for(let i=0;i<rounds;i++){const start=a.s.gold,stats={...a.s.stats};
 for(const c of ['Zwiebel','Weizen']){requireOK(a.orderTrade('buy',crops[c].seed,4));}settle(a,'trade');
 for(const c of ['Zwiebel','Weizen'])for(let j=0;j<4;j++)requireOK(a.sow(c));settle(a,'plots');
 const n=Math.min(a.s.stock.Zwiebel||0,a.s.stock.Weizen||0);requireOK(a.orderRecipe('K-E115',n));settle(a,'jobs');
 requireOK(a.orderTrade('sell','Zwiebelbrot',a.s.stock.Zwiebelbrot));settle(a,'trade');
 // Zweiter Kreislauf: Rohware kaufen, verarbeiten, Endprodukt verkaufen.
 for(const item of ['Birke','Fichte','Kupfer'])requireOK(a.orderTrade('buy',item,4));settle(a,'trade');
 for(const id of ['H-E001','H-E002','H-E030'])requireOK(a.orderRecipe(id,2));settle(a,'jobs');
 requireOK(a.orderRecipe('H-E149',2));settle(a,'jobs');requireOK(a.orderTrade('sell','Birken-Reisekiste',2));settle(a,'trade');
 reports.push({runde:i+1,goldVorher:start,goldNachher:a.s.gold,netto:a.s.gold-start,ernte:a.s.stats.harvest-stats.harvest,mahlzeiten:a.s.stats.cookSuccess-stats.cookSuccess,handwerk:a.s.stats.craftSuccess-stats.craftSuccess});}
 return reports;}
function finish(a){
 const reports=[];const need=(cost)=>{let n=0;while(a.s.gold<cost&&n++<100)reports.push(...cycle(a,1));if(a.s.gold<cost)throw Error('Ausbaufinanzierung blockiert');};
 for(const f of stations.filter(x=>x.tiered)){while(a.s.levels[f.id]<3){const l=a.s.levels[f.id];if(!l)throw Error('Zuerst Burg aufbauen');const cost=f.gold*(l+1);
 // Bauprodukte vollständig nachbestellen; Reserve für die nächste Wirtschaftsrunde.
 need(cost+100+24*l);
 for(const item of ['Birke','Granit'])requireOK(a.orderTrade('buy',item,4*l));settle(a,'trade');
 requireOK(a.orderRecipe('H-E001',2*l));requireOK(a.orderRecipe('H-E044',2*l));settle(a,'jobs');
 requireOK(a.upgrade(f.id));settle(a,'builds');
 }}
 return reports;
}
return {people,stations,recipes,crops,layout,create,buildAll,begin,openWarehouse,transportAll,complete,cycle,finish,byId,recipeById,stationId,settle,buyPrices,sellPrices,roomCosts,roomDeps,START_GOLD};
});
