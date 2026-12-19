'use client';

import Link from 'next/link';

const UPTIME_URL = 'https://stats.uptimerobot.com/1wOkvKlhyA';

export default function StatusPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: '#0b0614',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          padding: '0.85rem 1.15rem',
          borderBottom: '1px solid rgba(155, 48, 255, 0.25)',
          background: 'rgba(18, 10, 32, 0.92)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
          <Link href="/" className="muted" style={{ fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
            ← Panel
          </Link>
          <div className="logo-title" style={{ fontSize: '1.15rem' }}>
            VØRIX Status
          </div>
        </div>
        <a
          href={UPTIME_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn"
          style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', textDecoration: 'none' }}
        >
          Vollbild öffnen
        </a>
      </div>

      <iframe
        title="VØRIX Uptime Status"
        src={UPTIME_URL}
        style={{
          flex: 1,
          width: '100%',
          border: 'none',
          minHeight: 'calc(100vh - 64px)',
          background: '#0b0614',
        }}
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
