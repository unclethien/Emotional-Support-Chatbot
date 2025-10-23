# App Flow Documentation

## Route Structure

### `/` - Homepage (Public)

- **Access**: Public, anyone can visit
- **Purpose**: Landing page with app information and authentication
- **Components**:
  - Hero section with app description
  - "Start Chatting" and "Sign In" buttons
  - Features showcase (Private & Secure, AI-Powered, Always Available)
- **Behavior**:
  - If user is already authenticated → Auto-redirect to `/chat`
  - Login button triggers Auth0 authentication
  - After successful login → Redirect to `/chat`

### `/chat` - Chat Interface (Protected)

- **Access**: Protected, requires authentication
- **Purpose**: Main chat application
- **Components**:
  - Session sidebar with chat history
  - Chat interface
  - User info header with sign-out button
  - Personality selector
- **Behavior**:
  - If user is not authenticated → Redirect to `/`
  - Shows only the current user's chat sessions
  - Sessions are filtered by `userId` in the backend

## Authentication Flow

```
User visits homepage (/)
    ↓
Clicks "Start Chatting" or "Sign In"
    ↓
Redirected to Auth0 login
    ↓
User authenticates with Auth0
    ↓
Redirected back to /chat
    ↓
Can access chat interface
    ↓
Clicks "Sign Out"
    ↓
Redirected back to homepage (/)
```

## File Structure

```
src/
├── App.tsx                      # Router configuration
├── main.tsx                     # Auth0 and Convex providers
├── pages/
│   ├── HomePage.tsx            # Landing page (/)
│   └── ChatPage.tsx            # Chat interface (/chat)
├── components/
│   ├── Auth.tsx                # Auth components (legacy)
│   ├── ChatInterface.tsx       # Main chat UI
│   ├── SessionSidebar.tsx      # Chat history sidebar
│   └── ui/                     # UI components
└── contexts/
    └── PersonalityContext.tsx  # Personality state management
```

## Key Features

1. **User Isolation**: Each user only sees their own chat history
2. **Protected Routes**: `/chat` requires authentication
3. **Smooth Redirects**: Automatic redirects based on auth state
4. **Persistent Auth**: Uses refresh tokens and local storage
5. **Clean UX**: Clear separation between public and private areas

## Environment Variables Required

### Frontend (.env.local)

```
VITE_AUTH0_DOMAIN=your-domain.us.auth0.com
VITE_AUTH0_CLIENT_ID=your-client-id
VITE_CONVEX_URL=https://wary-horse-534.convex.cloud
```

### Backend (Convex)

```
AUTH0_DOMAIN=your-domain.us.auth0.com
AUTH0_CLIENT_ID=your-client-id
```

## Auth0 Configuration

**Callback URLs:**

- `http://localhost:5173/chat` (development)
- `https://emotional-support-chatbot-eight.vercel.app/chat` (production)

**Logout URLs:**

- `http://localhost:5173` (development)
- `https://emotional-support-chatbot-eight.vercel.app` (production)

**Web Origins:**

- `http://localhost:5173` (development)
- `https://emotional-support-chatbot-eight.vercel.app` (production)

## Deployment

**Production URL:** https://emotional-support-chatbot-eight.vercel.app/

### Required Environment Variables on Vercel:

- `VITE_AUTH0_DOMAIN`
- `VITE_AUTH0_CLIENT_ID`
- `VITE_CONVEX_URL`
