# 💬 Emotional Support Chatbot

> **A therapeutic AI companion powered by Claude 4.5 Sonnet with SQLite storage, session management, and cost tracking.**

[![Status](https://img.shields.io/badge/status-operational-brightgreen)]()
[![Python](https://img.shields.io/badge/python-3.8%2B-blue)]()
[![Streamlit](https://img.shields.io/badge/streamlit-1.28%2B-red)]()

---

## 🎯 Overview

This chatbot provides emotional support through AI-powered conversations with three therapeutic personas. Built with Claude 4.5 Sonnet for advanced language understanding, it features persistent storage, real-time cost tracking, and a modern chat interface.

### Key Features

- 🤖 **Claude 4.5 Sonnet AI** - Advanced language model via OpenRouter API
- 💾 **SQLite Database** - Persistent chat history with session management
- 💰 **Cost Tracking** - Real-time token usage and cost monitoring
- 🎭 **3 Therapeutic Personas** - Friendly, Calm, or Motivational styles
- 📱 **Modern UI** - Chat bubbles with responsive sidebar
- 🔄 **Auto-Fallback** - Switches to Claude 3.7 if primary fails
- 📤 **Export Sessions** - Download conversations as JSON
- 🔒 **Privacy-First** - All data stored locally

---

## 🚀 Quick Start

### 1. Installation

```bash
# Clone and navigate
cd /path/to/Emotional-Support-Chatbot

# Install dependencies
pip install -r requirements.txt

# Configure API key
mkdir -p .streamlit
cp .streamlit/secrets.toml.example .streamlit/secrets.toml
# Edit secrets.toml with your OpenRouter API key
```

### 2. Get API Key

1. Visit [OpenRouter](https://openrouter.ai/keys)
2. Sign up and generate an API key
3. Add to `.streamlit/secrets.toml`:
   ```toml
   OPENROUTER_API_KEY = "sk-or-v1-your-key-here"
   ```

### 3. Run

```bash
streamlit run app.py
```

Open browser to `http://localhost:8501`

---

## 📁 Project Structure

```
Emotional-Support-Chatbot/
├── app.py                      # Main Streamlit application
├── utils/
│   ├── __init__.py            # Package initialization
│   ├── openrouter.py          # OpenRouter API client
│   ├── database.py            # SQLite operations
│   └── cost_calculator.py     # Token cost tracking
├── data/
│   └── chat_history.db        # SQLite database (auto-created)
├── .streamlit/
│   ├── secrets.toml           # API keys (gitignored)
│   └── secrets.toml.example   # Template
├── requirements.txt           # Python dependencies
├── .gitignore                # Git ignore rules
└── README.md                 # This file
```

---

## 🎭 Therapeutic Personas

### 🌟 Friendly and Supportive

Warm, empathetic companion who validates feelings and offers gentle encouragement. Perfect for users seeking understanding and emotional support.

### 🧘 Calm and Reflective

Thoughtful presence offering space for self-discovery through gentle, open-ended questions. Ideal for introspective conversations.

### ⚡ Energetic and Motivational

Uplifting companion who helps users see their strengths and capabilities. Great for encouragement and positive reinforcement.

---

## 🏗️ Architecture

### Technology Stack

```
┌─────────────────────────────────────────┐
│         Streamlit Frontend              │
│  (Chat UI, Sidebar, Session Manager)    │
└──────────────┬──────────────────────────┘
               │
┌──────────────┴──────────────────────────┐
│         Application Layer (app.py)       │
│  • Session State Management              │
│  • Message Flow Control                  │
│  • UI Rendering Logic                    │
└──────────────┬──────────────────────────┘
               │
┌──────────────┴──────────────────────────┐
│         Utils Layer (utils/)             │
│  ┌────────────────────────────────┐     │
│  │  OpenRouter Client             │     │
│  │  • API Communication           │     │
│  │  • Retry Logic                 │     │
│  │  • Error Handling              │     │
│  └────────────┬───────────────────┘     │
│               │                          │
│  ┌────────────┴───────────────────┐     │
│  │  Database Manager              │     │
│  │  • CRUD Operations             │     │
│  │  • Session Management          │     │
│  │  • Export Functionality        │     │
│  └────────────┬───────────────────┘     │
│               │                          │
│  ┌────────────┴───────────────────┐     │
│  │  Cost Calculator               │     │
│  │  • Token Counting              │     │
│  │  • Cost Computation            │     │
│  │  • Budget Tracking             │     │
│  └────────────────────────────────┘     │
└──────────────┬──────────────────────────┘
               │
┌──────────────┴──────────────────────────┐
│         External Services                │
│  ┌──────────────┐    ┌──────────────┐   │
│  │  OpenRouter  │    │   SQLite DB  │   │
│  │  (Claude AI) │    │  (Local)     │   │
│  └──────────────┘    └──────────────┘   │
└─────────────────────────────────────────┘
```

### Data Flow

1. **User Input** → Streamlit captures message
2. **Session State** → Adds to conversation history
3. **API Request** → OpenRouter client sends to Claude
4. **Response** → Parsed and displayed in chat
5. **Database** → Message saved to SQLite with metadata
6. **Cost Tracking** → Tokens counted and cost calculated

### Database Schema

```sql
CREATE TABLE conversations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    persona TEXT NOT NULL,
    user_message TEXT NOT NULL,
    bot_response TEXT NOT NULL,
    input_tokens INTEGER NOT NULL,
    output_tokens INTEGER NOT NULL,
    cost REAL NOT NULL
);
```

---

## 💰 Cost Information

### Pricing (Claude 4.5 Sonnet via OpenRouter)

- **Input**: $3.00 per million tokens
- **Output**: $15.00 per million tokens

### Typical Costs

| Usage                  | Cost per Message | Monthly (30 days) |
| ---------------------- | ---------------- | ----------------- |
| Light (10 msgs/day)    | $0.002 - $0.008  | $0.60 - $2.40     |
| Moderate (30 msgs/day) | $0.002 - $0.008  | $1.80 - $7.20     |
| Heavy (100 msgs/day)   | $0.002 - $0.008  | $6.00 - $24.00    |

**Monitor costs in real-time via the sidebar statistics panel.**

---

## 📖 Usage Guide

### Starting a Conversation

1. Select a persona from the dropdown
2. Type your message in the chat input
3. Press Enter to send
4. View response with cost metrics

### Managing Sessions

| Action                | How To                                |
| --------------------- | ------------------------------------- |
| **New Session**       | Click "🆕 New Session" in sidebar     |
| **Clear Chat**        | Click "🗑️ Clear Chat" in sidebar      |
| **Load Past Session** | Expand session → Click "📂 Load"      |
| **Export Session**    | Click "💾 Export" to download JSON    |
| **Delete Session**    | Click "🗑️ Delete Session" (permanent) |

### Session Statistics

View in sidebar:

- **Current Session**: Input/output tokens, total cost
- **Past Sessions**: List of all previous conversations
- **All-Time Stats**: Total messages, costs, sessions

---

## 🔧 Configuration

### Adjusting Response Parameters

Edit `app.py` to change:

```python
# Temperature (0.0-1.0, higher = more creative)
temperature=0.7

# Max response length
max_tokens=500

# Retry attempts
max_retries=3
```

### Changing Models

Edit `utils/openrouter.py`:

```python
PRIMARY_MODEL = "anthropic/claude-sonnet-4.5"
FALLBACK_MODEL = "anthropic/claude-3.7-sonnet"
```

### Database Location

Edit `utils/database.py`:

```python
DB_DIR = "data"
DB_PATH = os.path.join(DB_DIR, "chat_history.db")
```

---

## 🚢 Deployment

### Local Network (Share with devices on same WiFi)

```bash
streamlit run app.py --server.address 0.0.0.0
```

Access from other devices: `http://YOUR_IP:8501`

### Streamlit Cloud (Free hosting)

1. Push code to GitHub
2. Visit [Streamlit Cloud](https://streamlit.io/cloud)
3. Connect repository
4. Add `OPENROUTER_API_KEY` to Secrets
5. Deploy!

### Docker

```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY . .
RUN pip install -r requirements.txt

EXPOSE 8501

CMD ["streamlit", "run", "app.py", "--server.address=0.0.0.0"]
```

```bash
docker build -t emotional-support-chatbot .
docker run -p 8501:8501 -v $(pwd)/data:/app/data emotional-support-chatbot
```

### Railway / Render / Heroku

1. Add `Procfile`:
   ```
   web: streamlit run app.py --server.port=$PORT --server.address=0.0.0.0
   ```
2. Set environment variable: `OPENROUTER_API_KEY`
3. Deploy via Git push

---

## 🛠️ Troubleshooting

### Common Issues

#### "Failed to load API key"

- Check `.streamlit/secrets.toml` exists
- Verify `OPENROUTER_API_KEY` is set
- No extra spaces or quotes

#### "Rate limit exceeded"

- App auto-retries with exponential backoff
- Wait a few minutes if persistent
- Check OpenRouter dashboard for quota

#### Database Errors

- Ensure `data/` directory exists
- Check file permissions
- Close other apps accessing the DB

#### Slow Responses

- Normal: 2-5 seconds per message
- Check internet connection
- Verify OpenRouter status page

### Debug Mode

```bash
streamlit run app.py --logger.level=debug
```

---

## 🔐 Security & Privacy

### Implemented Protections

- ✅ API keys in gitignored `secrets.toml`
- ✅ No hardcoded credentials
- ✅ Local SQLite storage
- ✅ HTTPS API calls
- ✅ Input validation
- ✅ Privacy disclaimers

### Production Recommendations

- [ ] Add user authentication
- [ ] Implement rate limiting
- [ ] Enable HTTPS enforcement
- [ ] Add security headers
- [ ] Regular dependency updates
- [ ] Database backups

---

## 📊 Features Implemented

| Feature                | Status | Description                        |
| ---------------------- | ------ | ---------------------------------- |
| Claude 4.5 Integration | ✅     | Primary AI model via OpenRouter    |
| Fallback Model         | ✅     | Auto-switch to Claude 3.7          |
| SQLite Storage         | ✅     | Persistent chat history            |
| Session Management     | ✅     | UUID-based session tracking        |
| Cost Tracking          | ✅     | Real-time token & cost display     |
| Export/Import          | ✅     | JSON download of sessions          |
| 3 Personas             | ✅     | Therapeutic conversation styles    |
| Chat Bubbles UI        | ✅     | Modern messenger interface         |
| Error Handling         | ✅     | Retry logic & user-friendly errors |
| Sidebar Stats          | ✅     | Usage metrics & history            |

---

## 📚 API Reference

### OpenRouter Client

```python
from utils.openrouter import OpenRouterClient

client = OpenRouterClient(api_key)
response = client.chat_completion(
    messages=[{"role": "user", "content": "Hello"}],
    temperature=0.7,
    max_tokens=500
)
```

### Database Operations

```python
from utils.database import (
    init_database,
    save_message,
    get_session_history,
    get_all_sessions,
    export_session_to_json
)

# Initialize
init_database()

# Save message
save_message(session_id, persona, user_msg, bot_msg, tokens, cost)

# Retrieve history
history = get_session_history(session_id)
```

### Cost Calculator

```python
from utils.cost_calculator import calculate_cost, format_cost

cost = calculate_cost(input_tokens=1000, output_tokens=500)
formatted = format_cost(cost)  # "$0.0105"
```

---

## ⚠️ Disclaimer

**This chatbot provides emotional support but is NOT a replacement for professional mental health care.**

### Crisis Resources

- **USA**: 988 (Suicide & Crisis Lifeline)
- **International**: [findahelpline.com](https://findahelpline.com)
- **Crisis Text Line**: Text HOME to 741741

Always consult qualified mental health professionals for serious concerns.

---

## 🤝 Contributing

Contributions welcome! Areas for improvement:

- 🗣️ Voice input/output
- 🌍 Multi-language support
- 📊 Advanced analytics dashboard
- 📱 Mobile app version
- 🎨 Custom persona creation
- 📈 Mood tracking over time

---

## 📄 License

MIT License - Feel free to use, modify, and distribute.

---

## 🙏 Acknowledgments

- **Anthropic** - Claude AI models
- **OpenRouter** - API access platform
- **Streamlit** - Web framework
- Mental health professionals - Therapeutic guidance

---

## 🎯 Quick Commands

```bash
# Start app
streamlit run app.py

# Install dependencies
pip install -r requirements.txt

# Check database
sqlite3 data/chat_history.db ".tables"

# View logs
tail -f ~/.streamlit/logs/streamlit.log
```

**Built with ❤️ for emotional wellness** • Version 1.0.0
