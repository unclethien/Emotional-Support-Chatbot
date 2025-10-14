# 🤖 Modern Therapeutic Chatbot

A beautiful, modern therapeutic chatbot built with Vue.js 3, Claude 4.5 Sonnet (via OpenRouter), and shadcn-vue UI components.

## ✨ Features

- 🎨 **Custom Personalities** - Choose from 4 therapeutic personalities
- 💬 **Real-time Chat** - Smooth, responsive chat interface
- 📊 **Usage Tracking** - Track token usage and costs
- 💾 **Session Management** - Save, load, and export chat sessions
- 🌙 **Dark Mode** - Toggle between light and dark themes
- 📱 **Responsive Design** - Works on desktop and mobile
- 🎯 **TypeScript** - Fully typed for better DX

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- OpenRouter API key ([Get one here](https://openrouter.ai/))

### Installation

1. **Clone and setup:**

```bash
git clone <your-repo>
cd Emotional-Support-Chatbot
```

2. **Backend setup:**

```bash
cd backend
npm install
```

3. **Configure environment:**
   Edit `.env` in the root directory:

```env
OPENROUTER_API_KEY=your_key_here
```

4. **Frontend setup:**

```bash
cd frontend
npm install
```

### Running

**Terminal 1 - Backend:**

```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser!

## 📖 Documentation

See full documentation in the README for:

- API endpoints
- Project structure
- Development guide
- Troubleshooting

## 🛠️ Tech Stack

- **Frontend:** Vue 3, Pinia, shadcn-vue, Tailwind CSS
- **Backend:** Express.js, TypeScript, SQLite
- **AI:** Claude 3.5 Sonnet via OpenRouter

---

Built with ❤️ using Vue.js 3 and Claude 4.5 Sonnet
