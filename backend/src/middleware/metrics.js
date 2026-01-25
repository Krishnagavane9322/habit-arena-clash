const promClient = require('prom-client');
const logger = require('../config/logger');

// Create a Registry
const register = new promClient.Registry();

// Add default metrics (CPU, memory, etc.)
promClient.collectDefaultMetrics({ register });

// Custom metrics
const httpRequestDuration = new promClient.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.5, 1, 2, 5]
});

const httpRequestTotal = new promClient.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code']
});

const activeConnections = new promClient.Gauge({
  name: 'active_connections',
  help: 'Number of active connections'
});

const codeExecutionTotal = new promClient.Counter({
  name: 'code_executions_total',
  help: 'Total number of code executions',
  labelNames: ['language', 'status']
});

const codeExecutionDuration = new promClient.Histogram({
  name: 'code_execution_duration_seconds',
  help: 'Duration of code executions in seconds',
  labelNames: ['language'],
  buckets: [1, 5, 10, 30, 60]
});

const battleCheckInsTotal = new promClient.Counter({
  name: 'battle_checkins_total',
  help: 'Total number of battle check-ins',
  labelNames: ['battle_id']
});

const xpAwardedTotal = new promClient.Counter({
  name: 'xp_awarded_total',
  help: 'Total XP awarded',
  labelNames: ['source']
});

const activeUsers = new promClient.Gauge({
  name: 'active_users',
  help: 'Number of currently active users'
});

const queueSize = new promClient.Gauge({
  name: 'queue_size',
  help: 'Size of job queues',
  labelNames: ['queue_name', 'status']
});

const dbQueryDuration = new promClient.Histogram({
  name: 'db_query_duration_seconds',
  help: 'Duration of database queries in seconds',
  labelNames: ['operation', 'collection'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1]
});

const cacheHitRate = new promClient.Counter({
  name: 'cache_operations_total',
  help: 'Total cache operations',
  labelNames: ['operation', 'result']
});

// Register all metrics
register.registerMetric(httpRequestDuration);
register.registerMetric(httpRequestTotal);
register.registerMetric(activeConnections);
register.registerMetric(codeExecutionTotal);
register.registerMetric(codeExecutionDuration);
register.registerMetric(battleCheckInsTotal);
register.registerMetric(xpAwardedTotal);
register.registerMetric(activeUsers);
register.registerMetric(queueSize);
register.registerMetric(dbQueryDuration);
register.registerMetric(cacheHitRate);

// Middleware to track HTTP metrics
const metricsMiddleware = (req, res, next) => {
  const start = Date.now();
  
  activeConnections.inc();
  
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    const route = req.route ? req.route.path : req.path;
    
    httpRequestDuration.observe(
      { method: req.method, route, status_code: res.statusCode },
      duration
    );
    
    httpRequestTotal.inc({
      method: req.method,
      route,
      status_code: res.statusCode
    });
    
    activeConnections.dec();
  });
  
  next();
};

// Helper functions to record metrics
const recordCodeExecution = (language, status, duration) => {
  codeExecutionTotal.inc({ language, status });
  codeExecutionDuration.observe({ language }, duration);
};

const recordBattleCheckIn = (battleId) => {
  battleCheckInsTotal.inc({ battle_id: battleId });
};

const recordXPAwarded = (source, amount) => {
  xpAwardedTotal.inc({ source }, amount);
};

const updateActiveUsers = (count) => {
  activeUsers.set(count);
};

const updateQueueSize = (queueName, status, size) => {
  queueSize.set({ queue_name: queueName, status }, size);
};

const recordDbQuery = (operation, collection, duration) => {
  dbQueryDuration.observe({ operation, collection }, duration);
};

const recordCacheOperation = (operation, result) => {
  cacheHitRate.inc({ operation, result });
};

module.exports = {
  register,
  metricsMiddleware,
  recordCodeExecution,
  recordBattleCheckIn,
  recordXPAwarded,
  updateActiveUsers,
  updateQueueSize,
  recordDbQuery,
  recordCacheOperation
};
