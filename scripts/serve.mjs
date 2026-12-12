import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.xml':'application/xml; charset=utf-8'};
http.createServer(async (req,res) => {
  try {
    const url = new URL(req.url,'http://localhost');
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === '/Stories' || pathname.startsWith('/Stories/')) pathname = pathname.slice(8) || '/';
    const filename = path.resolve(root, '.' + pathname);
    if (!filename.startsWith(root)) { res.writeHead(403); res.end('Forbidden'); return; }
    const target = (await stat(filename)).isDirectory() ? path.join(filename,'index.html') : filename;
    const bytes = await readFile(target); res.writeHead(200, {'Content-Type':types[path.extname(target)] || 'application/octet-stream'}); res.end(bytes);
  } catch { res.writeHead(404, {'Content-Type':'text/plain; charset=utf-8'}); res.end('Page not found'); }
}).listen(4173,'127.0.0.1',() => console.log('Preview: http://127.0.0.1:4173/Stories/'));
