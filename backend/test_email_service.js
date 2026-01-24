const emailService = require('./src/services/emailService');

async function test() {
    console.log('Testing Email Service...');
    try {
        await emailService.sendResetPasswordEmail('test@example.com', 'sometoken', 'http://localhost:5173');
        console.log('Email sent successfully (or mocked)');
    } catch (e) {
        console.error('Email Service Failed:', e);
    }
}

test();
