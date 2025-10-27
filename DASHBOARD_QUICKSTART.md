# Quick Start Guide - Enhanced Dashboard

## 🚀 Getting Started

### 1. Start the Development Environment

```bash
# Terminal 1: Start Vite dev server (already running)
npm run dev

# Terminal 2: Start Convex backend
npx convex dev
```

The dashboard will be available at: http://localhost:5173/dashboard

### 2. Access the Dashboard

**Requirements:**

- Must be logged in with Auth0
- User must have `role: "admin"` in the Convex `users` table

**Route Structure:**

```
/dashboard              - Overview (enhanced with new features)
/dashboard/users        - User list (with Metrics button)
/dashboard/users/:id    - User detail
/dashboard/users/:id/metrics - Per-user metrics dashboard
/dashboard/insights     - Insights page
/dashboard/analytics    - Analytics page
/dashboard/settings     - Settings
/dashboard/admin        - Admin management
```

---

## 🎯 New Features Tour

### Top Row KPIs (4 cards)

1. **Total Users** 👥 - Hover for tooltip explaining metric
2. **Active Users** 📊 - Last 7 days activity
3. **Total Messages** 💬 - All conversations
4. **Total Cost** 💰 - API usage costs

### Second Row (2 charts)

1. **Personality Pie Chart** 🎨
   - Shows distribution: default, friendly, calm, motivational
   - Click segments for details
   - Color-coded legend

2. **Active Users Toggle** 📈
   - Click tabs: DAU | WAU | MAU
   - See daily, weekly, or monthly active users
   - 30-day trend line

### Third Row (3 health cards)

1. **Avg. Sentiment** 😊
   - Score out of 100
   - Progress bar indicator
   - Color-coded (green/yellow/red)

2. **Mood Improvement** 📈
   - % of positive sessions
   - Green progress bar

3. **Escalations** ⚠️
   - Count of low-engagement/abandoned sessions
   - Risk indicator

### Fourth Row (3 charts)

1. **Message Volume** 📊 - Bar chart of daily messages
2. **Words Volume** 📝 - Bar chart of daily word counts (NEW!)
3. **Daily Cost** 💵 - Line chart with Est. Cost/1K metric

### Bottom Row (5 KPIs)

1. **Avg. Messages/Session** 💬
2. **Avg. Cost/Session** 💰
3. **Total Sessions** 📊
4. **Total Words** 📝 (NEW!)
5. **Avg. Words/Message** ✍️ (NEW!)

---

## 🔍 Testing the Features

### Test Scenario 1: View Overview Metrics

```bash
1. Navigate to http://localhost:5173/dashboard
2. Verify all KPI cards display numbers
3. Hover over KPIs to see tooltips
4. Check that charts render without errors
```

### Test Scenario 2: Toggle DAU/WAU/MAU

```bash
1. Find "Daily Active Users" chart
2. Click "WAU" tab
3. Verify chart updates to weekly data
4. Click "MAU" tab
5. Verify chart updates to monthly data
6. Click "DAU" tab to return
```

### Test Scenario 3: View Persona Distribution

```bash
1. Find the pie chart
2. Hover over segments
3. Verify tooltips show session counts
4. Check legend shows all 4 personalities
5. Verify colors match legend
```

### Test Scenario 4: Check Health Signals

```bash
1. Find the 3 mini health cards
2. Verify sentiment score (0-100)
3. Check mood improvement percentage
4. View escalations count
5. Verify progress bars render correctly
```

### Test Scenario 5: View Word Metrics

```bash
1. Find "Words Volume" chart in 4th row
2. Verify bars show daily word counts
3. Scroll to bottom row
4. Find "Total Words" KPI
5. Find "Avg. Words/Message" KPI
6. Hover for tooltips
```

### Test Scenario 6: Navigate to User Metrics

```bash
1. Click "Users" in sidebar
2. Find any user row
3. Click "Metrics" button
4. Verify per-user metrics page loads
5. Check all 8 KPIs display
6. View charts in tabs (Overview, Engagement, Sentiment, Patterns)
```

---

## 🧪 Run Tests

```bash
# Run all tests
npm test

# Run metrics utility tests only
npm test -- src/lib/__tests__/metrics.test.ts

# Run tests in watch mode
npm test -- --watch
```

**Expected Results:**

- ✅ 24/24 tests passing in metrics.test.ts
- ✅ No TypeScript errors
- ✅ All components render without warnings

---

## 🐛 Troubleshooting

### Issue: "Not authenticated" error

**Solution:**

1. Ensure Auth0 is configured (see AUTH0_SETUP.md)
2. Log in via the home page
3. Verify user exists in Convex `users` table

### Issue: "Unauthorized - admin access required"

**Solution:**

1. Open Convex dashboard: https://dashboard.convex.dev
2. Navigate to your project > Data > users table
3. Find your user (by Auth0 subject ID)
4. Edit the record and set `role: "admin"`
5. Refresh the dashboard page

### Issue: Charts not displaying

**Solution:**

1. Check browser console for errors
2. Verify Convex backend is running (`npx convex dev`)
3. Check that queries return data (use Convex dashboard)
4. Ensure sessions and messages tables have data

### Issue: "Loading dashboard data..." never finishes

**Solution:**

1. Open browser DevTools > Network tab
2. Look for failed requests to Convex
3. Verify Convex deployment URL in .env.local
4. Check Convex logs for errors
5. Try clearing cache and hard refresh (Cmd+Shift+R)

### Issue: Word counts show 0

**Solution:**

1. Word counting requires sessions created after schema update
2. Start a new chat session as a regular user
3. Send a few messages
4. Wait for analytics to update (~1 minute)
5. Refresh dashboard to see word counts

---

## 📊 Data Requirements

For the dashboard to display meaningful data:

### Minimum Data Needed

- ✅ At least 1 user in `users` table
- ✅ At least 1 session in `sessions` table
- ✅ At least 2 messages in `messages` table (1 user, 1 assistant)

### Recommended Data for Testing

- 5-10 users with varying activity levels
- 20-50 sessions across different personalities
- 100+ messages to see word count metrics
- Sessions created over multiple days for time series

### Generate Test Data

```bash
# Option 1: Use the chat interface
1. Create multiple Auth0 test accounts
2. Have each user start conversations
3. Try different personality types
4. Send varying message lengths

# Option 2: Seed data (if available)
npm run seed  # If seed script exists
```

---

## 🎨 Customization

### Adjust Time Range

Currently hardcoded to last 30 days. To customize:

**File:** `convex/admin.ts`

```typescript
// Change this line in each query:
const days = 30; // Change to 7, 14, 60, 90, etc.
```

### Add New Personality Types

**Files to update:**

1. `src/lib/personalities.ts` - Add new personality config
2. `src/types/overview.ts` - Update `Personality` type
3. `src/components/charts/PersonaPie.tsx` - Add color to `PERSONA_COLORS`
4. `convex/schema.ts` - Update persona enum (if strict)

### Modify Chart Colors

**File:** `src/components/charts/PersonaPie.tsx`

```typescript
const PERSONA_COLORS: Record<Personality, string> = {
  default: "#10b981", // emerald
  friendly: "#3b82f6", // blue
  calm: "#8b5cf6", // violet
  motivational: "#f59e0b", // amber
};
```

### Change Sentiment Thresholds

**File:** `src/lib/metrics.ts`

```typescript
export function getSentimentLabel(sentiment: number) {
  if (sentiment > 0.2) return "positive"; // Adjust threshold
  if (sentiment < -0.2) return "negative"; // Adjust threshold
  return "neutral";
}
```

---

## 📚 Additional Resources

- **Full Documentation:** See `DASHBOARD_ENHANCEMENTS.md`
- **User Metrics:** See conversation summary in chat history
- **Auth Setup:** See `AUTH0_SETUP.md`
- **Deployment:** See `DEPLOYMENT_CHECKLIST.md`
- **Convex Docs:** https://docs.convex.dev
- **shadcn/ui Docs:** https://ui.shadcn.com
- **Recharts Docs:** https://recharts.org

---

## ✅ Verification Checklist

Before considering implementation complete:

- [ ] Dev server running on http://localhost:5173
- [ ] Convex backend running (no errors in terminal)
- [ ] Can log in and access /dashboard route
- [ ] User has admin role in database
- [ ] Top 4 KPI cards display values
- [ ] Persona pie chart renders with colors
- [ ] DAU/WAU/MAU tabs switch correctly
- [ ] Health cards show sentiment, mood, escalations
- [ ] Message Volume chart renders
- [ ] Words Volume chart renders (new!)
- [ ] Daily Cost chart renders with Est. Cost/1K
- [ ] Bottom 5 KPIs display including word metrics
- [ ] All tooltips appear on hover
- [ ] No console errors
- [ ] No TypeScript errors in editor
- [ ] Tests pass: `npm test -- src/lib/__tests__/metrics.test.ts`

---

## 🎉 Success!

If all checklist items are complete, your enhanced admin dashboard is ready!

**What's Next?**

1. Deploy to production (see DEPLOYMENT_CHECKLIST.md)
2. Monitor real user data
3. Gather feedback from admins
4. Iterate on additional features (date range picker, CSV export, etc.)

---

**Need Help?**

- Check browser console for errors
- Review Convex logs in dashboard
- Verify schema changes are deployed
- Ensure data exists in tables
- Read DASHBOARD_ENHANCEMENTS.md for detailed explanations
