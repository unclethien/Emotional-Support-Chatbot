# 🔍 Debugging Blank Page After Login

## The Issue
You're seeing a blank page at `/chat` after successful Auth0 login on production.

---

## 🚀 **IMMEDIATE DEBUGGING STEPS**

### Step 1: Access Debug Page

I've created a special debug page for you. Visit:

```
https://emotional-support-chatbot-eight.vercel.app/debug
```

This page will show you:
- ✅ Environment variables status
- ✅ Auth0 authentication status  
- ✅ Convex connection status
- ✅ Any error messages

### Step 2: Check Browser Console

1. **Open Developer Tools**:
   - **Windows/Linux**: Press `F12` or `Ctrl + Shift + I`
   - **Mac**: Press `Cmd + Option + I`

2. **Click "Console" tab**

3. **Look for RED error messages** like:
   ```
   ❌ Failed to load resource
   ❌ TypeError: Cannot read property
   ❌ Network request failed
   ❌ CORS error
   ```

4. **Take a screenshot** of any errors you see

### Step 3: Check Network Tab

1. In Developer Tools, click **"Network"** tab
2. **Refresh the page** (`Cmd/Ctrl + R`)
3. Look for **failed requests** (shown in RED)
4. Check if requests to:
   - `wary-horse-534.convex.cloud` are working
   - `dev-0hgz613sulw430rh.us.auth0.com` are working

---

## 🔍 **COMMON CAUSES & FIXES**

### Cause 1: Environment Variables Not Set in Vercel ❌

**Symptoms:**
- Debug page shows "❌ MISSING" for environment variables
- Console error: `undefined is not an object`

**Fix:**
```
1. Go to Vercel Dashboard
2. Settings → Environment Variables
3. Verify these exist with exact names:
   - VITE_CONVEX_URL
   - VITE_AUTH0_DOMAIN
   - VITE_AUTH0_CLIENT_ID
4. Must be set for: Production, Preview, AND Development
5. Redeploy after adding
```

---

### Cause 2: Convex Auth Not Configured ❌

**Symptoms:**
- Console error: `Not authenticated`
- Console error: `Unauthorized`
- Debug page shows auth OK but Convex fails

**Fix:**
```bash
# Set Convex environment variables
npx convex env set AUTH0_DOMAIN dev-0hgz613sulw430rh.us.auth0.com --prod
npx convex env set AUTH0_CLIENT_ID sNoDLhYrMh9xWQt4MJKLbWQGARCPGojf --prod

# Redeploy
npx convex deploy --prod
```

---

### Cause 3: Auth0 Callback URL Not Set ❌

**Symptoms:**
- Login works, but redirect fails
- Console error: `Callback URL mismatch`

**Fix:**
Go to Auth0 Dashboard and ensure:
```
Allowed Callback URLs:
http://localhost:5173/chat, https://emotional-support-chatbot-eight.vercel.app/chat

Allowed Logout URLs:
http://localhost:5173, https://emotional-support-chatbot-eight.vercel.app

Allowed Web Origins:
http://localhost:5173, https://emotional-support-chatbot-eight.vercel.app
```

---

### Cause 4: React Router + Authenticated Component Issue ❌

**Symptoms:**
- Loading spinner shows briefly then blank
- Console: No errors

**What's happening:**
The `<Authenticated>` component from Convex might be blocking the render while checking auth status.

**Fix - Try accessing without Authenticated wrapper:**

Temporarily test by visiting:
```
https://emotional-support-chatbot-eight.vercel.app/debug
```

If debug page works but `/chat` doesn't, the issue is with the `Authenticated` component.

---

### Cause 5: Missing Convex Schema in Production ❌

**Symptoms:**
- Console error: `Function not found`
- Console error: `Query failed`

**Fix:**
```bash
# Deploy schema to production
npx convex deploy --prod

# Verify in Convex Dashboard that functions exist
```

---

### Cause 6: Build Cache Issue ❌

**Symptoms:**
- Works locally
- Blank on production
- No console errors

**Fix:**
```
1. Go to Vercel Dashboard
2. Settings → General
3. Scroll to "Build & Development Settings"
4. Click "Clear Cache"
5. Redeploy
```

---

## 📊 **DIAGNOSTIC CHECKLIST**

Run through this checklist:

### Vercel Environment Variables
```
- [ ] VITE_CONVEX_URL = https://wary-horse-534.convex.cloud
- [ ] VITE_AUTH0_DOMAIN = dev-0hgz613sulw430rh.us.auth0.com  
- [ ] VITE_AUTH0_CLIENT_ID = sNoDLhYrMh9xWQt4MJKLbWQGARCPGojf
- [ ] All set for Production, Preview, Development
```

### Convex Environment Variables
```bash
# Check these are set:
npx convex env get AUTH0_DOMAIN --prod
npx convex env get AUTH0_CLIENT_ID --prod
```

### Auth0 Configuration
```
- [ ] Callback URLs include production URL
- [ ] Logout URLs include production URL  
- [ ] Web Origins include production URL
- [ ] Clicked "Save Changes"
```

### Deployment
```
- [ ] Latest code pushed to GitHub
- [ ] Vercel deployment successful (green checkmark)
- [ ] Convex deployed to production
```

---

## 🛠️ **ADVANCED DEBUGGING**

### Enable Detailed Logging

I've added console.log statements to ChatPage. Check console for:
```javascript
ChatPage Debug: {
  isLoading: false,
  isAuthenticated: true,
  user: "your@email.com",
  error: null,
  sessionsLoaded: true,
  sessionsCount: 0
}
```

### Test Different Routes

Try accessing:
1. Homepage: https://emotional-support-chatbot-eight.vercel.app/
   - Should show: Landing page ✅
   
2. Debug: https://emotional-support-chatbot-eight.vercel.app/debug
   - Should show: Debug info ✅
   
3. Chat (logged out): https://emotional-support-chatbot-eight.vercel.app/chat
   - Should redirect: To homepage ✅
   
4. Chat (logged in): https://emotional-support-chatbot-eight.vercel.app/chat
   - Should show: Chat interface ✅ (currently blank ❌)

### Check Vercel Logs

1. Go to Vercel Dashboard
2. Click on your deployment
3. Click "Runtime Logs" tab
4. Look for errors during request handling

---

## 📝 **WHAT TO SHARE FOR HELP**

If the issue persists, share:

1. **Screenshot of `/debug` page**
2. **Browser console errors** (screenshot)
3. **Network tab** showing failed requests (screenshot)
4. **Vercel deployment URL** of latest deploy
5. **Answer these questions:**
   - Does homepage work? (Yes/No)
   - Does login redirect work? (Yes/No)
   - Do you see loading spinner on /chat? (Yes/No)
   - Any errors in console? (Copy-paste)

---

## 🎯 **MOST LIKELY FIX**

Based on common issues, try this first:

```bash
# 1. Set Convex environment variables for production
npx convex env set AUTH0_DOMAIN dev-0hgz613sulw430rh.us.auth0.com --prod
npx convex env set AUTH0_CLIENT_ID sNoDLhYrMh9xWQt4MJKLbWQGARCPGojf --prod

# 2. Deploy Convex to production
npx convex deploy --prod

# 3. Clear Vercel cache and redeploy
# Do this in Vercel Dashboard:
# Settings → General → Clear Cache → Redeploy
```

---

## ⚡ **QUICK TEST**

Run these commands and share the output:

```bash
# Check Convex deployment
npx convex data --prod

# Check environment variables
npx convex env list --prod

# Test a query (should not error)
npx convex run chat:getSessions --prod
```

---

## 📞 **NEXT STEPS**

1. ✅ Visit `/debug` page and screenshot results
2. ✅ Check browser console for errors
3. ✅ Verify Convex env vars are set
4. ✅ Share screenshots/errors for specific help

The debug page and console logs will tell us exactly what's wrong! 🔍
