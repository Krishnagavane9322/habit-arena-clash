const mongoose = require('mongoose');
const config = require('./env');
const logger = require('./logger');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.mongoose.url, {
      // These options are no longer needed in Mongoose 6+, but keeping for compatibility if using older version, 
      // though we installed latest. Mongoose will ignore them if not needed or warn.
      // For latest mongoose, just connect is enough.
    });

    logger.info(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
