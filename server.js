// Shinobi Realms — servidor ONLINE na nuvem (relay de 2 jogadores por sala)
// Serve o jogo (index.html) e repassa as mensagens entre os dois jogadores.
const http = require('http'), fs = require('fs'), path = require('path'), { WebSocketServer } = require('ws');
const PORT = process.env.PORT || 8080;
const HTML = () => fs.readFileSync(path.join(__dirname, 'index.html'));
const rooms = new Map(), hosts = new Map(), cds = new Map();
const send = (ws, o) => { try { if (ws.readyState === 1) ws.send(JSON.stringify(o)); } catch (e) {} };

const server = http.createServer((req, res) => {
  if (req.url.startsWith('/ping')) { res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }); return res.end('ok'); }
  try {
    const body = HTML();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(body);
  } catch (e) { res.writeHead(500); res.end('index.html nao encontrado'); }
});

const wss = new WebSocketServer({ noServer: true, perMessageDeflate: false, maxPayload: 1 << 20 });
server.on('upgrade', (req, sock, head) => {
  if (!req.url.startsWith('/ws')) return sock.destroy();
  wss.handleUpgrade(req, sock, head, ws => wss.emit('connection', ws, req));
});

function leave(ws) {
  const room = ws.room, lst = rooms.get(room);
  if (!lst) return;
  const i = lst.indexOf(ws);
  if (i < 0) return;                       // sessao ja substituida: nao avisa ninguem
  lst.splice(i, 1);
  if (hosts.get(room) === ws) {
    hosts.delete(room);
    if (lst.length) { hosts.set(room, lst[0]); send(lst[0], { srv: 'role', host: true }); }
  }
  lst.forEach(x => send(x, { srv: 'left' }));
  if (!lst.length) { rooms.delete(room); hosts.delete(room); }
}

wss.on('connection', (ws, req) => {
  const u = new URL(req.url, 'http://x');
  const room = (u.searchParams.get('room') || 'sala1').slice(0, 40), cid = (u.searchParams.get('cid') || '').slice(0, 24);
  ws.room = room; ws.cid = cid; ws.isAlive = true; ws.last = Date.now();
  try { req.socket.setNoDelay(true); req.socket.setKeepAlive(true, 15000); } catch (e) {}
  const lst = rooms.get(room) || []; rooms.set(room, lst);
  for (const x of [...lst]) {               // mesma identidade (reconexao) ou sessao morta: substitui
    if ((cid && x.cid === cid) || Date.now() - x.last > 60000) {
      lst.splice(lst.indexOf(x), 1);
      if (hosts.get(room) === x) hosts.delete(room);
      try { x.terminate(); } catch (e) {}
    }
  }
  if (lst.length >= 2) { send(ws, { srv: 'full' }); return ws.close(); }
  lst.push(ws);
  if (!lst.includes(hosts.get(room))) hosts.set(room, ws);
  console.log(`[sala ${room}] jogador entrou (${lst.length}/2)`);
  send(ws, { srv: 'role', host: hosts.get(room) === ws });
  if (lst.length === 2) lst.forEach(x => send(x, { srv: 'ready' }));

  ws.on('pong', () => { ws.isAlive = true; ws.last = Date.now(); });
  ws.on('message', (data, isBinary) => {
    ws.last = Date.now(); ws.isAlive = true;
    if (!isBinary) {
      const d = data.toString();
      if (d.includes('"srv"') && d.includes('"sum"')) {         // invocacao de colosso: recarga de 5 min por sala
        let k; try { k = String(JSON.parse(d).k).slice(0, 12); } catch (e) { return; }
        const cd = cds.get(room) || {}; cds.set(room, cd); const now = Date.now();
        if (now < (cd[k] || 0)) send(ws, { srv: 'sumno', k, left: Math.ceil((cd[k] - now) / 1000) });
        else { cd[k] = now + 300000; (rooms.get(room) || []).forEach(x => send(x, { srv: 'sumok', k })); }
        return;
      }
    }
    for (const x of rooms.get(room) || []) if (x !== ws && x.readyState === 1) {
      if (x.bufferedAmount > 400000) continue;                  // amigo lento: descarta em vez de travar
      x.send(data, { binary: isBinary });
    }
  });
  ws.on('close', () => { leave(ws); console.log(`[sala ${room}] jogador saiu`); });
  ws.on('error', () => {});
});

// keepalive: ping a cada 15 s; derruba sessao que nao responde em ~45 s
setInterval(() => {
  wss.clients.forEach(ws => {
    if (!ws.isAlive && Date.now() - ws.last > 45000) return ws.terminate();
    ws.isAlive = false; try { ws.ping(); } catch (e) {}
  });
}, 15000);

server.listen(PORT, '0.0.0.0', () => console.log('Shinobi Realms online na porta ' + PORT));
