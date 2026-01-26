const mongoose = require('mongoose');

async function checkLocalDB() {
    try {
        const localUri = 'mongodb://localhost:27017';
        await mongoose.connect(localUri);
        console.log('✅ Connected to LOCAL MongoDB');

        const admin = mongoose.connection.db.admin();
        const { databases } = await admin.listDatabases();
        
        console.log('\nLocal Databases:');
        for (const dbInfo of databases) {
            console.log(`- ${dbInfo.name}`);
            const db = mongoose.connection.client.db(dbInfo.name);
            const collections = await db.listCollections().toArray();
            const collectionNames = collections.map(c => c.name);
            
            if (collectionNames.includes('users')) {
                const count = await db.collection('users').countDocuments();
                console.log(`  └─ Found "users" collection with ${count} documents!`);
            }
        }

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Local Mongo Error:', error.message);
        process.exit(1);
    }
}

checkLocalDB();
