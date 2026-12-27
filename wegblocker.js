/* Unmapped v205.17 – seedbasierter Wegblocker-Prototyp (kein Unity-Spielsystem). */
const WB205 = (() => {
 const colors={block:'#ff6565',item:'#ffcf55',npc:'#ce92ff',quest:'#69baff',hint:'#86e4c4'};
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const cell=(g,x,y)=>clamp(Math.floor(y*g.h/g.H),0,g.h-1)*g.w+clamp(Math.floor(x*g.w/g.W),0,g.w-1);
 const point=(g,i)=>({x:(i%g.w+.5)*g.W/g.w,y:((i/g.w|0)+.5)*g.H/g.h});
 const neighbor=(g,i,k)=>{const x=i%g.w,y=i/g.w|0;return k===0?y*g.w+(x+1)%g.w:k===1?y*g.w+(x+g.w-1)%g.w:k===2?((y+1)%g.h)*g.w+x:((y+g.h-1)%g.h)*g.w+x;};
 const edge=(g,i,j)=>g.pass[j]&&Math.abs(g.heights[i]-g.heights[j])<=.045;
 function flood(g,start,closed=new Set()){
  const seen=new Uint8Array(g.pass.length),q=new Int32Array(g.pass.length);let head=0,tail=0;
  if(!g.pass[start]||closed.has(start))return {seen,q,count:0};seen[start]=1;q[tail++]=start;
  while(head<tail){const i=q[head++];for(let k=0;k<4;k++){const j=neighbor(g,i,k);if(!seen[j]&&!closed.has(j)&&edge(g,i,j)){seen[j]=1;q[tail++]=j;}}}return {seen,q,count:tail};
 }
 // Iterativer Tarjan: nur echte Trennzellen des zusammenhängenden Startnetzes.
 function cuts(g,start,edgeFn=edge){
  const n=g.pass.length,tin=new Int32Array(n).fill(-1),low=new Int32Array(n),end=new Int32Array(n),parent=new Int32Array(n).fill(-1),next=new Uint8Array(n),order=new Int32Array(n),stack=[],parts=new Map();let count=0;
  if(!g.pass[start])return {tin,order,count,parts,parent};
  tin[start]=low[start]=count;order[count++]=start;stack.push(start);
  while(stack.length){const i=stack[stack.length-1];if(next[i]<4){const j=neighbor(g,i,next[i]++);if(!edgeFn(g,i,j))continue;if(tin[j]<0){parent[j]=i;tin[j]=low[j]=count;order[count++]=j;stack.push(j);}else if(j!==parent[i])low[i]=Math.min(low[i],tin[j]);}else{stack.pop();end[i]=count;const p=parent[i];if(p>=0){low[p]=Math.min(low[p],low[i]);if(p!==start&&low[i]>=tin[p]){if(!parts.has(p))parts.set(p,[]);parts.get(p).push([tin[i],end[i]]);}}}}
  return {tin,order,count,parts,parent};
 }
 // Conservative boat envelope: every connected sea/lake cell and adjacent dry bank.
 // Physical depth and shore collisions are not assumed validated. Rivers are not boat paths.
 const shipCell=(g,i)=>!!g.water?.[i]&&(g.biome[i]===0||g.biome[i]===1||!!g.lake?.[i]);
 function boatEdge(g,i,j){const a=!!g.pass[i],b=!!g.pass[j],wa=shipCell(g,i),wb=shipCell(g,j);return a&&b&&edge(g,i,j)||a&&wb||wa&&b||wa&&wb&&(g.biome[i]===0)===(g.biome[j]===0);}
 // Begrenzter gewichteter Dijkstra, mit tatsächlicher horizontaler/vertikaler Meterlänge.
 function near(g,start,limit){const dist=new Map([[start,0]]),heap=[[0,start]];const push=v=>{let i=heap.length;heap.push(v);while(i){const p=(i-1)>>1;if(heap[p][0]<=v[0])break;heap[i]=heap[p];i=p;}heap[i]=v;};const pop=()=>{const v=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++;if(heap[j][0]>=last[0])break;heap[i]=heap[j];i=j;}heap[i]=last;}return v;};while(heap.length){const [d,i]=pop();if(d!==dist.get(i))continue;for(let k=0;k<4;k++){const j=neighbor(g,i,k),nd=d+(k<2?g.W/g.w:g.H/g.h);if(nd>=limit||!edge(g,i,j)||nd>=(dist.get(j)??Infinity))continue;dist.set(j,nd);push([nd,j]);}}return dist;}
 const make=(id,name,kind,icon,solution,steps,biomes=null)=>({id,name,kind,icon,solution,steps,biomes});
 // Nur auf begehbaren Engstellen darstellbare Varianten. Keine Boote/Tauchgänge,
 // keine erfundenen Wasser-/Abgrundverbindungen. Positionen und Mengen sind Testdaten.
 const catalog=[
  make('P01','Felsbrocken','P','⛏','Spezialhacke einsetzen',[['item','Spezialhacke (Fundort)']]),
  make('P01','Felsbrocken','P','⛏','Spezielle Sprengladung einsetzen',[['item','Spezielle Spielwelt-Sprengladung']]),
  make('P04','Verschütteter Durchgang','P','▣','Spezialwerkzeug einsetzen',[['item','Räumwerkzeug']],[11,13]),
  make('P06','Umgestürzter Baum','P','♣','Spezialaxt einsetzen',[['item','Spezialaxt']],[4,5,9]),
  make('P06','Umgestürzter Baum','P','♣','Holzfäller räumt Hindernis',[['npc','Holzfäller']],[4,5,9]),
  make('P10','Verborgener Durchgang','P','◇','Mechanismus betätigen',[['item','Schalterfragment']]),
  make('N12','Dornengestrüpp','N','✳','Spezialwerkzeug einsetzen',[['item','Dornenschneider']],[4,5,6,9,10]),
  make('N13','Giftige Nebelzone','N','≈','Schutz herstellen',[['item','Gegengift'],['npc','Alchemist']]),
  make('N15','Instabiles Geröllfeld','N','△','Übergang sichern',[['item','Seil und Befestigung'],['npc','Baumeister']],[11,13]),
  make('M01','Magische Barriere','M','✦','Barriere bannen',[['npc','Magier']]),
  make('M02','Verfluchtes Gebiet','M','☾','Reinigungsritual',[['npc','Priester'],['item','Ritualkomponente']]),
  make('M03','Magische Dunkelheit','M','◐','Magische Laterne einsetzen',[['item','Magische Laterne']]),
  make('M06','Runentor','M','ᚱ','Runentor öffnen',[['item','Runenstein']]),
  make('M10','Geisterbarriere','M','♢','Geisterritual',[['npc','Priester']]),
  make('M12','Lebende magische Wurzeln','M','✿','Wurzeln beruhigen',[['npc','Alchemist']],[4,5,9]),
  make('M15','Magisch versiegeltes Tor','M','▧','Magischen Schlüssel einsetzen',[['item','Magischer Schlüssel']]),
  make('K12','Bewachter Gebirgspass','K','⚑','Passierschein vorzeigen',[['quest','Auftrag / Passierschein'],['npc','Passwache']],[11,13])
 ];
 const hintSources=['NPC-Gerücht','Buch / Tagebuch','Brief / Notiz','Inschrift / Schild','Karte / Zeichnung','Umgebungsspur','Information aus anderer Quest'];
 function build(g,seed,p,rng){
  const rand=rng((seed^0x7b20517)>>>0),pick=a=>a[Math.floor(rand()*a.length)],start=g.start,base=cuts(g,start),result={seed,params:p,start,blockers:[],baseline:base.count,closedCount:base.count,errors:[],candidates:0};
  if(!base.count){result.errors.push('Startpunkt nicht begehbar');return result;}
  const boatCuts=g.water&&g.lake?cuts(g,start,boatEdge):null;
  let boatRejected=0;
  const boatSafe=(i,branches)=>{if(!boatCuts)return true;const alt=boatCuts.parts.get(i);if(!alt)return false;for(const [a,b] of branches)for(let k=a;k<b;k++){const t=boatCuts.tin[base.order[k]];if(!alt.some(([lo,hi])=>lo<=t&&t<hi))return false;}return true;};
  const n=g.pass.length,regionOf=new Int32Array(n),regionById=new Map(g.regions.map(r=>[r.id,r])),reserved=new Uint8Array(n),marked=new Uint8Array(n),groupsByTier=Array.from({length:11},()=>new Int32Array(base.count+1));
  for(const r of g.regions){const x0=Math.max(0,Math.ceil(r.x*g.w/g.W-.5)),x1=Math.min(g.w,Math.ceil((r.x+r.w)*g.w/g.W-.5)),y0=Math.max(0,Math.ceil(r.y*g.h/g.H-.5)),y1=Math.min(g.h,Math.ceil((r.y+r.h)*g.h/g.H-.5));for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)regionOf[y*g.w+x]=r.id;}
  for(const site of g.sites){const x0=clamp(Math.floor(site.x*g.w/g.W),0,g.w-1),x1=clamp(Math.floor((site.x+site.w)*g.w/g.W),0,g.w-1),y0=clamp(Math.floor(site.y*g.h/g.H),0,g.h-1),y1=clamp(Math.floor((site.y+site.h)*g.h/g.H),0,g.h-1);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)reserved[y*g.w+x]=1;const i=cell(g,site.x+site.w/2,site.y+site.h/2);if(!site.special)marked[i]=1;}
  const poiPrefix=new Int32Array(base.count+1),specialPrefix=new Int32Array(base.count+1);
  for(const r of g.regions)for(const site of [r.startStone,r.bookSite,r.resourceDungeon])if(site){const t=base.tin[site.entranceCell??cell(g,site.x,site.y)];if(t>=0)specialPrefix[t+1]++;}
  for(const a of g.groups){if(a.dungeon||a.prototypeHabitat||a.tier<1||a.tier>10)continue;const t=base.tin[(Number.isInteger(a.accessCell)?a.accessCell:cell(g,a.x,a.y))];if(t>=0)groupsByTier[a.tier][t+1]+=a.count;}
  for(let i=0;i<base.count;i++){poiPrefix[i+1]=marked[base.order[i]];for(let t=1;t<=10;t++)groupsByTier[t][i+1]+=groupsByTier[t][i];poiPrefix[i+1]+=poiPrefix[i];specialPrefix[i+1]+=specialPrefix[i];}
  const sum=(arr,intervals)=>intervals.reduce((s,[a,b])=>s+arr[b]-arr[a],0),candidates=[];
  for(const [i,branches] of base.parts){if(reserved[i])continue;const intervals=[[base.tin[i],base.tin[i]+1],...branches],area=branches.reduce((s,[a,b])=>s+b-a,0);if(area<6||sum(specialPrefix,intervals))continue;const counts=groupsByTier.slice(1).map(a=>sum(a,intervals)),quantity=counts.reduce((s,a)=>s+a,0),pois=sum(poiPrefix,intervals);if(!quantity&&!pois&&area<20)continue;if(!boatSafe(i,branches)){boatRejected++;continue;}const region=regionById.get(regionOf[i]),band=clamp(Math.floor((Number(region?.monsterRange?.split('–')[0])||1)/10)+1,1,10),earliest=counts.findIndex(a=>a>0)+1,tier=Math.min(band,earliest||10);const types=catalog.filter(t=>(!t.biomes||t.biomes.includes(g.biome[i]))&&p.weights[t.kind]>0);if(!types.length)continue;candidates.push({i,intervals,area,quantity,pois,tier,types,region:region?.id,score:rand()*(1+Math.log1p(quantity)+Math.log1p(pois)+Math.log1p(area)/3)});}
  candidates.sort((a,b)=>b.score-a.score||a.i-b.i);result.candidates=candidates.length;result.boatRejected=boatRejected;result.boatEnvelopeChecked=!!boatCuts;
  const target=Math.min(60,Math.round(g.regions.length*p.density/100));result.target=target;const chosen=[],excluded=new Set(),usedRegions=new Set();
  const overlap=(a,b)=>a.intervals.some(([x,y])=>b.intervals.some(([u,v])=>x<v&&u<y));
  // Unabhängige Blocker, keine verschachtelten Redline-Zweige in dieser Version.
  for(const c of candidates){if(chosen.length>=target)break;if(excluded.has(c.i)||usedRegions.has(c.region)||chosen.some(a=>overlap(a,c)))continue;chosen.push(c);usedRegions.add(c.region);for(const i of near(g,c.i,p.distance).keys())excluded.add(i);}
  const closed=new Set(chosen.map(c=>c.i)),safe=flood(g,start,closed);result.closedCount=safe.count;
  // Verbindliche Fundorte und NPCs liegen sämtlich im bereits offenen Startnetz.
  const used=new Set([start,...closed]);const locations=Array.from({length:11},()=>[]);for(let k=0;k<safe.count;k++){const i=safe.q[k];if(reserved[i])continue;const level=clamp(Math.floor((Number(regionById.get(regionOf[i])?.monsterRange?.split('–')[0])||1)/10)+1,1,10);for(let tier=level;tier<=10;tier++)locations[tier].push(i);}
  function loc(c,kind,label,required=true){const pool=locations[c.tier],available=pool.length;let best=-1,bestScore=-Infinity;for(let k=0;k<Math.min(96,available);k++){const i=pool[Math.floor(rand()*available)];if(used.has(i))continue;const a=point(g,i),b=point(g,c.i),dx=Math.min(Math.abs(a.x-b.x),g.W-Math.abs(a.x-b.x)),dy=Math.min(Math.abs(a.y-b.y),g.H-Math.abs(a.y-b.y)),d=Math.hypot(dx,dy);const score=rand()*160-Math.abs(d-(kind==='npc'?120:220));if(score>bestScore){best=i;bestScore=score;}}if(best<0)best=pool.find(i=>!used.has(i))??-1;if(best<0)return null;used.add(best);return {kind,label,required,cell:best,...point(g,best),region:regionOf[best]};}
  function weighted(types){const groups=[...new Set(types.map(t=>t.kind))];let value=rand()*groups.reduce((s,k)=>s+p.weights[k],0);for(const k of groups){value-=p.weights[k];if(value<0)return pick(types.filter(t=>t.kind===k));}return types[0];}
  for(const c of chosen){const t=weighted(c.types),steps=[],extras=[];let sourceFailure=false;const add=(...args)=>{const s=loc(c,...args);if(s)steps.push(s);else if(args[2]!==false)sourceFailure=true;};
   if(rand()<p.extra){const options=t.id==='P06'?['Z02']:t.kind==='M'?['Z03','Z12']:['Z01','Z15'];const z=pick(options);if(z==='Z02'){extras.push('Z02 · Magisches Gift zuerst neutralisieren');add('npc',pick(['Alchemist','Magier','Priester'])+' – magisches Gift neutralisieren');}else if(z==='Z03'){extras.push('Z03 · Fluch zuerst lösen');add('npc','Priester – Fluch lösen');}else if(z==='Z12'){extras.push('Z12 · Fehlende Energie');add('item','Energiekristall');}else if(z==='Z01'){extras.push('Z01 · Gift zuerst neutralisieren');add('npc','Alchemist – Gift neutralisieren');}else{extras.push('Z15 · Fehlendes Teil');add('item','Ersatzteil');}}
   for(const [kind,label] of t.steps)add(kind,label);
   // Seed/Parameter bestimmen, ob überhaupt eine Quest/Erwähnung/Hilfe existiert.
   const quest=t.steps.some(s=>s[0]==='quest')||rand()<p.quest;if(quest&&!t.steps.some(s=>s[0]==='quest'))add('quest','Questgeber – Zugang vorbereiten');
   const mention=rand()<p.mention;if(mention)add('npc','NPC erwähnt '+t.name+' beiläufig (kein Fundort garantiert)',false);
   if(p.hints==='required'||(p.hints==='seed'&&rand()<p.hintChance)){const required=p.hints==='required';add('hint',pick(hintSources)+(required?' – erforderliche Information':' – optionaler Lösungsansatz'),required);}
   // Die Reihenfolge ist sichtbar und wird genauso simuliert: Wissen/Quest, Zusatz, Grundlösung.
   steps.sort((a,b)=>{const rank=s=>s.required?(s.kind==='hint'?0:s.kind==='quest'?1:2):3;return rank(a)-rank(b);});
   const approach=Array.from({length:4},(_,k)=>neighbor(g,c.i,k)).find(j=>safe.seen[j]&&edge(g,c.i,j));
   const b={id:'WB-'+String(result.blockers.length+1).padStart(3,'0'),type:t.id,kind:t.kind,name:t.name,icon:t.icon,solution:t.solution,tier:c.tier,cell:c.i,...point(g,c.i),region:c.region,steps,extras,quest,mention,approach,area:c.area,quantity:c.quantity,pois:c.pois,valid:!sourceFailure&&approach!==undefined};result.blockers.push(b);if(!b.valid)result.errors.push(b.id+' · Region '+b.region+': Abhängigkeit/Annäherung nicht erreichbar');
  }
  // Unabhängige Prüfung der konkreten Sperren: jede Einzelöffnung muss tatsächlich
  // Raum erschließen, alle Quellen erreichbar, und keine frühere Materialstufe sperren.
  for(const b of result.blockers){const open=new Set(closed);open.delete(b.cell);const after=flood(g,start,open),nearby=near(g,b.cell,p.distance);b.gain=after.count-safe.count;if(b.gain<2||b.steps.some(s=>s.required&&!safe.seen[s.cell])||result.blockers.some(a=>a!==b&&nearby.has(a.cell))){b.valid=false;result.errors.push(b.id+' · Region '+b.region+': Verbindungs-/Abstandsregel verletzt');}}
  // Materialzugang auf jeder Stufe gegen das bereits begehbare Ausgangsnetz prüfen.
  for(let tier=1;tier<=10;tier++){const blocked=new Set(result.blockers.filter(b=>b.tier>tier||!b.valid).map(b=>b.cell)),seen=flood(g,start,blocked).seen;for(const a of g.groups){if(a.tier!==tier||a.dungeon||a.prototypeHabitat)continue;const i=(Number.isInteger(a.accessCell)?a.accessCell:cell(g,a.x,a.y));if(base.tin[i]>=0&&!seen[i])result.errors.push('Stufe '+tier+' · Region '+a.region+' · '+a.name+': durch Wegblocker vorzeitig gesperrt');}}
  return result;
 }
 return {colors,cell,point,neighbor,edge,boatEdge,shipCell,flood,cuts,near,build,catalog};
})();

let wbState205=null,wbSelected205=null,wbOpened205=new Set();
const wbEl205=id=>document.getElementById(id);
function wbParams205(){const number=(id,min,max)=>Math.max(min,Math.min(max,Number(wbEl205(id).value)||0));return {density:number('wbDensity',0,30),distance:number('wbDistance',0,3000),weights:{P:number('wbP',0,10),N:number('wbN',0,10),M:number('wbM',0,10),K:number('wbK',0,10)},extra:number('wbExtra',0,100)/100,quest:number('wbQuest',0,100)/100,mention:number('wbMention',0,100)/100,hints:wbEl205('wbHints').value,hintChance:number('wbHintChance',0,100)/100};}
function wbReset205(){wbClose205();wbState205=null;wbOpened205=new Set();svg.querySelector('#wbMarkers205')?.remove();wbEl205('wbStatus').textContent='Zuerst Welt generieren und bevölkern.';wbEl205('wbList').replaceChildren();}
function wbBuild205(grid){wbReset205();const start=regions.find(r=>r.startStone)?.startStone;if(!start){wbEl205('wbStatus').textContent='Kein Startpunkt – Wegblocker nicht geprüft.';return;}grid.start=WB205.cell(grid,start.x,start.y);grid.sites=regions.flatMap(r=>regionSites(r).map(s=>s.special?{...s,x:s.x-(s.size||20)/2,y:s.y-(s.size||20)/2,w:s.size||20,h:s.size||20}:s)).filter(s=>Number.isFinite(s.w)&&Number.isFinite(s.h));
 const seed=grid.seed;
 wbState205=WB205.build(grid,seed,wbParams205(),rng);grid.blockers=wbState205.blockers;const a=wbState205;wbEl205('wbStatus').textContent=`Seed ${seed} · ${a.blockers.length} Wegblocker (Ziel ${a.target??a.blockers.length}) · ${a.candidates} geeignete Engstellen · ${a.boatRejected||0} wegen möglicher Bootsumgehung verworfen · ${a.baseline-a.closedCount} Rasterfelder zunächst gesperrt. ${a.errors.length?'PRÜFFEHLER: '+a.errors.join('; '):'Zusätzliche Raster-Sperren und Abhängigkeiten geprüft.'} ${a.blockers.length===0?'Keine geeignete Platzierung mit diesen Parametern. ':''} Bereits unzugängliches Gelände, Dungeons und 3D-Wege sind nicht validiert.`;wbRender205();}
function wbSvg205(tag,attributes,parent){const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attributes))el.setAttribute(k,v);parent.appendChild(el);return el;}
function wbRender205(){svg.querySelector('#wbMarkers205')?.remove();const list=wbEl205('wbList');list.replaceChildren();if(!wbState205||!wbEl205('wbShow').checked){wbClose205();return;}const layer=wbSvg205('g',{id:'wbMarkers205'},svg);const poi=svg.querySelector('#monsterLevels, #ordinaryPOIs, #settlementLayer');if(poi)svg.insertBefore(layer,poi);
 for(const b of wbState205.blockers){const open=wbOpened205.has(b.id);if(open&&!wbEl205('wbShowOpen').checked)continue;const color=open?'#77e4a5':WB205.colors.block,r=Math.max(16,W/190),group=wbSvg205('g',{'data-blocker-hit':b.id,tabindex:0,role:'button','aria-label':b.name+' '+b.id},layer);wbSvg205('circle',{cx:b.x,cy:b.y,r,fill:'#17242e',stroke:color,'stroke-width':2.5,'vector-effect':'non-scaling-stroke'},group);const label=wbSvg205('text',{x:b.x,y:b.y,'text-anchor':'middle','dominant-baseline':'central','font-size':r*1.35,fill:color,'pointer-events':'none'},group);label.textContent=b.icon;group.addEventListener('click',e=>{e.stopPropagation();wbOpen205(b,e);});group.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();wbOpen205(b);}});
 const button=document.createElement('button');button.type='button';button.textContent=b.id+' · '+b.name+' · Stufe '+b.tier+(open?' ✓':'');button.onclick=()=>wbOpen205(b);list.appendChild(button);
 }if(wbSelected205){if(wbOpened205.has(wbSelected205.id)&&!wbEl205('wbShowOpen').checked)wbClose205();else wbHighlight205(wbSelected205);}}
function wbClose205(){wbSelected205=null;const tip=wbEl205('wbTip');if(tip)tip.hidden=true;svg.querySelector('#wbLinks205')?.remove();}
function wbHighlight205(b){svg.querySelector('#wbLinks205')?.remove();const group=wbSvg205('g',{id:'wbLinks205','pointer-events':'none'},svg),r=Math.max(25,W/126);
 const ring=(x,y,color,tag)=>{wbSvg205('circle',{cx:x,cy:y,r,fill:'none',stroke:'#10212b','stroke-width':6,'vector-effect':'non-scaling-stroke'},group);wbSvg205('circle',{cx:x,cy:y,r,fill:'none',stroke:color,'stroke-width':3,'vector-effect':'non-scaling-stroke'},group);const text=wbSvg205('text',{x,y:y-r-5,'text-anchor':'middle','font-size':Math.max(29,W/140),'font-weight':'bold',fill:color,stroke:'#14212b','stroke-width':3,'paint-order':'stroke'},group);text.textContent=tag;};
 for(const [i,s] of b.steps.entries()){const color=WB205.colors[s.kind];let dx=s.x-b.x,dy=s.y-b.y;if(Math.abs(dx)>W/2)dx-=Math.sign(dx)*W;if(Math.abs(dy)>H/2)dy-=Math.sign(dy)*H;for(const ox of [-W,0,W])for(const oy of [-H,0,H])wbSvg205('line',{x1:b.x+ox,y1:b.y+oy,x2:b.x+dx+ox,y2:b.y+dy+oy,stroke:color,'stroke-width':2,'stroke-dasharray':s.required?'7 5':'2 6','stroke-opacity':.88,'vector-effect':'non-scaling-stroke'},group);ring(s.x,s.y,color,String(i+1));}ring(b.x,b.y,WB205.colors.block,b.id);}
function wbOpen205(b,e){if(!wbEl205('wbShow').checked)return;hideMapTip();wbSelected205=b;wbHighlight205(b);const tip=wbEl205('wbTip'),body=wbEl205('wbTipBody');body.replaceChildren();const h=document.createElement('strong');h.textContent=b.id+' · '+b.name+' ('+b.type+')';body.appendChild(h);const line=(label,v)=>infoLine(body,label,v);line('Region / Position',b.region+' · '+Math.round(b.x)+' / '+Math.round(b.y)+' m');line('Freischaltstufe',b.tier+' (Materialstufe, Prototyp)');line('Status',wbOpened205.has(b.id)?'In Simulation geöffnet':'Geschlossen');line('Grundlösung',b.solution);line('Zusatzbedingungen',b.extras.join(' · ')||'Keine');line('Quest',b.quest?'Ja, prototypische Aufgabe':'Keine verpflichtende Quest');line('NPC-Erwähnung',b.mention?'Ja, beiläufig':'Keine generiert');line('Hinweise',b.steps.some(s=>s.kind==='hint')?'Siehe Positionen':'Keine generiert');line('Rasterprüfung',b.valid?'Gültig · '+b.gain+' zusätzlich erreichbare Rasterfelder':'FEHLER – nicht freischaltbar');const title=document.createElement('p');title.style.margin='8px 0 3px';title.textContent='Lösungsfolge / verbundene Positionen';body.appendChild(title);
 for(const [i,s] of b.steps.entries()){const row=document.createElement('div');row.style.cssText='padding:4px 0;border-top:1px solid #ffffff20;color:'+WB205.colors[s.kind];row.textContent=(i+1)+'. '+s.label+' · Region '+s.region+' · '+Math.round(s.x)+' / '+Math.round(s.y)+' m'+(s.required?' · erforderlich':' · optional');body.appendChild(row);}const note=document.createElement('small');note.textContent='Gestrichelt: Abhängigkeit, kein Laufweg. Fundorte/NPCs sind Entwickler-Testdaten.';body.appendChild(note);tip.hidden=false;tip.style.left='';tip.style.right='12px';tip.style.top='12px';if(e&&e.clientX>innerWidth/2){tip.style.left='12px';tip.style.right='';}}
function wbSetOpened205(opened){wbOpened205=new Set(opened);wbRender205();if(wbSelected205)wbOpen205(wbSelected205);}
wbEl205('wbClose').onclick=wbClose205;
wbEl205('wbShow').onchange=wbRender205;wbEl205('wbShowOpen').onchange=wbRender205;
wbEl205('wbApply').onclick=()=>{if(!routeGrid205||routeGrid205.regions!==regions){wbEl205('wbStatus').textContent='Zuerst Welt generieren und bevölkern.';return;}clearRoute205();wbBuild205(routeGrid205);planTravel205(routeGrid205);planLearning206(routeGrid205);};
document.addEventListener('keydown',e=>{if(e.key==='Escape')wbClose205();});
document.addEventListener('pointerdown',e=>{if(wbSelected205&&!wbEl205('wbTip').contains(e.target)&&!e.target.closest('[data-blocker-hit],#wbList,#collect205,#clearCollect205,#wbShowOpen'))wbClose205();},true);
