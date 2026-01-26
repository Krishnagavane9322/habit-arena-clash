const mongoose = require('mongoose');
const config = require('./src/config/env');

async function applyIndexes() {
  try {
    await mongoose.connect(config.mongoose.url);
    console.log('Connected to MongoDB');

    const User = require('./src/models/User');
    const Problem = require('./src/models/Problem');
    const Battle = require('./src/models/Battle');
    const Participant = require('./src/models/Participant');
    const Submission = require('./src/models/Submission');
    const CheckIn = require('./src/models/CheckIn');

    console.log('Applying performance indexes...');

    // Problems
    await Problem.collection.createIndex({ difficulty: 1, category: 1 });
    await Problem.collection.createIndex({ title: 'text' });

    // Users
    await User.collection.createIndex({ xp: -1 });
    await User.collection.createIndex({ 'streak.current': -1 });

    // Battles
    await Battle.collection.createIndex({ creator: 1 });
    await Battle.collection.createIndex({ status: 1, startDate: 1 });

    // Participants
    await Participant.collection.createIndex({ battle: 1, user: 1 }, { unique: true });
    await Participant.collection.createIndex({ user: 1 });

    // Submissions
    await Submission.collection.createIndex({ user: 1, problem: 1 });
    await Submission.collection.createIndex({ createdAt: -1 });

    // CheckIns
    await CheckIn.collection.createIndex({ participant: 1, date: 1 });

    console.log('Successfully applied all performance indexes.');
    process.exit(0);
  } catch (error) {
    console.error('Error applying indexes:', error);
    process.exit(1);
  }
}

applyIndexes();
