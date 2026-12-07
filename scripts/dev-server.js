'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PREFERRED_PORTS = [5500, 3000, 5173, 4173, 0];

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.pdf': 'application/pdf',
    '.ico': 'image/x-icon'
};

function createServer() {
    return http.createServer((req, res) => {
        let reqPath = '/';
        try {
            reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
        } catch {
            res.writeHead(400);
            return res.end('Bad Request');
        }

        const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
        let filePath = path.join(ROOT, safePath === '/' || safePath === '\\' ? 'index.html' : safePath);

        if (!filePath.startsWith(ROOT)) {
            res.writeHead(403);
            return res.end('Forbidden');
        }

        if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
            filePath = path.join(filePath, 'index.html');
        }

        if (!fs.existsSync(filePath)) {
            const notFoundPath = path.join(ROOT, '404.html');
            if (fs.existsSync(notFoundPath)) {
                res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
                return fs.createReadStream(notFoundPath).pipe(res);
            }
            res.writeHead(404);
            return res.end('Not Found');
        }

        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
    });
}

function tryListen(ports, idx) {
    const port = ports[idx];
    const server = createServer();

    server.on('error', (err) => {
        if ((err.code === 'EACCES' || err.code === 'EADDRINUSE') && idx + 1 < ports.length) {
            tryListen(ports, idx + 1);
            return;
        }
        console.error('Failed to start portfolio server:', err.message);
        process.exit(1);
    });

    server.listen(port, '127.0.0.1', () => {
        const addr = server.address();
        console.log(`Portfolio 3D server running at http://127.0.0.1:${addr.port}`);
    });
}

tryListen(PREFERRED_PORTS, 0);
