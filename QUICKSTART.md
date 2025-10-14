# 🚀 Quick Start Guide - Therapeutic Chatbot

## ✅ Project Status: READY TO USE

Your modern therapeutic chatbot is fully set up and ready to use!

## 🎯 What's Running

### Backend Server ✅

- **URL**: http://localhost:3000
- **Status**: Running
- **Database**: SQLite initialized at `backend/database/chat.db`
- **AI Model**: Claude 3.5 Sonnet via OpenRouter

### Frontend Server ✅

- **URL**: http://localhost:5173
- **Status**: Running
- **Framework**: Vue 3 + TypeScript
- **UI**: shadcn-vue components with Tailwind CSS

## 🎨 Features Available

### 1. Custom Personalities

Toggle between 4 AI personalities:

- 🤖 **Default** - Balanced and professional
- 🤗 **Friendly** - Warm and empathetic
- 🧘 **Calm** - Mindful and reflective
- ⚡ **Motivational** - Energetic and uplifting

### 2. Chat Interface

- Real-time messaging with Claude 4.5
- Message history with timestamps
- Token usage tracking
- Cost estimation per message

### 3. Session Management

- Save and load conversations
- View session history in sidebar
- Export sessions as JSON
- Delete old sessions

### 4. Usage Tracking

- Current session stats
- Today's usage
- All-time statistics
- Export usage reports

## 🎮 How to Use

### Starting a Conversation

1. Open http://localhost:5173 in your browser
2. Type a message in the input box at the bottom
3. Press Enter or click Send
4. The AI will respond based on the selected personality

### Switching Personalities

1. Look for the sidebar (desktop) or menu (mobile)
2. Toggle **Custom Personalities** switch ON
3. Select your preferred personality:
   - 🤗 Friendly and Supportive
   - 🧘 Calm and Reflective
   - ⚡ Energetic and Motivational

### Managing Sessions

- **New Chat**: Click "New Chat" button to start fresh
- **Load Session**: Click any session in the history to continue
- **Export**: Click "Export" to download session as JSON
- **Delete**: Click trash icon to remove a session

### Viewing Usage Stats

1. Click on **Model Usage** accordion in sidebar
2. View current session, today's, and all-time usage
3. Click "Export Usage Report" to download statistics

## 🔧 Project Structure

```
Emotional-Support-Chatbot/
├── backend/                 # Express.js API
│   ├── src/
│   │   ├── routes/         # API endpoints
│   │   ├── services/       # Database & OpenRouter
│   │   ├── middleware/     # Error handling
│   │   └── server.ts       # Entry point
│   └── database/
│       └── chat.db         # SQLite database
│
├── frontend/               # Vue.js app
│   ├── src/
│   │   ├── components/    # Vue components
│   │   ├── stores/        # Pinia state management
│   │   ├── views/         # Page components
│   │   └── services/      # API client
│   └── public/            # Static assets
│
└── .env                   # Environment variables
```

## 📡 API Endpoints

Your backend exposes these endpoints:

- `POST /api/chat/message` - Send a message to AI
- `GET /api/sessions` - Get all sessions
- `GET /api/sessions/:id` - Get specific session
- `DELETE /api/sessions/:id` - Delete a session
- `GET /api/sessions/:id/export` - Export session
- `GET /api/stats/all` - Get usage statistics
- `GET /health` - Health check

## 💰 Cost Tracking

The app automatically tracks costs based on:

- **Input tokens**: $3.00 per 1M tokens
- **Output tokens**: $15.00 per 1M tokens

Typical costs:

- Simple question: ~$0.001 - $0.005
- Long conversation: ~$0.01 - $0.05

## 🛠️ Development Commands

### Backend

```bash
cd backend
npm run dev      # Start development server
npm run build    # Build for production
npm start        # Run production server
```

### Frontend

```bash
cd frontend
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
```

## 🔑 Environment Variables

Your `.env` file is configured with:

```env
OPENROUTER_API_KEY=sk-or-v1-***  # Your OpenRouter API key
PORT=3000                          # Backend port
NODE_ENV=development               # Environment
DATABASE_PATH=./database/chat.db   # Database location
```

## 🎯 Next Steps

1. **Try the default personality** - Start with a simple "Hello!"
2. **Switch personalities** - See how responses differ
3. **Check usage stats** - Monitor token usage in sidebar
4. **Export a session** - Download your conversation
5. **Customize the UI** - Edit Tailwind classes in components

## 🌙 Dark Mode

Toggle dark mode using the moon/sun icon in the top-right corner.

## 📱 Mobile Support

The app is fully responsive:

- Desktop: Sidebar always visible
- Mobile: Collapsible menu (coming soon with Sheet component)

## 🐛 Troubleshooting

### Backend not starting?

- Check if port 3000 is available
- Verify OpenRouter API key in `.env`
- Check `backend/database/` folder exists

### Frontend can't connect?

- Ensure backend is running on port 3000
- Check `frontend/.env` has correct API URL
- Clear browser cache and reload

### Database errors?

- Delete `backend/database/chat.db` to reset
- Database will be recreated on next start

## 📚 Technology Stack

- **Frontend**: Vue 3, Pinia, Vue Router, Tailwind CSS, shadcn-vue
- **Backend**: Express.js, TypeScript, SQLite, better-sqlite3
- **AI**: Claude 3.5 Sonnet via OpenRouter
- **Build**: Vite, tsx (TypeScript execution)

## 🎓 Learning Resources

- [Vue 3 Docs](https://vuejs.org/)
- [Pinia Docs](https://pinia.vuejs.org/)
- [shadcn-vue](https://www.shadcn-vue.com/)
- [OpenRouter API](https://openrouter.ai/docs)
- [Claude Models](https://www.anthropic.com/claude)

## 💡 Tips

1. **Long conversations** cost more - start new sessions for different topics
2. **Friendly personality** uses slightly more tokens (more empathetic responses)
3. **Export sessions** regularly to keep backups
4. **Monitor usage** to track your OpenRouter spending

## 🚀 Ready to Chat!

Everything is set up and running. Open http://localhost:5173 and start chatting!

Need help? Check the logs in your terminals or consult the README.md.

---

**Enjoy your therapeutic AI companion!** 🤖💙
