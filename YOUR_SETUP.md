# Your Complete Setup - Quick Reference

## 🔗 Your URLs

### Production

- **Website**: https://emotional-support-chatbot-eight.vercel.app/
- **Convex**: https://wary-horse-534.convex.cloud
- **Deployment**: wary-horse-534

---

## 📋 Environment Variables

### Local Development (.env.local)

```bash
# Auth0 Configuration
VITE_AUTH0_DOMAIN=your-domain.us.auth0.com
VITE_AUTH0_CLIENT_ID=your-client-id

# Convex
VITE_CONVEX_URL=https://wary-horse-534.convex.cloud
CONVEX_DEPLOYMENT=wary-horse-534
```

### Vercel (Production)

Add these in Vercel Dashboard → Settings → Environment Variables:

| Variable Name          | Value                                 |
| ---------------------- | ------------------------------------- |
| `VITE_AUTH0_DOMAIN`    | `your-domain.us.auth0.com`            |
| `VITE_AUTH0_CLIENT_ID` | `your-client-id`                      |
| `VITE_CONVEX_URL`      | `https://wary-horse-534.convex.cloud` |

### Convex (Backend)

Set these with:

```bash
npx convex env set AUTH0_DOMAIN your-domain.us.auth0.com --prod
npx convex env set AUTH0_CLIENT_ID your-client-id --prod
```

---

## 🔐 Auth0 Configuration

In Auth0 Dashboard (https://manage.auth0.com/):

### Allowed Callback URLs:

```
http://localhost:5173/chat,https://emotional-support-chatbot-eight.vercel.app/chat
```

### Allowed Logout URLs:

```
http://localhost:5173,https://emotional-support-chatbot-eight.vercel.app
```

### Allowed Web Origins:

```
http://localhost:5173,https://emotional-support-chatbot-eight.vercel.app
```

---

## 🚀 Quick Commands

### Development

```bash
# Start frontend
npm run dev

# Start Convex (in another terminal)
npx convex dev
```

### Production Deploy

```bash
# Deploy Convex to production
npx convex deploy --prod

# Deploy to Vercel (automatic on git push)
git push
```

### Clear Data

```bash
# Clear development data
npx convex data clear

# Clear production data
npx convex data clear --prod
```

---

## 📱 App Routes

- `/` - Homepage (public, login page)
- `/chat` - Chat interface (protected, requires auth)

---

## ✅ Deployment Checklist

- [ ] Create `vercel.json` with rewrites for client-side routing
- [ ] Set `VITE_CONVEX_URL=https://wary-horse-534.convex.cloud` in Vercel
- [ ] Set `VITE_AUTH0_DOMAIN` in Vercel
- [ ] Set `VITE_AUTH0_CLIENT_ID` in Vercel
- [ ] Set `AUTH0_DOMAIN` in Convex (--prod)
- [ ] Set `AUTH0_CLIENT_ID` in Convex (--prod)
- [ ] Configure Auth0 callback URLs with Vercel domain
- [ ] Deploy Convex with `npx convex deploy --prod`
- [ ] Deploy frontend (git push or Vercel redeploy)
- [ ] Test login flow on production

---

## 🎯 Important Notes

1. **Convex URL**: Always use `https://wary-horse-534.convex.cloud`
2. **Deployment Name**: `wary-horse-534`
3. **Never commit** `.env.local` to git
4. **Clear old data** before deploying if you've changed the schema

---

## 📚 Documentation Files

- `QUICK_SETUP.md` - Step-by-step setup guide
- `DEPLOYMENT_CHECKLIST.md` - Complete deployment instructions
- `AUTH0_SETUP.md` - Auth0 configuration details
- `APP_FLOW.md` - Technical architecture documentation
- `THIS_FILE.md` - Your quick reference (this file)
