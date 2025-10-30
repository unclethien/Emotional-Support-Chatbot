/**
 * Script to upload character avatar images to Convex file storage
 *
 * Usage:
 * npm run upload-characters        # Upload to development
 * npm run upload-characters:prod   # Upload to production
 *
 * This script:
 * 1. Reads character images from public/characters/
 * 2. Uploads them to Convex file storage (dev or prod based on argument)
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

// Parse command line arguments
const args = process.argv.slice(2);
const environment = args[0] || "dev"; // Default to dev if no argument provided

if (!["dev", "prod"].includes(environment)) {
  console.error(`❌ Invalid environment: ${environment}`);
  console.error("Usage: npm run upload-characters [dev|prod]");
  process.exit(1);
}

const isProd = environment === "prod";

// Load environment variables from appropriate file
const envPath = isProd ? resolve(__dirname, "../.env") : resolve(__dirname, "../.env.local");
const envFile = isProd ? ".env" : ".env.local";

if (existsSync(envPath)) {
  config({ path: envPath });
  console.log(`✅ Loaded environment variables from ${envFile}`);
} else {
  console.error(`❌ ${envFile} file not found`);
  console.error(`Looked for ${envFile} at: ${envPath}`);
  process.exit(1);
}

// Select the appropriate Convex URL based on environment
const CONVEX_URL = isProd
  ? process.env.VITE_CONVEX_URL_PROD
  : process.env.VITE_CONVEX_URL_DEV || process.env.VITE_CONVEX_URL;

if (!CONVEX_URL) {
  const envVar = isProd ? "VITE_CONVEX_URL_PROD" : "VITE_CONVEX_URL_DEV";
  console.error(`❌ ${envVar} environment variable is not set in ${envFile}`);
  console.error(`Please ensure your ${envFile} file contains ${envVar}`);
  process.exit(1);
}

console.log(`📡 Environment: ${environment.toUpperCase()}`);
console.log(`📡 Convex URL: ${CONVEX_URL}\n`);

// Verify production URL for safety
if (isProd && !CONVEX_URL.includes("wary-horse-534")) {
  console.error("⚠️  WARNING: This doesn't look like the production URL!");
  console.error(`Current URL: ${CONVEX_URL}`);
  console.error(`Expected production URL to contain: wary-horse-534`);
  console.error("\n❌ Aborted for safety.");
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
  const envLabel = isProd ? "PRODUCTION" : "DEVELOPMENT";
  console.log(`🚀 Starting character image upload to ${envLabel}...\n`);

  if (isProd) {
    console.log("⚠️  THIS WILL UPLOAD TO PRODUCTION!\n");
  }

  for (const character of characters) {
    await uploadImage(character.id, character.filename);
  }

  console.log(`\n✨ All character images uploaded successfully to ${envLabel}!`);

  if (isProd) {
    console.log("\n📋 Verification:");
    console.log("1. Check Convex production dashboard: https://dashboard.convex.dev");
    console.log("2. Navigate to Data → characterImages table");
    console.log("3. Verify all 4 character images are present\n");
  } else {
    console.log("\n📋 Next steps:");
    console.log("1. Verify images in development: npx convex dashboard");
    console.log("2. When ready, upload to production: npm run upload-characters:prod\n");
  }

  process.exit(0);
}

main().catch((error) => {
  console.error("\n❌ Upload failed:", error);
  process.exit(1);
});
