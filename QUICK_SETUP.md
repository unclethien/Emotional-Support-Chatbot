# Quick Auth0 Configuration Guide

## 🎯 What You Need to Do

### Step 1: Copy These URLs

#### Allowed Callback URLs:

```
http://localhost:5173/chat,https://emotional-support-chatbot-eight.vercel.app/chat
```

#### Allowed Logout URLs:

```
http://localhost:5173,https://emotional-support-chatbot-eight.vercel.app
```

#### Allowed Web Origins:

```
http://localhost:5173,https://emotional-support-chatbot-eight.vercel.app
```

---

### Step 2: Update Auth0 Settings

1. **Go to Auth0 Dashboard**: https://manage.auth0.com/

2. **Navigate to Applications**:
   - Click "Applications" in the left sidebar
   - Click on your application name

3. **Scroll to "Application URIs" section**:
   - Find "Allowed Callback URLs"
   - Paste the callback URLs (from above)
   - Find "Allowed Logout URLs"
   - Paste the logout URLs (from above)
   - Find "Allowed Web Origins"
   - Paste the web origins (from above)

4. **Scroll down and click "Save Changes"**

---

### Step 3: Get Your Auth0 Credentials

While you're in the Auth0 Dashboard:

1. Scroll to the top of the same page
2. Copy these values:
   - **Domain**: (something like `your-app.us.auth0.com`)
   - **Client ID**: (a long string of letters and numbers)

---

### Step 4: Add to Vercel

1. **Go to Vercel**: https://vercel.com/dashboard

2. **Find your project**: `emotional-support-chatbot-eight`

3. **Go to Settings → Environment Variables**

4. **Add these three variables**:

   | Variable Name          | Value                                  | Apply To                               |
   | ---------------------- | -------------------------------------- | -------------------------------------- |
   | `VITE_AUTH0_DOMAIN`    | `your-app.us.auth0.com`                | All (Production, Preview, Development) |
   | `VITE_AUTH0_CLIENT_ID` | `your-client-id`                       | All (Production, Preview, Development) |
   | `VITE_CONVEX_URL`      | `https://wary-horse-534.convex.cloud` | All (Production, Preview, Development) |

5. **Click "Save"** for each variable

---

### Step 5: Redeploy

After saving environment variables in Vercel:

1. Go to the "Deployments" tab
2. Click on the latest deployment
3. Click the "..." menu (three dots)
4. Click "Redeploy"
5. Wait for the deployment to complete

---

## ✅ You're Done!

Now test it:

1. Visit: https://emotional-support-chatbot-eight.vercel.app/
2. Click "Start Chatting"
3. Sign in with Auth0
4. Start chatting!

---

## 📝 Summary of URLs

| Purpose      | Development                | Production                                              |
| ------------ | -------------------------- | ------------------------------------------------------- |
| **Homepage** | http://localhost:5173      | https://emotional-support-chatbot-eight.vercel.app      |
| **Chat**     | http://localhost:5173/chat | https://emotional-support-chatbot-eight.vercel.app/chat |
| **Callback** | http://localhost:5173/chat | https://emotional-support-chatbot-eight.vercel.app/chat |
| **Logout**   | http://localhost:5173      | https://emotional-support-chatbot-eight.vercel.app      |
