const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const about = fs.readFileSync(path.join(__dirname, 'about.html'), 'utf8');

const server = http.createServer((req, res) => {
  const route = req.url.split('?')[0];
  function send(status, type, body) {
    res.writeHead(status, {
      'Content-Type': type + '; charset=utf-8',
      'Cache-Control': type === 'text/html' ? 'public, max-age=60' : 'no-store',
      'X-Assignment': '3',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(body);
  }

  if (req.method === 'GET') {
    if (route === '/') return send(200, 'text/plain', 'Hello! Welcome to the Node.js server.');
    if (route === '/about') return send(200, 'text/html', about);
    if (route === '/info') {
      return send(200, 'application/json', JSON.stringify({
        server: { version: process.version, port: req.socket.localPort, uptime: process.uptime() },
        request: { method: req.method, url: req.url, httpVersion: req.httpVersion }
      }, null, 2));
    }
  }
  send(404, 'text/plain', '404 Not Found');
});

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  server.listen(port, '127.0.0.1', () => console.log('Server at http://127.0.0.1:' + server.address().port));
}
module.exports = server;
