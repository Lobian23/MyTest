const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {WB,TA}=vm.runInNewContext(fs.readFileSync('wegblocker.js','utf8').split('let wbState205=')[0]+'\n'+fs.readFileSync('travel-access.js','utf8')+'\n({WB:WB205,TA:TA205})');
const d=JSON.parse(fs.readFileSync(process.argv[2])),g={...d,pass:Uint8Array.from(d.pass),heights:Float32Array.from(d.heights)};const s=d.regions.find(r=>r.startStone).startStone;g.start=WB.cell(g,s.x,s.y);const p=d.travel;
assert.ok(p.source);assert.deepEqual(p.errors,[]);assert.equal(p.moorings.length,p.basins);assert.equal(new Set(p.moorings.map(m=>m.basin)).size,p.basins);
const reach=Array.from({length:11},(_,t)=>t?WB.flood(g,g.start,new Set(d.blockers.filter(b=>!b.valid||b.tier>t).map(b=>b.cell))).seen:null);assert.ok(reach[p.source.tier][p.source.cell]);
let counted=0;for(const a of d.groups.filter(a=>a.accessMode==='Bootangeln (Raster)'&&!a.dungeon)){
 const m=p.moorings.find(m=>m.id===a.boatMooring);assert.ok(m);assert.ok(reach[a.tier][m.cell]);assert.ok(p.source.tier<=a.tier);const trip=TA.excursion(p,a);assert.equal(trip[0],m.cell);assert.equal(trip.at(-1),a.stockCell);for(let i=1;i<trip.length;i++){assert.ok([0,1,2,3].some(k=>WB.neighbor(g,trip[i-1],k)===trip[i]));assert.ok(WB.boatEdge(g,trip[i-1],trip[i]));}counted+=a.count;
}
assert.equal(counted,p.targets);
let tested=0;const all=WB.flood(g,g.start).seen;
for(const b of d.blockers){const closed=new Set([b.cell]),foot=WB.flood(g,g.start,closed).seen,boat=TA.flood(g,closed,true,false).seen;for(let i=0;i<all.length;i++)if(i!==b.cell&&all[i]&&!foot[i])assert.equal(boat[i],0,b.id+' water bypass with all other gates open');tested++;}
assert.equal(d.travelAudit.closedBoatBypasses,0);
console.log(JSON.stringify({seed:d.seed,source:p.source,moorings:p.moorings.length,boatFish:counted,allOtherGatesOpenBoatChecks:tested,climbRisk:d.travelAudit.potentialCombinedBypasses,climbTargets:d.travelAudit.climbTargets.length,climbSlopeCandidates:d.travelAudit.climbTargets.filter(x=>x.adjacentSlopeCandidate!==null).length,potentialLand:d.travelAudit.potentialLand,totalDry:d.travelAudit.totalDry}));
