import Link from 'next/link';

export default function NotFound() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center', padding: '24px' }}>
      <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-secondary)', marginTop: '8px', marginBottom: '20px' }}>The requested resource could not be found.</p>
      <Link href="/" style={{ padding: '10px 20px', borderRadius: '12px', background: 'var(--brand-primary, #10B981)', color: '#FFFFFF', textDecoration: 'none', fontWeight: 600 }}>
        Return Home
      </Link>
    </div>
  );
}
