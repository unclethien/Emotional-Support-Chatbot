# 🚀 Deployment Guide

## Production Build

### Backend Deployment

1. **Build the backend:**

```bash
cd backend
npm run build
```

2. **Set production environment:**

```env
NODE_ENV=production
OPENROUTER_API_KEY=your_production_key
PORT=3000
DATABASE_PATH=./database/chat.db
```

3. **Start production server:**

```bash
npm start
```

### Frontend Deployment

1. **Build the frontend:**

```bash
cd frontend
npm run build
```

2. **Configure production API:**
   Edit `frontend/.env`:

```env
VITE_API_URL=https://your-api-domain.com/api
```

3. **Serve the built files:**
   The `frontend/dist/` folder contains static files that can be served by:

- Nginx
- Vercel
- Netlify
- AWS S3 + CloudFront
- Any static hosting service

## Deployment Options

### Option 1: VPS (DigitalOcean, Linode, AWS EC2)

1. Install Node.js 18+ on server
2. Clone repository
3. Install dependencies
4. Build both frontend and backend
5. Use PM2 to run backend:

```bash
npm install -g pm2
pm2 start backend/dist/server.js
```

6. Use Nginx to serve frontend and proxy API

### Option 2: Serverless (Vercel + Railway)

**Frontend (Vercel):**

1. Connect GitHub repo to Vercel
2. Set build command: `cd frontend && npm run build`
3. Set output directory: `frontend/dist`

**Backend (Railway/Render):**

1. Connect GitHub repo
2. Set build command: `cd backend && npm run build`
3. Set start command: `node dist/server.js`
4. Add environment variables

### Option 3: Docker

```dockerfile
# Backend Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm install
COPY backend ./
RUN npm run build
CMD ["node", "dist/server.js"]
```

## Database Considerations

### SQLite (Current)

- ✅ Perfect for single server
- ✅ No additional setup
- ❌ Not ideal for multiple instances

### PostgreSQL (Upgrade Path)

For production at scale, consider migrating to PostgreSQL:

1. Install `pg` package
2. Update database service to use PostgreSQL
3. Migrate schema from SQLite

## Environment Variables Security

**Never commit:**

- `.env` file
- API keys
- Database credentials

**Use:**

- Platform environment variable managers (Vercel, Railway, etc.)
- AWS Secrets Manager
- HashiCorp Vault

## Monitoring

Consider adding:

- **Error tracking**: Sentry
- **Logging**: Winston + CloudWatch
- **Metrics**: Prometheus + Grafana
- **Uptime**: UptimeRobot

## SSL/HTTPS

Always use HTTPS in production:

- Let's Encrypt (free)
- Cloudflare (free tier available)
- Platform-provided SSL (Vercel, Netlify)

## Cost Optimization

1. **Cache responses** for common queries
2. **Set token limits** on OpenRouter requests
3. **Implement rate limiting** per user
4. **Monitor usage** regularly

## Backup Strategy

1. **Database backups**:

```bash
# Daily SQLite backup
cp backend/database/chat.db backups/chat-$(date +%Y%m%d).db
```

2. **Automated backups** to S3/GCS
3. **Keep 30 days** of backups minimum

---

Good luck with your deployment! 🚀
