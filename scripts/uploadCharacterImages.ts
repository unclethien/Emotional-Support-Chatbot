/**
 * Script to upload character avatar images to Convex file storage
 *
 * Usage:
 * npm run upload-characters
 *
 * This script:
 * 1. Reads character images from public/characters/
 * 2. Uploads them to Convex file storage
 * 3. Saves the storage IDs in the database
 */

import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api";
import { readFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { config } from "dotenv";

// Get current directory in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env.local
const envPath = resolve(__dirname, "../.env.local");
if (existsSync(envPath)) {
  config({ path: envPath });
  console.log("✅ Loaded environment variables from .env.local");
} else {
  console.warn("⚠️  .env.local not found, using process.env");
}

const CONVEX_URL = process.env.VITE_CONVEX_URL;

if (!CONVEX_URL) {
  console.error("❌ VITE_CONVEX_URL environment variable is not set");
  console.error("Please make sure .env.local exists with VITE_CONVEX_URL");
  console.error(`Looked for .env.local at: ${envPath}`);
  process.exit(1);
}

const client = new ConvexHttpClient(CONVEX_URL);

const characters = [
  { id: "kaito", filename: "Kaito.jpg" },
  { id: "haruto", filename: "Haruto.jpg" },
  { id: "hinami", filename: "Hinami.jpg" },
  { id: "riku", filename: "Riku.jpg" },
];

async function uploadImage(characterId: string, filename: string) {
  try {
    console.log(`\n📤 Uploading ${filename} for ${characterId}...`);

    // Read the image file
    const imagePath = resolve(__dirname, "../public/characters", filename);
    const imageData = readFileSync(imagePath);
    const blob = new Blob([imageData], { type: "image/jpeg" });

    // Get upload URL from Convex
    const uploadUrl = await client.mutation(api.characterImages.generateUploadUrl, {});

    // Upload the file
    const uploadResponse = await fetch(uploadUrl, {
      method: "POST",
      headers: { "Content-Type": "image/jpeg" },
      body: blob,
    });

    if (!uploadResponse.ok) {
      throw new Error(`Upload failed: ${uploadResponse.statusText}`);
    }

    const { storageId } = await uploadResponse.json();
    console.log(`✅ Uploaded successfully. Storage ID: ${storageId}`);

    // Save metadata to database
    await client.mutation(api.characterImages.saveCharacterImage, {
      characterId,
      storageId,
    });

    console.log(`✅ Saved metadata for ${characterId}`);
    return storageId;
  } catch (error) {
    console.error(`❌ Failed to upload ${filename}:`, error);
    throw error;
  }
}

async function main() {
  console.log("🚀 Starting character image upload...\n");
  console.log(`📡 Convex URL: ${CONVEX_URL}\n`);

  for (const character of characters) {
    await uploadImage(character.id, character.filename);
  }

  console.log("\n✨ All character images uploaded successfully!");
  console.log("\n📋 Next steps:");
  console.log("1. Update src/lib/personalities.ts to use Convex image URLs");
  console.log("2. Deploy to production: npx convex deploy");
  console.log("3. Run this script again in production if needed\n");

  process.exit(0);
}

main().catch((error) => {
  console.error("\n❌ Upload failed:", error);
  process.exit(1);
});
