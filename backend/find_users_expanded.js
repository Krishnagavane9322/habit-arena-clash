const mongoose = require('mongoose');
require('dotenv').config();

const DB_NAMES = ['habit_battle_arena', 'habit-battle-arena', 'test', 'production', 'dev', 'app', 'habit-arena'];

async function search() {
    const baseUri = process.env.MONGO_URI.split('?')[0];
    const options = process.env.MONGO_URI.includes('?') ? '?' + process.env.MONGO_URI.split('?')[1] : '';
    const cleanBaseUri = baseUri.endsWith('/') ? baseUri.slice(0, -1) : baseUri;

    console.log('--- Database Search Results ---');
    for (const dbName of DB_NAMES) {
        const fullUri = `${cleanBaseUri}/${dbName}${options}`;
        try {
            const conn = await mongoose.createConnection(fullUri).asPromise();
            const collections = await conn.db.listCollections().toArray();
            const colNames = collections.map(c => c.name);
            
            if (colNames.includes('users')) {
                const count = await conn.db.collection('users').countDocuments();
                console.log(`DB: "${dbName}" -> users count: ${count}`);
                if (count > 0) {
                     const sample = await conn.db.collection('users').find({}).limit(1).toArray();
                     if (sample[0]) console.log(`   Sample User: ${sample[0].email} (Created: ${sample[0].createdAt})`);
                }
            } else if (colNames.length > 0) {
                 console.log(`DB: "${dbName}" -> users collection MISING (Found: ${colNames.join(', ')})`);
            }
            await conn.close();
        } catch (e) {
            // Ignore connection errors for non-existent DBs
        }
    }
    console.log('--- Search Finished ---');
    process.exit(0);
}

search();
