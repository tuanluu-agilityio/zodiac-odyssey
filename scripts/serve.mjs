import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
const root = resolve(process.argv[2] || '.');
const types = {'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp'};
createServer(async (req,res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const path = resolve(root, '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
    const type = types[extname(path)];
    if (!path.startsWith(root + sep) || !type) throw new Error();
    const body = await readFile(path);
    res.writeHead(200, {'Content-Type': type}).end(body);
  } catch { res.writeHead(404).end('Page not found'); }
}).listen(Number(process.env.ZODIAC_PORT || 4173),'127.0.0.1',() => console.log('http://127.0.0.1:' + (process.env.ZODIAC_PORT || 4173)));


