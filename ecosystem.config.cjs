module.exports = {
  apps: [
    {
      name: 'it-career-bot',
      cwd: __dirname,
      script: 'npm',
      args: 'start',
      autorestart: true,
      watch: false,
      max_restarts: 10,
      min_uptime: '10s',
      env: {
        NODE_ENV: 'production'
      }
    },
    {
      name: 'it-career-reminders',
      cwd: __dirname,
      script: 'npm',
      args: 'run worker:reminders',
      autorestart: true,
      watch: false,
      max_restarts: 10,
      min_uptime: '10s',
      env: {
        NODE_ENV: 'production'
      }
    }
  ]
}

