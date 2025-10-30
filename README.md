# 💬 MindMate

A modern, AI-powered emotional support companion built with React, Claude 4.5 Sonnet (via OpenRouter), ShadCN UI, and Convex.

## ✨ Features

### Chat Experience

- 🤖 **Multiple AI Personalities**: Choose from 4 unique Naruto-inspired companions (Kaito, Haruto, Hinami, Riku)
- 💬 **Real-time Chat**: Powered by Claude 4.5 Sonnet via OpenRouter
- 💾 **Smart Session Management**: Auto-creates first session, manual control for additional chats
- 🎨 **Beautiful UI**: Modern, accessible interface with Tailwind CSS v4 and ShadCN components

### Admin Dashboard

- 📊 **Enhanced Analytics**:
  - Word-based engagement metrics (Total Words, Avg Words/Message)
  - Interactive persona distribution pie chart
  - DAU/WAU/MAU toggle for flexible time analysis
  - Daily words volume visualization
- 👥 **User Management**:
  - Search, filter, and export user data to CSV
  - Per-user detailed metrics dashboard
  - Individual engagement and sentiment tracking
- 🔐 **Admin Roles**: Promote/demote users with visual role management
- 💚 **Health & Quality Signals**:
  - Real-time sentiment monitoring
  - Mood improvement tracking
  - Crisis escalation alerts
- 💰 **Cost Visibility**: Enhanced cost tracking with per-1K-message estimates
- 📈 **Real-time Metrics**: Live KPIs, trend indicators, and interactive charts

### Technical Features

- 🔒 **Secure Authentication**: Auth0 integration with role-based access control
- 📱 **Responsive Design**: Mobile-first with iOS safe-area support
- ♿ **Accessibility**: ARIA labels, keyboard navigation, screen reader friendly
- ⚡ **Real-time Updates**: Convex-powered live data synchronization

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- [OpenRouter API key](https://openrouter.ai/keys)
- [Auth0 account](https://auth0.com/) (free tier works)

### Installation

1. **Clone and install**

   ```bash
   git clone <your-repo-url>
   cd Emotional-Support-Chatbot
   npm install
   ```

2. **Initialize Convex**

   ```bash
   npx convex dev
   ```

   This creates `.env.local` with your Convex URL. Keep this terminal running.

3. **Configure Auth0**

   Create an Auth0 application and add these to `.env.local`:

   ```bash
   VITE_AUTH0_DOMAIN=your-domain.us.auth0.com
   VITE_AUTH0_CLIENT_ID=your-client-id
   ```

   In Auth0 Dashboard, set these URLs:
   - **Allowed Callback URLs**: `http://localhost:5173/chat`
   - **Allowed Logout URLs**: `http://localhost:5173`
   - **Allowed Web Origins**: `http://localhost:5173`

   📖 See [AUTH0_SETUP.md](./AUTH0_SETUP.md) for detailed instructions.

4. **Add OpenRouter API Key**

   ```bash
   npx convex env set OPENROUTER_API_KEY "sk-or-v1-YOUR-KEY-HERE"
   ```

5. **Start development**

   ```bash
   ./start-dev.sh
   # Or run separately:
   # Terminal 1: npm run convex
   # Terminal 2: npm run dev
   ```

6. **Open the app**

   Visit **http://localhost:5173**

### Become an Admin (Optional)

To access the admin dashboard:

1. Login to the app first (creates your user record)
2. Open Convex Dashboard: `npx convex dashboard`
3. Navigate to **Data** → **users** table
4. Edit your user and change `role` to `"admin"`
5. Refresh the app and click the Dashboard icon (📊)

📖 Full guide: [QUICK_ADMIN_SETUP.md](./QUICK_ADMIN_SETUP.md)

## 📖 How It Works

### AI Personalities

Choose from 4 distinct Naruto-inspired companions, each with unique characteristics:

- 🧠 **Kaito** (Default - Inspired by Kakashi) - Calm, observant, and emotionally intelligent. Like a mentor who balances logic with empathy
- ☀️ **Haruto** (Friendly - Inspired by Naruto) - Warm, optimistic, and emotionally expressive. The friend who makes you feel seen and valued
- 🌙 **Hinami** (Calm - Inspired by Hinata) - Gentle, reflective, and deeply present. Creates a peaceful space for self-discovery
- 💪 **Riku** (Motivational - Inspired by Rock Lee) - Determined, energetic, and unshakably positive. The coach who helps you recognize your strength

### AI Infrastructure

- **Model**: Claude 4.5 Sonnet by Anthropic via OpenRouter
- **Features**: State-of-the-art conversational AI with exceptional empathy and nuanced personality expression
- **Context Window**: Up to 200K tokens with full conversation history
  - System prompt: ~2K tokens
  - Full conversation history (no truncation)
  - Response output: Up to 8K tokens
- **Pricing**: $3.00/1M input tokens, $15.00/1M output tokens

### Admin Dashboard

Access comprehensive analytics and management tools:

| Route                          | Description                                              |
| ------------------------------ | -------------------------------------------------------- |
| `/dashboard`                   | Overview with enhanced KPIs and real-time metrics        |
| `/dashboard/users`             | User management with search, filter, CSV export          |
| `/dashboard/users/:id/metrics` | Detailed per-user analytics and engagement insights      |
| `/dashboard/analytics`         | Session analytics, engagement scores, sentiment analysis |
| `/dashboard/admin`             | Admin role management (promote/demote users)             |
| `/dashboard/insights`          | Deep analytics, persona distribution, trends             |
| `/dashboard/settings`          | System configuration and feature toggles                 |

#### Dashboard Features

**Overview Page** (`/dashboard`):

- 📊 **9 KPI Cards**: Active users, messages, sessions, costs, word metrics
- 📈 **DAU/WAU/MAU Toggle**: Switch between daily, weekly, monthly active user views
- 🥧 **Persona Distribution**: Interactive pie chart showing personality type usage
- 💚 **Health Cards**: Real-time sentiment, mood improvement, and escalation tracking
- 📊 **Charts**: Daily costs, words volume, and engagement trends
- ⓘ **Tooltips**: Info icons on all metrics for clear explanations

**User Metrics Page** (`/dashboard/users/:userId/metrics`):

- 📊 **8 KPI Cards**: Sessions, duration, words, engagement per user
- 📑 **4 Tabbed Views**:
  - **Overview**: Weekly activity and message volume
  - **Engagement**: Score trends and session duration
  - **Sentiment**: Emotional trends and personality usage
  - **Patterns**: Time-of-day and day-of-week activity

## 🛠️ Development

### Project Structure

```
src/
├── components/          # React components
│   ├── ui/             # ShadCN UI primitives
│   ├── dashboard/      # Admin dashboard components
│   ├── ChatInterface.tsx
│   └── SessionSidebar.tsx
├── pages/              # Route pages
│   ├── ChatPage.tsx
│   └── dashboard/      # Admin pages
├── hooks/              # Custom React hooks
├── lib/                # Utilities & helpers
└── types/              # TypeScript definitions

convex/
├── chat.ts            # Chat sessions & messages
├── users.ts           # User management & roles
├── analytics.ts       # Session analytics & tracking
├── openrouter.ts      # AI chat integration
└── schema.ts          # Database schema
```

### Scripts

```bash
npm run dev           # Start Vite dev server (port 5173)
npm run convex        # Start Convex backend
./start-dev.sh        # Start both servers at once
npm run build         # Build for production
npm test              # Run tests with Vitest
npm run test:ui       # Open Vitest UI
npx tsc --noEmit      # Check TypeScript errors
```

**Test Coverage**: 57 tests across utilities, components, and integration

### Environment Variables

**.env.local** (Frontend):

```bash
VITE_CONVEX_URL=https://your-deployment.convex.cloud
VITE_AUTH0_DOMAIN=your-domain.us.auth0.com
VITE_AUTH0_CLIENT_ID=your-client-id
```

**Convex** (Backend - set via CLI):

```bash
npx convex env set OPENROUTER_API_KEY "your-key"
npx convex env set AUTH0_DOMAIN "your-domain.us.auth0.com"
npx convex env set AUTH0_CLIENT_ID "your-client-id"
```

## 🐛 Troubleshooting

### "OPENROUTER_API_KEY not set" error

```bash
npx convex env set OPENROUTER_API_KEY "your-key"
npx convex env list  # Verify it's set
```

### Auth0 403 Forbidden error

1. Check Auth0 Dashboard → Applications → Settings
2. Verify Callback URLs include: `http://localhost:5173/chat`
3. Verify Web Origins include: `http://localhost:5173`
4. Enable "Refresh Token" in Grant Types (Advanced Settings)
5. Clear browser cache and try again

### Port already in use

```bash
lsof -ti:5173 | xargs kill  # Kill Vite
lsof -ti:3000 | xargs kill  # Kill Convex (if needed)
./start-dev.sh              # Restart
```

### Can't access admin dashboard

1. Confirm you're logged in
2. Check your role in Convex Dashboard → users table
3. Role must be `"admin"` (not `"user"`)
4. Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)

## 📦 Deployment

### Backend (Convex)

```bash
npx convex deploy
# Set production environment variables:
npx convex env set OPENROUTER_API_KEY "your-key" --prod
npx convex env set AUTH0_DOMAIN "your-domain.us.auth0.com" --prod
npx convex env set AUTH0_CLIENT_ID "your-client-id" --prod
```

### Frontend (Vercel/Netlify)

```bash
npm run build
# Deploy the dist/ folder

# Or use Vercel CLI:
vercel deploy
```

**Important**: Update Auth0 Callback/Logout URLs with your production domain.

📋 Full checklist: [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)

## 🏗️ Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **UI**: Tailwind CSS v4 + ShadCN UI components
- **Backend**: Convex (serverless + real-time database)
- **AI**: Claude 4.5 Sonnet by Anthropic via OpenRouter
- **Auth**: Auth0 (authentication + role-based access)
- **Charts**: Recharts for analytics visualization
- **Testing**: Vitest + React Testing Library

## 📚 Documentation

### User Guides

- **[AUTH0_SETUP.md](./AUTH0_SETUP.md)** - Auth0 configuration guide
- **[QUICK_ADMIN_SETUP.md](./QUICK_ADMIN_SETUP.md)** - Make yourself an admin
- **[DASHBOARD_QUICKSTART.md](./DASHBOARD_QUICKSTART.md)** - Dashboard features and quick start

### Technical Documentation

- **[DASHBOARD_ENHANCEMENTS.md](./DASHBOARD_ENHANCEMENTS.md)** - Dashboard architecture and API reference
- **[VISUAL_TESTING_GUIDE.md](./VISUAL_TESTING_GUIDE.md)** - QA testing guide with visual verification
- **[DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)** - Production deployment steps
- **[convex/README.md](./convex/README.md)** - Backend API documentation

## ⚠️ Important Notes

- **Not Medical Advice**: This chatbot is NOT a replacement for professional mental health services. Always seek help from qualified healthcare providers for serious mental health concerns.
- **Privacy**: All conversations are stored securely in Convex. Only you and admins can access your chat history.
- **Costs**: OpenRouter charges per token. Monitor usage in the admin dashboard.

## 📄 License

MIT License - Free to use for personal and commercial projects.

---

**Made with ❤️ using React + Convex + Claude 4.5 Sonnet AI**
