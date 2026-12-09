SHINOBI REALMS — ONLINE NA NUVEM (joga horas com o amigo, sem depender do celular de ninguém)

Por que isso é mais estável: o servidor roda na internet (Render/Replit), não no Pydroid.
O Android não pode "dormir" o servidor, e a conexão é por HTTPS/WSS, que também liga o
"manter tela acesa" do jogo (só funciona em https).

=== OPÇÃO A — RENDER (grátis, recomendado) ===
1) Crie conta grátis em github.com e um repositório novo (ex.: shinobi-online).
2) No repositório: "Add file > Upload files" e envie TODOS os arquivos desta pasta
   (server.js, index.html, package.json, render.yaml, Dockerfile). Confirme (Commit).
3) Crie conta grátis em render.com (entre com o GitHub) > New > Web Service >
   escolha o repositório. Build Command: npm install   Start Command: node server.js
   Plano: Free. Clique em Create.
4) Em ~2 minutos aparece o link (https://shinobi-online-xxxx.onrender.com).
5) Os DOIS abrem esse mesmo link no Chrome, criam o personagem e entram na MESMA sala
   (padrão "sala1"; para outra sala use o campo de sala ou ?room=nome no link).
   Dica: teste o link + /ping  (deve aparecer "ok").
Obs.: no plano grátis o servidor "dorme" após ~15 min SEM ninguém jogar; o primeiro acesso
depois disso demora ~30–60 s para acordar. Durante o jogo ele não dorme.

=== OPÇÃO B — REPLIT (grátis, mais simples no celular) ===
1) replit.com > Create Repl > Node.js. Apague os arquivos de exemplo.
2) Envie server.js, index.html e package.json (Upload file). Clique em Run.
3) Copie o link da aba Webview/"Open in new tab" e mande para o amigo.
Obs.: no plano grátis o Repl pode parar quando você fecha a aba; mantenha-a aberta.

=== MODO ANTIGO (Wi-Fi local) ===
shinobi_server.py continua funcionando, mas depende do celular que roda o Pydroid ficar acordado.

=== SE AINDA CAIR ===
- Mantenha a tela ligada (o jogo pede isso sozinho em https) e tire a economia de bateria do Chrome.
- Anote se apareceu "Ressincronizando" ou "⚠ erro" na tela.
