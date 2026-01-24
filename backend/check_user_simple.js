const mongoose = require('mongoose');
const User = require('./src/models/User');
require('dotenv').config();

async function checkUser() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        const email = 'krishnagavane26@gmail.com';
        const user = await User.findOne({ email });
        
        if (user) {
            console.log(`\n✅ User found:`);
            console.log(`   Email: ${user.email}`);
            console.log(`   Name: ${user.name}`);
            console.log(`   Username: ${user.username}`);
            console.log(`   Has Password: ${user.password ? 'YES' : 'NO'}`);
            console.log(`   Created: ${user.createdAt}`);
        } else {
            console.log(`\n❌ User NOT found with email: ${email}`);
            console.log(`\nYou need to register this account first!`);
        }

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

checkUser();
