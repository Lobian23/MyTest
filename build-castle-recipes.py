import re,json
rs=[]
for f in ['Handwerk-Entwurf-01.md','Kochen-Entwurf-01.md']:
 for line in open(f):
  if not re.match(r'^\| [HK]-E',line):continue
  i,n,ings,level,st,src=[x.strip() for x in line.split('|')[1:7]]
  s,l=st.rsplit(' S',1); _,skill=level.split('/')
  rs.append(dict(id=i,product=re.sub(r' \([^()]*\)$','',n),inputs={name:int(q) for q,name in re.findall(r'(\d+)× ([^,]+)',ings)},station=s,tier=int(l),skill=int(skill),kind='cook' if i.startswith('K') else 'craft'))
assert len(rs)==400 and len({r['id'] for r in rs})==400
assert all(r['inputs'] for r in rs)
open('castle-recipes.js','w').write('// Unbestätigte 400 Rezeptentwürfe – ausschließlich Testdaten.\n(function(r){if(typeof module==="object")module.exports=r;else globalThis.CastleRecipes=r;})(\n'+json.dumps(rs,ensure_ascii=False,separators=(',',':'))+'\n);\n')
