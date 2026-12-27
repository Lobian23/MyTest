/* v205.23 – five independent book temples, start and sanctuary, toroidal edge adjacency. */
const SP205=(()=>{
 const temples=Object.freeze([
  Object.freeze({book:'Entdeckerbuch',name:'Entdeckertempel',color:'#378cff',seal:'Siegel der Erkenntnis'}),
  Object.freeze({book:'Monsterbuch',name:'Monstertempel',color:'#ed4545',seal:'Siegel der Tapferkeit'}),
  Object.freeze({book:'Handwerksbuch',name:'Handwerkstempel',color:'#f59432',seal:'Siegel der Schöpfung'}),
  Object.freeze({book:'Kochbuch',name:'Kochtempel',color:'#ebcb43',seal:'Siegel der Lebenskraft'}),
  Object.freeze({book:'Gefährtenbuch',name:'Gefährtentempel',color:'#39c96b',seal:'Siegel der Verbundenheit'})
 ]);
 const templeCount=temples.length,bookSiteCount=templeCount+1,siteCount=bookSiteCount+1;
 const shrineName='Uraltes Heiligtum';
 function assign(plan){
  if(plan.status!=='ok'||plan.temples.length!==templeCount)return 0;
  for(let i=0;i<templeCount;i++){const a=plan.temples[i];a.r.bookSite={...temples[i],x:a.temple.x,y:a.temple.y,size:30,dungeon:false};}
  const a=plan.shrine;a.r.bookSite={x:a.shrine.x,y:a.shrine.y,name:shrineName,color:'#e5e5e5',size:50,dungeon:true,requiredSeals:temples.map(t=>t.seal)};
  return bookSiteCount;
 }
 function graph(regions,W,H){
  const n=regions.length,neighbors=Array.from({length:n},()=>[]);
  const touch=(a,b)=>{for(const dx of [-W,0,W])for(const dy of [-H,0,H]){const x=b.x+dx,y=b.y+dy;if(((a.x+a.w===x||x+b.w===a.x)&&Math.min(a.y+a.h,y+b.h)>Math.max(a.y,y))||((a.y+a.h===y||y+b.h===a.y)&&Math.min(a.x+a.w,x+b.w)>Math.max(a.x,x)))return true;}return false;};
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(touch(regions[i],regions[j])){neighbors[i].push(j);neighbors[j].push(i);}
  const blocked=neighbors.map((_,i)=>{const seen=new Set([i]);let frontier=[i];for(let step=0;step<4;step++){const next=[];for(const k of frontier)for(const j of neighbors[k])if(!seen.has(j)){seen.add(j);next.push(j);}frontier=next;}return seen;});
  return {neighbors,blocked,index:new Map(regions.map((r,i)=>[r.id,i]))};
 }
 function candidates(regions,W,H,w,h,biome,network,rand){
  // Prefix sum of cells outside the actual connected dry-land movement component.
  const stride=w+1,p=new Int32Array(stride*(h+1));
  for(let y=0;y<h;y++){let row=0;for(let x=0;x<w;x++){row+=Number(network.largest<0||network.label[y*w+x]!==network.largest);p[(y+1)*stride+x+1]=p[y*stride+x+1]+row;}}
  const fits=(r,x,y,d)=>{if(x-d<r.x||y-d<r.y||x+d>r.x+r.w||y+d>r.y+r.h)return false;
   const a=Math.floor((x-d)*w/W),b=Math.floor((y-d)*h/H),c=Math.ceil((x+d)*w/W),e=Math.ceil((y+d)*h/H);
   return a>=0&&b>=0&&c<=w&&e<=h&&p[e*stride+c]-p[b*stride+c]-p[e*stride+a]+p[b*stride+a]===0;
  };
  return regions.map((r,i)=>{let start=null,temple=null,shrine=null;
   for(let y=Math.max(0,Math.ceil(r.y*h/H-.5));y<Math.min(h,Math.ceil((r.y+r.h)*h/H-.5));y++)for(let x=Math.max(0,Math.ceil(r.x*w/W-.5));x<Math.min(w,Math.ceil((r.x+r.w)*w/W-.5));x++){
    const px=(x+.5)*W/w,py=(y+.5)*H/h;if(network.label[y*w+x]!==network.largest||!fits(r,px,py,10))continue;
    const distance=Math.hypot(px-r.x-r.w/2,py-r.y-r.h/2);if(!start||distance<start.score)start={x:px,y:py,score:distance};
    if(!fits(r,px,py,15))continue;
    const score=([5,6,7,9,13].includes(biome[y*w+x])?1:0)+rand();
    if(!temple||score>temple.score)temple={x:px,y:py,score};
    if(fits(r,px,py,25)&&(!shrine||score>shrine.score))shrine={x:px,y:py,score};
   }
   return {i,r,start,temple,shrine,order:rand()};
  });
 }
 // Exact bounded clique search on compatibility graph. Greedy coloring bounds clique size;
 // no relaxation, no random retries, and budget exhaustion is distinct from impossibility.
 function plan(candidates,blocked,startOrder,budget=1500000){
  let nodes=0,limited=false,startsTried=0;
  const compatible=(a,b)=>!blocked[a.i].has(b.i);
  const temples=candidates.filter(a=>a.temple).sort((a,b)=>a.order-b.order||a.i-b.i);
  const shrines=candidates.filter(a=>a.shrine).sort((a,b)=>a.order-b.order||a.i-b.i);
  function colorSort(pool){
   const order=[],bounds=[];let remaining=pool.slice(),color=0;
   while(remaining.length){color++;const layer=[],next=[];for(const a of remaining){if(layer.some(b=>compatible(a,b)))next.push(a);else{layer.push(a);order.push(a);bounds.push(color);}}remaining=next;}
   return {order,bounds};
  }
  function search(pool,need){
   if(!need)return [];
   if(pool.length<need)return null;
   if(++nodes>budget){limited=true;return null;}
   const {order,bounds}=colorSort(pool);
   for(let k=order.length-1;k>=0;k--){if(bounds[k]<need)return null;
    const a=order[k];if(need===1)return [a];
    const next=order.slice(0,k).filter(b=>compatible(a,b));
    if(next.length<need-1)continue;
    const rest=search(next,need-1);if(rest)return [a,...rest];if(limited)return null;
   }return null;
  }
  for(const s of startOrder){if(!s.start)continue;startsTried++;
   const available=temples.filter(a=>compatible(s,a));if(available.length<templeCount)continue;
   if(colorSort(available).bounds.at(-1)<templeCount)continue;
   for(const h of shrines){if(!compatible(s,h))continue;
    const rest=search(available.filter(a=>compatible(h,a)),templeCount);
    if(rest)return {start:s,shrine:h,temples:rest,nodes,startsTried,status:'ok'};
    if(limited)return {nodes,startsTried,status:'limit'};
   }
  }
  return {nodes,startsTried,status:'impossible'};
 }
 function validate(regions,W,H,g){
  const starts=regions.filter(r=>r.startStone),books=regions.filter(r=>r.bookSite),sites=[...starts.map(r=>({r,p:r.startStone,size:20})),...books.map(r=>({r,p:r.bookSite,size:r.bookSite.dungeon?50:30}))],errors=[];
  if(starts.length!==1||books.length!==bookSiteCount||books.filter(r=>r.bookSite.dungeon).length!==1||new Set(books.map(r=>r.bookSite.name)).size!==bookSiteCount||new Set(sites.map(a=>a.r.id)).size!==siteCount)errors.push('nicht alle '+siteCount+' verschiedenen Pflichtorte');
  for(const t of temples){const x=books.find(r=>r.bookSite.name===t.name)?.bookSite;if(!x||x.book!==t.book||x.seal!==t.seal||x.color!==t.color||x.dungeon||x.size!==30)errors.push('Tempel fehlt/ungültig: '+t.name);}
  const shrine=books.find(r=>r.bookSite.name===shrineName)?.bookSite;if(!shrine||!shrine.dungeon||shrine.size!==50||JSON.stringify(shrine.requiredSeals)!==JSON.stringify(temples.map(t=>t.seal)))errors.push('Heiligtum fehlt/ungültig: fünf Siegel nötig');
  if(starts[0]?.monsterRange!=='1')errors.push('kein Level-1-Start');
  const G=graph(regions,W,H),land=g.access.land;
  let minDistance=Infinity;
  for(let i=0;i<sites.length;i++){
   const {r,p,size}=sites[i],d=size/2,expected=G.index.get(r.id);
   if(p.x-d<r.x||p.y-d<r.y||p.x+d>r.x+r.w||p.y+d>r.y+r.h)errors.push('Regionsgrenze '+r.id);
   let dry=true;for(let y=Math.floor((p.y-d)*g.h/H);y<Math.ceil((p.y+d)*g.h/H);y++)for(let x=Math.floor((p.x-d)*g.w/W);x<Math.ceil((p.x+d)*g.w/W);x++)if(x<0||y<0||x>=g.w||y>=g.h||!land[y*g.w+x])dry=false;
   if(!dry)errors.push('Landzugang/Fläche '+r.id);
   const dist=new Int32Array(regions.length).fill(-1),q=[expected];dist[expected]=0;
   for(let k=0;k<q.length;k++)for(const j of G.neighbors[q[k]])if(dist[j]<0){dist[j]=dist[q[k]]+1;q.push(j);}
   for(let j=i+1;j<sites.length;j++){const v=dist[G.index.get(sites[j].r.id)];minDistance=Math.min(minDistance,v);if(v<5)errors.push('Regionsabstand '+r.id+'/'+sites[j].r.id);}
  }
  return {ok:errors.length===0,errors,minDistance:Number.isFinite(minDistance)?minDistance:null,siteCount:sites.length};
 }
 return {graph,candidates,plan,validate,assign,temples,templeCount,bookSiteCount,siteCount};
})();
if(typeof module!=='undefined')module.exports=SP205;
