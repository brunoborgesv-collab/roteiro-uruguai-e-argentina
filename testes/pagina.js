const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>{let f=path.join('site',decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('site/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',jpg:'image/jpeg'}[f.split('.').pop()]||'text/plain'});r.end(d)})});
srv.listen(8765,async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>['error','warning'].includes(m.type())&&errs.push(m.text().slice(0,90)));
await p.addInitScript(()=>{const S={checks:{a:{texto:'teste',feito:false,ordem:1}},itens:{},votes:{},gastos:{},diario:{},hoteis:{}},L={};
const snap=c=>L[c]&&L[c]({docs:Object.entries(S[c]).map(([id,d])=>({id,data:()=>({...d})}))});
const ref=(c,id)=>({set:async d=>{S[c][id]=d;snap(c)},update:async d=>{Object.assign(S[c][id],d);snap(c)},delete:async()=>{delete S[c][id];snap(c)}});
const sample=async(h,o={})=>{if(!o.tools){o.onText&&o.onText({text:'cronica ok'});return{text:o.images?'legenda ok':'cronica ok'}}await o.tools[0].execute({dia:22,titulo:'vindo do pequi'});o.onText({text:'oi'});return{text:'Resposta teste'}};sample.limits=async()=>({webSearch:true,images:{}});
const caps={assets:{upload:async b=>{window.subiu=b.size;return{id:'abc123'}},delete:async()=>({})},db:{doc:x=>ref(...x.split('/')),collection:c=>({doc:id=>ref(c,id),onSnapshot:f=>{L[c]=f;snap(c)}})},sample,tts:{speak:async t=>{window.falou=t}}};
window.claude={use:async n=>caps[n]}});
await p.goto('http://localhost:8765/');await p.waitForTimeout(2500);const r={mapa:await p.evaluate(()=>!!window.mapaPronto)};
const shot=async n=>p.screenshot({path:`capturas/${n}.png`});
await shot('hero');
for(const d of [20,22,23,27]){await p.evaluate(d=>{const e=document.getElementById('dia-'+d);scrollTo(0,e.offsetTop+document.getElementById('historia').offsetTop-innerHeight*.15)},d);await p.waitForTimeout(6500);await shot('dia'+d);
 await p.evaluate(()=>scrollBy(0,innerHeight*.5));await p.waitForTimeout(800);await shot('dia'+d+'b')}
await p.evaluate(()=>{const c=document.querySelectorAll('.cidade')[1];c.scrollIntoView()});await p.waitForTimeout(900);await shot('cidade');
r.larg={};for(const a of ['guia','viagem','ideias','diario','pequi','bilhetes','nos']){await p.evaluate(a=>location.hash=a,a);await p.waitForTimeout(400);r.larg[a]=await p.evaluate(()=>document.documentElement.scrollWidth);if(a!=='viagem')await shot(a)}
await p.click('nav a[href="#ideias"]');await p.click('#ideias article >> nth=0 >> text=Quero');await p.click('[data-eu=f]');await p.click('#ideias article >> nth=0 >> text=Quero');r.match=await p.locator('.match').count();
await p.click('#ideias article >> nth=0 >> text=+ no dia');
await p.click('nav a[href="#pequi"]');await p.fill('#pergunta','oi');await p.click('#fChat button.forte');await p.waitForTimeout(300);r.chat=await p.locator('.msg').allTextContents();
await p.click('#saudacao .ouvir');r.falou=await p.evaluate(()=>!!window.falou);
await p.click('nav a[href="#nos"]');await p.fill('#gDesc','jantar');await p.fill('#gValor','1.200,50');await p.click('#fGasto button');r.saldo=await p.textContent('#saldo');
r.dia22=(await p.textContent('#meus-22')).includes('vindo do pequi');
await p.click('nav a[href="#diario"]');await p.click('#dSente >> text=Riso');await p.setInputFiles('#dFoto','site/f/mvd.jpg');await p.click('#dLegenda');await p.waitForTimeout(300);r.legenda=await p.inputValue('#dTexto');await p.click('#dSalvar');await p.waitForTimeout(500);r.diario=await p.locator('#paginas article').count();r.subiu=await p.evaluate(()=>window.subiu>0);await p.click('#dCronica');await p.waitForTimeout(200);r.cronica=await p.textContent('#cronica');await shot('diario2');
await p.click('nav a[href="#ideias"]');await p.click('#arrepios article >> nth=0 >> text=pôr no dia');r.arrepios=await p.locator('#arrepios article').count();await p.evaluate(()=>scrollTo(0,0));await shot('arrepios');await p.evaluate(()=>document.getElementById('trends').scrollIntoView());await shot('trends');
for(const d of [22,29]){await p.click('nav a[href="#viagem"]');await p.waitForTimeout(300);await p.evaluate(d=>{const e=document.getElementById('dia-'+d);scrollTo(0,e.offsetTop+document.getElementById('historia').offsetTop+innerHeight*.3)},d);await p.waitForTimeout(3000);await shot('foto'+d)}
await p.click('nav a[href="#guia"]');await p.click('#hoteis article >> nth=0 >> summary');await p.fill('[aria-label="Nome do hotel em Montevidéu"]','Hotel Teste');await p.fill('[aria-label="Endereço em Montevidéu"]','Rua Um 100');await p.click('#hoteis article >> nth=0 >> text=Guardar hotel');await p.waitForTimeout(300);
r.hotel=(await p.textContent('#hoteis article >> nth=0')).includes('Hotel: Hotel Teste');r.rota=await p.getAttribute('#rota-21 a','href');r.pinos=await p.locator('#passos .plano a').count();await p.evaluate(()=>scrollTo(0,0));await shot('guia');
await p.click('nav a[href="#viagem"]');await p.waitForTimeout(300);await p.evaluate(()=>document.querySelector('#dia-21 .tempo').scrollIntoView({block:'center'}));await p.waitForTimeout(2500);await shot('tempo21');
r.quebradas=await p.evaluate(async()=>{const l=[...document.images].filter(i=>!i.src.startsWith('data')&&!i.src.includes('_blob'));l.forEach(i=>i.loading='eager');await Promise.all(l.map(i=>i.decode().catch(()=>{})));return l.filter(i=>!i.naturalWidth).map(i=>i.src)});
r.errs=errs.slice(0,8);console.log(JSON.stringify(r));await b.close();srv.close()});
