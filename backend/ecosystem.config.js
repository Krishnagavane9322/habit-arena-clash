module.exports = {
  apps: [
    {
      name: 'habit-arena-api',
      script: 'src/server.js',
      instances: 'max', // Multi-core utilization
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      kill_timeout: 3000,
      wait_ready: true,
      listen_timeout: 10000,
      env: {
        NODE_ENV: 'production'
      },
      log_date_format: 'YYYY-MM-DD HH:mm Z',
      error_file: './logs/api-error.log',
      out_file: './logs/api-out.log',
      merge_logs: true
    },
    {
      name: 'habit-arena-worker',
      script: 'src/workers/executionWorker.js',
      instances: 2,
      autorestart: true,
      watch: false,
      max_memory_restart: '1.5G',
      env: {
        NODE_ENV: 'production'
      },
      error_file: './logs/worker-error.log',
      out_file: './logs/worker-out.log'
    }
  ]
};
