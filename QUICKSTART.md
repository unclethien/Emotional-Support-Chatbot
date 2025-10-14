# 🚀 Quick Start Guide

## Start Everything at Once

```bash
./start-dev.sh
```

That's it! This will:

- ✅ Start Convex backend (with auto-reload)
- ✅ Start Vite dev server (with HMR)
- ✅ Show you the URLs
- ✅ Handle cleanup when you press Ctrl+C

## What You'll See

```
🚀 Starting Emotional Support Chatbot Development Servers...

📡 Starting Convex backend...
   Dashboard: https://dashboard.convex.dev

✅ Convex started (PID: 12345)

⚡ Starting Vite frontend...
   Local: http://localhost:5173

✅ Vite started (PID: 67890)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎉 Development servers are running!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📱 Frontend:  http://localhost:5173
🔧 Backend:   https://dashboard.convex.dev

⚠️  Don't forget to add OPENROUTER_API_KEY in Convex dashboard!
   Get your key: https://openrouter.ai/keys

Press Ctrl+C to stop all servers...
```

## First Time Setup

### 1. Add OpenRouter API Key

**You MUST do this or the app won't work!**

1. Get key: https://openrouter.ai/keys
2. Open: https://dashboard.convex.dev
3. Go to your project: `emotional-support-chatbot`
4. Click **Settings** → **Environment Variables**
5. Add variable:
   - Name: `OPENROUTER_API_KEY`
   - Value: `your_key_here`
6. Save (Convex will auto-reload)

### 2. Open the App

Visit: **http://localhost:5173**

## Alternative: Run Separately

If you prefer separate terminal windows:

```bash
# Terminal 1 - Convex
npm run convex

# Terminal 2 - Vite
npm run dev
```

## Stop the Servers

Just press **Ctrl+C** in the terminal where `start-dev.sh` is running.

Both servers will shut down gracefully.

## Troubleshooting

### Script won't run?

```bash
chmod +x start-dev.sh
```

### PostCSS errors?

```bash
# Clear cache and restart
rm -rf node_modules/.vite
./start-dev.sh
```

### Port already in use?

```bash
# Kill existing processes
lsof -ti:5173 | xargs kill
lsof -ti:3000 | xargs kill

# Then restart
./start-dev.sh
```

## Next Steps

Once servers are running and OpenRouter key is added:

1. Click "New Chat" in sidebar
2. Toggle "Custom Personalities" if desired
3. Start chatting!
4. Check usage stats in the "💰 Model Usage" section

See **SETUP_COMPLETE.md** for full documentation.

---

**Happy chatting!** 💬✨
