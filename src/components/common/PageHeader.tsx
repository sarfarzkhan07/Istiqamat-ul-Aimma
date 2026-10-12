import React from 'react';

export interface PageHeaderProps {
  title: string;
  arabicTitle?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  center?: boolean;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  arabicTitle,
  subtitle,
  actions,
  center = false,
  className = '',
}) => {
  return (
    <div className={`page-header-container ${center ? 'is-centered' : ''} ${className}`.trim()}>
      <div className="page-header-title-section">
        <div className="page-header-title-row">
          <h1 className="heading-1 page-header-main-title">{title}</h1>
          {arabicTitle && (
            <span
              className="font-arabic text-gold page-header-arabic-title"
            >
              {arabicTitle}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-secondary text-sm page-header-subtitle">
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="page-header-actions-wrapper">{actions}</div>}
    </div>
  );
};
