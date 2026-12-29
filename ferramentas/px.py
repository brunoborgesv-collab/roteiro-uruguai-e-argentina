import urllib.request,io,sys,json,time
from PIL import Image
for k,i in json.loads(sys.argv[1]).items():
    try:
        d=urllib.request.urlopen(urllib.request.Request(f'https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w=1400',headers={'User-Agent':'Mozilla/5.0'}),timeout=40).read()
        im=Image.open(io.BytesIO(d)).convert('RGB'); im.thumbnail((1400,1600)); im.save(f'site/f/{k}.jpg',quality=76,optimize=True); json.dump({'id':i},open(f'site/f/{k}.json','w')); print(k,'ok',im.size)
    except Exception as e: print(k,e)
