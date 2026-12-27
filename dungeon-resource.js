/* v205.21: independent resource-dungeon entrance and a minimal logical interior.
   This graph is a prototype, not a Unity room/collision/combat model. */
const DR205=(()=>{
 function footprint(g,r,c,occupied,size=10){
  const p={x:c.px-size/2,y:c.py-size/2,w:size,h:size};
  if(p.x<r.x||p.y<r.y||p.x+p.w>r.x+r.w||p.y+p.h>r.y+r.h)return null;
  if(occupied.some(q=>p.x<q.x+q.w&&p.x+p.w>q.x&&p.y<q.y+q.h&&p.y+p.h>q.y))return null;
  for(let y=Math.floor(p.y*g.h/g.H);y<Math.ceil((p.y+p.h)*g.h/g.H);y++)
   for(let x=Math.floor(p.x*g.w/g.W);x<Math.ceil((p.x+p.w)*g.w/g.W);x++)
    if(!g.access.land[y*g.w+x])return null;
  return p;
 }
 function plan(g,wild,pools,pois,rand){
  // Resource profile must actually be compatible with the surveyed region.
  // Limit this prototype to dry-land materials; no invented underwater chamber.
  const options=wild.filter(a=>a.tier>=3&&a.kind!=='Fisch'&&a.kind!=='Baum'&&!a.habitat.includes('unter Wasser')&&pools.get(a.name)?.length);
  const rotate=(arr)=>{const start=Math.floor(rand()*arr.length);return [...arr.slice(start),...arr.slice(0,start)];};
  for(const a of rotate(options)){
   for(const e of rotate(pools.get(a.name))){
    const r=e.r;if(r.startStone||r.bookSite||r.settlement||RA205.band(r)!==a.tier)continue;
    const occupied=pois.filter(p=>p.region===r.id);
    // Seed chooses starting index; deterministic traversal if early candidates fail.
    const offset=Math.floor(rand()*e.sites.length);
    for(let n=0;n<e.sites.length;n++){
     const c=e.sites[(offset+n)%e.sites.length];
     if(c.water||c.accessMode!=='Land')continue;
     const p=footprint(g,r,c,occupied);if(!p)continue;
     // Keep every other already viable species available before reserving this entrance.
     const lost=wild.some(other=>other.name!==a.name&&pools.get(other.name)?.length&&!pools.get(other.name).some(q=>q.r.id!==r.id||q.sites.some(t=>t.px<p.x||t.px>=p.x+p.w||t.py<p.y||t.py>=p.y+p.h)));
     if(lost)continue;
     return {...p,id:'RD-001',name:'Ressourcendungeon',type:'Ressourcendungeon (Prototyp)',region:r.id,
      dungeon:true,resource:a.name,tier:a.tier,skill:a.skill,time:a.time,entranceCell:c.i,
      graph:{start:'entrance',nodes:[{id:'entrance'},{id:'stock',resource:a.name}],edges:[{from:'entrance',to:'stock',requirements:[]}]},
      requiresSeals:0,optionalFinale:false};
    }
   }
  }
  return null;
 }
 function canCollect(site,group){
  if(!site||!group||site.id!==group.dungeonId||!site.dungeon||site.optionalFinale||site.requiresSeals!==0||
   site.resource!==group.name||site.tier!==group.tier||site.entranceCell!==group.accessCell)return false;
  const graph=site.graph;if(!graph||!Array.isArray(graph.nodes)||!Array.isArray(graph.edges))return false;
  const nodes=new Map(graph.nodes.map(n=>[n.id,n]));if(!nodes.has(graph.start))return false;
  const queue=[graph.start],seen=new Set(queue);
  for(let i=0;i<queue.length;i++){
   const k=queue[i];if(nodes.get(k)?.resource===group.name)return true;
   for(const e of graph.edges)if(e.from===k&&Array.isArray(e.requirements)&&!e.requirements.length&&nodes.has(e.to)&&!seen.has(e.to)){seen.add(e.to);queue.push(e.to);}
  }
  return false;
 }
 return {plan,footprint,canCollect};
})();
