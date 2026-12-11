import { NextRequest, NextResponse } from 'next/server';
import { Client, Storage, ID } from 'node-appwrite';
import { InputFile } from 'node-appwrite/file';
import { createSessionClient, SESSION_COOKIE_NAME, isMasterAdminUser } from '@/lib/appwrite-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://fra.cloud.appwrite.io/v1';
const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '6ac4dc11002b87819755';
const apiKey = process.env.APPWRITE_API_KEY || '';
const BUCKET_ID = process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID || '6ac4dcc1000cf2754514';

export async function POST(req: NextRequest) {
  try {
    const secret = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!secret) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { account } = createSessionClient(secret);
    const currentUser = await account.get().catch(() => null);
    if (!currentUser) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
    }

    if (!isMasterAdminUser(currentUser)) {
      return NextResponse.json(
        { error: 'Only Master Admin can upload book files.' },
        { status: 403 }
      );
    }

    const contentType = req.headers.get('content-type') || '';

    let fileName = '';
    let buffer: Buffer | null = null;

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file');

      if (!file || typeof file === 'string') {
        return NextResponse.json({ error: 'No file provided in form data' }, { status: 400 });
      }

      fileName = (file as File).name;
      const arrayBuffer = await (file as File).arrayBuffer();
      buffer = Buffer.from(arrayBuffer);
    } else {
      // JSON payload fallback
      const body = await req.json();
      fileName = body.fileName;
      if (!fileName || !body.fileData) {
        return NextResponse.json({ error: 'Missing fileName or fileData' }, { status: 400 });
      }
      const base64Clean = body.fileData.replace(/^data:[^;]+;base64,/, '');
      buffer = Buffer.from(base64Clean, 'base64');
    }

    if (!buffer || buffer.length === 0) {
      return NextResponse.json({ error: 'File data is empty' }, { status: 400 });
    }

    // Appwrite Bucket 6ac4dcc1000cf2754514 maximum file size is 50,000,000 bytes (~47.6 MB)
    const MAX_BUCKET_SIZE = 50 * 1000 * 1000;
    if (buffer.length > MAX_BUCKET_SIZE) {
      const mbSize = (buffer.length / (1024 * 1024)).toFixed(1);
      return NextResponse.json(
        {
          error: `File size (${mbSize} MB) exceeds Appwrite Cloud bucket limit of 47.6 MB (50 MB decimal). Please compress or optimize the PDF.`,
        },
        { status: 413 }
      );
    }

    if (!projectId || !apiKey) {
      return NextResponse.json(
        { error: 'Appwrite Project ID or API Key is missing in environment' },
        { status: 500 }
      );
    }

    const client = new Client()
      .setEndpoint(endpoint)
      .setProject(projectId)
      .setKey(apiKey);

    const storage = new Storage(client);

    // Sanitize file name for Appwrite
    const safeFileId = ID.unique();
    const cleanFileName = fileName.replace(/[^\w\s.-]/gi, '_') || 'islamic_book.pdf';
    const inputFile = InputFile.fromBuffer(buffer, cleanFileName);

    const uploaded = await storage.createFile(BUCKET_ID, safeFileId, inputFile);

    const fileUrl = `${endpoint}/storage/buckets/${BUCKET_ID}/files/${uploaded.$id}/view?project=${projectId}`;
    const downloadUrl = `${endpoint}/storage/buckets/${BUCKET_ID}/files/${uploaded.$id}/download?project=${projectId}`;

    return NextResponse.json({
      success: true,
      fileId: uploaded.$id,
      fileName: uploaded.name,
      fileUrl,
      downloadUrl,
      bucketId: BUCKET_ID,
      sizeBytes: buffer.length,
      source: 'appwrite',
    });
  } catch (err: any) {
    console.error('Appwrite upload route error:', err);
    return NextResponse.json(
      { error: err?.message || 'File upload failed' },
      { status: 500 }
    );
  }
}
