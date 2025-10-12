# 🚀 Quick Start Guide

## Your Emotional Support Chatbot is Ready!

### ✅ What's Been Set Up

1. **✅ All Files Created**

   - `app.py` - Main Streamlit application with Claude 4.5
   - `utils/openrouter.py` - API client with retry logic
   - `utils/database.py` - SQLite storage operations
   - `utils/cost_calculator.py` - Token cost tracking
   - Database: `data/chat_history.db` (auto-created)

2. **✅ Dependencies Installed**

   - Virtual environment created at `venv/`
   - All packages installed (streamlit, requests, pandas)

3. **✅ API Key Configured**

   - OpenRouter API key set in `.streamlit/secrets.toml`

4. **✅ Application Running**
   - Server started at: http://localhost:8501
   - Network URL: http://192.168.1.69:8501

---

## 🎯 How to Use

### Starting the App

```bash
# Activate virtual environment
cd ~/Documents/GitHub/Emotional-Support-Chatbot
source venv/bin/activate

# Run the app
streamlit run app.py
```

### Using the Chatbot

1. **Select a Persona** in the sidebar:

   - 🌟 Friendly and supportive
   - 🧘 Calm and reflective
   - ⚡ Energetic and motivational

2. **Type your message** in the chat input at the bottom

3. **View responses** with real-time token tracking

4. **Manage sessions**:
   - Click "🆕 New Session" to start fresh
   - View past conversations in sidebar
   - Export or delete sessions as needed

---

## 📊 Key Features Explained

### Session Management

- **Automatic Session ID**: Each conversation gets a unique UUID
- **Persistent Storage**: All chats saved to SQLite database
- **Load Previous Chats**: Click "📂 Load" on any past session
- **Export as JSON**: Download conversations for backup

### Cost Tracking

- **Real-Time Monitoring**: See costs per message
- **Session Statistics**: Track tokens and costs per session
- **All-Time Stats**: View total usage across all sessions
- **Transparent Pricing**: $3 input / $15 output per million tokens

### Error Handling

- **Automatic Retries**: Exponential backoff for rate limits
- **Fallback Model**: Switches to Claude 3.7 if 4.5 unavailable
- **User-Friendly Messages**: Clear error explanations

---

## 🛠️ Common Commands

```bash
# Activate virtual environment
source venv/bin/activate

# Start the app
streamlit run app.py

# Run setup tests
python test_setup.py

# Install new dependencies
pip install package-name

# Deactivate virtual environment
deactivate
```

---

## 📁 Project Structure

```
Emotional-Support-Chatbot/
├── app.py                    # ⭐ Main application
├── main.py                   # (Legacy version)
├── utils/
│   ├── openrouter.py        # Claude API client
│   ├── database.py          # SQLite operations
│   ├── cost_calculator.py   # Cost tracking
│   └── __init__.py
├── data/
│   └── chat_history.db      # Your conversations
├── .streamlit/
│   └── secrets.toml         # 🔐 API key (DO NOT SHARE)
├── venv/                    # Virtual environment
├── requirements.txt         # Dependencies
├── test_setup.py           # Setup verification
└── README.md               # Full documentation
```

---

## 💡 Pro Tips

1. **Token Optimization**:

   - Shorter messages = lower costs
   - Clear conversation history for new topics
   - Monitor sidebar statistics regularly

2. **Session Management**:

   - Export important conversations
   - Delete old sessions to keep database small
   - Use descriptive messages for easy searching

3. **Performance**:

   - Install Watchdog for faster reloads: `pip install watchdog`
   - Use "Clear Chat" instead of "New Session" to continue in same session

4. **Privacy**:
   - All data stored locally on your machine
   - Never share your `.streamlit/secrets.toml` file
   - Add `.streamlit/secrets.toml` to `.gitignore` (already done ✅)

---

## 🔧 Troubleshooting

### App won't start

```bash
# Make sure virtual environment is activated
source venv/bin/activate

# Check if port 8501 is free
lsof -i :8501

# Kill existing process if needed
kill -9 <PID>
```

### API errors

- Check your API key in `.streamlit/secrets.toml`
- Verify you have credits at https://openrouter.ai
- Check OpenRouter status page

### Database issues

```bash
# Delete and recreate database
rm data/chat_history.db
python -c "from utils.database import init_database; init_database()"
```

---

## 📈 Next Steps

### Customization Ideas

- Add more personas in `SYSTEM_PROMPTS` dictionary
- Adjust `max_tokens` (currently 500) for longer responses
- Modify `temperature` (currently 0.7) for different response styles
- Add sentiment analysis to track mood over time

### Deployment Options

- **Streamlit Cloud**: Deploy for free at streamlit.io/cloud
- **Local Network**: Share Network URL with devices on same WiFi
- **Docker**: Containerize for easy deployment

---

## ⚠️ Important Reminders

1. **This is NOT therapy**: Always consult professionals for mental health care
2. **API Costs**: Monitor your usage to avoid unexpected charges
3. **Privacy**: Don't share personal secrets file
4. **Crisis Resources**: Keep emergency numbers handy (988 in USA)

---

## 📞 Support Resources

### Crisis Helplines

- **USA**: 988 (Suicide & Crisis Lifeline)
- **International**: https://findahelpline.com

### API Support

- OpenRouter Docs: https://openrouter.ai/docs
- OpenRouter Discord: https://discord.gg/openrouter

---

**Made with ❤️ for emotional wellness**

_Last updated: October 12, 2025_
