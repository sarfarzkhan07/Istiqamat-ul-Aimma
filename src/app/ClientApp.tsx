'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

const DynamicApp = dynamic(() => import('../App'), {
  ssr: false,
  loading: () => (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#0a0f18',
      color: '#d4af37',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: '48px',
          height: '48px',
          border: '3px solid rgba(212, 175, 55, 0.2)',
          borderTopColor: '#d4af37',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          margin: '0 auto 16px auto'
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <p style={{ fontSize: '18px', fontWeight: '700', letterSpacing: '0.02em', color: '#1E3A2F' }}>Istiqamat ul Aimma</p>
        <p style={{ fontSize: '12px', color: '#6C8276', marginTop: '4px' }}>Guided by the Four Imams, refined for a disciplined life</p>
      </div>
    </div>
  ),
});

export default function ClientApp() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return <DynamicApp />;
}
