const mongoose = require('mongoose');
const User = require('./src/models/User');
const config = require('./src/config/env');

async function checkUsers() {
    try {
        await mongoose.connect(config.mongoose.url, config.mongoose.options);
        console.log('Connected to DB');

        const users = await User.find({});
        console.log(`Found ${users.length} users.`);
        
        users.forEach(u => {
            console.log(`User: ${u.email}, Password: ${u.password ? 'Has Password' : 'NO PASSWORD'}, ID: ${u._id}`);
            if (!u.password) {
                 console.log('WARNING: User has no password!');
            }
        });

        const usersNoPass = await User.find({ password: { $exists: false } });
        console.log(`Users with absolutely no password field: ${usersNoPass.length}`);

        process.exit();
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

checkUsers();
