/* v206: teacher OFFER placeholders, explicit threshold dependencies.
   Candidate location before milestone, not final NPC identity or EP curve. */
const LP206=(()=>{
 const levels=Object.freeze([10,20,30,40,50,60,70,80,90,100]);
 const movement=Object.freeze(['Rennen','Schwimmen','Klettern','Tauchen','Ausweichen']);
 function knownSkills(catalog){return [...new Set([...catalog.filter(a=>a.kind!=='Baum').map(a=>a.skill),'Handwerk','Kochen',...movement,'Schwertkampf','Schildblocken'])].sort((a,b)=>a.localeCompare(b,'de'));}
 function plan(g,catalog,seed){
  const skills=knownSkills(catalog),stages=new Map(),settlements=g.regions.filter(r=>r.settlement&&r.settlement.population>0),offers=[],errors=[];
  const rng=(value)=>{let x=(value^seed)>>>0;x=Math.imul(x^x>>>16,0x45d9f3b);x=Math.imul(x^x>>>16,0x45d9f3b);return ((x^x>>>16)>>>0)/4294967296;};
  for(let t=1;t<=10;t++)stages.set(t,WB205.flood(g,g.start,new Set(g.blockers.filter(b=>!b.valid||b.tier>t).map(b=>b.cell))).seen);
  // Real reachable dry cell inside a planned settlement. No invented named NPC.
  const spots=settlements.map(r=>{
   const p=r.settlement,x=p.x+p.w/2,y=p.y+p.h/2,targets=[];
   for(let yy=Math.max(0,Math.ceil(p.y*g.h/g.H-.5));yy<Math.min(g.h,Math.ceil((p.y+p.h)*g.h/g.H-.5));yy++)for(let xx=Math.max(0,Math.ceil(p.x*g.w/g.W-.5));xx<Math.min(g.w,Math.ceil((p.x+p.w)*g.w/g.W-.5));xx++){const i=yy*g.w+xx;if(!g.pass[i])continue;const pt=WB205.point(g,i);targets.push({i,d:Math.hypot(pt.x-x,pt.y-y)});}
   targets.sort((a,b)=>a.d-b.d||a.i-b.i);const times=levels.map((_,idx)=>targets.find(a=>stages.get(idx+1)[a.i])?.i??-1);
   return {r,p,times,band:RA205.band(r),used:0};
  });
  for(let i=0;i<skills.length;i++){const skill=skills[i];for(let j=0;j<levels.length;j++){const threshold=levels[j],stage=j+1,valid=spots.filter(p=>p.times[j]>=0),rank=p=>Math.abs(p.band-stage)*10+p.used*.45+rng(i*100000+j*1000+p.r.id);
   valid.sort((a,b)=>rank(a)-rank(b)||a.r.id-b.r.id);const s=valid[0];if(!s){errors.push(skill+' · L'+threshold+': kein erreichbarer Siedlungsstandort');continue;}s.used++;const cell=s.times[j];offers.push({id:'LE-'+String(i+1).padStart(2,'0')+'-'+threshold,skill,threshold,stage,settlement:s.p.id,settlementName:s.p.name,region:s.r.id,cell,...WB205.point(g,cell),reachable:true,placeholder:true,prior:j?threshold-10:null});}}
  return {skills,levels:[...levels],offers,errors,expected:skills.length*levels.length,settlements:spots.length,limitations:'Lehrangebot am erreichbaren Siedlungsstandort; NPC-Zuordnung, Lehrkosten, EP-Kurve und technische Grenzsemantik nicht festgelegt. Kein automatischer Levelaufstieg.'};
 }
 return {plan,knownSkills,levels};
})();
if(typeof module!=='undefined')module.exports=LP206;
