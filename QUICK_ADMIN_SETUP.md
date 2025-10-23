# 🚀 Quick Start: Making Yourself Admin

After deploying the new admin role system, follow these steps to grant yourself admin access:

## Step 1: Login to Your App

```
1. Go to your app URL
2. Click "Sign in with Auth0"
3. Complete the login process
```

This creates your user record in the Convex `users` table with `role: "user"`.

## Step 2: Open Convex Dashboard

```bash
npx convex dashboard
```

Or visit: https://dashboard.convex.dev

## Step 3: Navigate to Your Data

```
1. Select your project: "Emotional-Support-Chatbot"
2. Click "Data" in the sidebar
3. Click on the "users" table
4. Find your user (search by email)
```

## Step 4: Promote to Admin

```
1. Click on your user row
2. Click the "Edit" button
3. Change `role` from "user" to "admin"
4. Click "Save"
```

## Step 5: Refresh Your App

```
1. Go back to your app
2. Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
3. Navigate to /dashboard
4. You should now see the admin dashboard! 🎉
```

---

## ⚠️ Important Notes

**Before Step 1:**

- Make sure you've deployed the latest code with `npx convex deploy`
- The schema changes should be live in production

**If you get "Unauthorized" error:**

- Check that your role is set to "admin" in Convex
- Try logging out and logging back in
- Clear browser cache and try again

**For detailed instructions:**

- See `ADMIN_SETUP_GUIDE.md` for comprehensive documentation
- Includes troubleshooting, security best practices, and more

---

## 🔐 Adding More Admins

Once you're an admin, you can promote other users:

1. Ask them to login first (creates their user record)
2. Go to Convex Dashboard → Data → users
3. Find their user and change role to "admin"

Or use the Convex function:

```
Run: users:promoteToAdmin
Args: { "userId": "auth0|their-user-id" }
```

---

**That's it!** You're now an admin with full dashboard access.
