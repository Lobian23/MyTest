/* v206: monotone logical dependency validation. This is a feasibility abstraction,
   not inventory/EP/combat simulation. Unknown catalog or unverified action never passes. */
const PV206=(()=>{
 const books=Object.freeze(['Kochbuch','Handwerksbuch','Monsterbuch','Entdeckerbuch','Gefährtenbuch']);
 // Actions grant flags only when explicitly verified and when one alternative has all prerequisites.
 function solve({initial=[],actions=[]},forbidden=[]){
  const flags=new Set(initial),blocked=new Set(forbidden),trace=[],ids=new Set(),pending=[];
  for(const a of actions){
   if(!a.id||ids.has(a.id)||!Array.isArray(a.grants)||!a.grants.length)throw Error('Invalid/duplicate action '+a.id);ids.add(a.id);pending.push(a);
  }
  for(const f of blocked)flags.delete(f);
  let progress=true;
  while(progress){progress=false;
   for(let i=pending.length-1;i>=0;i--){const a=pending[i],options=a.requiresAny??[a.requires??[]];if(a.verified!==true||a.grants.some(f=>blocked.has(f))||!options.some(xs=>xs.every(f=>flags.has(f))))continue;
    let newFlags=a.grants.filter(f=>!flags.has(f));for(const f of newFlags)flags.add(f);pending.splice(i,1);if(newFlags.length){trace.push({action:a.id,grants:newFlags});progress=true;}
   }
  }
  const diagnostics=pending.map(a=>({id:a.id,status:a.verified!==true?'unverified':a.grants.some(f=>blocked.has(f))?'forbidden':'blocked',missingAny:(a.requiresAny??[a.requires??[]]).map(xs=>xs.filter(f=>!flags.has(f)))}));
  return {flags,trace,diagnostics};
 }
 function assess(model,{bookRequirements,temples,shrine,finalVerified=false}){
  const seal=b=>'seal:'+b,target=b=>'complete:'+b,actions=[...model.actions];
  const known={};for(const b of books){const requirements=bookRequirements?.[b];known[b]=Array.isArray(requirements)&&requirements.length>0;
   if(known[b])actions.push({id:'complete:'+b,verified:true,requires:requirements,grants:[target(b)]});
   actions.push({id:'temple:'+b,verified:temples?.[b]?.verified===true,requires:[target(b),...temples?.[b]?.requires??[]],grants:[seal(b)]});
  }
  actions.push({id:'activate-shrine',verified:shrine?.verified===true,requires:[...books.map(seal),...shrine?.requires??[]],grants:['shrine:active']});
  actions.push({id:'optional-finale',verified:finalVerified===true,requires:['shrine:active'],grants:['finale:complete']});
  const all={initial:model.initial,actions},independent=books.map(b=>{
   const r=solve(all,books.filter(x=>x!==b).map(seal).concat('shrine:active','finale:complete'));
   const requirements=bookRequirements?.[b]??[];const missing=requirements.filter(f=>!r.flags.has(f));
   return {book:b,catalogKnown:known[b],complete:known[b]&&r.flags.has(seal(b)),missing,templeReachable:temples?.[b]?.reachable===true||temples?.[b]?.verified===true,sealGranted:r.flags.has(seal(b)),reason:!known[b]?'Katalog/Abschlussbedingungen noch nicht vollständig':missing.length?'Voraussetzungen fehlen oder sind nicht verifiziert':!r.flags.has(seal(b))?'Tempel/Zeremonie nicht verifiziert':null};
  });
  const result=solve(all);return {independent,allIndependent:independent.every(x=>x.complete),finale:independent.every(x=>x.complete)&&result.flags.has('finale:complete'),shrineActivated:result.flags.has('shrine:active'),jointSeals:books.filter(b=>result.flags.has(seal(b))),diagnostics:result.diagnostics};
 }
 return {books,solve,assess};
})();
if(typeof module!=='undefined')module.exports=PV206;
