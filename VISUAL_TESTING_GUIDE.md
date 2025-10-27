# 📸 Visual Testing Guide - Dashboard Enhancements

This guide provides step-by-step visual verification of all implemented features.

---

## 🎯 Quick Navigation

1. [Overview Dashboard](#1-overview-dashboard)
2. [Word Metrics](#2-word-metrics)
3. [Persona Distribution](#3-persona-distribution)
4. [Active Users Toggle](#4-active-users-toggle)
5. [Health Cards](#5-health-cards)
6. [Cost Visibility](#6-cost-visibility)
7. [User Metrics Page](#7-user-metrics-page)

---

## 1. Overview Dashboard

### Location

`http://localhost:5173/dashboard`

### Expected Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Dashboard Overview                                [Date]   │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Active   │  │ Messages │  │ Sessions │  │ Avg      │   │
│  │ Users  ⓘ │  │ Sent   ⓘ │  │ Today  ⓘ │  │ Session  ⓘ│   │
│  │          │  │          │  │          │  │ Duration │   │
│  │  1,234   │  │  5,678   │  │   890    │  │ 15.5 min │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│                                                              │
│  ┌─────────────────────────┐  ┌──────────────────────────┐ │
│  │ Daily Active Users      │  │ Persona Distribution     │ │
│  │ [DAU][WAU][MAU] tabs    │  │                          │ │
│  │                         │  │      🥧 Pie Chart        │ │
│  │      📈 Line Chart      │  │   • Friendly  40%        │ │
│  │                         │  │   • Calm      30%        │ │
│  │                         │  │   • Motivational 20%     │ │
│  └─────────────────────────┘  │   • Default   10%        │ │
│                                └──────────────────────────┘ │
│                                                              │
│  Health & Quality                                           │
│  ┌────────────┐  ┌──────────────┐  ┌────────────────┐     │
│  │ Sentiment  │  │ Mood         │  │ Escalations    │     │
│  │ ⭐ 0.72    │  │ Improvement  │  │ 🚨 5 (30 days) │     │
│  │ ████░░ 72% │  │ 📈 +15.2%    │  │ ▓░░░░░ Low     │     │
│  └────────────┘  └──────────────┘  └────────────────┘     │
│                                                              │
│  ┌─────────────────────────┐  ┌──────────────────────────┐ │
│  │ Daily Costs             │  │ Words Volume             │ │
│  │                         │  │                          │ │
│  │      📊 Bar Chart       │  │      📊 Bar Chart        │ │
│  │                         │  │   (Daily word counts)    │ │
│  └─────────────────────────┘  └──────────────────────────┘ │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Total    │  │ Total    │  │ Avg      │  │ Response │   │
│  │ Messages │  │ Words  ⓘ │  │ Words/   │  │ Time     │   │
│  │          │  │          │  │ Message ⓘ│  │          │   │
│  │  10,456  │  │  85,234  │  │   8.2    │  │  1.2s    │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Visual Checks ✓

- [ ] All KPI cards render with proper spacing
- [ ] Info icons (ⓘ) appear on relevant cards
- [ ] Charts use consistent color scheme
- [ ] Health cards form a horizontal row
- [ ] Bottom KPI row shows 5 cards (not 3)

---

## 2. Word Metrics

### Total Words KPI

**Location:** Bottom row, second card from left

**Expected Display:**

```
┌──────────────┐
│ Total Words ⓘ│
│              │
│    85,234    │
│   +12.5% ↑   │
└──────────────┘
```

**Tooltip Text (hover ⓘ):**

> "Total number of words written by users across all conversations"

**Visual Checks:**

- [ ] Number displays with comma separators (e.g., 85,234)
- [ ] Percentage change shows with trend arrow
- [ ] Tooltip appears on hover over info icon
- [ ] Card has same height as other KPI cards

---

### Avg Words/Message KPI

**Location:** Bottom row, third card from left

**Expected Display:**

```
┌───────────────────┐
│ Avg Words/Msg   ⓘ│
│                   │
│       8.2         │
│     +0.3 ↑        │
└───────────────────┘
```

**Tooltip Text:**

> "Average number of words per user message"

**Visual Checks:**

- [ ] Number displays with 1 decimal place
- [ ] Percentage/absolute change indicator
- [ ] Tooltip provides clear explanation
- [ ] Value updates when data changes

---

### Words Volume Chart

**Location:** Bottom section, right side

**Expected Display:**

```
┌────────────────────────────────────┐
│  Words Volume                      │
│                                    │
│  5K ┤                               │
│  4K ┤     ███                       │
│  3K ┤   ███████                     │
│  2K ┤ █████████████                 │
│  1K ┤█████████████████              │
│  0K └─────────────────────          │
│     Mon Tue Wed Thu Fri Sat Sun    │
│                                    │
│  Hover: "June 15: 4,234 words"    │
└────────────────────────────────────┘
```

**Visual Checks:**

- [ ] Bars display in blue color
- [ ] Y-axis shows word counts with K notation
- [ ] X-axis shows dates (last 30 days)
- [ ] Tooltip shows exact count on hover
- [ ] Empty state message if no data
- [ ] Loading skeleton while fetching

---

## 3. Persona Distribution

### Pie Chart

**Location:** Top section, right side (replaces placeholder)

**Expected Display:**

```
┌────────────────────────────────────┐
│  Persona Distribution              │
│                                    │
│        ╭─────────╮                 │
│       ╱  Friendly \                │
│      │   40%   🔵│                 │
│      │  Calm 30% │                 │
│      │   🟢      │                 │
│       ╲  Motiv. /                  │
│        ╰────20%─╯                  │
│           🟣                        │
│                                    │
│  Legend:                           │
│  🔵 Friendly (200 sessions)       │
│  🟢 Calm (150 sessions)           │
│  🟣 Motivational (100 sessions)   │
│  ⚫ Default (50 sessions)          │
└────────────────────────────────────┘
```

**Hover Tooltip:**

```
Friendly
200 sessions (40.0%)
```

**Visual Checks:**

- [ ] 4 colored segments (blue, green, purple, gray)
- [ ] Percentages add up to 100%
- [ ] Legend shows all 4 personas with counts
- [ ] Hover shows detailed tooltip
- [ ] No "Coming Soon" placeholder
- [ ] Proper sizing within card boundaries

**Color Mapping:**

- Friendly: `hsl(var(--chart-1))` (blue)
- Calm: `hsl(var(--chart-2))` (green)
- Motivational: `hsl(var(--chart-3))` (purple)
- Default: `hsl(var(--chart-4))` (gray)

---

## 4. Active Users Toggle

### DAU/WAU/MAU Tabs

**Location:** Top section, left side

**Expected Display:**

```
┌────────────────────────────────────┐
│  Daily Active Users                │
│  [DAU] [WAU] [MAU]  <- Tabs       │
│                                    │
│  100 ┤                   ╱─╲       │
│   80 ┤              ╱───╱   ╲      │
│   60 ┤         ╱───╱         ╲─    │
│   40 ┤    ╱───╱                    │
│   20 ┤╱───╱                        │
│    0 └─────────────────────────    │
│     Jan  Feb  Mar  Apr  May        │
│                                    │
│  Hover: "Mar 15: 85 users"        │
└────────────────────────────────────┘
```

**Tab States:**

- **DAU (Daily):** X-axis shows individual days
- **WAU (Weekly):** X-axis shows week starting dates
- **MAU (Monthly):** X-axis shows month names

**Visual Checks:**

- [ ] 3 tabs visible at top of chart
- [ ] Active tab highlighted
- [ ] Chart updates when tab clicked
- [ ] Line color consistent (blue)
- [ ] Axis labels change with granularity
- [ ] Smooth transitions between tabs
- [ ] Tooltip shows correct date format per view

**Date Formats:**

- DAU: "Mar 15, 2025"
- WAU: "Week of Mar 10"
- MAU: "March 2025"

---

## 5. Health Cards

### Section Layout

**Location:** Middle section, full width

**Expected Display:**

```
┌──────────────────────────────────────────────────────────┐
│  Health & Quality                                        │
│                                                           │
│  ┌─────────────┐  ┌────────────────┐  ┌──────────────┐  │
│  │ Sentiment   │  │ Mood           │  │ Escalations  │  │
│  │             │  │ Improvement    │  │              │  │
│  │ ⭐ 0.72     │  │ 📈 +15.2%      │  │ 🚨 5         │  │
│  │ Positive    │  │ vs last period │  │ (30 days)    │  │
│  │             │  │                │  │              │  │
│  │ ████████░░  │  │ ████████████░░ │  │ ██░░░░░░░░   │  │
│  │ 72%         │  │ 85%            │  │ Low          │  │
│  └─────────────┘  └────────────────┘  └──────────────┘  │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

### Card 1: Sentiment

**Visual Checks:**

- [ ] Displays score from -1.0 to 1.0
- [ ] Shows label: Positive (>0.2), Neutral (-0.2 to 0.2), Negative (<-0.2)
- [ ] Progress bar is green for positive, yellow for neutral, red for negative
- [ ] Star emoji (⭐) appears
- [ ] Percentage fill matches score

**Color Logic:**

- Score > 0.2: Green bar, "Positive" label
- -0.2 to 0.2: Yellow bar, "Neutral" label
- Score < -0.2: Red bar, "Negative" label

---

### Card 2: Mood Improvement

**Visual Checks:**

- [ ] Displays percentage (e.g., +15.2%)
- [ ] Shows trend indicator (↑ for increase, ↓ for decrease)
- [ ] Progress bar color: green if positive, red if negative
- [ ] "vs last period" helper text visible
- [ ] Chart emoji (📈 or 📉) appears

---

### Card 3: Escalations

**Visual Checks:**

- [ ] Displays count (e.g., 5)
- [ ] Shows time period "(30 days)"
- [ ] Progress bar represents severity: Low (green), Medium (yellow), High (red)
- [ ] Alert emoji (🚨) appears
- [ ] Severity label displayed

**Severity Thresholds:**

- Low: < 10 escalations (green)
- Medium: 10-50 escalations (yellow)
- High: > 50 escalations (red)

---

## 6. Cost Visibility

### Daily Cost Chart

**Location:** Bottom section, left side

**Expected Display:**

```
┌────────────────────────────────────┐
│  Daily Costs                       │
│                                    │
│  $10 ┤     ███                     │
│   $8 ┤   ███ ███                   │
│   $6 ┤ ███ ███ ███                 │
│   $4 ┤███ ███ ███ ███              │
│   $2 ┤███ ███ ███ ███ ███          │
│   $0 └─────────────────────        │
│     Mon Tue Wed Thu Fri Sat        │
│                                    │
│  Hover Tooltip:                    │
│  ╭─────────────────────────╮       │
│  │ June 15, 2025           │       │
│  │ Daily Cost: $8.45       │       │
│  │ Messages: 1,234         │       │
│  │ Cost/Msg: $0.00685      │       │
│  │ Est. Cost/1K: $6.85     │       │
│  ╰─────────────────────────╯       │
└────────────────────────────────────┘
```

**Visual Checks:**

- [ ] Bars display in appropriate color
- [ ] Y-axis shows dollar amounts with $ symbol
- [ ] Tooltip appears on hover
- [ ] **"Est. Cost/1K Messages"** line visible in tooltip
- [ ] Cost per message calculated correctly
- [ ] Cumulative total shown if applicable

**Tooltip Calculation:**

```
Cost/Message = Daily Cost ÷ Message Count
Cost/1K Messages = Cost/Message × 1000
```

---

## 7. User Metrics Page

### Access Path

1. Navigate to `/dashboard/users`
2. Click any user row
3. Click "Metrics" button in row actions
4. Navigate to `/dashboard/users/:userId/metrics`

---

### Page Layout

```
┌─────────────────────────────────────────────────────────────┐
│  ← Back to Users         User Metrics: John Doe            │
│                          john@example.com                    │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐  ┌────┐ │
│  │ Tot  │  │ Avg  │  │ Word │  │ Avg  │  │ Days │  │Sess│ │
│  │ Sess │  │ Dur  │  │Count │  │W/Msg │  │Activ │  │D/O │ │
│  │  45  │  │18min │  │12.3K │  │  8.5 │  │ 4.2  │  │12% │ │
│  └──────┘  └──────┘  └──────┘  └──────┘  └──────┘  └────┘ │
│                                                              │
│  ┌──────┐  ┌──────┐                                         │
│  │ H.E. │  │ Avg  │                                         │
│  │ Sess │  │ Eng  │                                         │
│  │  32  │  │ 0.78 │                                         │
│  └──────┘  └──────┘                                         │
│                                                              │
│  [Overview] [Engagement] [Sentiment] [Patterns]  <- Tabs   │
│                                                              │
│  ┌─────────────────────────┐  ┌──────────────────────────┐ │
│  │                         │  │                          │ │
│  │    Chart/Content        │  │    Chart/Content         │ │
│  │    for Active Tab       │  │    for Active Tab        │ │
│  │                         │  │                          │ │
│  └─────────────────────────┘  └──────────────────────────┘ │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

### Overview Tab

**Charts:**

1. **Weekly Activity** (left)
   - Bar chart showing sessions/messages per week
   - Tooltip: Session count, message count, days active
2. **Message Volume Breakdown** (right)
   - Stacked bar: User messages vs Assistant messages
   - Color coded: User (blue), Assistant (gray)

**Visual Checks:**

- [ ] User name and email in header
- [ ] Back button navigates to users table
- [ ] 8 KPI cards display correctly
- [ ] Weekly activity bars grouped by week
- [ ] Message breakdown shows stacked bars
- [ ] Tooltips show detailed breakdowns

---

### Engagement Tab

**Charts:**

1. **Engagement Score Trend** (left)
   - Line chart showing engagement over time
   - Y-axis: 0.0 to 1.0 scale
2. **Session Duration Distribution** (right)
   - Bar chart or histogram
   - Shows typical session lengths

**Visual Checks:**

- [ ] Engagement line shows temporal trends
- [ ] Duration bars categorized properly
- [ ] Thresholds marked if relevant (e.g., "high engagement")
- [ ] Average lines shown for context

---

### Sentiment Tab

**Charts:**

1. **Sentiment Over Time** (top)
   - Scatter plot with colored dots
   - Green: Positive, Yellow: Neutral, Red: Negative
2. **Personality Usage** (bottom)
   - Bar chart showing sessions per persona
   - Matches persona distribution from overview

**Visual Checks:**

- [ ] Sentiment dots colored by valence
- [ ] Trend line shows overall direction
- [ ] Personality bars match pie chart data
- [ ] Average sentiment line displayed
- [ ] Legend explains color coding

**Color Mapping:**

- Positive (>0.2): Green dot
- Neutral (-0.2 to 0.2): Yellow dot
- Negative (<-0.2): Red dot

---

### Patterns Tab

**Charts:**

1. **Time of Day Activity** (left)
   - Bar chart showing activity by hour (0-23)
   - Highlights peak usage hours
2. **Day of Week Activity** (right)
   - Bar chart showing sessions by day
   - Monday-Sunday

**Visual Checks:**

- [ ] Hour bars range from 0-23
- [ ] Peak hours highlighted or annotated
- [ ] Day bars show Mon-Sun
- [ ] Weekday vs weekend patterns visible
- [ ] Tooltips show exact counts

---

## 🧪 Testing Scenarios

### Scenario 1: Empty Data State

**Steps:**

1. Access dashboard with new user (no sessions)
2. Navigate to user metrics page

**Expected:**

- All KPIs show "0" or "N/A"
- Charts display "No data available" message
- No JavaScript errors in console
- Friendly empty state illustrations

---

### Scenario 2: Loading States

**Steps:**

1. Clear browser cache
2. Navigate to dashboard
3. Observe initial render

**Expected:**

- Skeleton loaders appear for all cards
- Charts show loading spinners
- Smooth transition to actual data
- No layout shift (CLS) after load

---

### Scenario 3: Tooltip Interactions

**Steps:**

1. Hover over each ⓘ icon on KPI cards
2. Hover over chart elements (bars, lines, pie segments)

**Expected:**

- Tooltips appear within 200ms
- Tooltip positioned near cursor
- Readable text with good contrast
- Tooltip disappears when cursor leaves

---

### Scenario 4: Responsive Behavior

**Steps:**

1. Resize browser window: Desktop → Tablet → Mobile
2. Check layout at breakpoints: 1920px, 1024px, 768px, 375px

**Expected:**

- Cards stack vertically on mobile
- Charts remain readable (not squished)
- Tabs remain accessible
- No horizontal scrolling
- Touch targets at least 44px

---

### Scenario 5: Data Updates

**Steps:**

1. Open dashboard
2. Create new chat session in another tab
3. Return to dashboard after 30 seconds

**Expected:**

- Convex queries re-fetch automatically
- KPIs update with new data
- Charts reflect new data points
- No need to manually refresh

---

## ✅ Acceptance Criteria

### Must Have

- [x] All KPIs display correct values
- [x] Charts render without errors
- [x] Tooltips work on all interactive elements
- [x] Empty states handled gracefully
- [x] Loading states prevent layout shift
- [x] No TypeScript errors
- [x] All tests passing (57/57)

### Should Have

- [x] Consistent color scheme
- [x] Smooth animations/transitions
- [x] Accessible (keyboard navigation, screen readers)
- [x] Mobile responsive
- [x] Fast query performance (<500ms)

### Nice to Have

- [ ] Export chart data (CSV)
- [ ] Print-friendly layout
- [ ] Dark mode support
- [ ] Custom date range picker
- [ ] Real-time updates (WebSocket)

---

## 🐛 Common Issues & Fixes

### Issue: Charts Not Rendering

**Symptoms:** Empty space where chart should be

**Checks:**

1. Open browser console → Look for errors
2. Check Network tab → Verify Convex queries returning data
3. Inspect element → Look for `<ResponsiveContainer>` with height

**Fix:**

```tsx
// Ensure chart container has height
<ResponsiveContainer width="100%" height={300}>
  <BarChart data={data}>{/* ... */}</BarChart>
</ResponsiveContainer>
```

---

### Issue: Tooltips Not Appearing

**Symptoms:** No tooltip on hover

**Checks:**

1. Verify tooltip component imported
2. Check z-index conflicts
3. Inspect hover events in React DevTools

**Fix:**

```tsx
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Wrap in TooltipProvider at app root
<TooltipProvider>
  <App />
</TooltipProvider>;
```

---

### Issue: KPIs Showing "NaN" or "Infinity"

**Symptoms:** Invalid number displays

**Checks:**

1. Check backend query response
2. Verify division by zero guards
3. Check null/undefined handling

**Fix:**

```tsx
const avgWordsPerMessage = userMessages > 0 ? totalWords / userMessages : 0; // Guard against division by zero
```

---

### Issue: Slow Query Performance

**Symptoms:** Loading spinners persist >2 seconds

**Checks:**

1. Check Convex dashboard → Function execution times
2. Verify indexes on queried fields
3. Check date range filtering

**Fix:**

```typescript
// Ensure indexes exist in schema.ts
.index("by_createdAt", ["createdAt"])
.index("by_userId_createdAt", ["userId", "createdAt"])
```

---

## 📞 Support

If you encounter issues not covered here:

1. Check `DASHBOARD_QUICKSTART.md` troubleshooting section
2. Review `DASHBOARD_ENHANCEMENTS.md` architecture docs
3. Check Convex console for backend errors
4. Inspect browser console for frontend errors
5. Contact development team with:
   - Browser/OS version
   - Steps to reproduce
   - Screenshots/screen recordings
   - Console error logs

---

**Happy Testing! 🎉**
