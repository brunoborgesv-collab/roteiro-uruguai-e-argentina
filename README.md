# Roteiro Uruguai e Argentina

Página de viagem (20 a 30 de janeiro de 2027): mapa em capítulos, roteiro, momentos para sentir, diário com foto, guia prático (clima, roupa, hotéis e mapas) e uma capivara guia.

Versão pública: não tem nomes, fotos pessoais, passagens, códigos de reserva nem QR codes.

- `site/` – a página. Para ver: `python3 -m http.server -d site` e abrir http://localhost:8000. Votos, diário, voz e conversa só funcionam quando publicada como artifact do Claude.
- `testes/pagina.js` – teste com Playwright e serviços simulados: `mkdir -p capturas && node testes/pagina.js`.
- `ferramentas/` – `geo.py` gera os contornos do mapa (GeoJSON do Natural Earth em `ferramentas/dados/`); `px.py` baixa fotos do Pexels.

Bibliotecas e fontes: ver `site/LICENCAS.txt`.
