const catchAsync = require('../utils/catchAsync');
const mongoose = require('mongoose');

const getHealth = catchAsync(async (req, res) => {
  // Check database connection
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  
  // Calculate uptime
  const uptime = process.uptime();
  const uptimeFormatted = `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m ${Math.floor(uptime % 60)}s`;
  
  // Get version from package.json
  const version = require('../../package.json').version || '1.0.0';
  
  const health = {
    status: dbStatus === 'connected' ? 'up' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime: uptimeFormatted,
    uptimeSeconds: Math.floor(uptime),
    version,
    database: {
      status: dbStatus,
      type: 'MongoDB'
    },
    environment: process.env.NODE_ENV || 'development'
  };
  
  const statusCode = health.status === 'up' ? 200 : 503;
  res.status(statusCode).json(health);
});

module.exports = {
  getHealth
};
