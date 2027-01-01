// serve.js [port] : the page on this computer, at the address the tools expect
const http = require('http'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), port = +process.argv[2] || 8123;
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp' };
http.createServer((q, r) => {
  let f = ''; try { f = path.join(R, decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/^\/secondorder(?=\/|$)/, '') || '/'); if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch (e) { f = ''; }
  if (!f.startsWith(R + path.sep) || !fs.existsSync(f)) { r.writeHead(404); return r.end('not here'); }
  r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r);
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/secondorder/`));
