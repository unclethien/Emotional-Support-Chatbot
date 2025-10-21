# 💬 MindMate

A modern, AI-powered emotional support companion built with React, Claude Sonnet 4.5 (via OpenRouter), ShadCN UI, and Convex.

## ✨ Features

- 🤖 **Multiple AI Personalities**: Choose from friendly, calm, or motivational companions
- 💬 **Real-time Chat**: Seamless conversation with AI powered by Claude Sonnet 4.5
- 📊 **Usage Tracking**: Monitor token usage and costs per session
- 💾 **Smart Session Management**: Auto-creates first session, then manual control
- 🎨 **Beautiful UI**: Modern interface with Tailwind CSS and ShadCN components
- 🌙 **Dark Mode**: Toggle between light and dark themes
- 📱 **Responsive Design**: Mobile-first, accessible UI with SEO optimization
- ♿ **Accessibility**: ARIA labels, keyboard navigation, screen reader support


## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- OpenRouter API key ([Get one here](https://openrouter.ai/keys))

### Installation & Setup

1. **Clone and install dependencies**

   ```bash
   git clone <your-repo-url>
   cd Emotional-Support-Chatbot
   npm install
   ```

2. **Initialize Convex backend**

   ```bash
   npx convex dev
   ```

   This creates `.env.local` with your Convex URL. Keep this terminal running.

3. **Add OpenRouter API Key** (Required!)

   ```bash
   # Set via CLI (recommended)
   npx convex env set OPENROUTER_API_KEY "sk-or-v1-YOUR-KEY-HERE"

   # Or via Convex Dashboard:
   # 1. Visit https://dashboard.convex.dev
   # 2. Go to Settings → Environment Variables
   # 3. Add: OPENROUTER_API_KEY = your-key-here
   ```

4. **Start development servers**

   ```bash
   # Option 1: One-command start (recommended)
   ./start-dev.sh

   # Option 2: Run separately in two terminals
   # Terminal 1:
   npm run convex

   # Terminal 2:
   npm run dev
   ```

5. **Open the app**

   Visit **http://localhost:5173**

### First Time Usage

1. App auto-creates your first chat session
2. Start typing immediately - no setup needed!
3. Toggle "Custom Personalities" to choose AI persona
4. Click "New Chat" to start additional conversations
5. View usage stats in "💰 Model Usage & Costs"

## 📖 How It Works

### Session Management

- **First-time users**: Automatically creates an empty session
- **Returning users**: Input disabled until you click "New Chat" or load existing session
- **Smart behavior**: Never clutters with unwanted sessions

### AI Models

- **Primary**: `anthropic/claude-sonnet-4.5` via Google Vertex AI Global (`google-vertex/global`)
- **Fallback**: Same model via Google Vertex AI Regional (`google-vertex`)
- Intelligent routing prioritizes Google Cloud infrastructure for optimal performance
- Up to 8,000 token responses for detailed conversations
- Automatic provider fallback ensures high availability

### Personality System

Choose from 4 distinct AI companions, each with their own name and personality:

- 🧠 **Ello** (Default) - Balanced, thoughtful guide with emotional logic
- ☀️ **Sunny** (Friendly) - Warm, empathetic companion like a trusted friend
- 🌿 **Luma** (Calm) - Mindful, peaceful presence for reflection
- 🔥 **Vee** (Motivational) - Uplifting, energetic coach who celebrates your strengths

Each personality introduces themselves by name and maintains consistent character throughout conversations. See [PERSONALITY_NAMES.md](./PERSONALITY_NAMES.md) for details.

### Provider Infrastructure

**Google Vertex AI Integration**:

- **Primary Provider**: `google-vertex/global` - Google Cloud's global routing endpoint
- **Fallback Provider**: `google-vertex` - Regional endpoint for redundancy
- **Benefits**:
  - Low latency with Google Cloud infrastructure
  - High availability with automatic failover
  - Enterprise-grade reliability and performance
  - Seamless provider switching on failures

## 🛠️ Development

### Project Structure

```
src/
├── components/       # React components
│   ├── ui/          # ShadCN UI primitives
│   ├── ChatInterface.tsx
│   ├── SessionSidebar.tsx
│   └── ...
├── contexts/        # React Context for state
├── hooks/          # Custom React hooks
└── types/          # TypeScript interfaces

convex/
├── chat.ts         # Session & message mutations
├── openrouter.ts   # AI chat action
├── stats.ts        # Usage tracking queries
└── schema.ts       # Database schema
```

### Available Scripts

```bash
npm run dev           # Start Vite dev server
npm run convex        # Start Convex backend
npm run build         # Build for production
npm run preview       # Preview production build
./start-dev.sh        # Start both servers at once
```

### Environment Variables

**Convex (Backend)**:

- `OPENROUTER_API_KEY` - Required for AI chat (set via `npx convex env set`)

**Vite (Frontend)** - Auto-managed by Convex:

- `VITE_CONVEX_URL` - Convex deployment URL (in `.env` or `.env.local`)
- `CONVEX_DEPLOYMENT` - Deployment identifier (auto-generated)

**Note**: Convex creates `.env.local` automatically when you run `npx convex dev`. Both `.env` and `.env.local` work (`.env.local` takes priority). Keep `.env` private (gitignored) and use `.env.example` for templates.

## 🎨 UI/UX Features

- **Mobile-first**: Safe-area padding for iOS notches
- **Keyboard shortcuts**: Enter to send, Tab navigation
- **Reduced motion**: Respects user preferences
- **Skip links**: Accessibility for keyboard users
- **ARIA labels**: Screen reader friendly
- **SEO optimized**: Meta tags, semantic HTML

## 🧪 Testing Checklist

- [ ] First-time user: Session auto-created, can type immediately
- [ ] Returning user: No auto-session, must click "New Chat"
- [ ] Personality toggle: Green when ON, gray when OFF
- [ ] Mobile: Hamburger menu, responsive layout, safe areas
- [ ] Dark mode: Toggle works, persists across sessions
- [ ] Send message: AI responds, usage stats update
- [ ] Delete session: Removes from sidebar, clears if current

## 🐛 Troubleshooting

### "OPENROUTER_API_KEY not set" error

```bash
npx convex env set OPENROUTER_API_KEY "your-key"
# Verify:
npx convex env list
```

### Port already in use

```bash
lsof -ti:5173 | xargs kill  # Kill Vite
lsof -ti:3000 | xargs kill  # Kill Convex
./start-dev.sh              # Restart
```

### Tailwind CSS cache issues

```bash
rm -rf node_modules/.vite
npm run dev
```

### Fast Refresh warnings

Ensure components-only exports in `.tsx` files. Move hooks/utils to separate files.

## 📦 Deployment

### Convex Backend

```bash
npx convex deploy
# Set production env vars:
npx convex env set OPENROUTER_API_KEY "your-key" --prod
```

### Frontend (Vite)

```bash
npm run build
# Deploy dist/ folder to Vercel, Netlify, etc.
```

Update `index.html` canonical URL before deploying.

## 🏗️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **UI Framework**: Tailwind CSS v4 + ShadCN UI
- **Backend**: Convex (Serverless + Real-time DB)
- **AI**: Claude Sonnet 4.5 via OpenRouter
- **Styling**: PostCSS with @tailwindcss/postcss
- **State**: React Context API + localStorage

## 📄 License

MIT License - feel free to use this project for your own purposes.

## ⚠️ Disclaimer

This chatbot is not a replacement for professional mental health services. Always seek help from qualified healthcare providers for serious mental health concerns.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## 📬 Support

If you encounter issues:

1. Check the [Troubleshooting](#-troubleshooting) section
2. Verify your OpenRouter API key is set correctly
3. Ensure both Convex and Vite servers are running
4. Check browser console for errors

---

**Made with ❤️ using React + Convex + OpenRouter**
