# Deployment Checklist for Vercel

## Your Production URL

https://emotional-support-chatbot-eight.vercel.app/

---

## ✅ Step-by-Step Deployment Guide

### 1. Configure Auth0 Application Settings

Go to: https://manage.auth0.com/
Navigate to: **Applications → Your Application → Settings**

#### Update the following fields:

**Allowed Callback URLs:**

```
http://localhost:5173/chat, https://emotional-support-chatbot-eight.vercel.app/chat
```

**Allowed Logout URLs:**

```
http://localhost:5173, https://emotional-support-chatbot-eight.vercel.app
```

**Allowed Web Origins:**

```
http://localhost:5173, https://emotional-support-chatbot-eight.vercel.app
```

**Allowed Origins (CORS):**

```
http://localhost:5173, https://emotional-support-chatbot-eight.vercel.app
```

Click **"Save Changes"** at the bottom.

---

### 2. Configure Vercel Environment Variables

Go to: https://vercel.com/dashboard
Navigate to: **Your Project → Settings → Environment Variables**

Add these three variables:

| Name                   | Value                                 | Environment                      |
| ---------------------- | ------------------------------------- | -------------------------------- |
| `VITE_AUTH0_DOMAIN`    | `your-domain.us.auth0.com`            | Production, Preview, Development |
| `VITE_AUTH0_CLIENT_ID` | `your-auth0-client-id`                | Production, Preview, Development |
| `VITE_CONVEX_URL`      | `https://wary-horse-534.convex.cloud` | Production, Preview, Development |

**Where to find these values:**

- **Auth0 Domain & Client ID**: Auth0 Dashboard → Applications → Your Application
- **Convex URL**: `https://wary-horse-534.convex.cloud` (your production deployment)

After adding all variables, click **"Save"**.

---

### 3. Configure Convex for Production

Run these commands in your terminal:

```bash
# If using a production deployment
npx convex deploy --prod

# Set Auth0 credentials in Convex production
npx convex env set AUTH0_DOMAIN your-domain.us.auth0.com --prod
npx convex env set AUTH0_CLIENT_ID your-auth0-client-id --prod
```

---

### 4. Redeploy on Vercel

**IMPORTANT**: Make sure you have `vercel.json` in your repository root:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

This file tells Vercel to serve `index.html` for all routes, enabling client-side routing with React Router.

After setting up environment variables and ensuring `vercel.json` exists, you need to redeploy:

**Option A: Via Vercel Dashboard**

1. Go to your project on Vercel
2. Click "Deployments" tab
3. Click the "..." menu on the latest deployment
4. Click "Redeploy"

**Option B: Via Git Push**

```bash
git add .
git commit -m "Configure Auth0 for production"
git push
```

Vercel will automatically redeploy.

---

### 5. Test Your Production Deployment

1. Visit: https://emotional-support-chatbot-eight.vercel.app/
2. Click "Start Chatting" or "Sign In"
3. Complete Auth0 authentication
4. Verify you're redirected to `/chat`
5. Test creating a chat session
6. Test sign out functionality

---

## Troubleshooting

### ❌ "Callback URL mismatch" error

- Double-check the callback URLs in Auth0 match exactly (including `/chat`)
- Make sure there are no trailing slashes
- Verify you clicked "Save Changes" in Auth0

### ❌ "Not authenticated" errors

- Verify environment variables are set in Vercel
- Check that Convex environment variables are set for production
- Clear browser cache and try again

### ❌ Blank page or build errors

- Check Vercel deployment logs for errors
- Verify all environment variables start with `VITE_` (for frontend)
- Make sure Node.js version is compatible (18.x or higher)

### ❌ CORS errors

- Add your Vercel URL to "Allowed Origins (CORS)" in Auth0
- Clear browser cache
- Try in incognito mode

---

## Quick Reference

### Development

- **Local URL**: http://localhost:5173
- **Start dev**: `npm run dev`
- **Convex dev**: `npx convex dev`

### Production

- **Production URL**: https://emotional-support-chatbot-eight.vercel.app
- **Deploy**: Push to main branch or click "Redeploy" in Vercel
- **Convex prod**: `npx convex deploy --prod`

---

## Security Notes

✅ Never commit `.env.local` to git
✅ Use different Auth0 applications for dev and production (optional but recommended)
✅ Keep your Auth0 Client Secret secure (not needed for this setup)
✅ Regularly rotate API keys and tokens

---

## Need Help?

- **Auth0 Docs**: https://auth0.com/docs
- **Convex Docs**: https://docs.convex.dev
- **Vercel Docs**: https://vercel.com/docs
