"""Public OpenStreetMap features, ODbL, coordinates in village metres."""
import json, sys, osmium

out=[]
def pos(l):
 return [round((l.lon-24.164)*74100,1),round((l.lat-49.472)*111180,1)]
def inside(l):
 return l.valid() and 24.102<l.lon<24.155 and 49.454<l.lat<49.492
keys='building building:levels building:colour roof:shape roof:colour height highway lanes surface name leisure amenity landuse natural waterway railway shop religion sport barrier historic public_transport addr:street addr:housenumber'.split()
class City(osmium.SimpleHandler):
 def way(self,w):
  if not any(inside(n.location) for n in w.nodes):return
  tags={k:w.tags[k] for k in keys if k in w.tags}
  if set(tags).intersection('building highway leisure amenity landuse natural waterway railway barrier'.split()):
   out.append([w.id,tags,[pos(n.location) for n in w.nodes if n.location.valid()]])
 def node(self,n):
  if inside(n.location) and (n.tags.get('name') or n.tags.get('natural')=='tree' or 'amenity' in n.tags):
   out.append([n.id,{k:n.tags[k] for k in keys if k in n.tags},[pos(n.location)]])
City().apply_file(sys.argv[1],locations=True,idx='sparse_mem_array')
print(len(out))
assert len(out)>500
with open('city.json','w') as f:json.dump(out,f,ensure_ascii=False,separators=(',',':'))
