/* v205.19: constructive joint habitat/level planning. No synthetic resource locations. */
const HP205=(()=>{
 const band=range=>range==='1'?1:Math.min(10,Math.floor(Number(range.split('–')[0])/10)+1);
 // Same fixed range multiset, existing start immutable, no range outside catalogue.
 // Minimise change to the original seed-based geography; only accept swaps which add net coverage.
 function planBands(regions,profiles,species){
  const rs=regions.filter(r=>r.monsterRange),original=rs.map(r=>r.monsterRange),ranges=original.slice(),levels=ranges.map(band),p=rs.map(r=>profiles.get(r.id)||[]),fixed=rs.map(r=>!!r.startStone||r.monsterRange==='1'),counts=new Int32Array(species.length);
  const ok=(j,b)=>Math.abs(species[j].tier-b)<=1;
  for(let i=0;i<rs.length;i++)for(const j of p[i])if(ok(j,levels[i]))counts[j]++;
  const before=Array.from(counts).filter(n=>n>0).length,changes=[];
  for(let step=0;step<species.length;step++){
   const missing=Array.from(counts.keys()).filter(j=>counts[j]===0);if(!missing.length)break;
   const targets=new Set();for(let i=0;i<rs.length;i++)if(!fixed[i]&&p[i].some(j=>counts[j]===0))targets.add(i);
   let best=null;const deltas=new Int16Array(species.length);
   for(const i of targets)for(let k=0;k<rs.length;k++){
    if(i===k||fixed[k]||levels[i]===levels[k]||!p[i].some(j=>counts[j]===0&&ok(j,levels[k])))continue;
    deltas.fill(0);for(const j of p[i])deltas[j]+=Number(ok(j,levels[k]))-Number(ok(j,levels[i]));
    for(const j of p[k])deltas[j]+=Number(ok(j,levels[i]))-Number(ok(j,levels[k]));
    let gain=0;for(let j=0;j<species.length;j++)gain+=Number(counts[j]+deltas[j]>0)-Number(counts[j]>0);
    if(gain<=0)continue;
    const cost=Math.abs(band(original[i])-levels[k])+Math.abs(band(original[k])-levels[i])-Math.abs(band(original[i])-levels[i])-Math.abs(band(original[k])-levels[k]);
    const shift=Math.abs(levels[i]-levels[k]),candidate={i,k,gain,cost,shift};
    if(!best||gain>best.gain||gain===best.gain&&(cost<best.cost||cost===best.cost&&(shift<best.shift||shift===best.shift&&(rs[i].id<rs[best.i].id||rs[i].id===rs[best.i].id&&rs[k].id<rs[best.k].id))))best=candidate;
   }
   if(!best)break;
   const {i,k}=best;for(const j of p[i])counts[j]+=Number(ok(j,levels[k]))-Number(ok(j,levels[i]));for(const j of p[k])counts[j]+=Number(ok(j,levels[i]))-Number(ok(j,levels[k]));
   [ranges[i],ranges[k]]=[ranges[k],ranges[i]];[levels[i],levels[k]]=[levels[k],levels[i]];
   changes.push({first:rs[i].id,second:rs[k].id,added:best.gain});
  }
  for(let i=0;i<rs.length;i++)rs[i].monsterRange=ranges[i];
  return {before,after:Array.from(counts).filter(n=>n>0).length,missing:species.filter((a,j)=>!counts[j]).map(a=>a.name),changes,changedRegions:rs.filter((r,i)=>ranges[i]!==original[i]).map((r)=>r.id)};
 }
 // Connected land graph identical to the collection raster's height and water restrictions.
 function components(w,h,pass,heights){
  const g={w,h},N=pass.length,label=new Int32Array(N).fill(-1),sizes=[],queue=new Int32Array(N);let largest=-1;
  for(let i=0;i<N;i++){if(label[i]>=0||!pass[i])continue;const id=sizes.length;let head=0,tail=1;queue[0]=i;label[i]=id;
   while(head<tail){const k=queue[head++];for(let n=0;n<4;n++){const j=WB205.neighbor(g,k,n);if(label[j]<0&&pass[j]&&Math.abs(heights[k]-heights[j])<=.045){label[j]=id;queue[tail++]=j;}}}
   sizes.push(tail);if(largest<0||tail>sizes[largest])largest=id;
  }
  return {label,sizes,largest};
 }
 // A visible minor stream follows the already simulated downstream graph, not an arbitrary painted river.
 // Only used when there is no accessible mountain-flow habitat in the main land network.
 function mountainStream(w,h,biome,heights,river,lake,downstream,drainage){
  const N=biome.length,g={w,h},near=i=>[0,1,2,3].map(k=>WB205.neighbor(g,i,k)),pass=Uint8Array.from(biome,(b,i)=>b>=2&&b!==12&&!river[i]&&!lake[i]?1:0),C=components(w,h,pass,heights);
  const mountain=i=>{const x=i%w,y=i/w|0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(biome[((y+dy+h)%h)*w+(x+dx+w)%w]===11)return true;return false;};
  const bank=i=>near(i).some(j=>C.label[j]===C.largest&&C.largest>=0),rapid=i=>downstream[i]>=0&&heights[i]-heights[downstream[i]]>.001&&drainage[i]>=4;
  for(let i=0;i<N;i++)if(river[i]&&bank(i)&&mountain(i)&&rapid(i))return [];
  const candidates=[],local=[];
  for(let i=0;i<N;i++){if(!pass[i]||!bank(i)||!rapid(i)||!mountain(i))continue;
   const path=[],seen=new Set();let j=i;while(j>=0&&!seen.has(j)&&path.length<180&&biome[j]>=2&&biome[j]!==12&&!river[j]&&!lake[j]){path.push(j);seen.add(j);j=downstream[j];}
   // Small visible headwater reaches are legitimate even where the downstream
   // drainage continues below the rendering threshold; all their segments still follow downstream.
   const short=path.slice(0,Math.min(6,path.length));if(short.length>=2){const occupied=new Set(short),b=near(i).find(k=>C.label[k]===C.largest&&!occupied.has(k));if(b!==undefined)local.push({path:short,bank:b,flow:drainage[i],drop:heights[i]-heights[downstream[i]]});}
   if(path.length<1||j<0||!(river[j]||lake[j]||biome[j]<2))continue;
   const removed=new Set(path),banks=near(i).filter(k=>C.label[k]===C.largest&&!removed.has(k));if(!banks.length)continue;
   candidates.push({path,bank:banks[0],flow:drainage[i],drop:heights[i]-heights[downstream[i]]});
  }
  candidates.sort((a,b)=>a.path.length-b.path.length||b.flow-a.flow||b.drop-a.drop||a.path[0]-b.path[0]);
  // Reject a route that would split off large parts of the main start network.
  local.sort((a,b)=>b.flow-a.flow||b.drop-a.drop||a.path[0]-b.path[0]);
  for(const c of [...candidates.slice(0,16),...local.slice(0,40)]){const p=pass.slice();for(const i of c.path)p[i]=0;const test=components(w,h,p,heights),size=test.sizes[test.label[c.bank]]||0;if(test.label[c.bank]===test.largest&&size>=C.sizes[C.largest]*.94)return c.path;}
  return [];
 }
 // A real, connected volcanic crater water body in a planned dormant volcano.
 // Prefer existing viable volcanic sites on the largest terrain component.
 function thermalLake(w,h,land,values,ice,sites,existing,prefer=()=>0){
  const N=w*h,g={w,h},occupied=new Uint8Array(N);
  for(const l of existing)for(const i of l.cells)occupied[i]=1;
  const near=i=>[0,1,2,3].map(k=>WB205.neighbor(g,i,k));
  const usable=i=>land[i]&&!occupied[i]&&ice[i]<=.035;
  const label=new Int32Array(N).fill(-1),sizes=[],queue=new Int32Array(N);
  for(let i=0;i<N;i++){if(label[i]>=0||!usable(i))continue;const id=sizes.length;let head=0,tail=1;queue[0]=i;label[i]=id;
   while(head<tail){const k=queue[head++];for(const j of near(k))if(label[j]<0&&usable(j)&&Math.abs(values[k]-values[j])<=.045){label[j]=id;queue[tail++]=j;}}sizes.push(tail);
  }
  const picks=[];
  for(const site of sites){
   const volcanic=new Set(site.cells),cells=[site.i,...near(site.i)];
   if(cells.some(i=>!volcanic.has(i)||!usable(i)))continue;
   const inner=new Set(cells),rim=[...new Set(cells.flatMap(near).filter(i=>!inner.has(i)))];
   if(rim.some(i=>!usable(i)||!volcanic.has(i)))continue;
   const level=Math.min(...rim.map(i=>values[i]))-.001;
   if(level<=.006)continue;
   let connectivity=0;for(const j of rim)connectivity=Math.max(connectivity,sizes[label[j]]||0);
   if(!connectivity)continue;
   picks.push({site,cells,level,connectivity,dormant:site.activity==='Ruhend'?2:site.activity==='Erloschen'?1:0});
  }
  picks.sort((a,b)=>b.connectivity-a.connectivity||prefer(b.site)-prefer(a.site)||b.dormant-a.dormant||Number(b.site.wantLake)-Number(a.site.wantLake)||a.site.i-b.site.i);
  const p=picks[0];if(!p)return null;
  p.site.activity='Ruhend';p.site.wantLake=true;p.site.thermal=true;p.site.inner=[...new Set([...p.site.inner,...p.cells])];
  // Sculpt actual lake bed below its existing volcanic rim; do not make a traversable water cell.
  const depth=.004;for(const i of p.cells)values[i]=p.level-depth;
  return {cells:p.cells,level:p.level,volume:depth*p.cells.length,thermal:true,mandatory:true,volcanoCell:p.site.i};
 }
 return {planBands,thermalLake,components,mountainStream};
})();
