/* Unmapped v205.18: actual raster collection access, no final-dungeon exclusivity. */
const RA205=(()=>{
 const near4=(g,i)=>[0,1,2,3].map(k=>WB205.neighbor(g,i,k));
 const cell=(g,a)=>Number.isInteger(a.accessCell)?a.accessCell:WB205.cell(g,a.x,a.y);
 const band=r=>r?.monsterRange?Math.min(10,Math.floor(Number(r.monsterRange.split('–')[0])/10)+1):0;
 function makeGrid(biome,w,h,W,H,regions,river,lake,heights,pools=new Uint8Array(w*h)){
  const g={w,h,W,H,regions,biome:Uint8Array.from(biome),river:Uint8Array.from(river),lake:Uint8Array.from(lake,(v,i)=>v||pools[i]?1:0),pool:Uint8Array.from(pools),pass:Uint8Array.from(biome,(b,i)=>b>=2&&b!==12&&!river[i]&&!lake[i]&&!pools[i]?1:0),water:Uint8Array.from(biome,(b,i)=>b<2||river[i]||lake[i]||pools[i]?1:0),heights:Float32Array.from(heights)};
  const start=regions.find(r=>r.startStone)?.startStone;g.start=start?WB205.cell(g,start.x,start.y):-1;
  return g;
 }
 function access(g){
  const N=g.pass.length,land=WB205.flood(g,g.start).seen,anchor=new Int32Array(N).fill(-1),parent=new Int32Array(N).fill(-1),dist=new Int32Array(N).fill(-1),coast=new Uint8Array(N),shore=new Uint8Array(N),nearBiomes=new Uint16Array(N),freshShore=new Uint8Array(N),regionId=new Int32Array(N),bands=new Uint8Array(N),q=new Int32Array(N);let head=0,tail=0;
  for(const r of g.regions){const b=band(r);for(let y=Math.max(0,Math.ceil(r.y*g.h/g.H-.5));y<Math.min(g.h,Math.ceil((r.y+r.h)*g.h/g.H-.5));y++)for(let x=Math.max(0,Math.ceil(r.x*g.w/g.W-.5));x<Math.min(g.w,Math.ceil((r.x+r.w)*g.w/g.W-.5));x++){const i=y*g.w+x;regionId[i]=r.id;bands[i]=b;}}
  const navigable=i=>g.biome[i]===0||g.biome[i]===1||!!g.lake[i];
  // Valid bank or launch: reachable land immediately adjacent to the water cell.
  for(let i=0;i<N;i++){
   if(g.water[i]){const a=near4(g,i).filter(j=>land[j]).sort((a,b)=>bands[a]-bands[b]||a-b)[0];if(a!==undefined){anchor[i]=a;dist[i]=1;parent[i]=-1;if(navigable(i))q[tail++]=i;}}
   const x=i%g.w,y=i/g.w|0;let bits=0,wet=false;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const j=((y+dy+g.h)%g.h)*g.w+(x+dx+g.w)%g.w;bits|=1<<g.biome[j];wet||=!!g.water[j];if(g.lake[j]||g.biome[j]===1)freshShore[i]=1;}nearBiomes[i]=bits;coast[i]=!!(bits&1)&&!!(bits&~3);shore[i]=wet;
  }
  // Boat trips follow connected ocean/lake water only, not over land or along a made-up river crossing.
  while(head<tail){const i=q[head++];for(const j of near4(g,i)){if(!navigable(j)||dist[j]>=0||(g.biome[i]===0)!==(g.biome[j]===0))continue;anchor[j]=anchor[i];parent[j]=i;dist[j]=dist[i]+1;q[tail++]=j;}}
  return {land,anchor,parent,dist,coast,shore,freshShore,nearBiomes,regionId,bands};
 }
 function target(g,a,i){
  const A=g.access,b=g.biome[i],water=g.water[i],h=a.habitat;
  if(!water){if(A.land[i])return {accessCell:i,accessMode:'Land'};return null;}
  if(A.anchor[i]<0)return null;
  if(/unter Wasser/.test(h))return b===0&&A.dist[i]===1?{accessCell:A.anchor[i],accessMode:'Küstentauchgang (Raster)'}:null;
  if(a.kind!=='Fisch')return null;
  return {accessCell:A.anchor[i],accessMode:A.dist[i]===1?'Uferangeln':'Bootangeln (Raster)'};
 }
 function excursion(g,stock){const A=g.access;if(!A||A.anchor[stock]<0)return [];const out=[stock];for(let i=A.parent[stock];i>=0;i=A.parent[i])out.push(i);out.push(A.anchor[stock]);return out.reverse();}
 // Only actual compatible raster habitats. Optional details (weather, depth, stamina,
 // safe boat acquisition, true shore collision) remain explicitly unverified.
 const names={Wald:[4,5,9],Wiese:[6],Tundra:[3],Schnee:[2,14],Arktis:[14],Gebirge:[11],Kahlland:[13],Steppe:[7],Wüste:[8],Tropenwald:[9],Sumpf:[10],Vulkan:[12],Oase:[15]},compiled=new WeakMap();
 function profile(a){let p=compiled.get(a);if(p)return p;const h=a.habitat,ids=Object.entries(names).filter(([k])=>h.includes(k)).flatMap(([,v])=>v);p={ids,bits:ids.reduce((v,b)=>v|(1<<b),0),ocean:/Meer|Küste|Ozean|Tiefsee/.test(h),coast:/Küste/.test(h),sea:/Meer/.test(h),open:/offenes Meer|Tiefsee/.test(h),fresh:/See|Teich|Fluss|Moor|Tümpel|Oase|Thermal/.test(h),lake:/See|Teich|Moor|Tümpel|Oase|Thermal/.test(h),river:/Fluss/.test(h),dive:/unter Wasser/.test(h),bank:/Ufer|Küste/.test(h),lakeBank:/Seeufer/.test(h)};compiled.set(a,p);return p;}
 function fits(g,a,c,thermal){const {i,b,water,coast,shore}=c,p=profile(a),nearIds=!!(p.bits&g.access.nearBiomes[i]);
  if(a.name==='Glutkarpfen')return !!thermal[i]&&water;
  if(a.kind==='Fisch'){
   if(!water)return false;
   if(b===0){if(!p.ocean)return false;if(p.open&&!p.coast&&coast)return false;if(p.coast&&!p.sea&&!coast)return false;return true;}
   const lakeLike=!!g.lake[i]||b===1,riverLike=!!g.river[i];if(!p.fresh)return false;
   if(!((p.lake&&lakeLike)||(p.river&&riverLike)))return false;
   return !p.ids.length||nearIds;
  }
  // Wood is collected only from lying logs at compatible dry raster locations.
  // Biome qualifiers below implement the explicit palm/weeping-tree habitat restrictions;
  // local climate/soil, true tree population and 3D log placement remain unverified.
  if(a.kind==='Baum'){
   if(water||!g.pass[i])return false;
   if(a.name==='Palme')return b===15||b===6&&coast;
   if(a.name==='Weide')return b===10||[4,5,6,9].includes(b)&&shore;
   return p.ids.includes(b);
  }
  if(p.dive)return b===0&&coast;
  if(water)return false;
  if(p.lakeBank)return !!(p.bits&(1<<b))||!!g.access.freshShore[i];
  if(p.bank&&!p.ids.length)return shore;
  if(p.ids.length&&!(p.bits&(1<<b))&&!(p.bank&&shore))return false;
  return true;
 }
 return {makeGrid,access,cell,band,target,excursion,fits};
})();
