const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const WB=vm.runInNewContext(fs.readFileSync('wegblocker.js','utf8').split('let wbState205=')[0]+'\nWB205');
const d=JSON.parse(fs.readFileSync(process.argv[2])),{W,H,w,h,regions}=d,g={W,H,w,h,pass:Uint8Array.from(d.pass),heights:Float32Array.from(d.heights)};
const start=regions.filter(r=>r.startStone),book=regions.filter(r=>r.bookSite);
assert.equal(start.length,1);assert.equal(start[0].monsterRange,'1');assert.equal(book.length,6);
assert.equal(book.filter(r=>r.bookSite.dungeon).length,1);
assert.deepEqual(book.find(r=>r.bookSite.dungeon).bookSite.requiredSeals.slice().sort(),['Siegel der Erkenntnis','Siegel der Tapferkeit','Siegel der Schöpfung','Siegel der Lebenskraft','Siegel der Verbundenheit'].sort());
assert.equal(new Set(book.filter(r=>!r.bookSite.dungeon).map(r=>r.bookSite.seal)).size,5);
assert.deepEqual(book.map(r=>r.bookSite.name).sort(),['Entdeckertempel','Gefährtentempel','Handwerkstempel','Kochtempel','Monstertempel','Uraltes Heiligtum'].sort());
const sites=[...start.map(r=>[r,r.startStone,20]),...book.map(r=>[r,r.bookSite,r.bookSite.dungeon?50:30])];
assert.equal(new Set(sites.map(([r])=>r.id)).size,7);
const idToI=new Map(regions.map((r,i)=>[r.id,i])),edges=regions.map(()=>[]);
function edge(a,b){
 const overY=Math.min(a.y+a.h,b.y+b.h)>Math.max(a.y,b.y),overX=Math.min(a.x+a.w,b.x+b.w)>Math.max(a.x,b.x);
 return (overY&&((a.x+a.w-b.x)%W===0||(b.x+b.w-a.x)%W===0))||(overX&&((a.y+a.h-b.y)%H===0||(b.y+b.h-a.y)%H===0));
}
for(let i=0;i<regions.length;i++)for(let j=i+1;j<regions.length;j++)if(edge(regions[i],regions[j])){edges[i].push(j);edges[j].push(i);}
const startCell=WB.cell(g,start[0].startStone.x,start[0].startStone.y),all=WB.flood(g,startCell).seen,initial=WB.flood(g,startCell,new Set(d.blockers.map(b=>b.cell))).seen;
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
let min=Infinity,pairs=0;
for(let i=0;i<sites.length;i++){const [r,p,size]=sites[i],b={x:p.x-size/2,y:p.y-size/2,w:size,h:size};
 assert.ok(b.x>=r.x&&b.y>=r.y&&b.x+b.w<=r.x+r.w&&b.y+b.h<=r.y+r.h);
 assert.equal(!!r.settlement,false);
 assert.ok(!d.pois.some(q=>overlap(q,b)));
 assert.ok(initial[WB.cell(g,p.x,p.y)],p.name+' initial blocked');
 for(let y=Math.floor(b.y*h/H);y<Math.ceil((b.y+b.h)*h/H);y++)for(let x=Math.floor(b.x*w/W);x<Math.ceil((b.x+b.w)*w/W);x++)assert.ok(all[y*w+x],p.name+' footprint');
 const from=idToI.get(r.id),dist=new Int32Array(regions.length).fill(-1),q=[from];dist[from]=0;
 for(let k=0;k<q.length;k++)for(const j of edges[q[k]])if(dist[j]<0){dist[j]=dist[q[k]]+1;q.push(j);}
 for(let j=i+1;j<sites.length;j++){const v=dist[idToI.get(sites[j][0].id)];assert.ok(v>=5);min=Math.min(v,min);pairs++;}
}
assert.equal(pairs,21);assert.equal(d.specialPlan.validation.minDistance,min);
console.log(JSON.stringify({seed:d.seed,regions:regions.length,start:start[0].id,shrine:book.find(r=>r.bookSite.dungeon).id,sites:sites.length,requiredPairs:pairs,minTransitions:min,allInitiallyReachable:true,allFootprintsValid:true,plan:d.specialPlan}));
