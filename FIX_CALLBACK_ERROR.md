# 🔧 FIX: Callback URL Mismatch Error

## The Problem

You're getting this error:

```
Callback URL mismatch.
The provided redirect_uri is not in the list of allowed callback URLs.
```

## The Solution

Go to your Auth0 Dashboard and update the callback URLs with **spaces after commas**:

### 📍 Step-by-Step Fix:

1. **Go to Auth0**: https://manage.auth0.com/

2. **Navigate to**: Applications → Your Application → Settings

3. **Find "Application URIs" section** and update these fields:

#### ✅ Allowed Callback URLs:

**Copy this exactly (with space after comma):**

```
http://localhost:5173/chat, https://emotional-support-chatbot-eight.vercel.app/chat
```

#### ✅ Allowed Logout URLs:

```
http://localhost:5173, https://emotional-support-chatbot-eight.vercel.app
```

#### ✅ Allowed Web Origins:

```
http://localhost:5173, https://emotional-support-chatbot-eight.vercel.app
```

#### ✅ Allowed Origins (CORS):

```
http://localhost:5173, https://emotional-support-chatbot-eight.vercel.app
```

4. **Scroll to the bottom** and click **"Save Changes"**

5. **Test again**: Try logging in at http://localhost:5173

---

## ⚠️ Important Notes:

- **Space after comma**: `url1, url2` (correct) vs `url1,url2` (wrong)
- **No trailing slashes**: Use `/chat` not `/chat/`
- **Match exactly**: Including `http://` or `https://`
- **Must click "Save Changes"**: Changes aren't saved until you click the button

---

## Alternative Format (if spaces don't work):

Some Auth0 versions accept URLs on separate lines:

```
http://localhost:5173/chat
https://emotional-support-chatbot-eight.vercel.app/chat
```

Try this if the comma-separated format doesn't work.

---

## After Fixing:

1. Clear your browser cache or use incognito mode
2. Go to http://localhost:5173
3. Click "Start Chatting"
4. You should be redirected to Auth0 successfully
5. After login, you'll be redirected to http://localhost:5173/chat

---

## Still Having Issues?

### Check these:

1. **Exact URL match**: Make sure you're being redirected to exactly `http://localhost:5173/chat` or `https://emotional-support-chatbot-eight.vercel.app/chat`

2. **Port number**: If you're running on a different port (like 5174), add that URL too:

   ```
   http://localhost:5173/chat, http://localhost:5174/chat, https://emotional-support-chatbot-eight.vercel.app/chat
   ```

3. **Auth0 domain**: Verify your Auth0 domain in `.env.local` matches:

   ```
   VITE_AUTH0_DOMAIN=dev-0hgz613sulw430rh.us.auth0.com
   ```

4. **Client ID**: Verify your client ID matches:

   ```
   VITE_AUTH0_CLIENT_ID=sNoDLhYrMh9xWQt4MJKLbWQGARCPGojf
   ```

5. **Restart dev server**: After changing `.env.local`, restart:
   ```bash
   # Stop the server (Ctrl+C)
   npm run dev
   ```

---

## Quick Test

Run this to verify your environment variables:

```bash
cat .env.local | grep VITE_AUTH0
```

Should show:

```
VITE_AUTH0_DOMAIN=dev-0hgz613sulw430rh.us.auth0.com
VITE_AUTH0_CLIENT_ID=sNoDLhYrMh9xWQt4MJKLbWQGARCPGojf
```

---

That should fix it! 🎉
