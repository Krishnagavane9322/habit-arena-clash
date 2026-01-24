const mongoose = require('mongoose');
const Problem = require('./src/models/Problem');
const config = require('./src/config/env');

async function checkProblems() {
  try {
    await mongoose.connect(config.mongodb.uri);
    console.log('Connected to MongoDB\n');

    const counts = await Problem.aggregate([
      { $match: { language: { $in: ['javascript', 'python', 'cpp', 'java'] } } },
      { $group: { _id: '$language', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    console.log('📊 Coding problems in database:');
    counts.forEach(c => console.log(`   ${c._id}: ${c.count} problems`));
    
    const total = await Problem.countDocuments({ language: { $in: ['javascript', 'python', 'cpp', 'java'] } });
    console.log(`\nTotal: ${total} coding problems`);

    if (total === 0) {
      console.log('\n⚠️  No coding problems found! The database is empty.');
      console.log('This is why you see "No problems found" in the UI.');
    } else {
      console.log('\n✅ Problems exist! If you still see "No problems found", try:');
      console.log('   1. Refresh the page');
      console.log('   2. Check browser console for errors');
      console.log('   3. Verify backend is running');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkProblems();
