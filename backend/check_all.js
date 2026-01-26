const mongoose = require('mongoose');
require('dotenv').config();

async function check(uri, label) {
    try {
        console.log(`\n--- ${label} (${uri.split('@').pop()}) ---`);
        const conn = await mongoose.createConnection(uri).asPromise();
        const admin = conn.db.admin();
        const { databases } = await admin.listDatabases();
        
        for (const dbInfo of databases) {
            const dbName = dbInfo.name;
            if (['admin', 'local', 'config'].includes(dbName)) continue;
            
            const db = conn.useDb(dbName);
            const collections = await db.db.listCollections().toArray();
            console.log(`Database: ${dbName}`);
            
            for (const col of collections) {
                const count = await db.db.collection(col.name).countDocuments();
                console.log(`  - ${col.name}: ${count} docs`);
            }
        }
        await conn.close();
    } catch (e) {
        console.error(`Error with ${label}: ${e.message}`);
    }
}

async function run() {
    await check(process.env.MONGO_URI, 'ATLAS');
    await check('mongodb://localhost:27017', 'LOCAL');
    process.exit(0);
}

run();
