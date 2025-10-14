# 🤖 Therapeutic Chatbot

A modern therapeutic chatbot powered by **Claude 4.5 Sonnet** with a beautiful Vue.js 3 interface.

![Status](https://img.shields.io/badge/status-production%20ready-brightgreen)
![Vue](https://img.shields.io/badge/Vue-3.4-42b883)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178c6)

---

## ✨ Features

- 🎨 **Four AI Personalities**: Default, Friendly, Calm, and Motivational
- 💬 **Real-time Chat**: Smooth messaging with typing indicators
- 📊 **Usage Tracking**: Monitor tokens and costs in real-time
- 💾 **Session Management**: Persistent chat history with SQLite
- 📱 **Fully Responsive**: Desktop sidebar, mobile hamburger menu
- 🎯 **Modern Stack**: Vue 3 + TypeScript + Tailwind + shadcn-vue

---

## 🚀 Quick Start

**Prerequisites**: Node.js 18+, OpenRouter API Key ([get free here](https://openrouter.ai/))

```bash
# Clone and navigate
git clone <your-repo-url>
cd Emotional-Support-Chatbot

# Add API key to .env file
echo "OPENROUTER_API_KEY=your_key_here" > .env

# Start everything
./start_app.sh
```

Open **http://localhost:5173** 🎉

<details>
<summary>📖 Manual Setup</summary>

```bash
# Backend
cd backend && npm install && npm run dev

# Frontend (new terminal)
cd frontend && npm install && npm run dev
```

</details>

---

## 💡 Usage

### Desktop

- Sidebar on the left with all controls
- Click personality toggle to switch AI modes
- View session history and usage stats

### Mobile

- Tap **☰** hamburger menu to access sidebar
- All features available in slide-out drawer
- Tap outside to close

### Features

- **New Chat**: Start fresh conversations
- **Personalities**: Choose from 4 therapeutic modes
- **Export**: Download sessions as JSON
- **Stats**: Track token usage and costs

---

## 🛠️ Tech Stack

**Frontend**: Vue 3 • TypeScript • Tailwind CSS • shadcn-vue • Pinia  
**Backend**: Express.js • TypeScript • SQLite • better-sqlite3  
**AI**: Claude 4.5 Sonnet via OpenRouter

---

## 🔧 Development

```bash
# Start both servers
./start_app.sh

# Stop all servers
./stop_app.sh

# View logs
tail -f logs/backend.log
tail -f logs/frontend.log
```

**Commands**:

- Backend: `npm run dev` (port 3000)
- Frontend: `npm run dev` (port 5173)
- Build: `npm run build` in respective folders

---

## 🐛 Troubleshooting

```bash
# Port conflicts
lsof -ti:3000 | xargs kill -9  # Backend
lsof -ti:5173 | xargs kill -9  # Frontend

# Reinstall dependencies
cd backend && npm install
cd frontend && npm install

# Reset database (⚠️ deletes all data)
rm backend/database/chat.db

# macOS build tools
xcode-select --install
```

---

## 🚀 Deployment

### Production Build

```bash
# Backend
cd backend && npm run build && NODE_ENV=production npm start

# Frontend
cd frontend && npm run build
# Deploy dist/ folder to Vercel, Netlify, etc.
```

### Platforms

- **Frontend**: Vercel, Netlify, Cloudflare Pages
- **Backend**: Railway, Render, Fly.io
- **Full Stack**: DigitalOcean, AWS, Heroku

---

## 📄 License

MIT License - See [LICENSE](LICENSE) file

---

## 🙏 Credits

Built with [Vue.js](https://vuejs.org/), [Claude AI](https://anthropic.com/), [shadcn-vue](https://shadcn-vue.com/), and [OpenRouter](https://openrouter.ai/)

---

<div align="center">

**⭐ Star this repo if you find it helpful!**

</div>
