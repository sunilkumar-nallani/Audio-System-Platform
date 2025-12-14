const http = require('http');
const fs = require('fs');
const path = require('path');

const server = http.createServer((req, res) => {
    if (req.url === '/' || req.url === '/test') {
        // Serve the test interface
        fs.readFile('test-interface.html', 'utf8', (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end('Error loading test interface');
                return;
            }
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(data);
        });
    } else {
        res.writeHead(404);
        res.end('Not found');
    }
});

const PORT = 8080;
server.listen(PORT, () => {
    console.log(`🧪 Test interface running at: http://localhost:${PORT}`);
    console.log('📱 Backend API: http://localhost:3001');
    console.log('🌐 Web Dashboard: http://localhost:3000');
    console.log('⚙️ Admin Panel: http://localhost:3002');
});