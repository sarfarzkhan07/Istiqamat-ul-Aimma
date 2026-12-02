import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface BackArrowButtonProps {
  to?: string;
  label?: string;
  title?: string;
  onClick?: () => void;
  className?: string;
}

/** Compact theme-synced back arrow button for readers and subpages. */
export const BackArrowButton: React.FC<BackArrowButtonProps> = ({
  to,
  label,
  title,
  onClick,
  className = '',
}) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (onClick) {
      onClick();
      return;
    }
    if (to) {
      navigate(to);
      return;
    }
    if (typeof window !== 'undefined' && window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`app-back-arrow-btn ${!label ? 'is-icon-only' : ''} ${className}`.trim()}
      title={title || label || 'Back'}
      aria-label={title || label || 'Back'}
    >
      <ArrowLeft size={14} strokeWidth={2.2} />
      {label && <span>{label}</span>}
    </button>
  );
};
