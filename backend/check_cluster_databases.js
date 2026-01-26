const mongoose = require('mongoose');
require('dotenv').config();

async function findData() {
    try {
        const uri = process.env.MONGO_URI;
        await mongoose.connect(uri);
        const admin = mongoose.connection.db.admin();
        const { databases } = await admin.listDatabases();
        
        console.log('--- Search Results ---');
        for (const dbInfo of databases) {
            const dbName = dbInfo.name;
            if (['admin', 'local', 'config'].includes(dbName)) continue;

            const db = mongoose.connection.client.db(dbName);
            const collections = await db.listCollections().toArray();
            const usersColl = collections.find(c => c.name === 'users');

            if (usersColl) {
                const count = await db.collection('users').countDocuments();
                console.log(`DB: "${dbName}" - "users" count: ${count}`);
            } else {
                 console.log(`DB: "${dbName}" - No "users" collection (Has: ${collections.length} other collections)`);
            }
        }
        console.log('--- End of Search ---');

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

findData();
