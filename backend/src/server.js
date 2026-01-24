const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const config = require('./config/env');
const logger = require('./config/logger');
const connectDB = require('./config/db');
const startCronJobs = require('./services/cronService');

// Initialize express app
const app = express();

// Connect to Database
connectDB();
startCronJobs();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

if (config.env === 'development') {
  app.use(morgan('dev'));
}

// Routes
app.get('/', (req, res) => {
  res.send('Habit Battle Arena API is running...');
});


app.use('/auth', require('./routes/authRoutes'));
app.use('/users/test', (req, res) => res.json({ message: 'Users route works!' }));
app.use('/users', require('./routes/userRoutes'));
app.use('/battles', require('./routes/battleRoutes'));
app.use('/powerups', require('./routes/powerupRoutes'));
app.use('/dsa', require('./routes/dsaRoutes'));
app.use('/coding', require('./routes/codingRoutes'));
app.use('/leaderboard', require('./routes/leaderboardRoutes'));
app.use('/notifications', require('./routes/notificationRoutes'));
app.use('/badges', require('./routes/badgeRoutes'));
app.use('/stats', require('./routes/statsRoutes'));
app.use('/friends', require('./routes/friendRoutes'));

// Error Handling Middleware
const { errorConverter, errorHandler } = require('./middleware/error');

// Convert error to ApiError, if needed
app.use(errorConverter);

// Handle error
app.use(errorHandler);

const PORT = config.port;

const server = app.listen(PORT, () => {
  logger.info(`Server running in ${config.env} mode on port ${PORT}`);
});

// Initialize WebSocket for real-time features
const initializeSocket = require('./socket');
initializeSocket(server);

module.exports = server;
