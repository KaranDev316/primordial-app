// npm start: serves the game at http://localhost:8000 with nothing but Node
const http = require('node:http'),
  fs = require('node:fs/promises'),
  path = require('node:path');
const root = path.join(__dirname, '../Primordial/Web'),
  port = 8000;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};
const server = http.createServer(async (req, res) => {
  try {
    const name = decodeURIComponent(req.url.split('?')[0]),
      file = path.join(root, name.endsWith('/') ? name + 'index.html' : name);
    if (!file.startsWith(root + path.sep)) throw new Error('outside the game folder');
    const body = await fs.readFile(file);
    res.writeHead(200, {
      'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
  }
});
server.on('error', (err) => {
  console.error(
    err.code === 'EADDRINUSE'
      ? `Port ${port} is already in use. Is the game already running? Stop the other program and try again.`
      : err.message,
  );
  process.exit(1);
});
server.listen(port, 'localhost', () => console.log(`Primordial: http://localhost:${port}`));
