const mongoose = require('mongoose');
const User = require('./src/models/User');
require('dotenv').config();

async function setPassword() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        const email = 'krishnagavane26@gmail.com';
        const newPassword = 'password123'; // You can change this to whatever you want
        
        const user = await User.findOne({ email });
        
        if (!user) {
            console.log(`❌ User not found with email: ${email}`);
            process.exit(1);
        }

        console.log(`\n📝 Setting password for: ${user.email}`);
        console.log(`   Current name: ${user.name || 'NOT SET'}`);
        
        // Set the password - the User model's pre-save hook will hash it automatically
        user.password = newPassword;
        
        // Make sure name is set (required field)
        if (!user.name) {
            user.name = 'Krishna Gavane'; // Set a default name
            console.log(`   Setting name to: ${user.name}`);
        }
        
        await user.save({ validateBeforeSave: true });
        
        console.log(`✅ Password set successfully!`);
        console.log(`\n🔐 Login credentials:`);
        console.log(`   Email: ${email}`);
        console.log(`   Password: ${newPassword}`);
        console.log(`\nYou can now login with these credentials!`);

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('Full error:', error);
        process.exit(1);
    }
}

setPassword();
