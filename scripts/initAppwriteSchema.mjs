import { Client, Storage, Databases, Permission, Role, ID } from 'node-appwrite';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(rootDir, '.env.local') });
dotenv.config({ path: path.join(rootDir, '.env') });

const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1';
const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID;
const apiKey = process.env.APPWRITE_API_KEY;
const bucketId = process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID || 'islamic-books';
const databaseId = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || 'islamic_db';
const collectionId = process.env.NEXT_PUBLIC_APPWRITE_BOOKS_COLLECTION_ID || 'books';

console.log('====================================================');
console.log('⚡ 1-CLICK APPWRITE AUTOMATED DATABASE & STORAGE SETUP');
console.log('====================================================\n');

if (!projectId || projectId === 'your_appwrite_project_id_here') {
  console.error('❌ Error: NEXT_PUBLIC_APPWRITE_PROJECT_ID is not set in .env.local!');
  console.error('👉 Please paste your Appwrite Project ID in .env.local and save it (Ctrl+S).\n');
  process.exit(1);
}

if (!apiKey || apiKey === 'your_secret_api_key_here') {
  console.error('❌ Error: APPWRITE_API_KEY is not set in .env.local!');
  console.error('👉 Please paste your Appwrite API Key in .env.local and save it (Ctrl+S).\n');
  process.exit(1);
}

const client = new Client()
  .setEndpoint(endpoint)
  .setProject(projectId)
  .setKey(apiKey);

const storage = new Storage(client);
const databases = new Databases(client);

async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function setup() {
  console.log(`📡 Connecting to Appwrite Project: ${projectId}`);

  // 1. AUTOMATICALLY CREATE STORAGE BUCKET
  console.log(`\n1️⃣  Checking / Creating Storage Bucket: "${bucketId}"...`);
  try {
    await storage.getBucket(bucketId);
    console.log(`   ✅ Storage Bucket "${bucketId}" already exists!`);
  } catch (err) {
    console.log(`   Creating Storage Bucket "${bucketId}" with public read permissions...`);
    try {
      await storage.createBucket(
        bucketId,
        'Islamic Books',
        [Permission.read(Role.any()), Permission.create(Role.users()), Permission.update(Role.users())],
        false, // fileSecurity (false allows public reading)
        true   // enabled
      );
      console.log(`   ✅ Created Storage Bucket "${bucketId}" successfully!`);
    } catch (createBucketErr) {
      console.warn(`   ⚠️ Bucket notice: ${createBucketErr.message}`);
    }
  }

  // 2. AUTOMATICALLY CREATE DATABASE
  console.log(`\n2️⃣  Checking / Creating Database: "${databaseId}"...`);
  try {
    await databases.get(databaseId);
    console.log(`   ✅ Database "${databaseId}" already exists!`);
  } catch (err) {
    console.log(`   Creating Database "${databaseId}"...`);
    try {
      await databases.create(databaseId, 'Islamic Library Database');
      console.log(`   ✅ Created Database "${databaseId}" successfully!`);
    } catch (dbErr) {
      console.warn(`   ⚠️ Database notice: ${dbErr.message}`);
    }
  }

  // 3. AUTOMATICALLY CREATE COLLECTION
  console.log(`\n3️⃣  Checking / Creating Collection: "${collectionId}"...`);
  try {
    await databases.getCollection(databaseId, collectionId);
    console.log(`   ✅ Collection "${collectionId}" already exists!`);
  } catch (err) {
    console.log(`   Creating Collection "${collectionId}"...`);
    try {
      await databases.createCollection(
        databaseId,
        collectionId,
        'Books & Volumes',
        [Permission.read(Role.any())] // Public read so all visitors can see books
      );
      console.log(`   ✅ Created Collection "${collectionId}" successfully!`);
    } catch (colErr) {
      console.warn(`   ⚠️ Collection notice: ${colErr.message}`);
    }
  }

  // 4. AUTOMATICALLY CREATE COLUMNS (ATTRIBUTES)
  console.log(`\n4️⃣  Checking / Creating Columns (Attributes)...`);
  const attributesToCreate = [
    { key: 'bookId', type: 'string', size: 100, required: true },
    { key: 'title', type: 'string', size: 255, required: true },
    { key: 'volume', type: 'string', size: 50, required: false },
    { key: 'category', type: 'string', size: 100, required: false },
    { key: 'printedPages', type: 'integer', required: false },
    { key: 'pdfFileUrl', type: 'string', size: 1000, required: false },
  ];

  for (const attr of attributesToCreate) {
    try {
      if (attr.type === 'string') {
        await databases.createStringAttribute(
          databaseId,
          collectionId,
          attr.key,
          attr.size,
          attr.required
        );
      } else if (attr.type === 'integer') {
        await databases.createIntegerAttribute(
          databaseId,
          collectionId,
          attr.key,
          attr.required
        );
      }
      console.log(`   ➕ Created Column: "${attr.key}" (${attr.type})`);
      await wait(600); // Give Appwrite time to index
    } catch (attrErr) {
      if (attrErr.message && attrErr.message.includes('already exists')) {
        console.log(`   ℹ️ Column "${attr.key}" already exists.`);
      } else {
        console.log(`   ⚠️ Column "${attr.key}": ${attrErr.message}`);
      }
    }
  }

  // 5. AUTOMATICALLY CREATE PRAYER LOGS COLLECTION & COLUMNS
  const prayerLogsCollectionId = process.env.NEXT_PUBLIC_APPWRITE_PRAYER_LOGS_COLLECTION_ID || 'daily_prayer_logs';
  console.log(`\n5️⃣  Checking / Creating Collection: "${prayerLogsCollectionId}"...`);
  try {
    await databases.getCollection(databaseId, prayerLogsCollectionId);
    console.log(`   ✅ Collection "${prayerLogsCollectionId}" already exists!`);
  } catch (err) {
    try {
      await databases.createCollection(
        databaseId,
        prayerLogsCollectionId,
        'Daily Prayer Tracker Logs',
        [Permission.read(Role.users()), Permission.create(Role.users()), Permission.update(Role.users()), Permission.delete(Role.users())]
      );
      console.log(`   ✅ Created Collection "${prayerLogsCollectionId}" successfully!`);
    } catch (colErr) {
      console.warn(`   ⚠️ Collection notice: ${colErr.message}`);
    }
  }

  const prayerLogAttrs = [
    { key: 'userId', type: 'string', size: 36, required: true },
    { key: 'date', type: 'string', size: 10, required: true },
    { key: 'encryptedPayload', type: 'string', size: 2048, required: false },
    { key: 'updatedAt', type: 'string', size: 35, required: false },
  ];

  for (const attr of prayerLogAttrs) {
    try {
      await databases.createStringAttribute(
        databaseId,
        prayerLogsCollectionId,
        attr.key,
        attr.size,
        attr.required
      );
      console.log(`   ➕ Created Column: "${attr.key}" in ${prayerLogsCollectionId}`);
      await wait(500);
    } catch (e) {
      // Attribute might already exist
    }
  }

  // 6. AUTOMATICALLY CREATE QAZA SUMMARY COLLECTION & COLUMNS
  const qazaCollectionId = process.env.NEXT_PUBLIC_APPWRITE_QAZA_COLLECTION_ID || 'user_qaza_summary';
  console.log(`\n6️⃣  Checking / Creating Collection: "${qazaCollectionId}"...`);
  try {
    await databases.getCollection(databaseId, qazaCollectionId);
    console.log(`   ✅ Collection "${qazaCollectionId}" already exists!`);
  } catch (err) {
    try {
      await databases.createCollection(
        databaseId,
        qazaCollectionId,
        'User Qaza Umri Summary',
        [Permission.read(Role.users()), Permission.create(Role.users()), Permission.update(Role.users()), Permission.delete(Role.users())]
      );
      console.log(`   ✅ Created Collection "${qazaCollectionId}" successfully!`);
    } catch (colErr) {
      console.warn(`   ⚠️ Collection notice: ${colErr.message}`);
    }
  }

  try {
    await databases.createStringAttribute(databaseId, qazaCollectionId, 'userId', 36, true);
    await wait(500);
  } catch {}

  try {
    await databases.createStringAttribute(databaseId, qazaCollectionId, 'encryptedPayload', 2048, false);
    await wait(500);
  } catch {}

  try {
    await databases.createStringAttribute(databaseId, qazaCollectionId, 'updatedAt', 35, false);
  } catch {}

  // 7. AUTOMATICALLY CREATE ENCRYPTED TASBEEH COLLECTION & COLUMNS
  const tasbeehCollectionId = process.env.NEXT_PUBLIC_APPWRITE_TASBEEH_COLLECTION_ID || 'tasbeeh';
  console.log(`\n7️⃣  Checking / Creating Collection: "${tasbeehCollectionId}"...`);
  try {
    await databases.getCollection(databaseId, tasbeehCollectionId);
    console.log(`   ✅ Collection "${tasbeehCollectionId}" already exists!`);
  } catch (err) {
    try {
      await databases.createCollection(
        databaseId,
        tasbeehCollectionId,
        'User Tasbeeh Counter',
        [Permission.read(Role.users()), Permission.create(Role.users()), Permission.update(Role.users()), Permission.delete(Role.users())],
        true
      );
      console.log(`   ✅ Created Collection "${tasbeehCollectionId}" successfully!`);
    } catch (colErr) {
      console.warn(`   ⚠️ Collection notice: ${colErr.message}`);
    }
  }

  for (const attr of [
    { key: 'userId', size: 36, required: true },
    { key: 'encryptedPayload', size: 2048, required: false },
    { key: 'updatedAt', size: 35, required: false },
  ]) {
    try {
      await databases.createStringAttribute(databaseId, tasbeehCollectionId, attr.key, attr.size, attr.required);
      await wait(500);
    } catch {}
  }

  console.log('\n====================================================');
  console.log('🎉 ALL APPWRITE DATABASE COLLECTIONS & COLUMNS READY!');
  console.log('   - Storage Bucket: ' + bucketId);
  console.log('   - Database ID: ' + databaseId);
  console.log('   - Books Collection: ' + collectionId);
  console.log('   - Prayer Logs Collection: ' + prayerLogsCollectionId);
  console.log('   - Qaza Summary Collection: ' + qazaCollectionId);
  console.log('   - Tasbeeh Collection: ' + tasbeehCollectionId);
  console.log('====================================================\n');
}

setup().catch((err) => {
  console.error('\n❌ Fatal Setup Error:', err);
  process.exit(1);
});
