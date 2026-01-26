const express = require('express');
const path = require('path'); 
const helmet = require('helmet');
const compression = require('compression');
const cors = require('cors');
const morgan = require('morgan');
const config = require('./config/env');
const logger = require('./config/logger');
const connectDB = require('./config/db');
const redisClient = require('./config/redis');
const cacheService = require('./services/cacheService');
const secretsService = require('./services/secretsService');
const startCronJobs = require('./services/cronService');
const { specs, swaggerUi } = require('./swagger/swagger');
const { metricsMiddleware } = require('./middleware/metrics');

// Initialize express app
const app = express();

// Enable 'trust proxy' for production (Render/Heroku/etc)
app.set('trust proxy', 1);

// Initialize services
const initializeServices = async () => {
  try {
    // Connect to Database
    await connectDB();
    
    // Connect to Redis (optional in development)
    try {
      await redisClient.connect();
      await cacheService.initialize();
      logger.info('Redis connected successfully');
    } catch (redisError) {
      logger.warn('Redis not available - running without caching/queue features');
      logger.warn('To enable Redis: docker run -d -p 6379:6379 redis:7-alpine');
    }
    
    // Load secrets (if using AWS Secrets Manager)
    if (process.env.USE_AWS_SECRETS === 'true') {
      await secretsService.getAllSecrets();
    }
    
    // Start cron jobs
    startCronJobs();
    
    logger.info('All services initialized successfully');
  } catch (error) {
    logger.error('Service initialization failed:', error);
    process.exit(1);
  }
};

initializeServices();

// Security Middleware
const {
  apiLimiter,
  loginLimiter,
  helmetConfig,
  mongoSanitization,
  xssProtection,
  hppProtection,
  cookieParser,
  csrfProtection,
  csrfTokenGenerator
} = require('./middleware/security');

const { sanitizeInput } = require('./middleware/sanitization');
const { captureDeviceInfo, validateSessionSecurity } = require('./middleware/sessionSecurity');

// Apply security headers
app.use(helmetConfig);

// Compress all responses
app.use(compression());

// CORS - Allow specific origins
const allowedOrigins = [config.client.url, 'http://localhost:5173', 'http://localhost:8080', 'http://localhost:8081', 'http://localhost:3000'];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1 || config.env === 'development') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
}));

// Cookie parser (needed for CSRF and refresh tokens)
app.use(cookieParser());

// Body parsers
app.use(express.json({ limit: '10mb' })); // Reduced from 50mb for security
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Sanitization middleware
app.use(mongoSanitization); // Prevent NoSQL injection
app.use(xssProtection); // XSS protection (now handled by sanitization middleware)
app.use(hppProtection); // Prevent HTTP Parameter Pollution

// Apply global rate limiting
app.use(apiLimiter);

// Capture device info for session security
app.use(captureDeviceInfo);

// Metrics collection
app.use(metricsMiddleware);

// Logging
if (config.env === 'development') {
  app.use(morgan('dev'));
}

// Routes
app.get('/', (req, res) => {
  res.send('Habit Battle Arena API is running...');
});

// Health check endpoint (no auth required)
app.use('/health', require('./routes/healthRoutes'));

// API Documentation (Swagger)
app.use('/docs', swaggerUi.serve, swaggerUi.setup(specs, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Habit Arena API Docs'
}));

// CSRF token endpoint
app.get('/csrf-token', csrfProtection, csrfTokenGenerator);

// Mount auth routes (rate limiters applied inside the router)
app.use('/auth', validateSessionSecurity, require('./routes/authRoutes'));

// API Routes
app.use('/users', require('./routes/userRoutes'));
app.use('/profile', require('./routes/profileRoutes')); // New profile routes
app.use('/battles', require('./routes/battleRoutes'));
app.use('/dsa-battles', require('./routes/dsaBattleRoutes')); // New DSA battles
app.use('/powerups', require('./routes/powerupRoutes'));
app.use('/dsa', require('./routes/dsaRoutes'));
app.use('/coding', require('./routes/codingRoutes'));
app.use('/leaderboard', require('./routes/leaderboardRoutes'));
app.use('/notifications', require('./routes/notificationRoutes'));
app.use('/badges', require('./routes/badgeRoutes'));
app.use('/stats', require('./routes/statsRoutes'));
app.use('/friends', require('./routes/friendRoutes'));
app.use('/metrics', require('./routes/metricsRoutes')); // Prometheus metrics

// Serve static files from the React app build directory
const publicPath = path.join(__dirname, '../../dist');
app.use(express.static(publicPath));

// Handle SPA routing - Send all other requests to index.html
app.get('*', (req, res, next) => {
  // Define all API/resource path prefixes that should NOT be handled by SPA routing
  const apiPrefixes = [
    '/api',
    '/auth',
    '/users',
    '/profile',
    '/battles',
    '/dsa-battles',
    '/powerups',
    '/dsa',
    '/coding',
    '/leaderboard',
    '/notifications',
    '/badges',
    '/stats',
    '/friends',
    '/metrics',
    '/docs'
  ];

  // If it's an API request or has an extension (like .js, .css), don't serve index.html
  if (apiPrefixes.some(prefix => req.originalUrl.startsWith(prefix)) || 
      req.originalUrl.includes('.')) {
    return next();
  }
  res.sendFile(path.join(publicPath, 'index.html'));
});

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
