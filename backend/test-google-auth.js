// Quick test script to check Google OAuth endpoint
const http = require('http');

async function testGoogleAuth() {
    const data = JSON.stringify({
        token: 'test_token_123'
    });

    const options = {
        hostname: 'localhost',
        port: 5000,
        path: '/auth/google',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': data.length
        }
    };

    const req = http.request(options, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
            console.log('Status:', res.statusCode);
            const bodyObj = JSON.parse(body);
            console.log('Response Keys:', Object.keys(bodyObj));
            console.log('AccessToken:', bodyObj.accessToken ? 'Present (Starts with ' + bodyObj.accessToken.substring(0, 10) + ')' : 'Missing');
        });
    });

    req.on('error', (error) => {
        console.error('Error:', error.message);
    });

    req.write(data);
    req.end();
}

testGoogleAuth();

