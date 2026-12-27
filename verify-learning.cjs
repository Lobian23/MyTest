const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const WB=vm.runInNewContext(fs.readFileSync('wegblocker.js','utf8').split('let wbState205=')[0]+'\nWB205');
const d=JSON.parse(fs.readFileSync(process.argv[2])),g={...d,pass:Uint8Array.from(d.pass),heights:Float32Array.from(d.heights)};const s=d.regions.find(r=>r.startStone).startStone;g.start=WB.cell(g,s.x,s.y);const p=d.learning;
assert.deepEqual(p.errors,[]);assert.equal(p.offers.length,p.expected);assert.equal(p.levels.length,10);
assert.equal(new Set(p.offers.map(o=>o.id)).size,p.expected);
const seen=Array.from({length:10},(_,i)=>WB.flood(g,g.start,new Set(d.blockers.filter(b=>!b.valid||b.tier>i+1).map(b=>b.cell))).seen);
for(const skill of p.skills){const offers=p.offers.filter(o=>o.skill===skill);assert.deepEqual(offers.map(o=>o.threshold),[10,20,30,40,50,60,70,80,90,100]);for(const o of offers){assert.ok(o.placeholder);assert.ok(seen[o.stage-1][o.cell]);const r=d.regions.find(r=>r.id===o.region),b=r.settlement;assert.equal(b.id,o.settlement);assert.ok(b.population>0);assert.ok(o.x>=b.x&&o.x<b.x+b.w&&o.y>=b.y&&o.y<b.y+b.h);}}
assert.equal(d.bookProgress.independent.length,5);assert.ok(d.bookProgress.independent.every(x=>x.templeReachable&&!x.complete&&!x.catalogKnown));assert.equal(d.bookProgress.finale,false);
console.log(JSON.stringify({seed:d.seed,skills:p.skills.length,offers:p.offers.length,expected:p.expected,usedSettlements:new Set(p.offers.map(o=>o.settlement)).size,bookPathsVerified:d.bookProgress.independent.filter(x=>x.complete).length,templesReachable:d.bookProgress.independent.filter(x=>x.templeReachable).length}));
