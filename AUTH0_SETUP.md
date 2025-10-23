# Auth0 Setup Guide

## Prerequisites

You've completed step 3 from https://docs.convex.dev/auth/auth0

## Next Steps

### 1. Configure Environment Variables

Add these variables to your `.env.local` file (create it if it doesn't exist):

```bash
VITE_AUTH0_DOMAIN=your-domain.us.auth0.com
VITE_AUTH0_CLIENT_ID=your-auth0-client-id
VITE_CONVEX_URL=https://wary-horse-534.convex.cloud
```

**Where to find these values:**

- Log into your Auth0 Dashboard: https://manage.auth0.com/
- Go to Applications → Your Application
- Copy the "Domain" and "Client ID" values

### 2. Configure Convex Environment Variables

Run these commands to set your Auth0 credentials in Convex:

```bash
npx convex env set AUTH0_DOMAIN your-domain.us.auth0.com
npx convex env set AUTH0_CLIENT_ID your-auth0-client-id
```

### 3. Configure Auth0 Callback URLs

In your Auth0 Application settings, add these URLs:

**Allowed Callback URLs:**

```
http://localhost:5173/chat,
https://emotional-support-chatbot-eight.vercel.app/chat
```

**Allowed Logout URLs:**

```
http://localhost:5173,
https://emotional-support-chatbot-eight.vercel.app
```

**Allowed Web Origins:**

```
http://localhost:5173,
https://emotional-support-chatbot-eight.vercel.app
```

**How to update in Auth0:**

1. Go to https://manage.auth0.com/
2. Navigate to Applications → Your Application
3. Scroll to Application URIs section
4. Copy and paste the URLs above into each field
5. Click "Save Changes"

### 4. Clear Existing Data (Important!)

Since we've added authentication, you need to clear your existing sessions:

```bash
# In the Convex Dashboard, go to Data → Clear all data
# Or manually delete all sessions in the database
```

This is necessary because old sessions don't have the `userId` field.

### 5. Start Your Development Server

```bash
npm run dev
# In another terminal:
npx convex dev
```

## What Changed?

### Schema Updates

- Added `userId` field to sessions
- Added `by_user` index for efficient user-specific queries

### Backend Updates

- All mutations/queries now check authentication
- Sessions are filtered by `userId`
- Users can only access their own chat history

### Frontend Updates

- Added Auth0 sign-in flow
- Protected routes with authentication
- Added sign-out button in the header

## Testing

1. Visit http://localhost:5173 - you'll see the homepage
2. Click "Start Chatting" or "Sign In" button
3. You'll be redirected to Auth0 to sign in
4. After signing in, you'll be redirected to http://localhost:5173/chat
5. Create a new chat - it will be associated with your user
6. Sign out - you'll be redirected back to the homepage
7. Sign in with a different account - you'll see different chat history

## App Flow

- **`/` (Homepage)**: Public page with auth button and app information
- **`/chat` (Chat Interface)**: Protected route - requires authentication
  - Redirects to homepage if not authenticated
  - Shows user's chat history and interface

## Production Deployment (Vercel)

Your app is deployed at: https://emotional-support-chatbot-eight.vercel.app/

**Important:** Make sure you've added the Vercel URL to your Auth0 settings (see step 3 above).

### Environment Variables on Vercel

Add these environment variables in your Vercel project settings:

1. Go to https://vercel.com/dashboard
2. Select your project: "emotional-support-chatbot-eight"
3. Go to Settings → Environment Variables
4. Add the following variables:

```
VITE_AUTH0_DOMAIN=your-domain.us.auth0.com
VITE_AUTH0_CLIENT_ID=your-auth0-client-id
VITE_CONVEX_URL=https://wary-horse-534.convex.cloud
```

After adding the variables, redeploy your app for the changes to take effect.

## Troubleshooting

**Error: "Not authenticated"**

- Make sure you've set up the environment variables correctly
- Check that Auth0 callback URLs are configured
- Try clearing your browser cache and cookies

**Error: "Unauthorized"**

- This means you're trying to access another user's session
- Make sure you're signed in with the correct account

**Sessions not showing up**

- Clear old data from the database (see step 4)
- Make sure you've run `npx convex dev` to push schema changes
