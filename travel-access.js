/* v205.24 – explicit boat acquisition / recall, conservative mobility audit.
   No physical boating/climbing simulation, no additional gameplay restrictions. */
const TA205=(()=>{
 const nb=(g,i,k)=>WB205.neighbor(g,i,k);
 function boatPlan(g,groups,blockers){
  const n=g.pass.length,label=new Int32Array(n).fill(-1),q=new Int32Array(n),parent=new Int32Array(n).fill(-1),basins=[];
  for(let i=0;i<n;i++){if(label[i]>=0||!WB205.shipCell(g,i))continue;const id=basins.length;let h=0,t=0;q[t++]=i;label[i]=id;while(h<t){const x=q[h++];for(let k=0;k<4;k++){const y=nb(g,x,k);if(label[y]<0&&WB205.shipCell(g,y)&&(g.biome[x]===0)===(g.biome[y]===0)){label[y]=id;q[t++]=y;}}}basins.push({id,cells:t,firstTier:11,fish:0,mooring:null});}
  const targets=groups.filter(a=>!a.dungeon&&a.accessMode==='Bootangeln (Raster)'),errors=[];
  for(const a of targets){const b=basins[label[a.stockCell]];if(!b){errors.push(a.name+' ohne schiffbaren Rasterverbund');continue;}b.fish+=a.count;b.firstTier=Math.min(b.firstTier,a.tier);}
  const used=basins.filter(b=>b.fish),closed=new Set(blockers.map(b=>b.cell)),safe=WB205.flood(g,g.start,closed).seen;
  // One reachable designated natural mooring per required body of water; not every bank is a recall point.
  const bands=g.access.bands,regions=g.access.regionId,stage=new Map();for(const t of new Set(used.map(b=>b.firstTier)))stage.set(t,WB205.flood(g,g.start,new Set(blockers.filter(b=>!b.valid||b.tier>t).map(b=>b.cell))).seen);
  const metric=i=>{const p=WB205.point(g,i),s=WB205.point(g,g.start),dx=Math.abs(p.x-s.x),dy=Math.abs(p.y-s.y);return Math.hypot(Math.min(dx,g.W-dx),Math.min(dy,g.H-dy));};
  for(let i=0;i<n;i++){const b=basins[label[i]];if(!b?.fish)continue;for(let k=0;k<4;k++){const j=nb(g,i,k);if(!stage.get(b.firstTier)[j]||!bands[j])continue;const old=b.mooring,score=(safe[j]?0:1e10)+bands[j]*1e8+metric(j);if(!old||score<old.score||score===old.score&&j<old.cell)b.mooring={id:'ANL-'+String(b.id+1).padStart(3,'0'),basin:b.id,cell:j,waterCell:i,score,band:bands[j],region:regions[j],...WB205.point(g,j),type:'Natürliche Anlegestelle (Raster-Plan)'};}}
  for(const b of used){const m=b.mooring;if(!m){errors.push('Gewässer '+(b.id+1)+': keine vor Stufe '+b.firstTier+' erreichbare Anlegestelle');continue;}let h=0,t=0;parent[m.waterCell]=m.cell;q[t++]=m.waterCell;while(h<t){const i=q[h++];for(let k=0;k<4;k++){const j=nb(g,i,k);if(label[j]!==b.id||parent[j]>=0)continue;parent[j]=i;q[t++]=j;}}}
  const earliest=targets.length?Math.min(...targets.map(a=>a.tier)):null;
  const moorings=used.filter(b=>b.mooring).map(b=>({...b.mooring,fish:b.fish,firstTier:b.firstTier,cells:b.cells}));
  const chosen=moorings.filter(m=>stage.get(earliest)?.[m.cell]).sort((a,b)=>a.score-b.score||a.cell-b.cell)[0];
  const source=chosen?{id:'BOOT-001',boatId:'RUDERBOOT-001',mode:'Fund (Prototyp)',tier:earliest,cell:chosen.cell,region:chosen.region,x:chosen.x,y:chosen.y,mooring:chosen.id}:null;
  if(targets.length&&!source)errors.push('Keine Bootsquelle vor erstem Bootangelziel erreichbar');
  const byBasin=new Map(moorings.map(m=>[m.basin,m]));
  for(const a of targets){const m=byBasin.get(label[a.stockCell]);a.boatMooring=m?.id??null;a.boatAccessCell=m?.cell??-1;if(!m||parent[a.stockCell]<0)errors.push(a.name+' · fehlende Bootsroute');}
  return {source,moorings,targets:targets.reduce((s,a)=>s+a.count,0),basins:used.length,errors,parent};
 }
 function excursion(plan,a){if(!plan.source||a.boatAccessCell<0||!a.boatMooring)return [];const out=[a.stockCell];let i=a.stockCell;for(let k=0;k<plan.parent.length&&i!==a.boatAccessCell;k++){i=plan.parent[i];if(i<0)return [];out.push(i);}return out.at(-1)===a.boatAccessCell?out.reverse():[];}
 // One connected roundtrip per visited mooring and material stage, along the union
 // of water paths: traverse each necessary edge twice, not a roundtrip per fish.
 function tour(plan,groups){
  const paths=groups.map(a=>excursion(plan,a));if(!paths.length||paths.some(p=>!p.length||p[0]!==paths[0][0]))return [];
  const root=paths[0][0],children=new Map();
  for(const p of paths)for(let k=1;k<p.length;k++){if(!children.has(p[k-1]))children.set(p[k-1],new Set());children.get(p[k-1]).add(p[k]);}
  const out=[root],stack=[{i:root,next:[...children.get(root)||[]],k:0}];while(stack.length){const a=stack.at(-1);if(a.k===a.next.length){stack.pop();if(stack.length)out.push(stack.at(-1).i);continue;}const j=a.next[a.k++];out.push(j);stack.push({i:j,next:[...children.get(j)||[]],k:0});}return out;
 }
 function flood(g,closed,boats,climb){
  const n=g.pass.length,seen=new Uint8Array(n),q=new Int32Array(n);let h=0,t=0;if(!g.pass[g.start]||closed.has(g.start))return {seen,count:0};q[t++]=g.start;seen[g.start]=1;
  while(h<t){const i=q[h++];for(let k=0;k<4;k++){const j=nb(g,i,k);if(seen[j]||closed.has(j))continue;const land=g.pass[i]&&g.pass[j]&&(climb||WB205.edge(g,i,j));if(land||boats&&WB205.boatEdge(g,i,j)){seen[j]=1;q[t++]=j;}}}return {seen,count:t};
 }
 function audit(g,groups,blockers,catalog){
  const closed=new Set(blockers.map(b=>b.cell)),feet=WB205.flood(g,g.start,closed).seen,
    boat=flood(g,closed,true,false).seen,climb=flood(g,closed,false,true).seen,both=flood(g,closed,true,true).seen;
  const openFeet=WB205.flood(g,g.start).seen,openBoth=flood(g,new Set(),true,true).seen;
  const bypass=[];for(const b of blockers){const opened=new Set(closed);opened.delete(b.cell);const u=WB205.flood(g,g.start,opened).seen;let protectedCells=0,byBoat=0,byClimb=0,combined=0;
   for(let i=0;i<u.length;i++)if(u[i]&&!feet[i]&&i!==b.cell){protectedCells++;if(boat[i])byBoat++;if(climb[i])byClimb++;if(both[i])combined++;}
   bypass.push({id:b.id,protectedCells,byBoat,byClimb,combined});}
  const names=new Set(catalog.filter(a=>/Klettern/.test(a.habitat)).map(a=>a.name)),climbTargets=[];
  for(const a of groups)if(names.has(a.name)&&!a.dungeon){const i=a.stockCell,candidate=Array.from({length:4},(_,k)=>nb(g,i,k)).find(j=>g.pass[j]&&Math.abs(g.heights[j]-g.heights[i])>.045);climbTargets.push({name:a.name,tier:a.tier,region:a.region,cell:i,adjacentSlopeCandidate:candidate??null});}
  const landCount=seen=>g.pass.reduce((s,v,i)=>s+(v&&seen[i]?1:0),0);
  return {baselineLand:landCount(openFeet),potentialLand:landCount(openBoth),totalDry:g.pass.reduce((s,v)=>s+v,0),closedBoatBypasses:bypass.filter(b=>b.byBoat>0).length,potentialClimbBypasses:bypass.filter(b=>b.byClimb>0).length,potentialCombinedBypasses:bypass.filter(b=>b.combined>0).length,bypass,climbTargets,climbVerified:false,scope:'Boat envelope includes all sea/lake cells; climb envelope deliberately allows any adjacent dry edge (upper bound, not a physical route).'};
 }
 return {boatPlan,excursion,tour,audit,flood};
})();
if(typeof module!=='undefined')module.exports=TA205;
