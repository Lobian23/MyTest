/* Prototype contract for #21/#77/#78. Real catalogs and station thresholds are not
 * invented here. Input source IDs refer to authoritative data, not player-made recipes.
 * No global economy simulation. Replay a single personal attempt using finite stock. */
const RV206=(()=>{
 const books=['Handwerksbuch','Kochbuch'];
 const qty=n=>Number.isSafeInteger(n)&&n>0;
 const tier=n=>Number.isInteger(n)&&n>=1&&n<=10;
 const minCraft=t=>t===1?1:(t-1)*10;
 const difficulty=(level,min)=>{
  if(!Number.isInteger(level)||level<1||level>100||!Number.isInteger(min)||min<1||min>100)throw Error('Ungültiges Fertigkeits-/Rezeptlevel');
  const delta=level-min;if(delta<0)return {allowed:false,delta};
  return {allowed:true,delta,color:delta<5?'orange':delta<10?'gelb':'gruen',failure:Math.max(0,30-3*delta),xp:delta<5?100:delta<10?50:10};
 };
 function audit({resources,materials=[],recipes=[],targets={Handwerksbuch:200,Kochbuch:200}}){
  const issues=[],m=new Map(),ids=new Set(),counts=Object.fromEntries(books.map(b=>[b,0])),covered=new Set();
  for(const x of [...resources,...materials]){
   if(!x.id||m.has(x.id)||!tier(x.tier)){issues.push('Ungültiges/mehrfaches Material: '+x.id);continue;}m.set(x.id,x);
  }
  const main=new Set(resources.map(x=>x.id));
  for(const r of recipes){
   if(!r.id||ids.has(r.id)){issues.push('Ungültige/mehrfache Rezept-ID: '+r.id);continue;}
   ids.add(r.id);if(!books.includes(r.book)){issues.push('Unbekanntes Buch: '+r.id);continue;}
   counts[r.book]++;
   if(r.catalogVerified!==true)issues.push('Nicht bestätigter Katalogeintrag: '+r.id);
   if(!Array.isArray(r.ingredients)||!r.ingredients.length){issues.push('Keine Zutaten: '+r.id);continue;}
   const ing=new Set();let materialsOK=true;let max=1;
   for(const i of r.ingredients){
    if(ing.has(i.id)||!m.has(i.id)||!qty(i.qty)){issues.push('Ungültige Zutat/Menge: '+r.id+' / '+i.id);materialsOK=false;continue;}
    ing.add(i.id);max=Math.max(max,m.get(i.id).tier);
    if(main.has(i.id)&&r.catalogVerified===true)covered.add(i.id);
   }
   if(!r.output||!m.has(r.output.id)||!qty(r.output.qty)||(r.book==='Kochbuch'&&r.output.qty!==1))issues.push('Ungültige Ausgabe: '+r.id);
   if(!r.station?.type||!Number.isInteger(r.station?.tier)||r.station.tier<1||r.station.tier>3)issues.push('Stationsanforderung fehlt: '+r.id);
   if(!r.learningSource)issues.push('Lernquelle fehlt: '+r.id);
   if(!Number.isInteger(r.minLevel)||r.minLevel<1||r.minLevel>100||(r.book==='Handwerksbuch'&&materialsOK&&r.minLevel!==minCraft(max)))issues.push('Ungültiges Rezept-Mindestlevel: '+r.id);
  }
  const missingResources=resources.filter(x=>!covered.has(x.id)).map(x=>x.id);
  const inactiveResources=resources.filter(x=>x.active===false).map(x=>x.id);
  const countsOK=books.every(b=>counts[b]===targets[b]);
  return {counts,targets,covered:covered.size,totalResources:main.size,missingResources,inactiveResources,issues,countsOK,complete:countsOK&&!issues.length&&!missingResources.length};
 }
 // Replay an explicit attempt, not a promise of recipe access or random success.
 // Inventory carries stock regardless of legal acquisition source.
 // Caller must explicitly verify station access, recipe learning and legal stock.
 function attempt(state,r,{actor='player',station,roll,abort=false,sourceVerified=false}={}){
  const stock=new Map(Object.entries(state.stock??{})),checks=new Set(state.checks??[]),before=()=>({stock:Object.fromEntries(stock),checks:[...checks],xp:0});
  const reject=reason=>({status:'blocked',reason,...before()});
  if(r.catalogVerified!==true||sourceVerified!==true)return reject('Katalog oder Beschaffung nicht verifiziert');
  if(!['player','companion'].includes(actor))return reject('Unbekannter Hersteller');
  if(actor==='player'&&!(state.known??[]).includes(r.id))return reject('Rezeptwissen fehlt');
  if(!r.station?.type||!Number.isInteger(r.station.tier)||r.station.tier<1||r.station.tier>3||station?.verified!==true||station.type!==r.station.type||station.tier<r.station.tier)return reject('Passende zugängliche Station fehlt');
  if(!Number.isInteger(station.tier)||station.tier<1||station.tier>3)return reject('Stationsstufe ungültig');
  const d=difficulty(state.level,r.minLevel);if(!d.allowed)return reject('Fertigkeitslevel zu niedrig');
  if(!books.includes(r.book)||!Array.isArray(r.ingredients)||!r.ingredients.length||!r.output?.id||!qty(r.output.qty)||r.book==='Kochbuch'&&r.output.qty!==1||[...stock.values()].some(n=>!Number.isSafeInteger(n)||n<0))return reject('Ungültige Rezeptdaten');
  const ing=new Set();for(const i of r.ingredients){if(ing.has(i.id)||!qty(i.qty)||!Number.isSafeInteger(stock.get(i.id))||stock.get(i.id)<i.qty)return reject('Ungültige oder fehlende Zutaten: '+i.id);ing.add(i.id);}
  if(abort)return {status:'aborted',...before()};
  if(!Number.isFinite(roll)||roll<0||roll>=100)return reject('Expliziter Zufallswert fehlt');
  for(const i of r.ingredients)stock.set(i.id,stock.get(i.id)-i.qty);
  if(roll<d.failure)return {status:'failed',failureProbability:d.failure,...before()};
  stock.set(r.output.id,(stock.get(r.output.id)??0)+r.output.qty);
  if(actor==='player')checks.add(r.id);
  return {...before(),status:'success',failureProbability:d.failure,xp:d.xp,firstOwnSuccess:actor==='player'&&!(state.checks??[]).includes(r.id)};
 }
 return {books,minCraft,difficulty,audit,attempt};
})();
if(typeof module!=='undefined')module.exports=RV206;
