import { describe, expect, it } from 'vitest';
import { getSafePdfUrl } from '../utils/safePdfUrl';

describe('getSafePdfUrl', () => {
  it('allows safe local paths starting with a single slash', () => {
    expect(getSafePdfUrl('/pdf/book.pdf')).toBe('/pdf/book.pdf');
    expect(getSafePdfUrl('/api/books/file?bucketId=6ac4&fileId=123&download=1')).toBe(
      '/api/books/file?bucketId=6ac4&fileId=123&download=1'
    );
    expect(getSafePdfUrl('/pdf/my book.pdf#page=2')).toBe('/pdf/my book.pdf#page=2');
    expect(getSafePdfUrl('  /pdf/trimmed.pdf  ')).toBe('/pdf/trimmed.pdf');
  });

  it('allows valid HTTPS URLs', () => {
    expect(getSafePdfUrl('https://example.com/book.pdf')).toBe('https://example.com/book.pdf');
    expect(
      getSafePdfUrl('https://fra.cloud.appwrite.io/v1/storage/buckets/b/files/f/download?project=p')
    ).toBe('https://fra.cloud.appwrite.io/v1/storage/buckets/b/files/f/download?project=p');
  });

  it('rejects javascript: and data: URLs', () => {
    expect(getSafePdfUrl('javascript:alert(1)')).toBeNull();
    expect(getSafePdfUrl('  JaVaScRiPt:alert(1)')).toBeNull();
    expect(getSafePdfUrl('java\nscript:alert(1)')).toBeNull();
    expect(getSafePdfUrl('data:application/pdf;base64,JVBERi0=')).toBeNull();
    expect(getSafePdfUrl('DATA:text/html,<script>alert(1)</script>')).toBeNull();
  });

  it('rejects protocol-relative and backslash URLs', () => {
    expect(getSafePdfUrl('//evil.com/book.pdf')).toBeNull();
    expect(getSafePdfUrl('///evil.com/book.pdf')).toBeNull();
    expect(getSafePdfUrl('/\\evil.com/book.pdf')).toBeNull();
    expect(getSafePdfUrl('/pdf\\evil.pdf')).toBeNull();
    expect(getSafePdfUrl('https://example.com\\@evil.com/book.pdf')).toBeNull();
    expect(getSafePdfUrl('https://example.com\\evil.pdf')).toBeNull();
    expect(getSafePdfUrl('https:\\\\example.com/book.pdf')).toBeNull();
    expect(getSafePdfUrl('https:\\/example.com/book.pdf')).toBeNull();
  });

  it('rejects HTTPS URLs containing embedded credentials', () => {
    expect(getSafePdfUrl('https://user:pass@example.com/book.pdf')).toBeNull();
    expect(getSafePdfUrl('https://user@example.com/book.pdf')).toBeNull();
    expect(getSafePdfUrl('https://:pass@example.com/book.pdf')).toBeNull();
  });

  it('rejects non-HTTPS schemes, relative paths without leading slash, and malformed URLs', () => {
    expect(getSafePdfUrl('http://example.com/book.pdf')).toBeNull();
    expect(getSafePdfUrl('vbscript:msgbox(1)')).toBeNull();
    expect(getSafePdfUrl('file:///etc/passwd')).toBeNull();
    expect(getSafePdfUrl('https:example.com/book.pdf')).toBeNull();
    expect(getSafePdfUrl('https://')).toBeNull();
    expect(getSafePdfUrl('https://[invalid')).toBeNull();
    expect(getSafePdfUrl('pdf/book.pdf')).toBeNull();
    expect(getSafePdfUrl('not a valid url')).toBeNull();
    expect(getSafePdfUrl('')).toBeNull();
    expect(getSafePdfUrl('   ')).toBeNull();
    expect(getSafePdfUrl(null)).toBeNull();
    expect(getSafePdfUrl(undefined)).toBeNull();
  });
});
