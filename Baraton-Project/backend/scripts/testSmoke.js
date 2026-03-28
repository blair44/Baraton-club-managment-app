const http = require('http');

function check() {
  const opts = { hostname: 'localhost', port: 5000, path: '/api/test', method: 'GET', timeout: 5000 };
  const req = http.request(opts, (res) => {
    let data = '';
    res.on('data', (chunk) => (data += chunk));
    res.on('end', () => {
      console.log('status', res.statusCode, 'body', data);
      process.exit(res.statusCode === 200 ? 0 : 2);
    });
  });
  req.on('error', (err) => { console.error('smoke error', err.message || err); process.exit(2); });
  req.end();
}

check();
