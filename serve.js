const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 4000;

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.webp': 'image/webp',
};

const server = http.createServer((req, res) => {
  const timestamp = new Date().toISOString();
  let filePath = '.' + decodeURIComponent(req.url.split('?')[0]);

  if (filePath === './') filePath = './index.html';

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        // Serve 404 page for unknown routes
        fs.readFile('./404.html', (e2, fallback) => {
          if (e2) {
            res.writeHead(404, {
              'Content-Type': 'text/html',
              'Access-Control-Allow-Origin': '*',
            });
            res.end('<h1>404 - Not Found</h1>');
          } else {
            console.log(`[${timestamp}] ${req.method} ${req.url} -> 404.html`);
            res.writeHead(404, {
              'Content-Type': 'text/html',
              'Access-Control-Allow-Origin': '*',
            });
            res.end(fallback);
          }
        });
      } else {
        res.writeHead(500);
        res.end('Server Error');
      }
    } else {
      console.log(`[${timestamp}] ${req.method} ${req.url} -> ${filePath} (${contentType})`);
      res.writeHead(200, {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Cache-Control': 'no-cache',
      });
      res.end(content);
    }
  });
});

server.listen(PORT, () => {
  console.log(`\n  ShopDemo server running at http://localhost:${PORT}\n`);
  console.log('  Pages:');
  console.log('    http://localhost:4000/              - Home');
  console.log('    http://localhost:4000/login.html    - Login');
  console.log('    http://localhost:4000/register.html - Register');
  console.log('    http://localhost:4000/dashboard.html- Dashboard');
  console.log('    http://localhost:4000/products.html - Products');
  console.log('    http://localhost:4000/product-detail.html?id=1 - Product Detail');
  console.log('    http://localhost:4000/cart.html     - Cart');
  console.log('    http://localhost:4000/checkout.html - Checkout');
  console.log('    http://localhost:4000/profile.html  - Profile');
  console.log('    http://localhost:4000/orders.html   - Orders');
  console.log('    http://localhost:4000/search.html   - Search');
  console.log('    http://localhost:4000/404.html      - 404 Page');
  console.log('\n  Credentials: admin/password123, user/user123');
  console.log('  Promo codes: SAVE10, FREESHIP\n');
});
