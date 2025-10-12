# 🚢 Deployment Checklist

## Pre-Deployment Verification

### ✅ Local Testing

- [ ] App runs without errors: `streamlit run app.py`
- [ ] All personas work correctly
- [ ] Messages save to database
- [ ] Session loading/export works
- [ ] Cost tracking displays correctly
- [ ] API connection successful

### ✅ Code Quality

- [ ] No hardcoded API keys in code
- [ ] All imports working
- [ ] Error handling in place
- [ ] Comments are clear
- [ ] No debug print statements

### ✅ Security

- [ ] `.gitignore` includes `secrets.toml`
- [ ] `.gitignore` includes `data/` directory
- [ ] `.gitignore` includes `venv/`
- [ ] No sensitive data in git history
- [ ] API key stored securely

---

## Git Repository Setup

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Check what will be committed
git status

# Verify secrets.toml is NOT listed (should be ignored)
# If it appears, check your .gitignore

# Commit
git commit -m "Initial commit: Claude 4.5 emotional support chatbot"

# Add remote (replace with your repo URL)
git remote add origin https://github.com/yourusername/Emotional-Support-Chatbot.git

# Push to GitHub
git push -u origin main
```

---

## Streamlit Cloud Deployment

### Step 1: Prepare Repository

1. Push code to GitHub
2. Verify `.gitignore` excludes secrets
3. Ensure `requirements.txt` is up to date

### Step 2: Deploy on Streamlit Cloud

1. Go to https://share.streamlit.io
2. Click "New app"
3. Select your repository
4. Main file: `app.py`
5. Click "Advanced settings"

### Step 3: Add Secrets

In Streamlit Cloud dashboard:

```toml
# Copy your secrets here
OPENROUTER_API_KEY = "sk-or-v1-your-key-here"
```

### Step 4: Deploy

1. Click "Deploy!"
2. Wait for build to complete
3. Test all features

---

## Environment Variables (Production)

### Required Secrets

```toml
OPENROUTER_API_KEY = "your-production-api-key"
```

### Optional Settings

```toml
# Increase token limits for production
MAX_TOKENS = 750

# Adjust temperature
TEMPERATURE = 0.7

# Enable/disable analytics
ENABLE_ANALYTICS = true
```

---

## Database Management (Production)

### Backup Strategy

```bash
# Manual backup
cp data/chat_history.db data/chat_history_backup_$(date +%Y%m%d).db

# Automated backup (add to cron)
0 0 * * * cp /path/to/data/chat_history.db /path/to/backups/chat_history_$(date +\%Y\%m\%d).db
```

### Database Cleanup

```python
# Add to utils/database.py for production
def cleanup_old_sessions(days_old=90):
    """Delete sessions older than X days"""
    # Implementation here
```

---

## Performance Optimization

### For Production

1. **Enable Caching**:

   ```python
   @st.cache_data
   def get_all_sessions():
       # Cache session list
   ```

2. **Database Indexing**: Already done ✅

   - Index on `session_id`
   - Index on `timestamp`

3. **Limit History Display**:

   - Show only last 10 sessions in sidebar
   - Add pagination for more

4. **Install Watchdog**:
   ```bash
   pip install watchdog
   ```

---

## Monitoring & Analytics

### Track Usage

```python
# Add to database.py
def get_usage_statistics():
    return {
        "total_users": count_unique_sessions(),
        "messages_today": count_todays_messages(),
        "avg_cost_per_session": calculate_avg_cost(),
        "most_used_persona": get_popular_persona()
    }
```

### Cost Alerts

```python
# Add to app.py
if st.session_state.total_cost > DAILY_BUDGET:
    st.warning("⚠️ Daily budget exceeded!")
```

---

## Testing Checklist

### Unit Tests

- [ ] Database operations
- [ ] Cost calculations
- [ ] API client retries
- [ ] Session management

### Integration Tests

- [ ] Full conversation flow
- [ ] Session persistence
- [ ] Export functionality
- [ ] Error recovery

### User Acceptance Tests

- [ ] UI is intuitive
- [ ] Response time < 5 seconds
- [ ] Mobile responsive
- [ ] Accessibility compliant

---

## Production Configurations

### Streamlit Config (`/.streamlit/config.toml`)

```toml
[theme]
primaryColor = "#007AFF"
backgroundColor = "#FFFFFF"
secondaryBackgroundColor = "#F0F2F6"
textColor = "#262730"
font = "sans serif"

[server]
headless = true
port = 8501
enableCORS = false
enableXsrfProtection = true

[browser]
gatherUsageStats = false
```

---

## Scaling Considerations

### For High Traffic

1. **Database**: Migrate to PostgreSQL
2. **Caching**: Add Redis for session caching
3. **Load Balancing**: Use multiple Streamlit instances
4. **API**: Implement rate limiting per user

### Cost Management

1. Set user token limits
2. Implement daily/monthly caps
3. Add user authentication
4. Track per-user costs

---

## Documentation Updates

### Before Launch

- [ ] Update README with deployment URL
- [ ] Add API rate limits documentation
- [ ] Document known issues
- [ ] Add contribution guidelines
- [ ] Include license file

---

## Legal & Compliance

### Required Disclosures

- [ ] Privacy policy
- [ ] Terms of service
- [ ] Crisis helpline information
- [ ] "Not a replacement for therapy" disclaimer
- [ ] Data storage/retention policy

### GDPR/Privacy (if applicable)

- [ ] User data export capability ✅ (JSON export)
- [ ] User data deletion ✅ (session deletion)
- [ ] Privacy notice
- [ ] Cookie policy (if using analytics)

---

## Maintenance Schedule

### Daily

- [ ] Check error logs
- [ ] Monitor API costs
- [ ] Verify uptime

### Weekly

- [ ] Review user feedback
- [ ] Update dependencies
- [ ] Backup database

### Monthly

- [ ] Security audit
- [ ] Performance review
- [ ] Cost analysis
- [ ] Feature updates

---

## Rollback Plan

### If Deployment Fails

```bash
# Revert to previous commit
git revert HEAD
git push

# Or rollback on Streamlit Cloud
# Go to app settings → Reboot app → Select previous commit
```

---

## Success Metrics

### Track These KPIs

- [ ] Daily active users
- [ ] Average session length
- [ ] Cost per conversation
- [ ] Error rate
- [ ] User satisfaction (add feedback form)
- [ ] Response time

---

## Post-Deployment

### Immediate Actions

1. Test all features on live URL
2. Share URL with beta testers
3. Monitor for 24 hours
4. Set up alerts for errors
5. Announce launch! 🎉

### First Week

1. Gather user feedback
2. Fix critical bugs
3. Optimize based on usage patterns
4. Plan feature roadmap

---

**Good luck with your deployment! 🚀**

_Remember: Start small, iterate often, keep users' wellbeing at the center._
