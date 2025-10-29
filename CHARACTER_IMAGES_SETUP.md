# Character Images Setup with Convex Storage

This guide explains how to upload character avatar images to Convex file storage for better reliability and loading performance in production.

## Why Use Convex Storage?

**Benefits:**
- ✅ **Reliable:** No network change errors or public folder issues in production
- ✅ **Fast:** Convex CDN serves images globally with low latency
- ✅ **Automatic fallback:** Falls back to public folder if Convex is slow
- ✅ **Version control:** Easy to update images without redeploying frontend

## Setup Steps

### 1. Install tsx (if not already installed)

```bash
npm install -D tsx
```

### 2. Upload Character Images to Convex

Run the upload script:

```bash
npm run upload-characters
```

This script will:
- Read images from `public/characters/`
- Upload them to Convex file storage
- Save metadata in the `characterImages` table

**Expected output:**
```
🚀 Starting character image upload...
📡 Convex URL: https://your-deployment.convex.cloud

📤 Uploading Kaito.jpg for kaito...
✅ Uploaded successfully. Storage ID: kg2abc...
✅ Saved metadata for kaito

📤 Uploading Haruto.jpg for haruto...
✅ Uploaded successfully. Storage ID: kg2def...
✅ Saved metadata for haruto

... (continues for all 4 characters)

✨ All character images uploaded successfully!
```

### 3. Verify Upload

Check Convex Dashboard:
```bash
npx convex dashboard
```

Navigate to:
- **Data** → **characterImages** table
- You should see 4 rows (kaito, haruto, hinami, riku)
- Each row has a `storageId` field

### 4. Deploy to Production

```bash
# Deploy Convex backend
npx convex deploy

# Run upload script for production
VITE_CONVEX_URL=https://your-prod-deployment.convex.cloud npm run upload-characters

# Deploy frontend
npm run build
# ... deploy dist/ to your hosting provider
```

## How It Works

### Frontend Components

The app uses `CharacterAvatar` component that:
1. Attempts to load from Convex storage
2. Falls back to public folder if Convex is slow
3. Shows first letter as final fallback

```tsx
<CharacterAvatar
  characterId="kaito"
  fallbackSrc="/characters/Kaito.jpg"
  alt="Kaito"
  fallbackText="K"
  className="h-16 w-16"
/>
```

### Backend Files

**convex/characterImages.ts:**
- `generateUploadUrl` - Get URL to upload image
- `saveCharacterImage` - Save metadata after upload
- `getCharacterImageUrl` - Get single character image URL
- `getAllCharacterImages` - Get all character images (used by frontend)

**convex/schema.ts:**
- `characterImages` table with `characterId` and `storageId` fields

### Frontend Files

**src/hooks/useCharacterImages.ts:**
- `useCharacterImages()` - Hook to fetch all character images
- `useCharacterImage(id)` - Hook to fetch single character image

**src/components/CharacterAvatar.tsx:**
- Wrapper component that handles Convex loading + fallback

## Troubleshooting

### Images not loading in development

1. Make sure you ran the upload script:
   ```bash
   npm run upload-characters
   ```

2. Check that Convex is running:
   ```bash
   npx convex dev
   ```

### Images not loading in production

1. Run the upload script for production:
   ```bash
   VITE_CONVEX_URL=https://your-prod-deployment.convex.cloud npm run upload-characters
   ```

2. Verify in Convex Dashboard that images are uploaded

3. Check browser console for errors

### ERR_NETWORK_CHANGED errors

This error happens when images are loaded from the public folder and the network changes. Using Convex storage eliminates this issue.

### Update character images

1. Replace image files in `public/characters/`
2. Run upload script again:
   ```bash
   npm run upload-characters
   ```
3. The script will update existing images (not create duplicates)

## File Sizes

Current character images:
- Kaito.jpg: ~147KB
- Haruto.jpg: ~191KB
- Hinami.jpg: ~165KB
- Riku.jpg: ~214KB
- **Total: ~717KB**

Convex free tier includes 1GB storage, so these images use less than 0.1% of the quota.

## Architecture

```
┌─────────────────┐
│   Frontend      │
│  React + Vite   │
└────────┬────────┘
         │
         │ useCharacterImages()
         │
         v
┌─────────────────┐
│   Convex Query  │
│ getAllCharacter │
│     Images      │
└────────┬────────┘
         │
         v
┌─────────────────┐       ┌──────────────┐
│ characterImages │◄──────│ Convex       │
│     Table       │       │ File Storage │
└─────────────────┘       └──────────────┘
   characterId                storageId
   storageId                  (kg2abc...)
   createdAt
   updatedAt
```

## Next Steps

- ✅ Character images uploaded to Convex
- ✅ Frontend updated to use Convex storage
- ✅ Automatic fallback to public folder
- ✅ Production-ready

No more `ERR_NETWORK_CHANGED` errors! 🎉
