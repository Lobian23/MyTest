/* v205.22: targeted natural first harvests, separate from ordinary wild density.
   Biome suitability below is a temporary raster profile, not a final plant catalogue. */
const CF205=(()=>{
 const biomeNames=['Meer','See','Schnee/Eis','Tundra','Taiga','Wald','Wiese','Steppe','Wüste','Tropenwald','Sumpf','Gebirge','Vulkan','Kahlland','Arktis','Oase'];
 const profiles={
  Frostbeere:[3,4], Reis:[6,9,10,15], Kristallreis:[6,9,10,15], Zuckerrohr:[6,9,10,15], Nebelgurke:[5,6,9,10,15],
  Glutpaprika:[6,7,9,15], Sonnenweizen:[6,7,9,15], Baumwolle:[6,7,9,15],
  Lebensapfel:[4,5,9], Weinrebe:[5,6,7,9,15], Traumtraube:[5,6,7,9,15], Schattenbohne:[4,5,9,10],
  Erdbeere:[4,5,6], Mondmelone:[5,6,7,9,15], Seelenpfeffer:[5,6,7,9,15],
  Flachs:[4,5,6,7], Sternenflachs:[4,5,6,7], Manakohl:[5,6,7,9],
 };
 const wet=new Set(['Reis','Kristallreis','Zuckerrohr','Nebelgurke']);
 function fits(g,a,c){
  if(!g.access.land[c.i]||g.water[c.i])return false;
  const b=g.biome[c.i],biomes=profiles[a.name]||[4,5,6,7,9,15];
  if(!biomes.includes(b))return false;
  return !wet.has(a.name)||b===10||b===15||!!g.access.freshShore[c.i]||[0,1,2,3].some(k=>g.river[WB205.neighbor(g,c.i,k)]);
 }
 // Same material band tolerance as the currently approved resource prototype.
 const bandOK=(tier,band)=>band>0&&Math.abs(tier-band)<=1;
 function boxesFor(r,pois){
  return [...pois.filter(p=>p.region===r.id),...(r.settlement?[r.settlement]:[]),...(r.resourceDungeon?[r.resourceDungeon]:[]),...[r.startStone,r.bookSite].filter(Boolean).map(p=>({x:p.x-(p.size||20)/2,y:p.y-(p.size||20)/2,w:p.size||20,h:p.size||20}))];
 }
 const inside=(boxes,x,y)=>boxes.some(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h);
 const occupiedAt=(r,pois,x,y)=>inside(boxesFor(r,pois),x,y);
 function plan(g,crops,regionCells,pois,stock,rand){
  const occupied=new Set(stock.flatMap(a=>[a.stockCell,a.dungeon?a.accessCell:undefined]).filter(Number.isInteger)),candidates=new Map(crops.map(a=>[a.name,[]]));
  for(const r of g.regions){
   const b=RA205.band(r),eligible=crops.filter(a=>bandOK(a.tier,b));if(!eligible.length)continue;const boxes=boxesFor(r,pois);
   for(const c of regionCells.get(r.id)||[]){
    if(occupied.has(c.i)||!g.access.land[c.i]||inside(boxes,c.px,c.py))continue;
    for(const a of eligible)if(fits(g,a,c))candidates.get(a.name).push({r,c,rank:b===a.tier?0:b<a.tier?1:2,roll:rand()});
   }
  }
  // Prefer own tier, then earlier tier; use deterministic matching if a scarce site conflicts.
  for(const p of candidates.values())p.sort((a,b)=>a.rank-b.rank||a.roll-b.roll||a.c.i-b.c.i);
  const owners=new Map(),assign=new Map();
  function match(name,seen){
   for(const e of candidates.get(name)){
    const i=e.c.i;if(seen.has(i))continue;seen.add(i);
    const old=owners.get(i);if(old!==undefined&&!match(old,seen))continue;
    owners.set(i,name);assign.set(name,e);return true;
   }
   return false;
  }
  for(const a of [...crops].sort((a,b)=>candidates.get(a.name).length-candidates.get(b.name).length||a.tier-b.tier||a.name.localeCompare(b.name,'de')))match(a.name,new Set());
  const groups=[],missing=[];
  for(const a of crops){
   const e=assign.get(a.name);if(!e){missing.push(a.name);continue;}
   const {r,c}=e;groups.push({name:a.name,skill:a.skill,tier:a.tier,x:c.px,y:c.py,region:r.id,count:1,time:a.time,stockCell:c.i,accessCell:c.i,accessMode:'Land',cropFirst:true,habitatRaster:biomeNames[g.biome[c.i]],unlock:['Anbau','Saatgutkauf']});
  }
  return {groups,missing};
 }
 function unlock(unlocked,g,hit,personal){
  if(!personal||!g?.cropFirst||g.count!==1||g.dungeon||g.stockCell!==hit||g.accessCell!==hit)return false;
  unlocked.add(g.name);return true;
 }
 return {fits,bandOK,occupiedAt,plan,unlock};
})();
