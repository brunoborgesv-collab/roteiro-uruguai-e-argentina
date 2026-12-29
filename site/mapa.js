// Mapa em capítulos, no formato do maplibre-storymap (BSD-3), com Scrollama (MIT) e Natural Earth (domínio público).
const MVD=[-56.16,-34.90],COL=[-57.84,-34.47],BUE=[-58.38,-34.60],PDE=[-54.95,-34.96],GYN=[-49.25,-16.68],MVA=[-56.03,-34.84];
const CAP={20:{center:[-53,-26],zoom:3.6,leg:[GYN,MVA,.12,'✈️']},21:{center:MVD,zoom:11,pitch:45},22:{center:MVD,zoom:10.4,pitch:45,bearing:30},
23:{center:[-57,-34.55],zoom:7.6,pitch:35,leg:[MVD,COL,.18,'🚌']},24:{center:[-58.1,-34.6],zoom:8.6,pitch:40,leg:[COL,BUE,.25,'⛴️']},
25:{center:BUE,zoom:11.3,pitch:50,bearing:-20},26:{center:BUE,zoom:10.8,pitch:50,bearing:25},27:{center:[-56.6,-35],zoom:6.9,pitch:25,leg:[BUE,MVD,.3,'⛴️'],depois:[MVD,PDE,-.15,'🚗']},
28:{center:PDE,zoom:10.3,pitch:45},29:{center:[-54.75,-34.8],zoom:9.6,pitch:45,bearing:-30},30:{center:[-53,-26],zoom:3.6,leg:[MVA,GYN,-.12,'✈️']}};
const curva=([a,b,k],n=80)=>{const c=[(a[0]+b[0])/2-(b[1]-a[1])*k,(a[1]+b[1])/2+(b[0]-a[0])*k];return Array.from({length:n+1},(_,i)=>{const t=i/n;return[0,1].map(j=>(1-t)*(1-t)*a[j]+2*(1-t)*t*c[j]+t*t*b[j])})};
function iniciaMapa(){
  const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let map=null,carro,quadro,atual=20,pronto=false;
  const linha=c=>({type:'Feature',geometry:{type:'LineString',coordinates:c}});
  function vai(d){
    atual=d;if(!pronto)return;const c=CAP[d];
    map[calmo?'jumpTo':'flyTo']({center:c.center,zoom:c.zoom,pitch:c.pitch||0,bearing:c.bearing||0,speed:.7,padding:{bottom:innerHeight*.45,top:0,left:0,right:0}});
    cancelAnimationFrame(quadro);const pernas=[c.leg,c.depois].filter(Boolean);
    if(!pernas.length){map.getSource('perna').setData(linha([]));carro.getElement().hidden=true;return}
    const pts=pernas.flatMap(p=>curva(p)),t0=performance.now();carro.getElement().hidden=false;
    (function anda(t){const f=calmo?1:Math.min(1,(t-t0)/(2600*pernas.length)),i=Math.max(1,Math.round(f*(pts.length-1)));
      map.getSource('perna').setData(linha(pts.slice(0,i+1)));carro.setLngLat(pts[i]);carro.getElement().textContent=pernas[Math.min(pernas.length-1,Math.floor(i/81))][3];
      if(f<1)quadro=requestAnimationFrame(anda)})(t0);
  }
  try{
    map=new maplibregl.Map({container:'mapa',interactive:false,attributionControl:false,center:CAP[20].center,zoom:CAP[20].zoom,style:{version:8,sources:{
      longe:{type:'geojson',data:'longe.json'},perto:{type:'geojson',data:'perto.json'},
      rota:{type:'geojson',data:{type:'FeatureCollection',features:[[GYN,MVA,.12],[MVD,COL,.18],[COL,BUE,.25],[BUE,MVD,.3],[MVD,PDE,-.15]].map(p=>linha(curva(p)))}},
      perna:{type:'geojson',data:linha([])}},
      layers:[{id:'mar',type:'background',paint:{'background-color':'#a9d6dc'}},
      {id:'longe',type:'fill',source:'longe',maxzoom:5.5,paint:{'fill-color':'#f3e3b8'}},
      {id:'longe-l',type:'line',source:'longe',maxzoom:5.5,paint:{'line-color':'#1b2a4a','line-width':1}},
      {id:'perto',type:'fill',source:'perto',minzoom:5.5,paint:{'fill-color':'#f3e3b8'}},
      {id:'perto-l',type:'line',source:'perto',minzoom:5.5,paint:{'line-color':'#1b2a4a','line-width':1.4}},
      {id:'rota',type:'line',source:'rota',paint:{'line-color':'#1b2a4a','line-opacity':.35,'line-width':2,'line-dasharray':[2,2]}},
      {id:'brilho',type:'line',source:'perna',layout:{'line-cap':'round'},paint:{'line-color':'#f4ac1c','line-width':14,'line-blur':12,'line-opacity':.7}},
      {id:'perna',type:'line',source:'perna',layout:{'line-cap':'round'},paint:{'line-color':'#c8321f','line-width':4}}]}});
    [['Goiânia',GYN],['Montevidéu',MVD],['Colonia',COL],['Buenos Aires',BUE],['Punta del Este',PDE]].forEach(([n,p])=>new maplibregl.Marker({element:el('span',{className:'nomec'+(n==='Goiânia'||n==='Montevidéu'?'':' perto')},n),anchor:'top',offset:[0,8]}).setLngLat(p).addTo(map));
    carro=new maplibregl.Marker({element:el('span',{className:'pino'})}).setLngLat(GYN).addTo(map);
    const zoom=()=>$('mapa').classList.toggle('de-longe',map.getZoom()<5.5);map.on('zoom',zoom);zoom();
    map.on('load',()=>{pronto=true;window.mapaPronto=true;vai(atual)});
  }catch(e){console.warn('mapa indisponível',e)}
  const s=scrollama();s.setup({step:'.passo',offset:.6}).onStepEnter(({element})=>vai(Number(element.id.slice(4))));
  addEventListener('resize',()=>{s.resize();map?.resize()});
}
