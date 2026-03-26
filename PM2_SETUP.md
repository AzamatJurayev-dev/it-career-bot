## PM2 Setup (Bot + Reminder Worker)

### 1) Install PM2
```bash
npm i -g pm2
```

### 2) Ensure `.env` is complete
Required:
- `BOT_TOKEN`
- `SUPABASE_URL`
- `SUPABASE_KEY`
- `MINI_APP_URL`
- `MINI_APP_VERSION`

Optional:
- `REMINDER_CHECK_INTERVAL_MS` (default: `60000`)

### 3) Start both processes
```bash
cd bot
npm run pm2:start
```

This starts:
- `it-career-bot`
- `it-career-reminders`

### 4) Useful commands
```bash
npm run pm2:logs
npm run pm2:restart
npm run pm2:stop
npm run pm2:delete
```

### 5) Auto-start after server reboot
```bash
pm2 save
pm2 startup
```
Run the command printed by `pm2 startup`, then run `pm2 save` again.

