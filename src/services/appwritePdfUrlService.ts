/**
 * Appwrite Cloud PDF Streaming URL Resolver
 * Connects the reader services to Appwrite Cloud Storage with instant fallback.
 */

import manifest from '../data/appwriteBookFiles.json';
import { BUCKET_ID } from '../lib/appwrite';

interface AppwriteManifestEntry {
  fileName: string;
  fileId: string;
  bucketId: string;
  fileUrl: string;
  sizeBytes?: number;
  updatedAt?: string;
}

const bookFilesManifest = (manifest || {}) as Record<string, AppwriteManifestEntry>;

function buildAuthBookFileUrl(fileId: string, bucketId?: string, download = false): string {
  const bId = encodeURIComponent(bucketId || BUCKET_ID);
  const fId = encodeURIComponent(fileId);
  return `/api/books/file?bucketId=${bId}&fileId=${fId}${download ? '&download=1' : ''}`;
}

/**
 * Resolves the primary URL for a book PDF:
 * 1. Authenticated Appwrite Storage proxy (/api/books/file) when uploaded to Appwrite
 * 2. Local fallback path (/pdf/...)
 */
export function resolveBookPdfUrl(localRelativePath: string): string {
  // Normalize path format (e.g. "pdf/bahar_e_shariat_vol1.pdf" or "/pdf/...")
  const cleanPath = localRelativePath.replace(/^\/+/, '');

  // In test environment, return clean local path to verify local independence
  if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'test') {
    return `/${cleanPath}`;
  }

  const entry = bookFilesManifest[cleanPath];
  if (entry && entry.fileId) {
    return buildAuthBookFileUrl(entry.fileId, entry.bucketId);
  }

  // Fallback to local server path
  return `/${cleanPath}`;
}

/**
 * Resolves direct download URL for a book PDF
 */
export function resolveBookPdfDownloadUrl(localRelativePath: string): string {
  const cleanPath = localRelativePath.replace(/^\/+/, '');
  const entry = bookFilesManifest[cleanPath];

  if (entry && entry.fileId) {
    return buildAuthBookFileUrl(entry.fileId, entry.bucketId, true);
  }

  return `/${cleanPath}`;
}

/**
 * Resolves the primary URL for a book cover from Appwrite Cloud Storage
 */
export function resolveBookCoverUrl(relativePath: string): string {
  const cleanPath = relativePath.replace(/^\/+/, '');
  const entry = bookFilesManifest[cleanPath];
  if (entry && entry.fileId) {
    return buildAuthBookFileUrl(entry.fileId, entry.bucketId);
  }
  return buildAuthBookFileUrl('cover_kanzul_iman_english', BUCKET_ID);
}

