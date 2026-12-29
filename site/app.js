const $=id=>document.getElementById(id);
const el=(tag,attrs={},...kids)=>{const e=document.createElement(tag);for(const[k,v]of Object.entries(attrs))k in e&&k!=='list'?e[k]=v:e.setAttribute(k,v);e.append(...kids.filter(k=>k!=null&&k!==false));return e};
const mapsLink=q=>el('a',{href:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q),target:'_blank',rel:'noopener'},'ver no mapa');
const guarda={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const hot=window.claude?.hot?.data||{};
let db=null,tts=null,sample=null,eu=guarda.get('eu')||'b',filtro='';
const dados={checks:[],itens:[],votes:{},gastos:[],diario:[]};
let assets=null,sente='';

// contagem
const n=Math.ceil((Date.parse('2027-01-20T00:00:00-03:00')-Date.now())/864e5);
$('dias').textContent=n>0?n:'';$('diasTxt').textContent=n>1?'dias para o embarque':n===1?'dia para o embarque':'a viagem começou';

// Pequi
const capivara=texto=>{const d=el('div',{className:'capivara'});d.append($('capivara').content.cloneNode(true),el('div',{style:'flex:1;min-width:0'},el('p',{},texto),
  el('button',{type:'button',className:'mini ouvir',hidden:!tts,onclick:async()=>{try{await tts.speak(texto.slice(0,2000),{language:'pt-BR',voice:'buttery'})}catch{}}},'🔊 Ouvir')));return d};
function diz(t){$('saudacao').replaceChildren(capivara(t))}

// capítulos da viagem
const FOTO_DIA={20:'f/mvd-praia',21:'f/mvd',22:'f/mvd',29:'arte/cinema',23:'arte/colonia',24:'f/baires',25:'f/baires-col',26:'f/caminito',27:'f/punta-dock',28:'arte/punta',30:'f/mvd-praia'};
const CAPAS={23:['colonia','Colonia','Pedra, buganvília e o sol caindo no rio.'],24:['baires','Buenos Aires','Três noites de tango, livro e luta.'],27:['punta','Punta del Este','Areia, vento e silêncio para fechar.']};
const foto=(nome,alt)=>el('img',{src:nome+'.jpg',alt,loading:'lazy'});
function montaHistoria(){
  const p=$('passos');
  DIAS.forEach(x=>{
    if(CAPAS[x.d]){const[f,nome,frase]=CAPAS[x.d];p.append(el('section',{className:'cidade'},el('p',{className:'olho'},`a partir de ${x.d}/01`),el('h2',{},nome),el('p',{},frase),el('div',{className:'cartaz'},foto('arte/'+f,'Ilustração de '+nome))))}
    const topo=el('div',{className:'foto'});FOTO_DIA[x.d]?topo.append(foto(FOTO_DIA[x.d],x.c)):topo.innerHTML=ARTE[x.c];
    const hora=el('input',{type:'time',ariaLabel:'Hora'}),titulo=el('input',{required:true,placeholder:'O que vocês querem fazer?',ariaLabel:'O quê'});
    const form=el('form',{className:'form',onsubmit:async e=>{e.preventDefault();if(await grava('itens',{data:'2027-01-'+x.d,hora:hora.value,titulo:titulo.value.trim(),tipo:'Nosso',nota:''}))form.reset()}},hora,titulo,el('button',{className:'forte larga',type:'submit'},'Adicionar'));
    p.append(el('div',{className:'passo',id:'dia-'+x.d},el('article',{className:'cartao'},topo,el('p',{className:'olho'},`${x.s} ${x.d}/01 · ${x.c}`),el('h2',{},x.t),
      el('ul',{className:'plano'},...x.p.map(([h,t])=>el('li',{},el('span',{className:'hora'},h||'·'),el('span',{},t)))),el('ul',{className:'plano',id:'meus-'+x.d}),
      el('p',{className:'obvio'},el('b',{},'Fora do óbvio. '),x.x),capivara(x.k),el('details',{},el('summary',{},'+ pôr algo nosso neste dia'),form))));
  });
}
function desenhaDia(){for(const x of DIAS)$('meus-'+x.d).replaceChildren(...dados.itens.filter(i=>!/^d\d\d$/.test(i.id)&&i.data==='2027-01-'+x.d).map(i=>el('li',{},el('span',{className:'hora'},i.hora||'·'),el('span',{style:'flex:1'},i.titulo),apaga('itens',i.id))))}
function apaga(col,id){const b=el('button',{type:'button',className:'mini'},'apagar');b.onclick=()=>{if(b.dataset.ok)return db.doc(col+'/'+id).delete().catch(falhou);b.dataset.ok=1;b.textContent='confirmar';setTimeout(()=>{delete b.dataset.ok;b.textContent='apagar'},3000)};return b}
function falhou(){diz('Ih, não consegui salvar. Confiram se a página está aberta no Claude com permissão de edição.')}
async function grava(col,doc,id){if(!db){falhou();return false}try{await db.collection(col).doc(id||Date.now().toString(36)+Math.random().toString(36).slice(2,6)).set(doc);return true}catch{falhou();return false}}
// ideias e votos
function desenhaIdeias(){
  document.querySelectorAll('[data-eu]').forEach(b=>b.ariaPressed=String(b.dataset.eu===eu));
  $('filtros').replaceChildren(...[['','Tudo'],...Object.entries(TRILHAS)].map(([k,v])=>el('button',{type:'button',className:'mini',ariaPressed:String(filtro===k),onclick:()=>{filtro=k;desenhaIdeias()}},v)));
  $('ideias').replaceChildren(...IDEIAS.filter(i=>!filtro||i[1]===filtro).map(([id,tr,d,t,txt,q])=>{
    const v=dados.votes[id]||{},match=v.b==='sim'&&v.f==='sim';
    const voto=(val,rot)=>el('button',{type:'button',className:'mini',ariaPressed:String(v[eu]===val),onclick:async()=>{if(!db)return falhou();try{await db.doc('votes/'+id).set({...v,[eu]:v[eu]===val?'':val});if(val==='sim')diz(v[eu==='b'?'f':'b']==='sim'?`Os dois querem ${t}. Casou! 💘`:`Anotei seu sim para ${t}. Falta o outro.`)}catch{falhou()}}},rot);
    const rot=x=>x==='sim'?'quero':x==='nao'?'passo':x==='talvez'?'talvez':'sem voto';
    return el('article',{className:'ideia'+(match?' match':'')},id==='real'&&el('div',{className:'foto'},foto('f/real','Praça de touros Real de San Carlos')),el('p',{className:'fila'},el('span',{className:'tag'},TRILHAS[tr]),el('span',{className:'tag'},d+'/01'),match&&el('b',{},'💘 os dois querem')),
      el('h3',{},t),el('p',{},txt,' ',mapsLink(q)),el('p',{className:'fila'},voto('sim','Quero'),voto('talvez','Talvez'),voto('nao','Passo'),el('button',{type:'button',className:'mini',onclick:async()=>{if(await grava('itens',{data:'2027-01-'+d,hora:'',titulo:t,tipo:'Ideia',nota:''},'idea-'+id))diz(`Pus "${t}" no dia ${d}.`)}},'+ no dia '+d)),
      el('p',{className:'peq suave'},`Pessoa A: ${rot(v.b)} · Pessoa B: ${rot(v.f)}`));
  }));
}
document.querySelectorAll('[data-eu]').forEach(b=>b.onclick=()=>{eu=b.dataset.eu;guarda.set('eu',eu);desenhaIdeias()});

// pendências
function desenhaChecks(){
  const l=[...dados.checks].sort((a,b)=>a.ordem-b.ordem),ab=l.filter(c=>!c.feito).length;
  $('estado').textContent=l.length?ab+' em aberto':'Nenhuma pendência.';
  $('checks').replaceChildren(...l.map(c=>{const i=el('input',{type:'checkbox',checked:c.feito,id:'c-'+c.id});i.onchange=()=>db.doc('checks/'+c.id).update({feito:i.checked}).catch(falhou);
    return el('li',{className:c.feito?'feito':''},el('label',{},i,el('span',{},c.texto)),apaga('checks',c.id))}));
}
$('fCheck').onsubmit=async e=>{e.preventDefault();if(await grava('checks',{texto:$('cTexto').value.trim(),feito:false,ordem:Date.now()}))e.target.reset()};

// gastos
function desenhaGastos(){
  const nome={b:'Pessoa A',f:'Pessoa B'},tot={};
  $('gastos').replaceChildren(...dados.gastos.map(g=>{tot[g.moeda]??={b:0,f:0};tot[g.moeda][g.quem]+=g.valor;return el('li',{},el('span',{className:'quando'},`${g.moeda} ${g.valor.toFixed(2)}`),el('span',{style:'flex:1'},`${g.desc} · ${nome[g.quem]}`),apaga('gastos',g.id))}));
  $('saldo').textContent=Object.entries(tot).map(([m,t])=>{const d=(t.b-t.f)/2;return d?`${m}: ${d>0?'Pessoa B':'Pessoa A'} deve ${Math.abs(d).toFixed(2)}`:`${m}: quites`}).join(' · ');
}
$('fGasto').onsubmit=async e=>{e.preventDefault();let t=$('gValor').value.trim();if(t.includes(','))t=t.replace(/\./g,'').replace(',','.');const valor=Number(t);
  if(!(valor>0))return diz('Esse valor eu não entendi. Escreve assim: 45,90');
  if(await grava('gastos',{desc:$('gDesc').value.trim(),valor,moeda:$('gMoeda').value,quem:$('gQuem').value}))e.target.reset()};

// conversa
const conversa=Array.isArray(hot.conversa)?hot.conversa:[];let corta=null;
window.claude?.hot?.snapshot(()=>({conversa,y:scrollY}));
const bolha=(quem,t)=>{const b=el('div',{className:'msg '+quem},t);$('chat').append(b);return b};
conversa.forEach(m=>bolha(m.role==='user'?'eu':'ele',m.content));
function instrucoes(){return `Você é o Pequi, uma capivara do cerrado goiano, guia de viagem de um casal gay, Pessoa A e Pessoa B. Fale português do Brasil, com carinho, humor leve e opinião própria; discorde quando o plano for ruim. Respostas curtas, sem markdown. Não invente horários nem preços: diga quando precisa confirmar. Viagem: 20 a 30 de janeiro de 2027.
ROTEIRO SUGERIDO: ${DIAS.map(d=>`${d.d}/01 ${d.c}: ${d.p.map(p=>p.join(' ').trim()).join('; ')}`).join(' | ')}
ACRESCENTADO POR ELES: ${dados.itens.filter(i=>!/^d\d\d$/.test(i.id)).map(i=>i.data.slice(8)+'/01 '+i.titulo).join('; ')||'nada'}
PENDÊNCIAS ABERTAS: ${dados.checks.filter(c=>!c.feito).map(c=>c.texto).join('; ')||'nenhuma'}`}
const ferramentas=[
 {name:'por_no_roteiro',description:'Adiciona um programa a um dia da viagem. Use só quando pedirem.',inputSchema:{type:'object',properties:{dia:{type:'integer',minimum:20,maximum:30},hora:{type:'string'},titulo:{type:'string'}},required:['dia','titulo']},execute:async a=>{const d=Number(a.dia);if(!(d>=20&&d<=30))throw new Error('dia fora da viagem');if(!await grava('itens',{data:'2027-01-'+d,hora:String(a.hora||''),titulo:String(a.titulo).slice(0,140),tipo:'Pequi',nota:''}))throw new Error('não salvou');return 'ok'}},
 {name:'criar_pendencia',description:'Cria uma pendência. Use só quando pedirem.',inputSchema:{type:'object',properties:{texto:{type:'string'}},required:['texto']},execute:async a=>{if(!await grava('checks',{texto:String(a.texto).slice(0,200),feito:false,ordem:Date.now()}))throw new Error('não salvou');return 'ok'}}];
async function pergunta(q){
  if(!sample||corta)return;
  bolha('eu',q);const r=bolha('ele','Pensando…');corta=new AbortController();
  const hist=[{role:'user',content:instrucoes()},{role:'assistant',content:'Combinado.'},...conversa.slice(-8),{role:'user',content:q}];
  try{
    const lim=await sample.limits(),web=$('web').checked&&lim.webSearch;
    if(web)hist[0].content=hist[0].content.replace(/Pessoa A e Pessoa B/,'que viaja junto').split('PENDÊNCIAS')[0]+'Nas buscas, não use nomes de pessoas nem dados pessoais.';
    const res=await sample(hist,{signal:corta.signal,cache:false,onText:({text})=>r.textContent=text,...(web?{webSearch:true}:{tools:ferramentas})});
    r.textContent=res.text;conversa.push({role:'user',content:q},{role:'assistant',content:res.text});
    (res.sources||[]).filter(s=>/^https:\/\//.test(s.url)).slice(0,5).forEach(s=>r.append(el('br'),el('a',{href:s.url,target:'_blank',rel:'noopener'},s.title||s.url)));
  }catch(e){r.textContent=e?.code==='rate_limited'?'Muita conversa de uma vez. Tentem daqui a pouco.':e?.name==='AbortError'||e?.code==='aborted'?'Parei.':'Não consegui responder agora.'}
  corta=null;
}
$('fChat').onsubmit=e=>{e.preventDefault();const q=$('pergunta').value.trim();if(q&&sample&&!corta){$('pergunta').value='';pergunta(q)}};
$('parar').onclick=()=>corta?.abort();
$('atalhos').append(...['Critique o nosso roteiro sem dó','Me surpreenda num dia','Plano B se chover em Punta','Um jantar romântico em Buenos Aires'].map(q=>el('button',{type:'button',className:'mini',onclick:()=>pergunta(q)},q)));

// arrepios e tendências
function montaArrepios(){
  $('arrepios').replaceChildren(...ARREPIOS.map(([d,t,s,cena,verdade,foto,conf],i)=>el('article',{className:'ideia arrepio'},el('p',{className:'fila'},el('span',{className:'sente'},s),el('span',{className:'tag'},d+'/01')),
    el('h3',{},t),el('p',{},cena),el('p',{},el('b',{},'A verdade: '),verdade),el('p',{},el('b',{},'A foto: '),foto),el('p',{className:'peq suave'},conf),
    el('p',{className:'fila'},el('button',{type:'button',className:'mini',onclick:async e=>{const b=e.target;if(await grava('itens',{data:'2027-01-'+d,hora:'',titulo:t,tipo:'Arrepio',nota:''},'arrepio-'+i))b.textContent='Está no dia '+d+' ✓'}},'+ pôr no dia '+d)))));
  $('cortes').replaceChildren(...CORTES.map(([t,x])=>el('li',{},el('span',{},el('b',{},t+'. '),x))));
  const link=(u,t)=>el('a',{className:'botao',href:u,target:'_blank',rel:'noopener'},t);
  $('trends').replaceChildren(...TRENDS.map(([c,q,l,ideia])=>el('article',{className:'ideia'},el('h3',{},c),el('ul',{className:'plano'},...l.map(x=>el('li',{},x))),el('p',{},el('b',{},'Trend de vocês: '),ideia),
    el('p',{className:'fila'},link('https://www.tiktok.com/search?q='+encodeURIComponent(q),'TikTok agora'),link('https://www.instagram.com/explore/search/keyword/?q='+encodeURIComponent(q),'Instagram'),
      el('button',{type:'button',className:'mini busca',hidden:!sample,onclick:()=>{location.hash='pequi';$('web').checked=true;pergunta(`Pesquise o que está em alta agora em ${c}: lugares, eventos e tendências de vídeo para um casal gay em janeiro. Diga de quando é cada informação.`)}},'🐾 Pequi, pesquise')))));
}
// diário
const NOME={b:'Pessoa A',f:'Pessoa B'};
function momento(){const d=Number($('dDia').value),a=ARREPIOS.find(x=>x[0]===d),x=DIAS.find(y=>y.d===d);$('dMomento').textContent='Missão do dia: '+(a?a[5]:'uma foto de '+x.t.toLowerCase()+' que só vocês entenderiam.')}
function montaDiario(){
  const hoje=new Date(),d=hoje.getFullYear()===2027&&hoje.getMonth()===0?hoje.getDate():20;
  $('dDia').replaceChildren(...DIAS.map(x=>el('option',{value:x.d},`${x.d}/01 · ${x.c}`)));$('dDia').value=d>=20&&d<=30?d:20;$('dQuem').value=eu;$('dDia').onchange=momento;momento();
  const chips=()=>$('dSente').replaceChildren(...['Arrepio','Riso','Paz','Encanto','Perrengue'].map(s=>el('button',{type:'button',className:'mini',ariaPressed:String(sente===s),onclick:()=>{sente=sente===s?'':s;chips()}},s)));chips();
  const menor=async f=>{const im=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,1600/Math.max(im.width,im.height)),c=el('canvas',{width:Math.round(im.width*k),height:Math.round(im.height*k)});c.getContext('2d').drawImage(im,0,0,c.width,c.height);return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(),'image/jpeg',.85))};
  const aviso=t=>$('dAviso').textContent=t;
  $('fDiario').onsubmit=async e=>{e.preventDefault();const f=$('dFoto').files[0],texto=$('dTexto').value.trim();
    if(!f&&!texto&&!sente)return aviso('Escolham uma sensação, uma foto ou uma frase.');
    if(!db)return aviso('O diário só salva com a página aberta no Claude.');
    $('dSalvar').disabled=true;aviso('Guardando…');
    try{let foto='';if(f&&assets)foto=(await assets.upload(await menor(f),{type:'image/jpeg'})).id;
      const ok=await grava('diario',{dia:Number($('dDia').value),quem:$('dQuem').value,sente,texto:texto.slice(0,1000),foto,ts:Date.now()});
      if(!ok)throw 0;$('dTexto').value='';$('dFoto').value='';sente='';chips();aviso(f&&!foto?'Guardei o texto. A foto não subiu: falta acesso de editor.':'Guardado. 💛')}
    catch{aviso('Não consegui guardar. Tentem de novo.')}
    $('dSalvar').disabled=false};
  $('dLegenda').onclick=async()=>{const f=$('dFoto').files[0];if(!f)return aviso('Escolham a foto primeiro.');aviso('O Pequi está olhando…');
    try{const r=await sample('Sugira uma legenda curta, carinhosa e bem-humorada, em português do Brasil, para esta foto do diário de viagem de um casal. Responda só a legenda. Não descreva o corpo de ninguém nem tente identificar pessoas.',{images:[await menor(f)],cache:false});$('dTexto').value=r.text.trim();aviso('')}catch{aviso('O Pequi não conseguiu ver a foto agora.')}};
  $('dCronica').onclick=async()=>{const l=[...dados.diario].sort((a,b)=>a.dia-b.dia||a.ts-b.ts);const c=$('cronica');c.hidden=false;
    if(!l.length)return c.textContent='Ainda não tem nada no diário.';c.textContent='Escrevendo…';
    try{await sample('Escreva em português do Brasil uma crônica afetiva e curta, sem markdown, usando só o que está nestas anotações. Não invente acontecimentos.\n'+l.map(x=>`${x.dia}/01 ${NOME[x.quem]} [${x.sente}] ${x.texto}`).join('\n'),{cache:false,onText:({text})=>c.textContent=text})}catch{c.textContent='Não consegui escrever agora.'}};
}
function desenhaDiario(){
  const l=[...dados.diario].sort((a,b)=>a.dia-b.dia||a.ts-b.ts);
  $('paginas').replaceChildren(...l.map(x=>{const b=el('button',{type:'button',className:'mini'},'apagar');b.onclick=async()=>{if(!b.dataset.ok){b.dataset.ok=1;b.textContent='confirmar';return}
      try{await db.doc('diario/'+x.id).delete();if(x.foto&&assets)await assets.delete(x.foto)}catch{falhou()}};
    return el('article',{className:'ideia pag'},el('p',{className:'fila'},el('b',{},`${x.dia}/01 · ${NOME[x.quem]||''}`),x.sente&&el('span',{className:'sente'},x.sente)),
      /^[\w-]+$/.test(x.foto||'')&&el('img',{src:'/_blob/'+x.foto,alt:'Foto do dia '+x.dia,loading:'lazy'}),x.texto&&el('p',{},x.texto),el('p',{},b))}));
}

// abas
const ABAS={viagem:'',guia:'',ideias:'',diario:'',pequi:'Oi! Pergunta o que quiser. Só não sei nadar de costas nem prever fila.',bilhetes:'',nos:''};
function aba(){const h=location.hash.slice(1),a=h in ABAS?h:'viagem';for(const k in ABAS)$('a-'+k).hidden=k!==a;
  document.querySelectorAll('nav a').forEach(l=>l.hash==='#'+a?l.setAttribute('aria-current','page'):l.removeAttribute('aria-current'));dispatchEvent(new Event('resize'))}
addEventListener('hashchange',()=>{aba();scrollTo(0,0)});
montaHistoria();desenhaDia();desenhaIdeias();montaArrepios();montaDiario();montaPratico();aba();diz(ABAS.pequi);iniciaMapa();
if(hot.y)scrollTo(0,hot.y);

(async()=>{
  const usa=n=>window.claude?.use?window.claude.use(n):Promise.resolve(null);
  usa('tts').then(t=>{tts=t;document.querySelectorAll('.ouvir').forEach(b=>b.hidden=!t)});
  usa('assets').then(a=>{assets=a;$('semFoto').hidden=!!a;$('dFoto').disabled=!a;if(a)desenhaDiario()});
  usa('sample').then(async s=>{sample=s;document.querySelectorAll('.busca').forEach(b=>b.hidden=!s);$('dCronica').hidden=!s;if(s)$('dLegenda').hidden=!(await s.limits()).images;$('semChat').hidden=!!s;$('fChat').hidden=!s;$('atalhos').hidden=!s});
  db=await usa('db');
  if(!db){$('estado').textContent='A lista aparece para quem abre a página conectado ao Claude.';$('semVoto').hidden=false;return}
  const ouve=(c,f)=>db.collection(c).onSnapshot(s=>f(s.docs.map(d=>({id:d.id,...d.data()}))),()=>diz('Perdi a conexão com os dados. Recarreguem a página.'));
  ouve('checks',l=>{dados.checks=l;desenhaChecks()});
  ouve('itens',l=>{dados.itens=l;desenhaDia()});
  ouve('hoteis',l=>{hoteis=Object.fromEntries(l.map(x=>[x.id,x]));desenhaPratico()});
  ouve('votes',l=>{dados.votes=Object.fromEntries(l.map(v=>[v.id,v]));desenhaIdeias()});
  ouve('gastos',l=>{dados.gastos=l;desenhaGastos()});
  ouve('diario',l=>{dados.diario=l;desenhaDiario()});
})();
