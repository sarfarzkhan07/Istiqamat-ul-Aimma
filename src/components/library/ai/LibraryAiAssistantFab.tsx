import React from 'react';
import { Sparkles, Bot, X } from 'lucide-react';

interface LibraryAiAssistantFabProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const LibraryAiAssistantFab: React.FC<LibraryAiAssistantFabProps> = ({
  isOpen,
  onToggle,
}) => {
  return (
    <div
      style={{
        position: 'fixed',
        bottom: 'calc(var(--mobile-nav-height, 64px) + 20px)',
        right: 20,
        zIndex: 99,
      }}
    >
      <style>{`
        @keyframes fabGlow {
          0%, 100% {
            box-shadow: 0 4px 20px rgba(16, 185, 129, 0.35), 0 0 15px rgba(245, 158, 11, 0.25);
          }
          50% {
            box-shadow: 0 6px 28px rgba(16, 185, 129, 0.55), 0 0 24px rgba(245, 158, 11, 0.45);
          }
        }
        @media (max-width: 640px) {
          .library-ai-fab-btn {
            padding: 10px 14px !important;
          }
          .library-ai-fab-label {
            display: none !important;
          }
        }
      `}</style>

      <button
        type="button"
        onClick={onToggle}
        className="library-ai-fab-btn"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '10px 18px',
          borderRadius: 'var(--radius-full, 9999px)',
          background: isOpen
            ? 'linear-gradient(135deg, #1f2937 0%, #111827 100%)'
            : 'linear-gradient(135deg, #065f46 0%, #064e3b 50%, #0f172a 100%)',
          color: '#ffffff',
          border: '1.5px solid rgba(245, 158, 11, 0.5)',
          cursor: 'pointer',
          animation: isOpen ? 'none' : 'fabGlow 3s infinite ease-in-out',
          transition: 'all var(--transition-normal, 250ms)',
          outline: 'none',
        }}
        title={isOpen ? 'Close Library Assistant' : 'Ask Library AI Assistant'}
        aria-label={isOpen ? 'Close Library Assistant' : 'Ask Library AI Assistant'}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--brand-gold, #f59e0b)',
          }}
        >
          {isOpen ? <X size={20} /> : <Sparkles size={20} />}
        </div>

        <span
          className="library-ai-fab-label"
          style={{
            fontSize: '0.86rem',
            fontWeight: 'var(--weight-bold, 700)',
            letterSpacing: '0.02em',
            whiteSpace: 'nowrap',
          }}
        >
          {isOpen ? 'Close Assistant' : 'Ask Library AI'}
        </span>

        {!isOpen && (
          <span
            style={{
              fontSize: '0.65rem',
              padding: '2px 6px',
              borderRadius: 'var(--radius-full, 9999px)',
              backgroundColor: 'rgba(245, 158, 11, 0.25)',
              color: 'var(--brand-gold, #f59e0b)',
              fontWeight: 700,
            }}
          >
            AI
          </span>
        )}
      </button>
    </div>
  );
};
