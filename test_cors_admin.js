const http = require('http');

// Test CORS headers for API request from admin panel origin
const options = {
  hostname: 'localhost',
  port: 5002,
  path: '/api/blogs/69896dd6fa1aa6f09d11c937',
  method: 'GET',
  headers: {
    'Origin': 'http://localhost:3001'
  }
};

const req = http.request(options, (res) => {
  console.log('Status Code:', res.statusCode);
  console.log('Headers:');
  Object.keys(res.headers).forEach(header => {
    if (header.toLowerCase().includes('access-control')) {
      console.log(`${header}: ${res.headers[header]}`);
    }
  });
});

req.on('error', (error) => {
  console.error('Error:', error);
});

req.end();