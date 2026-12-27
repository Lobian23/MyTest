const assert=require('node:assert/strict'),SP=require('./special-site-planner.js');
// Toroidal edge-neighbor distance: corner contact doesn't count, wrap seam does.
const N=12,regions=Array.from({length:N*N},(_,i)=>({id:i+1,x:i%N*100,y:Math.floor(i/N)*100,w:100,h:100}));
const G=SP.graph(regions,N*100,N*100);
assert.deepEqual(new Set(G.neighbors[0]),new Set([1,11,12,132]));
assert.ok(G.blocked[0].has(8));assert.ok(!G.blocked[0].has(7));assert.ok(!G.neighbors[0].includes(13));
// Fixed-start trap: preferred isolated from all candidates; seven compatible alternatives.
// Shrine-specific candidates, seed order, no silently relaxed distance.
const cs=Array.from({length:9},(_,i)=>({i,r:{id:i+1},start:{x:i,y:0},temple:{x:i,y:0},shrine:i===8?{x:i,y:0}:null,order:i}));
const b=cs.map((a,i)=>new Set(i===0?cs.map(c=>c.i):[0,i]));
const p=SP.plan(cs,b,cs);assert.equal(p.status,'ok');assert.equal(p.start.i,1);assert.equal(p.shrine.i,8);assert.equal(p.temples.length,5);assert.equal(new Set([p.start.i,p.shrine.i,...p.temples.map(c=>c.i)]).size,7);
assert.deepEqual(SP.plan(cs,b,cs),p);
assert.equal(SP.assign(p),6);assert.equal(p.shrine.r.bookSite.requiredSeals.length,5);assert.equal(p.temples.filter(a=>a.r.bookSite.name==='Ressourcentempel').length,0);assert.equal(new Set(p.temples.map(a=>a.r.bookSite.seal)).size,5);
assert.equal(SP.plan(cs,b,[cs[0]]).status,'impossible');
assert.equal(SP.plan(cs,b,cs,0).status,'limit');
// Exhaustive small random graph comparison against brute-force independent set with shrine role.
let seed=551;function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296;}
for(let t=0;t<100;t++){
 const v=Array.from({length:10},(_,i)=>({i,r:{id:i},start:rand()<.8?{}:null,temple:rand()<.9?{}:null,shrine:rand()<.5?{}:null,order:rand()})),blocked=v.map((_,i)=>new Set([i]));
 for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++)if(rand()<.15){blocked[i].add(j);blocked[j].add(i);}
 let expected=false;for(let mask=0;mask<1<<v.length;mask++){const a=v.filter((_,i)=>mask>>i&1);if(a.length!==7||a.some((x,i)=>a.slice(i+1).some(y=>blocked[x.i].has(y.i))))continue;for(const s of a)for(const h of a)if(s!==h&&s.start&&h.shrine&&a.filter(x=>x!==s&&x!==h).every(x=>x.temple))expected=true;}
 assert.equal(SP.plan(v,blocked,v).status==='ok',expected,'case '+t);
}
// Full footprint: a strip of inaccessible cells prevents a shrine even if center itself is dry.
const w=10,h=10,W=100,H=100,biome=new Uint8Array(w*h).fill(6),label=new Int32Array(w*h).fill(0);
for(let x=0;x<w;x++){label[2*w+x]=-1;label[6*w+x]=-1;}
const c=SP.candidates([{id:1,x:0,y:0,w:100,h:100}],W,H,w,h,biome,{label,largest:0},rand)[0];
assert.ok(c.start);assert.ok(!c.shrine);
console.log('PASS: toroidal distance, joint role search, impossible/limit, 100 brute-force comparisons, footprint');
