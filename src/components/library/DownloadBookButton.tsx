import React, { useState } from 'react';
import { Download, Check, Loader2 } from 'lucide-react';
import { resolveBookPdfDownloadUrl } from '../../services/appwritePdfUrlService';
import { useAuthStore } from '../../stores/useAuthStore';

interface DownloadBookButtonProps {
  pdfPath: string;
  bookTitle: string;
  volumeLabel?: string | number;
  variant?: 'primary' | 'subtle' | 'icon';
  className?: string;
  style?: React.CSSProperties;
}

export const DownloadBookButton: React.FC<DownloadBookButtonProps> = ({
  pdfPath,
  bookTitle,
  volumeLabel,
  variant = 'primary',
  className,
  style,
}) => {
  const { isMasterAdmin } = useAuthStore();
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  // Download PDF is strictly reserved for Admin accounts
  if (!isMasterAdmin) {
    return null;
  }

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening reader if inside a clickable card
    setDownloading(true);

    const downloadUrl = resolveBookPdfDownloadUrl(pdfPath);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.setAttribute('download', `${bookTitle}${volumeLabel ? `_Jild_${volumeLabel}` : ''}.pdf`);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
      setDownloading(false);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    }, 1000);
  };

  const titleText = downloaded
    ? 'Downloaded!'
    : downloading
    ? 'Preparing Download...'
    : `Download ${bookTitle}${volumeLabel ? ` (Jild ${volumeLabel})` : ''} PDF`;

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleDownload}
        title={titleText}
        aria-label={titleText}
        className={className}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 34,
          height: 34,
          borderRadius: '8px',
          backgroundColor: downloaded
            ? 'rgba(16, 185, 129, 0.2)'
            : 'rgba(255, 255, 255, 0.08)',
          border: downloaded
            ? '1px solid rgba(16, 185, 129, 0.5)'
            : '1px solid rgba(255, 255, 255, 0.15)',
          color: downloaded ? '#10b981' : '#f1f5f9',
          cursor: downloading ? 'wait' : 'pointer',
          transition: 'all 0.15s ease',
          ...style,
        }}
      >
        {downloading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : downloaded ? (
          <Check size={16} />
        ) : (
          <Download size={16} />
        )}
      </button>
    );
  }

  if (variant === 'subtle') {
    return (
      <button
        type="button"
        onClick={handleDownload}
        title={titleText}
        className={className}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '6px 12px',
          borderRadius: '8px',
          fontSize: '0.8rem',
          fontWeight: 600,
          backgroundColor: downloaded ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.06)',
          border: downloaded ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid rgba(255, 255, 255, 0.12)',
          color: downloaded ? '#34d399' : '#e2e8f0',
          cursor: downloading ? 'wait' : 'pointer',
          transition: 'all 0.15s ease',
          ...style,
        }}
      >
        {downloading ? (
          <Loader2 size={14} className="animate-spin" />
        ) : downloaded ? (
          <Check size={14} />
        ) : (
          <Download size={14} />
        )}
        <span>{downloaded ? 'Downloaded' : 'Download PDF'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      title={titleText}
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '7px 14px',
        borderRadius: '8px',
        fontSize: '0.82rem',
        fontWeight: 600,
        backgroundColor: downloaded ? '#059669' : '#0f766e',
        border: '1px solid rgba(20, 184, 166, 0.5)',
        color: '#ffffff',
        cursor: downloading ? 'wait' : 'pointer',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.25)',
        transition: 'all 0.15s ease',
        ...style,
      }}
    >
      {downloading ? (
        <Loader2 size={14} className="animate-spin" />
      ) : downloaded ? (
        <Check size={14} />
      ) : (
        <Download size={14} />
      )}
      <span>{downloaded ? 'Downloaded' : 'Download PDF'}</span>
    </button>
  );
};
