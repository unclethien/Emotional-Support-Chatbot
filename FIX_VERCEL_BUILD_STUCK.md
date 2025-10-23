# 🚀 Fix Vercel Build Stuck - Environment Variables Missing

## The Issue

Your Vercel build is stuck after cloning because it's waiting for **required environment variables** that aren't set yet.

---

## ✅ **IMMEDIATE FIX - Set Environment Variables in Vercel**

### Step 1: Go to Vercel Dashboard

1. Visit: https://vercel.com/dashboard
2. Find your project: **emotional-support-chatbot-eight** (or unclethien/Emotional-Support-Chatbot)
3. Click on the project

### Step 2: Add Environment Variables

1. Click **Settings** (in the top navigation)
2. Click **Environment Variables** (in the left sidebar)
3. Add these **3 required variables**:

#### Variable 1: VITE_CONVEX_URL

```
Name: VITE_CONVEX_URL
Value: https://wary-horse-534.convex.cloud
Environments: ☑ Production ☑ Preview ☑ Development
```

Click **Save**

#### Variable 2: VITE_AUTH0_DOMAIN

```
Name: VITE_AUTH0_DOMAIN
Value: dev-0hgz613sulw430rh.us.auth0.com
Environments: ☑ Production ☑ Preview ☑ Development
```

Click **Save**

#### Variable 3: VITE_AUTH0_CLIENT_ID

```
Name: VITE_AUTH0_CLIENT_ID
Value: sNoDLhYrMh9xWQt4MJKLbWQGARCPGojf
Environments: ☑ Production ☑ Preview ☑ Development
```

Click **Save**

### Step 3: Redeploy

After adding all variables:

1. Go to **Deployments** tab
2. Find the stuck deployment
3. Click the **"..."** menu (three dots)
4. Click **"Redeploy"**

OR simply push a new commit:

```bash
git commit --allow-empty -m "Trigger rebuild after adding env vars"
git push
```

---

## 🎯 **What Was Wrong?**

Your Vite app requires these environment variables to build:

```typescript
// In your code:
import.meta.env.VITE_CONVEX_URL; // ← Build fails if missing!
import.meta.env.VITE_AUTH0_DOMAIN; // ← Build fails if missing!
import.meta.env.VITE_AUTH0_CLIENT_ID; // ← Build fails if missing!
```

**Without these variables:**

- Vite build process waits or times out
- The build gets stuck at the cloning stage
- No error message is shown (Vercel just hangs)

**With these variables:**

- Build completes successfully
- Your app can access these values at runtime
- Deployment succeeds

---

## 📋 **Verification Checklist**

After adding variables and redeploying, you should see:

```
✅ Cloning completed
✅ Installing dependencies
✅ Running build command
✅ Build completed
✅ Deployment ready
```

If build still fails, check the build logs for specific errors.

---

## 🔍 **Alternative: Check Build Logs**

If the deployment is still running:

1. Go to Vercel Dashboard → Your Project
2. Click on the stuck deployment
3. Click **"Building"** or **"Logs"** section
4. Look for error messages like:
   - `Missing environment variable`
   - `Build timed out`
   - `Command failed`

---

## ⚡ **Quick Command Reference**

### Set Variables via Vercel CLI (Alternative Method)

If you have Vercel CLI installed:

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Set environment variables
vercel env add VITE_CONVEX_URL production
# Enter: https://wary-horse-534.convex.cloud

vercel env add VITE_AUTH0_DOMAIN production
# Enter: dev-0hgz613sulw430rh.us.auth0.com

vercel env add VITE_AUTH0_CLIENT_ID production
# Enter: sNoDLhYrMh9xWQt4MJKLbWQGARCPGojf

# Redeploy
vercel --prod
```

---

## 🚨 **Common Mistakes to Avoid**

### ❌ Wrong Variable Names

```
CONVEX_URL              ← Missing VITE_ prefix
AUTH0_DOMAIN            ← Missing VITE_ prefix
```

### ✅ Correct Variable Names

```
VITE_CONVEX_URL         ← Vite requires VITE_ prefix!
VITE_AUTH0_DOMAIN       ← Vite requires VITE_ prefix!
VITE_AUTH0_CLIENT_ID    ← Vite requires VITE_ prefix!
```

### ❌ Wrong Scope

```
Environments: [Production only]  ← Preview builds will fail!
```

### ✅ Correct Scope

```
Environments: ☑ Production ☑ Preview ☑ Development
```

---

## 📝 **Your Complete Environment Variables**

Here's what you should have in Vercel:

| Variable Name          | Value                                 | Environments                     |
| ---------------------- | ------------------------------------- | -------------------------------- |
| `VITE_CONVEX_URL`      | `https://wary-horse-534.convex.cloud` | Production, Preview, Development |
| `VITE_AUTH0_DOMAIN`    | `dev-0hgz613sulw430rh.us.auth0.com`   | Production, Preview, Development |
| `VITE_AUTH0_CLIENT_ID` | `sNoDLhYrMh9xWQt4MJKLbWQGARCPGojf`    | Production, Preview, Development |

---

## 🎉 **After Fix**

Your build should complete in about 1-2 minutes and show:

```
✅ Build Successful
✅ Deployment Live at: https://emotional-support-chatbot-eight.vercel.app
```

Then you can test:

- Homepage: https://emotional-support-chatbot-eight.vercel.app/
- Chat: https://emotional-support-chatbot-eight.vercel.app/chat

---

## Need More Help?

If build still fails after adding variables:

1. Check the **full build logs** in Vercel
2. Look for specific error messages
3. Share the error message for more specific help
