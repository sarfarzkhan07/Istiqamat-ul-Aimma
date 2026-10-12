import React from 'react';
import clsx from 'clsx';

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  className,
}) => {
  return (
    <div className={clsx('stat-card', className)} style={{ minWidth: 0, overflow: 'hidden' }}>
      <div className="stat-header" style={{ minWidth: 0, gap: 8 }}>
        <span style={{ minWidth: 0, wordBreak: 'break-word', overflowWrap: 'break-word', lineHeight: 1.3 }}>{title}</span>
        {icon && <span style={{ color: 'var(--brand-primary)', opacity: 0.85, flexShrink: 0 }}>{icon}</span>}
      </div>
      <div className="stat-value" style={{ minWidth: 0, wordBreak: 'break-word', overflowWrap: 'break-word' }}>{value}</div>
      {(subtitle || trend) && (
        <div className="stat-desc" style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, flexWrap: 'wrap' }}>
          {trend && (
            <span style={{ color: 'var(--brand-primary)', fontWeight: 'var(--weight-semibold)', flexShrink: 0 }}>
              {trend}
            </span>
          )}
          {subtitle && <span style={{ minWidth: 0, wordBreak: 'break-word', overflowWrap: 'break-word' }}>{subtitle}</span>}
        </div>
      )}
    </div>
  );
};
