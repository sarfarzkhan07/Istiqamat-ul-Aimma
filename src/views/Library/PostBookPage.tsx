import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Upload,
  Image as ImageIcon,
  FileText,
  Eye,
  CheckCircle2,
  AlertCircle,
  X,
  Layers,
  Tag,
  RefreshCw,
  Lock,
  User,
} from 'lucide-react';
import { useLibraryStore } from '../../stores/useLibraryStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { IslamicBook, LibraryCategory } from '../../types/library.types';
import {
  MAX_APPWRITE_BOOK_BYTES,
  uploadBookFileToAppwrite,
  saveBookToAppwrite,
  toAuthenticatedStorageUrl,
} from '../../services/appwriteBookService';
import { BackArrowButton } from '../../components/common/BackArrowButton';

const PRESET_COVER_COLORS = [
  { name: 'Emerald & Gold', cover: '#064e3b', accent: '#f59e0b' },
  { name: 'Royal Sapphire', cover: '#1e3a8a', accent: '#38bdf8' },
  { name: 'Imperial Velvet', cover: '#4c1d95', accent: '#c084fc' },
  { name: 'Deep Onyx', cover: '#18181b', accent: '#e2e8f0' },
  { name: 'Warm Terracotta', cover: '#7c2d12', accent: '#fb923c' },
];

export const PostBookPage: React.FC = () => {
  const navigate = useNavigate();
  const { isMasterAdmin, openLoginModal } = useAuthStore();
  const { addBook, categories } = useLibraryStore();

  // Basic Form Fields
  const [title, setTitle] = useState('');
  const [urduTitle, setUrduTitle] = useState('');
  const [arabicTitle, setArabicTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [compiler, setCompiler] = useState('');
  const [category, setCategory] = useState<LibraryCategory>('alahazrat');
  const [primaryLanguage, setPrimaryLanguage] = useState('Urdu');
  const [description, setDescription] = useState('');
  const [significance, setSignificance] = useState('');
  const [volumeCount, setVolumeCount] = useState<number>(1);
  const [tagsInput, setTagsInput] = useState('Islamic, Library, Book');

  // PDF Options: File or URL
  const [pdfSourceType, setPdfSourceType] = useState<'file' | 'url'>('file');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfDataUrl, setPdfDataUrl] = useState<string>('');
  const [pdfPathOrUrl, setPdfPathOrUrl] = useState<string>('');

  // Cover Photo Options: Upload, URL, or Theme Preset
  const [coverSourceType, setCoverSourceType] = useState<'upload' | 'url' | 'preset'>('upload');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string>('');
  const [coverImageUrlInput, setCoverImageUrlInput] = useState<string>('');
  const [selectedTheme, setSelectedTheme] = useState(PRESET_COVER_COLORS[0]);

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgressMsg, setUploadProgressMsg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successBook, setSuccessBook] = useState<IslamicBook | null>(null);
  const [appwriteSaveState, setAppwriteSaveState] = useState<{
    saved: boolean;
    documentId?: string;
    error?: string;
  } | null>(null);
  const [isRetryingSave, setIsRetryingSave] = useState(false);

  const handleRetryAppwriteSave = async () => {
    if (!successBook) return;
    setIsRetryingSave(true);
    try {
      const res = await saveBookToAppwrite(successBook);
      if (res && res.documentId) {
        addBook({ ...successBook, appwriteDocId: res.documentId });
        setAppwriteSaveState({
          saved: true,
          documentId: res.documentId,
        });
      } else {
        setAppwriteSaveState({
          saved: false,
          error: res?.errorMessage || 'Missing create permission in Appwrite Collection',
        });
      }
    } catch (e: any) {
      setAppwriteSaveState({
        saved: false,
        error: e?.message || 'Error communicating with Appwrite',
      });
    } finally {
      setIsRetryingSave(false);
    }
  };

  const pdfInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  // Handle PDF file selection
  const handlePdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setErrorMsg('Please select a valid PDF document file (.pdf).');
      return;
    }

    if (file.size > MAX_APPWRITE_BOOK_BYTES) {
      setErrorMsg(
        `Selected PDF is ${(file.size / (1024 * 1024)).toFixed(1)} MB. Appwrite Storage bucket limit is 47.6 MB (50 MB decimal). Please choose an optimized PDF under 47.6 MB.`
      );
      return;
    }

    setErrorMsg(null);
    setPdfFile(file);

    // Only read as data URL for smaller preview files to prevent high memory usage
    if (file.size < 12 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPdfDataUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setPdfDataUrl('');
    }
  };

  // Handle Cover Image file selection
  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (JPG, PNG, or WEBP).');
      return;
    }

    setErrorMsg(null);
    setCoverFile(file);

    // Read image as Data URL for preview and storage
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCoverPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Final Cover image determination
  const effectiveCoverImage =
    coverSourceType === 'upload'
      ? coverPreviewUrl
      : coverSourceType === 'url'
      ? coverImageUrlInput.trim()
      : '';

  // Final PDF URL determination
  const effectivePdfUrl =
    pdfSourceType === 'file'
      ? pdfDataUrl
      : pdfPathOrUrl.trim();

  // Handle Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg('Please enter a book title.');
      return;
    }

    if (!author.trim()) {
      setErrorMsg('Please enter the author or writer name.');
      return;
    }

    if (pdfSourceType === 'url' && !pdfPathOrUrl.trim()) {
      setErrorMsg('Please enter the PDF path or URL, or upload a PDF file.');
      return;
    }

    if (pdfSourceType === 'file' && !pdfFile && !pdfDataUrl) {
      setErrorMsg('Please select a PDF file to attach.');
      return;
    }

    setIsSubmitting(true);
    setUploadProgressMsg('Connecting to Appwrite Cloud Storage...');

    try {
      let finalPdfUrl = effectivePdfUrl;
      let finalCoverUrl = effectiveCoverImage;

      // 1. Upload PDF to Appwrite Cloud Storage (Bucket: 6ac4dcc1000cf2754514)
      if (pdfFile) {
        const mb = (pdfFile.size / (1024 * 1024)).toFixed(1);
        setUploadProgressMsg(`Uploading PDF (${mb} MB) to Appwrite Storage...`);
        const uploaded = await uploadBookFileToAppwrite(pdfFile, (pct) => {
          setUploadProgressMsg(`Uploading PDF (${mb} MB): ${pct}%...`);
        });
        finalPdfUrl = uploaded.fileUrl;
      }

      // 2. Upload Cover Image to Appwrite Cloud Storage (Bucket: 6ac4dcc1000cf2754514)
      if (coverFile) {
        setUploadProgressMsg('Uploading Cover Photo to Appwrite Storage...');
        try {
          const uploadedCover = await uploadBookFileToAppwrite(coverFile);
          finalCoverUrl = uploadedCover.fileUrl;
        } catch (uploadCoverErr: any) {
          console.warn('Cover upload warning, continuing without uploaded cover:', uploadCoverErr);
          if (finalCoverUrl && finalCoverUrl.startsWith('data:')) {
            finalCoverUrl = '';
          }
        }
      } else if (finalCoverUrl && finalCoverUrl.startsWith('data:')) {
        finalCoverUrl = '';
      }

      const slugId =
        title
          .trim()
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/[\s_-]+/g, '-')
          .replace(/^-+|-+$/g, '') || `book-${Date.now()}`;

      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const newBook: IslamicBook = {
        id: `${slugId}-${Date.now().toString(36)}`,
        title: title.trim(),
        arabicTitle: arabicTitle.trim() || title.trim(),
        urduTitle: urduTitle.trim() || undefined,
        author: author.trim(),
        compiler: compiler.trim() || undefined,
        category: category,
        tradition: 'Sunni / Ahl-e-Sunnat wa Jama’at',
        primaryLanguage: primaryLanguage,
        languagesAvailable: [primaryLanguage],
        volumeCount: Math.max(1, volumeCount || 1),
        description:
          description.trim() ||
          `Authentic Islamic book "${title.trim()}" by ${author.trim()}, published in the Islamic Digital Library.`,
        significance:
          significance.trim() ||
          'Valuable Islamic reading resource preserved in the Islamic Library catalog.',
        era: 'Contemporary / Classical Archive',
        isFeatured: false,
        isAvailable: true,
        coverColor: selectedTheme.cover,
        accentColor: selectedTheme.accent,
        coverImage: finalCoverUrl || undefined,
        localPdfUrl: finalPdfUrl || undefined,
        pdfData: pdfDataUrl || undefined,
        isUserUploaded: true,
        uploadedAt: Date.now(),
        tags: tags.length > 0 ? tags : ['Islamic', 'Library', category],
        source: 'User Upload / Islamic Library Community',
        volumes: [
          {
            id: `${slugId}-vol-1`,
            volumeNumber: 1,
            title: `${title.trim()} (Complete Book)`,
            displayTitle: 'Complete Jild',
            author: author.trim(),
            isAvailable: true,
            coverImage: finalCoverUrl || undefined,
            localPdfUrl: finalPdfUrl || undefined,
          },
        ],
      };

      // 3. Save Book document into Appwrite Database Collection: 6ac4dd1f000e9fbcbe1b
      setUploadProgressMsg('Saving book row into Appwrite Database (Collection: 6ac4dd1f000e9fbcbe1b)...');
      let createdDocId: string | null = null;
      let appwriteErrDetail: string | undefined = undefined;
      let isSaved = false;

      try {
        const saveRes = await saveBookToAppwrite(newBook);
        if (saveRes && saveRes.documentId) {
          createdDocId = saveRes.documentId;
          isSaved = true;
        } else {
          appwriteErrDetail = saveRes?.errorMessage;
        }
      } catch (dbErr: any) {
        console.warn('Appwrite database save note:', dbErr);
        appwriteErrDetail = dbErr?.message;
      }

      setAppwriteSaveState({
        saved: isSaved,
        documentId: createdDocId || undefined,
        error: appwriteErrDetail,
      });

      if (createdDocId) {
        newBook.appwriteDocId = createdDocId;
      }
      if (isSaved) {
        const uiPdfUrl = toAuthenticatedStorageUrl(finalPdfUrl) || finalPdfUrl;
        const uiCoverUrl = toAuthenticatedStorageUrl(finalCoverUrl) || finalCoverUrl;
        const uiBook: IslamicBook = {
          ...newBook,
          coverImage: uiCoverUrl || undefined,
          localPdfUrl: uiPdfUrl || undefined,
          volumes: newBook.volumes?.map((v) => ({
            ...v,
            coverImage: uiCoverUrl || undefined,
            localPdfUrl: uiPdfUrl || undefined,
          })),
        };
        addBook(uiBook);
        useLibraryStore.getState().syncWithAppwrite().catch(() => {});
      }
      setSuccessBook(newBook);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to post book. Please try again.');
    } finally {
      setIsSubmitting(false);
      setUploadProgressMsg('');
    }
  };

  if (!isMasterAdmin) {
    return (
      <div style={{ maxWidth: 640, margin: '60px auto', padding: '0 20px', textAlign: 'center' }}>
        <div
          className="card"
          style={{
            padding: '40px 32px',
            borderRadius: 24,
            backgroundColor: 'var(--bg-card, #14231b)',
            boxShadow: 'var(--neu-shadow-raised)',
            border: '1px solid rgba(239, 68, 68, 0.25)',
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              color: '#ef4444',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
            }}
          >
            <Lock size={32} />
          </div>
          <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 10 }}>
            Master Administrator Access Required
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.6, maxWidth: 480, margin: '0 auto 24px' }}>
            Only the designated <strong>Master Admin account</strong> has permission to post, upload, or delete books in the Islamic Library. Regular users may read and download all catalog books.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => openLoginModal()}
              className="btn btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px', fontWeight: 'bold' }}
            >
              <User size={16} />
              <span>Sign In as Master Admin</span>
            </button>
            <BackArrowButton to="/library" label="Back to Library" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="post-book-page"
      style={{
        maxWidth: 1100,
        margin: '0 auto',
        padding: 'var(--space-6) var(--space-4) var(--space-12)',
      }}
    >
      {/* Top Header / Breadcrumb */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 'var(--space-6)',
          gap: 'var(--space-4)',
          flexWrap: 'wrap',
        }}
      >
        <BackArrowButton to="/library" label="Back to Library" />

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 14px',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'rgba(245, 158, 11, 0.15)',
            border: '1px solid rgba(245, 158, 11, 0.35)',
            color: 'var(--brand-gold)',
            fontSize: '0.82rem',
            fontWeight: 'bold',
          }}
        >
          <BookOpen size={15} />
          <span>Islamic Book Publisher Hub</span>
        </div>
      </div>

      {/* Hero Banner */}
      <div
        className="card"
        style={{
          background:
            'linear-gradient(135deg, rgba(6, 78, 59, 0.85) 0%, rgba(15, 23, 42, 0.98) 100%)',
          border: '2px solid rgba(245, 158, 11, 0.45)',
          padding: 'var(--space-6) var(--space-6)',
          borderRadius: 'var(--radius-lg)',
          marginBottom: 'var(--space-8)',
          boxShadow: '0 12px 30px -5px rgba(0, 0, 0, 0.4), 0 0 20px rgba(245, 158, 11, 0.15)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: -20,
            bottom: -20,
            opacity: 0.08,
            pointerEvents: 'none',
          }}
        >
          <BookOpen size={200} />
        </div>

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 720 }}>
          <h1
            style={{
              fontSize: 'clamp(1.6rem, 3.2vw, 2.3rem)',
              fontWeight: 800,
              color: '#fff',
              marginBottom: 8,
              lineHeight: 1.25,
            }}
          >
            Post a Book to Islamic Library 📖
          </h1>
          <p
            style={{
              color: 'var(--text-secondary)',
              fontSize: '0.98rem',
              lineHeight: 1.6,
              margin: 0,
            }}
          >
            Add sacred classical treatises, Fiqh books, Hadith translations, or commentaries to your
            Islamic Library. Provide book details, attach the complete PDF, and upload or style the
            cover photo.
          </p>

          {/* Appwrite Cloud Sync Badges */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 12px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'rgba(245, 158, 11, 0.15)',
                border: '1px solid rgba(245, 158, 11, 0.35)',
                color: 'var(--brand-gold)',
                fontSize: '0.78rem',
                fontWeight: 600,
              }}
            >
              <span>📦 Cloud Storage Bucket: <code>6ac4dcc1000cf2754514</code></span>
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 12px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                color: '#10b981',
                fontSize: '0.78rem',
                fontWeight: 600,
              }}
            >
              <span>🗄️ Database Target: <code>6ac4dd1f000e9fbcbe1b</code></span>
            </div>
          </div>
        </div>
      </div>

      {/* Uploading Status Indicator */}
      {isSubmitting && uploadProgressMsg && (
        <div
          className="card"
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            border: '2px solid var(--brand-gold)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-5)',
            marginBottom: 'var(--space-6)',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            boxShadow: '0 8px 24px rgba(245, 158, 11, 0.25)',
          }}
        >
          <div
            style={{
              width: 24,
              height: 24,
              border: '3px solid rgba(245, 158, 11, 0.3)',
              borderTopColor: 'var(--brand-gold)',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              flexShrink: 0,
            }}
          />
          <div>
            <div style={{ color: 'var(--brand-gold)', fontWeight: 'bold', fontSize: '0.96rem' }}>
              Syncing with Appwrite Cloud...
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', marginTop: 2 }}>
              {uploadProgressMsg}
            </div>
          </div>
        </div>
      )}

      {/* Success Modal / Banner */}
      {successBook && (
        <div
          className="card"
          style={{
            backgroundColor: appwriteSaveState?.saved ? 'rgba(6, 78, 59, 0.95)' : 'rgba(30, 27, 75, 0.95)',
            border: appwriteSaveState?.saved ? '2px solid #10b981' : '2px solid var(--brand-gold)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-6)',
            marginBottom: 'var(--space-8)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-4)',
            boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, flex: 1, minWidth: 'min(260px, 100%)' }}>
              {appwriteSaveState?.saved ? (
                <CheckCircle2 size={36} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
              ) : (
                <AlertCircle size={36} color="var(--brand-gold)" style={{ flexShrink: 0, marginTop: 2 }} />
              )}
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: 0, color: '#fff', fontSize: '1.25rem', fontWeight: 'bold' }}>
                  {appwriteSaveState?.saved
                    ? '🎉 Book Saved & Published to Appwrite Database!'
                    : '📦 PDF & Cover Uploaded! Appwrite Database Permission Needed:'}
                </h3>
                <p style={{ margin: '6px 0 0', color: 'rgba(255, 255, 255, 0.9)', fontSize: '0.92rem' }}>
                  "{successBook.title}" by {successBook.author}
                </p>

                {appwriteSaveState?.saved ? (
                  <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.8rem', background: 'rgba(16, 185, 129, 0.25)', border: '1px solid #10b981', padding: '4px 10px', borderRadius: 4, color: '#34d399', fontWeight: 600 }}>
                      ✅ Row ID: <code>{appwriteSaveState.documentId}</code>
                    </span>
                    <span style={{ fontSize: '0.8rem', background: 'rgba(245, 158, 11, 0.2)', border: '1px solid rgba(245, 158, 11, 0.4)', padding: '4px 10px', borderRadius: 4, color: 'var(--brand-gold)' }}>
                      Collection: <code>6ac4dd1f000e9fbcbe1b</code>
                    </span>
                  </div>
                ) : (
                  <div style={{ marginTop: 12, backgroundColor: 'rgba(0, 0, 0, 0.4)', padding: '14px', borderRadius: 8, border: '1px solid rgba(245, 158, 11, 0.4)' }}>
                    <div style={{ color: 'var(--brand-gold)', fontWeight: 'bold', fontSize: '0.92rem', marginBottom: 6 }}>
                      ⚠️ PDF and Cover Photo are safely in Storage Bucket (<code>6ac4dcc1000cf2754514</code>).
                    </div>
                    <div style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '0.86rem', lineHeight: 1.6 }}>
                      To let Appwrite save rows into <b>booksCollection</b>:
                      <ol style={{ margin: '8px 0 0 20px', padding: 0 }}>
                        <li>In your open Appwrite Console tab, click the <b>Settings</b> tab (5th tab next to Security).</li>
                        <li>Scroll down to <b>Permissions</b> &rarr; click <b>+ Add Role</b> &rarr; select <b>Any</b>.</li>
                        <li>Check <b>Create</b> and <b>Read</b> &rarr; click <b>Update</b>.</li>
                      </ol>
                    </div>

                    <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={handleRetryAppwriteSave}
                        disabled={isRetryingSave}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                          backgroundColor: 'var(--brand-gold)',
                          color: '#000',
                          fontWeight: 'bold',
                          padding: '8px 18px',
                          borderRadius: 6,
                          border: 'none',
                          cursor: isRetryingSave ? 'wait' : 'pointer',
                          fontSize: '0.88rem',
                          boxShadow: '0 2px 8px rgba(245, 158, 11, 0.3)',
                        }}
                      >
                        <RefreshCw size={15} className={isRetryingSave ? 'animate-spin' : ''} />
                        <span>{isRetryingSave ? 'Checking Appwrite...' : '🔄 Check & Save Row to Appwrite Database Now'}</span>
                      </button>
                      {appwriteSaveState?.error && (
                        <span style={{ fontSize: '0.8rem', color: '#fca5a5' }}>
                          Appwrite Notice: {appwriteSaveState.error}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignSelf: 'flex-start' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate(`/library/${successBook.id}`)}
                style={{ fontWeight: 'bold' }}
              >
                Open Book Details
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate('/library')}
              >
                Go to Library Catalog
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setSuccessBook(null);
                  setAppwriteSaveState(null);
                  setTitle('');
                  setUrduTitle('');
                  setArabicTitle('');
                  setAuthor('');
                  setDescription('');
                  setPdfFile(null);
                  setPdfDataUrl('');
                  setPdfPathOrUrl('');
                  setCoverFile(null);
                  setCoverPreviewUrl('');
                  setCoverImageUrlInput('');
                }}
              >
                Post Another Book
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {errorMsg && (
        <div
          style={{
            backgroundColor: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.5)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 16px',
            marginBottom: 'var(--space-6)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            color: '#f87171',
            fontSize: '0.92rem',
          }}
        >
          <AlertCircle size={20} />
          <span style={{ flex: 1 }}>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer' }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Main Grid: Form Inputs (Left) & Real-time Live Preview (Right) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 'var(--space-8)',
          alignItems: 'start',
        }}
      >
        {/* Left Column: Form Controls */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Section 1: Book Titles & Writer */}
          <div
            className="card"
            style={{
              padding: 'var(--space-6)',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 'var(--space-4)',
                color: 'var(--brand-gold)',
                fontWeight: 'bold',
                fontSize: '1.05rem',
              }}
            >
              <BookOpen size={20} />
              <span>1. Book Titles & Writer Name</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    marginBottom: 6,
                    color: 'var(--text-primary)',
                  }}
                >
                  Book Title <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bahaar-e-Shariat, Al-Iqtisad, Fatawa Razviya"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="input"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface-elevated)',
                    color: 'var(--text-primary)',
                    fontSize: '0.95rem',
                  }}
                />
              </div>

              <div className="postbook-form-grid-2">
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      marginBottom: 6,
                      color: 'var(--text-primary)',
                    }}
                  >
                    Urdu Title (اردو نام)
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    placeholder="بہار شریعت"
                    value={urduTitle}
                    onChange={(e) => setUrduTitle(e.target.value)}
                    className="input font-urdu"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      color: 'var(--text-primary)',
                      fontSize: '1rem',
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      marginBottom: 6,
                      color: 'var(--text-primary)',
                    }}
                  >
                    Arabic Title (الاسم بالعربية)
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    placeholder="بهار شریعت"
                    value={arabicTitle}
                    onChange={(e) => setArabicTitle(e.target.value)}
                    className="input font-arabic"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      color: 'var(--text-primary)',
                      fontSize: '1rem',
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    marginBottom: 6,
                    color: 'var(--text-primary)',
                  }}
                >
                  Writer / Author Name <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sadrush Shariah Allama Amjad Ali Azmi"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="input"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface-elevated)',
                    color: 'var(--text-primary)',
                    fontSize: '0.95rem',
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    marginBottom: 6,
                    color: 'var(--text-secondary)',
                  }}
                >
                  Compiler / Researcher (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Majlis Al-Madinah Al-Ilmiyyah"
                  value={compiler}
                  onChange={(e) => setCompiler(e.target.value)}
                  className="input"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface-elevated)',
                    color: 'var(--text-primary)',
                    fontSize: '0.95rem',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Section 2: PDF Document Options */}
          <div
            className="card"
            style={{
              padding: 'var(--space-6)',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 'var(--space-4)',
                gap: 8,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  color: 'var(--brand-gold)',
                  fontWeight: 'bold',
                  fontSize: '1.05rem',
                }}
              >
                <FileText size={20} />
                <span>2. PDF Document Source <span style={{ color: '#ef4444' }}>*</span></span>
              </div>

              {/* Toggle PDF Method */}
              <div style={{ display: 'flex', gap: 4, backgroundColor: 'var(--bg-surface-elevated)', padding: 3, borderRadius: 8 }}>
                <button
                  type="button"
                  onClick={() => setPdfSourceType('file')}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    border: 'none',
                    fontSize: '0.78rem',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    backgroundColor: pdfSourceType === 'file' ? 'var(--brand-gold)' : 'transparent',
                    color: pdfSourceType === 'file' ? '#000' : 'var(--text-secondary)',
                  }}
                >
                  Upload File
                </button>
                <button
                  type="button"
                  onClick={() => setPdfSourceType('url')}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    border: 'none',
                    fontSize: '0.78rem',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    backgroundColor: pdfSourceType === 'url' ? 'var(--brand-gold)' : 'transparent',
                    color: pdfSourceType === 'url' ? '#000' : 'var(--text-secondary)',
                  }}
                >
                  Path / URL
                </button>
              </div>
            </div>

            {pdfSourceType === 'file' ? (
              <div>
                <input
                  type="file"
                  ref={pdfInputRef}
                  accept="application/pdf,.pdf"
                  onChange={handlePdfChange}
                  style={{ display: 'none' }}
                />

                <div
                  onClick={() => pdfInputRef.current?.click()}
                  style={{
                    border: '2px dashed rgba(245, 158, 11, 0.4)',
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--space-6)',
                    textAlign: 'center',
                    cursor: 'pointer',
                    backgroundColor: pdfFile ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.04)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Upload
                    size={32}
                    style={{
                      margin: '0 auto 10px',
                      color: pdfFile ? '#10b981' : 'var(--brand-gold)',
                    }}
                  />
                  {pdfFile ? (
                    <div>
                      <div style={{ fontWeight: 'bold', color: '#10b981', fontSize: '0.95rem' }}>
                        {pdfFile.name}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                        {(pdfFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to embed in library
                      </div>
                      <span
                        style={{
                          display: 'inline-block',
                          marginTop: 8,
                          fontSize: '0.78rem',
                          color: 'var(--brand-gold)',
                          textDecoration: 'underline',
                        }}
                      >
                        Click to choose a different PDF
                      </span>
                    </div>
                  ) : (
                    <div>
                      <div style={{ fontWeight: 'bold', color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                        Click to select PDF document
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                        Supports full scanned books or authentic digital editions (.pdf)
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    marginBottom: 6,
                    color: 'var(--text-primary)',
                  }}
                >
                  PDF File Path or Web URL
                </label>
                <input
                  type="text"
                  placeholder="e.g. /pdf/bahaar_shariat.pdf or https://..."
                  value={pdfPathOrUrl}
                  onChange={(e) => setPdfPathOrUrl(e.target.value)}
                  className="input"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface-elevated)',
                    color: 'var(--text-primary)',
                    fontSize: '0.95rem',
                  }}
                />
                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                  Tip: Local PDF files located in public directory (e.g. <code>/pdf/your_book.pdf</code>) load instantly without external dependencies.
                </p>
              </div>
            )}
          </div>

          {/* Section 3: Cover Photo Options */}
          <div
            className="card"
            style={{
              padding: 'var(--space-6)',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 'var(--space-4)',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  color: 'var(--brand-gold)',
                  fontWeight: 'bold',
                  fontSize: '1.05rem',
                }}
              >
                <ImageIcon size={20} />
                <span>3. Book Cover Photo Options</span>
              </div>

              {/* Cover Source Selector */}
              <div style={{ display: 'flex', gap: 4, backgroundColor: 'var(--bg-surface-elevated)', padding: 3, borderRadius: 8 }}>
                <button
                  type="button"
                  onClick={() => setCoverSourceType('upload')}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    border: 'none',
                    fontSize: '0.78rem',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    backgroundColor: coverSourceType === 'upload' ? 'var(--brand-gold)' : 'transparent',
                    color: coverSourceType === 'upload' ? '#000' : 'var(--text-secondary)',
                  }}
                >
                  Upload Photo
                </button>
                <button
                  type="button"
                  onClick={() => setCoverSourceType('url')}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    border: 'none',
                    fontSize: '0.78rem',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    backgroundColor: coverSourceType === 'url' ? 'var(--brand-gold)' : 'transparent',
                    color: coverSourceType === 'url' ? '#000' : 'var(--text-secondary)',
                  }}
                >
                  Photo URL
                </button>
                <button
                  type="button"
                  onClick={() => setCoverSourceType('preset')}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    border: 'none',
                    fontSize: '0.78rem',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    backgroundColor: coverSourceType === 'preset' ? 'var(--brand-gold)' : 'transparent',
                    color: coverSourceType === 'preset' ? '#000' : 'var(--text-secondary)',
                  }}
                >
                  Islamic Emblem
                </button>
              </div>
            </div>

            {coverSourceType === 'upload' && (
              <div>
                <input
                  type="file"
                  ref={coverInputRef}
                  accept="image/*"
                  onChange={handleCoverChange}
                  style={{ display: 'none' }}
                />

                <div
                  onClick={() => coverInputRef.current?.click()}
                  style={{
                    border: '2px dashed rgba(245, 158, 11, 0.4)',
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--space-5)',
                    textAlign: 'center',
                    cursor: 'pointer',
                    backgroundColor: coverFile ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.04)',
                  }}
                >
                  <Upload
                    size={28}
                    style={{
                      margin: '0 auto 8px',
                      color: coverFile ? '#10b981' : 'var(--brand-gold)',
                    }}
                  />
                  {coverFile ? (
                    <div>
                      <div style={{ fontWeight: 'bold', color: '#10b981', fontSize: '0.92rem' }}>
                        {coverFile.name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 3 }}>
                        Cover photo uploaded successfully
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ fontWeight: 'bold', color: 'var(--text-primary)', fontSize: '0.92rem' }}>
                        Click to select Cover Image
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 3 }}>
                        Supports JPG, PNG, WEBP high-DPI book cover art
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {coverSourceType === 'url' && (
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    marginBottom: 6,
                    color: 'var(--text-primary)',
                  }}
                >
                  Cover Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://example.com/cover.jpg or /library/covers/book.jpg"
                  value={coverImageUrlInput}
                  onChange={(e) => setCoverImageUrlInput(e.target.value)}
                  className="input"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface-elevated)',
                    color: 'var(--text-primary)',
                    fontSize: '0.95rem',
                  }}
                />
              </div>
            )}

            {coverSourceType === 'preset' && (
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    marginBottom: 8,
                    color: 'var(--text-primary)',
                  }}
                >
                  Select Islamic Color Theme
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10 }}>
                  {PRESET_COVER_COLORS.map((preset) => {
                    const isSelected = selectedTheme.name === preset.name;
                    return (
                      <div
                        key={preset.name}
                        onClick={() => setSelectedTheme(preset)}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 'var(--radius-md)',
                          cursor: 'pointer',
                          border: isSelected ? '2px solid var(--brand-gold)' : '1px solid var(--border-subtle)',
                          background: `linear-gradient(145deg, ${preset.cover} 0%, #0f172a 100%)`,
                          color: '#fff',
                          textAlign: 'center',
                          boxShadow: isSelected ? '0 0 12px rgba(245, 158, 11, 0.4)' : 'none',
                        }}
                      >
                        <div style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>{preset.name}</div>
                        <div
                          style={{
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            backgroundColor: preset.accent,
                            margin: '6px auto 0',
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Section 4: Category, Language & Description */}
          <div
            className="card"
            style={{
              padding: 'var(--space-6)',
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 'var(--space-4)',
                color: 'var(--brand-gold)',
                fontWeight: 'bold',
                fontSize: '1.05rem',
              }}
            >
              <Layers size={20} />
              <span>4. Category & Book Information</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div className="postbook-form-grid-2">
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      marginBottom: 6,
                      color: 'var(--text-primary)',
                    }}
                  >
                    Library Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as LibraryCategory)}
                    className="input"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      color: 'var(--text-primary)',
                      fontSize: '0.92rem',
                    }}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.urduName})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      marginBottom: 6,
                      color: 'var(--text-primary)',
                    }}
                  >
                    Primary Language
                  </label>
                  <select
                    value={primaryLanguage}
                    onChange={(e) => setPrimaryLanguage(e.target.value)}
                    className="input"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      color: 'var(--text-primary)',
                      fontSize: '0.92rem',
                    }}
                  >
                    <option value="Urdu">Urdu (اردو)</option>
                    <option value="Arabic">Arabic (العربية)</option>
                    <option value="English">English</option>
                    <option value="Persian">Persian (فارسی)</option>
                    <option value="Hindi">Hindi (हिन्दी)</option>
                  </select>
                </div>
              </div>

              <div className="postbook-form-grid-1-2">
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      marginBottom: 6,
                      color: 'var(--text-primary)',
                    }}
                  >
                    Total Volumes (Jilds)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={volumeCount}
                    onChange={(e) => setVolumeCount(parseInt(e.target.value, 10) || 1)}
                    className="input"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      color: 'var(--text-primary)',
                      fontSize: '0.95rem',
                    }}
                  />
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      marginBottom: 6,
                      color: 'var(--text-primary)',
                    }}
                  >
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Fiqh, Hanafi, Masail, Bahaar-e-Shariat"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="input"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      color: 'var(--text-primary)',
                      fontSize: '0.95rem',
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    marginBottom: 6,
                    color: 'var(--text-primary)',
                  }}
                >
                  Book Summary / Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Provide an authentic synopsis, background, or contents overview of this book..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface-elevated)',
                    color: 'var(--text-primary)',
                    fontSize: '0.92rem',
                    resize: 'vertical',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Submit Action Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary"
            style={{
              padding: '15px 24px',
              fontSize: '1.08rem',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              boxShadow: '0 8px 24px rgba(245, 158, 11, 0.35)',
              borderRadius: 'var(--radius-md)',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
            }}
          >
            <BookOpen size={22} />
            <span>{isSubmitting ? 'Posting Book...' : 'Post Book to Islamic Library'}</span>
          </button>
        </form>

        {/* Right Column: Live Interactive Card Preview */}
        <div style={{ position: 'sticky', top: 90 }}>
          <div
            style={{
              padding: 'var(--space-4)',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              boxShadow: '0 12px 30px rgba(0, 0, 0, 0.3)',
            }}
          >
            <div
              style={{
                fontSize: '0.85rem',
                fontWeight: 'bold',
                color: 'var(--brand-gold)',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                marginBottom: 'var(--space-4)',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Eye size={16} />
              <span>Live Library Card Preview</span>
            </div>

            {/* Simulated Book Card */}
            <div
              style={{
                borderRadius: 'var(--radius-lg)',
                border: '1px solid rgba(245, 158, 11, 0.4)',
                backgroundColor: 'var(--bg-surface-elevated)',
                padding: 'var(--space-6) var(--space-4)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Top Accent line */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  backgroundColor: selectedTheme.accent,
                }}
              />

              {/* User Posted Tag */}
              <div
                style={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  backgroundColor: 'rgba(16, 185, 129, 0.2)',
                  color: '#10b981',
                  border: '1px solid rgba(16, 185, 129, 0.4)',
                  fontSize: '0.62rem',
                  fontWeight: 'bold',
                  padding: '2px 8px',
                  borderRadius: 12,
                  textTransform: 'uppercase',
                }}
              >
                POSTED
              </div>

              {/* Cover Art Preview */}
              {effectiveCoverImage ? (
                <div
                  style={{
                    width: 96,
                    height: 132,
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    boxShadow: '0 10px 22px rgba(0, 0, 0, 0.5)',
                    border: '1px solid rgba(245, 158, 11, 0.4)',
                    marginBottom: 'var(--space-4)',
                    backgroundColor: '#0a0f18',
                  }}
                >
                  <img
                    src={effectiveCoverImage}
                    alt="Cover preview"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
              ) : (
                <div
                  style={{
                    width: 96,
                    height: 132,
                    borderRadius: 'var(--radius-md)',
                    background: `linear-gradient(145deg, ${selectedTheme.cover} 0%, #0f172a 100%)`,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 10px 22px rgba(0, 0, 0, 0.4)',
                    border: '1px solid rgba(245, 158, 11, 0.4)',
                    color: selectedTheme.accent,
                    marginBottom: 'var(--space-4)',
                  }}
                >
                  <BookOpen size={40} />
                  <span style={{ fontSize: '0.65rem', marginTop: 6, fontWeight: 'bold' }}>
                    {primaryLanguage.toUpperCase()}
                  </span>
                </div>
              )}

              {/* Title */}
              <h4
                style={{
                  fontSize: '1.15rem',
                  fontWeight: 'bold',
                  color: 'var(--text-primary)',
                  margin: '0 0 4px',
                }}
              >
                {title.trim() || 'Book Title Preview'}
              </h4>

              {urduTitle && (
                <div
                  className="font-urdu"
                  style={{
                    color: 'var(--brand-gold)',
                    fontSize: '0.9rem',
                    marginBottom: 6,
                    fontWeight: 'bold',
                  }}
                >
                  {urduTitle}
                </div>
              )}

              {/* Writer */}
              <p
                style={{
                  fontSize: '0.88rem',
                  color: 'var(--text-secondary)',
                  margin: '0 0 var(--space-3)',
                }}
              >
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Writer Name:</span>{' '}
                {author.trim() || 'Author Name'}
              </p>

              {/* Meta details preview */}
              <div
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--text-muted)',
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: 8,
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-around',
                }}
              >
                <span>Category: {category}</span>
                <span>•</span>
                <span>PDF: {pdfFile ? 'Attached' : pdfPathOrUrl ? 'Linked' : 'Pending'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default PostBookPage;
