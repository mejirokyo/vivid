
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;

const types = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8'
};

const server = http.createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405);
        return res.end('Method Not Allowed');
    }

    let pathname;

    try {
        pathname = decodeURIComponent(
            new URL(req.url, 'http://localhost').pathname
        );
    } catch {
        res.writeHead(400);
        return res.end('Bad Request');
    }

    if (pathname === '/') pathname = '/index.html';

    const filePath = path.resolve(ROOT, '.' + pathname);

    if (!filePath.startsWith(ROOT + path.sep)) {
        res.writeHead(403);
        return res.end('Forbidden');
    }

    fs.stat(filePath, (error, stats) => {
        if (error || !stats.isFile()) {
            res.writeHead(404);
            return res.end('Not Found');
        }

        const contentType = types[path.extname(filePath)] ||
            'application/octet-stream';

        res.writeHead(200, {
            'Content-Type': contentType
        });

        if (req.method === 'HEAD') return res.end();

        fs.createReadStream(filePath).pipe(res);
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server started on port ${PORT}`);
});
