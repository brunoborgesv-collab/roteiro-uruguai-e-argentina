import json
from shapely.geometry import shape,mapping,box
def build(src,clip,tol,out):
    fs=[]
    for f in json.load(open(src))['features']:
        g=shape(f['geometry']).buffer(0).intersection(box(*clip)).simplify(tol)
        if not g.is_empty: fs.append({'type':'Feature','properties':{'n':f['properties']['ADMIN']},'geometry':mapping(g)})
    s=json.dumps({'type':'FeatureCollection','features':fs},separators=(',',':'))
    import re; s=re.sub(r'(\.\d{4})\d+',r'\1',s); open(out,'w').write(s); print(out,len(s),[x['properties']['n'] for x in fs][:12])
build('ferramentas/dados/ne_10m.geojson',(-62,-37.5,-51,-30),0.004,'site/perto.json')
build('ferramentas/dados/ne_110m.geojson',(-90,-58,-30,10),0.05,'site/longe.json')
