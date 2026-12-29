// Guia prático: clima, roupa, hotéis e localização dos passeios.
// Clima: valores típicos de janeiro (pesquisa de 29/12/2026), não é previsão.
const CIDADES={
  mvd:{nome:'Montevidéu',noites:'20 a 23/01',clima:'máx. 27° · mín. 20°',nota:'Quente, com vento do rio à noite.',bairro:'Pocitos ou Punta Carretas pela rambla; Centro para ir a pé ao desfile na 18 de Julio.',chegada:'Pouso às 17:50. No hotel por volta das 19:30 (estimativa com imigração, malas e trajeto).'},
  col:{nome:'Colonia',noites:'23 a 24/01',clima:'parecido com Montevidéu (estimativa)',nota:'Sol forte nas ruas de pedra.',bairro:'Bairro histórico, para ver o pôr do sol a pé.',chegada:'Ônibus chega 11:50. Deixem a mala perto de 12:10; o quarto costuma liberar à tarde.'},
  bue:{nome:'Buenos Aires',noites:'24 a 27/01',clima:'máx. 28° · mín. 20°',nota:'Abafado, com uns 7 dias de chuva no mês.',bairro:'Palermo Soho (bares), Recoleta (calma) ou San Telmo (tango).',chegada:'Barco chega 12:50. No hotel perto de 13:30 (estimativa).'},
  pde:{nome:'Punta del Este',noites:'27 a 30/01',clima:'máx. 26° · mín. 18°',nota:'Venta, esfria à noite e o índice UV pode chegar a 11.',bairro:'Península (tudo perto) ou La Barra (clima de praia). Com carro, José Ignacio fica no caminho.',chegada:'Depende do barco que vocês comprarem no dia 27: provavelmente fim de tarde.'}};
const DIA_CIDADE={20:'mvd',21:'mvd',22:'mvd',23:'col',24:'bue',25:'bue',26:'bue',27:'pde',28:'pde',29:'pde',30:'pde'};
const ROUPA={20:'Conforto no avião e um casaco leve na mochila para a rambla.',21:'Desfile: tênis, roupa leve que possa sujar, pochete na frente, casaco fino.',22:'Museu: roupa discreta. Praia: sunga. Noite: algo colorido para o samba.',23:'Sapato firme (rua de pedra), chapéu e protetor.',24:'Feira: tênis e bolsa na frente. Barco tem ar-condicionado, levem uma camada.',25:'Muito a pé: tênis. Jantar: camisa de linho.',26:'Manhã sóbria. Tango: sapato de sola lisa, que deslize, e camisa que aguente suor.',27:'Estrada: bermuda e casaco à mão para o pôr do sol na península.',28:'Praia sem estrutura: água, guarda-sol, protetor. Casapueblo: algo claro para a foto.',29:'Vento à noite: calça leve, moletom e canga para o cinema.',30:'Roupa de voo separada na véspera e documentos no bolso.'};
const MALA=['Camisetas e camisas leves, de preferência linho ou algodão','1 casaco corta-vento e 1 moletom','2 sungas e chinelo','Tênis já amaciado e um sapato para o tango','Chapéu, óculos, protetor FPS 50 e hidratante','Guarda-chuva pequeno','Uma roupa de carnaval com brilho','Adaptador de tomada: conferir os modelos do hotel','Peso: o barco permite 20 kg por pessoa'];
// Busca no mapa para cada horário do roteiro, na mesma ordem de DIAS. Vazio = sem lugar fixo.
const ONDE={20:['Aeroporto de Goiânia','Aeropuerto de Carrasco','Rambla de Pocitos Montevideo'],21:['Puerta de la Ciudadela Montevideo','Mercado del Puerto Montevideo','Plaza de la Diversidad Sexual Montevideo','Avenida 18 de Julio Montevideo'],22:['Museo de la Memoria Montevideo','Playa Ramírez Montevideo','Avenida 18 de Julio Montevideo'],23:['Terminal Tres Cruces Montevideo','Terminal de ómnibus Colonia del Sacramento','Calle de los Suspiros Colonia','Bastión del Carmen Colonia'],24:['Puerto de Colonia del Sacramento','','Terminal Buquebus Puerto Madero','Feria de San Telmo Buenos Aires','Reserva Ecológica Costanera Sur'],25:['Cementerio de la Recoleta','MALBA Buenos Aires','Rosedal de Palermo','Palermo Soho Buenos Aires'],26:['Museo Sitio de Memoria ESMA','Plaza de Mayo Buenos Aires','Caminito La Boca','Tango Queer San Telmo Buenos Aires'],27:['Terminal Buquebus Puerto Madero','Aeropuerto de Carrasco','','Península de Punta del Este'],28:['Playa Chihuahua Punta del Este','Mirador Punta Ballena','Casapueblo Punta Ballena'],29:['Puente Laguna Garzón','Faro de José Ignacio','Pueblo Garzón Uruguay','José Ignacio Uruguay',''],30:['','Aeropuerto de Carrasco','Aeropuerto de Carrasco','Aeroporto de Goiânia']};
let hoteis={};
const liga=(u,t)=>el('a',{className:'botao',href:u,target:'_blank',rel:'noopener'},t);
const busca=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
function rota(d){
  const c=DIA_CIDADE[d],h=hoteis[c]?.endereco;
  // Dias de viagem entre cidades não têm rota única.
  if([20,23,24,27,30].includes(d))return null;
  const p=[h,...ONDE[d]].filter(Boolean);
  return p.length>1?liga('https://www.google.com/maps/dir/'+p.map(encodeURIComponent).join('/'),h?'Caminho do dia, saindo do hotel':'Caminho do dia'):null;
}
function desenhaPratico(){
  DIAS.forEach(x=>{const r=rota(x.d);$('rota-'+x.d).replaceChildren(...(r?[r]:[]))});
  $('hoteis').replaceChildren(...Object.entries(CIDADES).map(([k,c])=>{
    const h=hoteis[k]||{},campo=(rot,a)=>el('input',{placeholder:rot,ariaLabel:rot+' em '+c.nome,...a});
    const nome=campo('Nome do hotel',{value:h.nome||'',required:true}),end=campo('Endereço',{value:h.endereco||''}),hora=campo('Horário de check-in',{type:'time',value:h.checkin||''});
    const aviso=el('p',{className:'larga peq',role:'status'});
    const form=el('form',{className:'form',onsubmit:async e=>{e.preventDefault();if(await grava('hoteis',{nome:nome.value.trim(),endereco:end.value.trim(),checkin:hora.value},k))aviso.textContent='Guardado.'}},nome,end,el('label',{className:'larga peq'},'Check-in a partir de ',hora),el('button',{type:'submit',className:'forte larga'},'Guardar hotel'),aviso);
    return el('article',{className:'ideia'},el('h3',{},c.nome),el('p',{className:'peq suave'},'Noites de '+c.noites),
      el('p',{},el('b',{},'Clima: '),c.clima+'. '+c.nota),el('p',{},el('b',{},'Chegada: '),c.chegada),
      h.nome?el('p',{},el('b',{},'Hotel: '),h.nome+(h.checkin?' · check-in '+h.checkin:'')):el('p',{},el('b',{},'Onde ficar: '),c.bairro),
      el('p',{className:'fila'},liga(busca(h.nome?h.nome+' '+(h.endereco||c.nome):'hotel '+c.nome),h.nome?'Ver o hotel no mapa':'Procurar hotéis'),
        liga('https://www.google.com/search?q='+encodeURIComponent('previsão do tempo '+c.nome),'Previsão atual')),
      el('details',{},el('summary',{},h.nome?'Editar hotel':'Anotar o hotel'),form));
  }));
}
function montaPratico(){
  DIAS.forEach(x=>{
    const cartao=document.querySelector('#dia-'+x.d+' .cartao'),itens=cartao.querySelector('.plano').children;
    ONDE[x.d].forEach((q,i)=>{if(q&&itens[i])itens[i].lastChild.append(' ',el('a',{href:busca(q),target:'_blank',rel:'noopener',ariaLabel:'Ver no mapa: '+q},'📍'))});
    cartao.querySelector('.plano').before(el('p',{className:'tempo'},el('b',{},'Tempo típico: '),CIDADES[DIA_CIDADE[x.d]].clima,el('br'),el('b',{},'Vistam: '),ROUPA[x.d]));
    cartao.querySelector('.obvio').before(el('p',{className:'fila',id:'rota-'+x.d}));
  });
  $('mala').replaceChildren(...MALA.map(t=>el('li',{},el('span',{},t))));
  desenhaPratico();
}
