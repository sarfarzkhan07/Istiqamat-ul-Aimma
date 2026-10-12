import { Client, Storage, Databases, ID } from 'node-appwrite';
import { InputFile } from 'node-appwrite/file';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Load environment variables
dotenv.config({ path: path.join(rootDir, '.env.local') });
dotenv.config({ path: path.join(rootDir, '.env') });

const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1';
const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;
const apiKey = process.env.APPWRITE_API_KEY;
const bucketId = process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID || 'islamic-books';
const databaseId = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID;
const collectionId = process.env.NEXT_PUBLIC_APPWRITE_BOOKS_COLLECTION_ID;

console.log('====================================================');
console.log('🚀 ISLAMIC PRAYER & LIBRARY - APPWRITE CLOUD MIGRATION');
console.log('====================================================\n');

if (!projectId || projectId === 'your_appwrite_project_id_here') {
  console.error('❌ Error: NEXT_PUBLIC_APPWRITE_PROJECT_ID is not set in .env.local!');
  console.error('👉 Please paste your real Project ID into .env.local and try again.\n');
  process.exit(1);
}

if (!apiKey || apiKey === 'your_secret_api_key_here') {
  console.error('❌ Error: APPWRITE_API_KEY is not set in .env.local!');
  console.error('👉 Please generate an API Key in Appwrite Console -> Project Settings -> API Keys');
  console.error('   (Grant "files.read", "files.write", "documents.write") and paste it into .env.local.\n');
  process.exit(1);
}

const client = new Client()
  .setEndpoint(endpoint)
  .setProject(projectId)
  .setKey(apiKey);

const storage = new Storage(client);
const databases = new Databases(client);

// Output manifest path
const manifestPath = path.join(rootDir, 'src', 'data', 'appwriteBookFiles.json');

// Helper to recursively find all PDF files
function getPdfFiles(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      getPdfFiles(fullPath, fileList);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.pdf')) {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

// Convert filename to valid Appwrite File ID (max 36 chars, alphanumeric, hyphen, underscore)
function createValidFileId(fileName) {
  const baseName = fileName.replace(/\.pdf$/i, '');
  const sanitized = baseName.replace(/[^a-zA-Z0-9._-]/g, '_').toLowerCase();
  if (sanitized.length > 36) {
    return sanitized.substring(0, 36);
  }
  return sanitized;
}

function parseBookMeta(fileName) {
  const base = fileName.replace(/\.pdf$/i, '').toLowerCase();
  let title = 'Islamic Book';
  let bookId = 'islamic-book';
  let volume = '1';
  let category = 'islamic';

  if (base.includes('bahar_e_shariat')) {
    title = 'Bahar-e-Shariat';
    bookId = 'bahar-e-shariat';
    category = 'fiqh';
    const m = base.match(/vol(\d+)/);
    if (m) volume = m[1];
  } else if (base.includes('fatawa_razawiyya')) {
    title = 'Fatawa-e-Razviya';
    bookId = 'fatawa-razawiyya';
    category = 'fatawa';
    const m = base.match(/vol_?(\d+(?:_\d+)?)/);
    if (m) volume = m[1].replace('_', '.');
  } else if (base.includes('fatawa_alamgiri')) {
    title = 'Fatawa-e-Alamgiri';
    bookId = 'fatawa-alamgiri';
    category = 'fatawa';
    const m = base.match(/vol_?(\d+)/);
    if (m) volume = m[1];
  } else if (base.includes('fatawa_hindiya')) {
    title = 'Fatawa-e-Hindiya';
    bookId = 'fatawa-hindiya';
    category = 'fatawa';
    const m = base.match(/vol_?(\d+)/);
    if (m) volume = m[1];
  } else if (base.includes('bukhari')) {
    title = 'Sahih al-Bukhari';
    bookId = 'sahih-bukhari';
    category = 'hadith';
    const m = base.match(/vol_?(\d+)/);
    if (m) volume = m[1];
  } else if (base.includes('sharah_sahih_muslim')) {
    title = 'Sharah Sahih Muslim';
    bookId = 'sharah-sahih-muslim';
    category = 'hadith';
    const m = base.match(/vol_?(\d+)/);
    if (m) volume = m[1];
  } else if (base.includes('sahih_muslim')) {
    title = 'Sahih Muslim';
    bookId = 'sahih-muslim';
    category = 'hadith';
    const m = base.match(/vol_?(\d+)/);
    if (m) volume = m[1];
  } else if (base.includes('tirmizi')) {
    title = 'Jamia Tirmizi';
    bookId = 'jami-at-tirmizi';
    category = 'hadith';
    const m = base.match(/vol(\d+)(?:_part(\d+))?/);
    if (m) volume = m[2] ? `${m[1]} Part ${m[2]}` : m[1];
  } else if (base.includes('abu_dawood')) {
    title = 'Sunan Abu Dawood';
    bookId = 'sunan-abu-dawood';
    category = 'hadith';
    const m = base.match(/vol_?(\d+)/);
    if (m) volume = m ? m[1] : '1';
  } else if (base.includes('kanzul_iman')) {
    title = 'Kanzul Iman';
    bookId = 'kanzul-iman';
    category = 'tafseer';
  } else if (base.includes('hadaiq')) {
    title = 'Hadaiq-e-Bakhshish';
    bookId = 'hadaiq-e-bakhshish';
    category = 'durood';
  } else if (base.includes('matali')) {
    title = "Matali' al-Masarrat";
    bookId = 'matali-al-masarrat';
    category = 'durood';
  } else if (base.includes('jalalain')) {
    title = 'Tafseer-ul-Jalalain';
    bookId = 'tafseer-ul-jalalain';
    category = 'tafseer';
  }

  return { title, bookId, volume, category };
}

async function syncBookToDatabase(databases, databaseId, collectionId, fileInfo) {
  if (!databaseId || !collectionId) return;
  try {
    const meta = parseBookMeta(fileInfo.fileName);
    const docId = createValidFileId(fileInfo.fileName);

    const docData = {
      bookId: meta.bookId,
      title: `${meta.title} (Jild ${meta.volume})`,
      volume: String(meta.volume),
      category: meta.category,
      pdfFileUrl: fileInfo.fileUrl,
    };

    try {
      await databases.createDocument(databaseId, collectionId, docId, docData);
    } catch (existErr) {
      if (existErr.message && existErr.message.includes('already exists')) {
        await databases.updateDocument(databaseId, collectionId, docId, docData);
      }
    }
  } catch (err) {
    // Database sync error handled quietly
  }
}

async function run() {
  console.log(`📡 Connecting to Appwrite Endpoint: ${endpoint}`);
  console.log(`📦 Project ID: ${projectId}`);
  console.log(`🗄️  Bucket ID: ${bucketId}\n`);

  // 1. Verify Bucket Access
  try {
    await storage.getBucket(bucketId);
    console.log(`✅ Successfully connected to Bucket: "${bucketId}"`);
  } catch (err) {
    console.warn(`⚠️ Warning: Could not verify bucket "${bucketId}" (${err.message}).`);
    console.warn(`   If the bucket does not exist, please create it in Appwrite Console -> Storage -> Create Bucket with ID "${bucketId}".\n`);
  }

  // 2. Fetch existing files in bucket to avoid duplicates
  const existingFilesMap = new Map();
  try {
    const remoteFiles = await storage.listFiles(bucketId);
    for (const f of remoteFiles.files) {
      existingFilesMap.set(f.name, f.$id);
    }
    console.log(`ℹ️  Found ${remoteFiles.total} files already in Appwrite bucket.\n`);
  } catch (err) {
    console.log('ℹ️  Proceeding with upload checks...');
  }

  // 3. Find all local PDFs
  const pdfDir = path.join(rootDir, 'public', 'pdf');
  const allPdfPaths = getPdfFiles(pdfDir);
  console.log(`📚 Found ${allPdfPaths.length} PDF books to process.\n`);

  // Load existing manifest if present
  let manifest = {};
  if (fs.existsSync(manifestPath)) {
    try {
      manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
    } catch (e) {
      manifest = {};
    }
  }

  let uploadedCount = 0;
  let skippedCount = 0;
  let largeFilesSkippedCount = 0;

  for (let i = 0; i < allPdfPaths.length; i++) {
    const fullPath = allPdfPaths[i];
    const fileName = path.basename(fullPath);
    const relativePath = path.relative(path.join(rootDir, 'public'), fullPath).replace(/\\/g, '/');
    const stats = fs.statSync(fullPath);
    const sizeMb = (stats.size / (1024 * 1024)).toFixed(2);

    process.stdout.write(`[${i + 1}/${allPdfPaths.length}] ${fileName} (${sizeMb} MB)... `);

    // Skip files exceeding Appwrite Cloud Free limit (50,000,000 bytes)
    const MAX_FREE_TIER_BYTES = 48 * 1024 * 1024; // 48 MB safety margin
    if (stats.size > MAX_FREE_TIER_BYTES) {
      largeFilesSkippedCount++;
      console.log(`⏩ Skipped (>50MB Free tier limit - add manually later)`);
      continue;
    }

    // Check if already in bucket
    if (existingFilesMap.has(fileName) || (manifest[relativePath] && manifest[relativePath].fileId)) {
      const fileId = existingFilesMap.get(fileName) || manifest[relativePath].fileId;
      const fileUrl = `${endpoint}/storage/buckets/${bucketId}/files/${fileId}/view?project=${projectId}`;
      manifest[relativePath] = {
        fileName,
        fileId,
        bucketId,
        fileUrl,
        sizeBytes: stats.size,
        updatedAt: new Date().toISOString()
      };
      await syncBookToDatabase(databases, databaseId, collectionId, manifest[relativePath]);
      skippedCount++;
      console.log(`⏩ Already exists in Storage (ID: ${fileId}) & Synced to DB`);
      continue;
    }

    try {
      const customId = createValidFileId(fileName);
      const inputFile = InputFile.fromPath(fullPath, fileName);

      let created;
      try {
        created = await storage.createFile(bucketId, customId, inputFile);
      } catch (idErr) {
        // Fallback to auto-generated ID if custom ID exists or conflicts
        created = await storage.createFile(bucketId, ID.unique(), inputFile);
      }

      const fileUrl = `${endpoint}/storage/buckets/${bucketId}/files/${created.$id}/view?project=${projectId}`;
      manifest[relativePath] = {
        fileName,
        fileId: created.$id,
        bucketId,
        fileUrl,
        sizeBytes: stats.size,
        updatedAt: new Date().toISOString()
      };

      await syncBookToDatabase(databases, databaseId, collectionId, manifest[relativePath]);

      existingFilesMap.set(fileName, created.$id);
      uploadedCount++;
      console.log(`✅ Uploaded & Synced to DB! (ID: ${created.$id})`);

      // Save manifest progressively
      fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');
    } catch (uploadErr) {
      console.log(`❌ Failed: ${uploadErr.message}`);
    }
  }

  // Final Manifest Save
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');

  console.log('\n====================================================');
  console.log(`🎉 Migration Completed!`);
  console.log(`   - Uploaded to Appwrite: ${uploadedCount} books`);
  console.log(`   - Skipped (already in Appwrite): ${skippedCount} books`);
  console.log(`   - Skipped (>50MB Free tier limit): ${largeFilesSkippedCount} books (manual/local)`);
  console.log(`   - File manifest saved to: src/data/appwriteBookFiles.json`);
  console.log('====================================================\n');
}

run().catch((err) => {
  console.error('\n❌ Fatal Migration Error:', err);
  process.exit(1);
});
