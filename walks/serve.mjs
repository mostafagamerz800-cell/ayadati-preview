import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { URL } from 'node:url';

const ROOT = '/home/sandbox/repo';
const PORT = Number(process.env.PORT || 8099);
const INJECT = `<script>window.__FIREBASE_DEFAULTS__={emulatorHosts:{firestore:"127.0.0.1:8081",auth:"127.0.0.1:9099"},projectId:"demo-ayadati",firestoreDatabaseId:"(default)"};</script>`;

const MIME = { '.html': 'text/html; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.json': 'application/json' };

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let file = path.join(ROOT, decodeURIComponent(url.pathname));
  if (url.pathname === '/' || url.pathname === '') file = path.join(ROOT, 'index.html');
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); res.end('not found'); return; }
    const ext = path.extname(file);
    let body = buf;
    if (ext === '.html' && url.searchParams.get('emu') === '1') {
      const s = buf.toString('utf8');
      body = Buffer.from(s.includes('<head>') ? s.replace('<head>', '<head>' + INJECT) : INJECT + s, 'utf8');
    }
    res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  });
}).listen(PORT, () => console.log('serving ' + ROOT + ' on ' + PORT));
