'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const BADGE_LIGHT =
  'https://badge.uptimerobot.com/psp/3fb68d034598af5844f26b41961a945a.svg?style=logo&theme=light';
const BADGE_DARK =
  'https://badge.uptimerobot.com/psp/3fb68d034598af5844f26b41961a945a.svg?style=logo&theme=dark';
const BADGE_IFRAME =
  'https://badge.uptimerobot.com/psp/3fb68d034598af5844f26b41961a945a?style=logo';

function StatusDot({ up, down, loading }) {
  const color = loading ? '#a78bfa' : down ? '#f2555a' : up ? '#3dd68c' : '#fbbf24';
  return (
    <span
      style={{
        width: 10,
        height: 10,
        borderRadius: 999,
        background: color,
        boxShadow: `0 0 12px ${color}`,
        display: 'inline-block',
        flexShrink: 0,
      }}
    />
  );
}

export default function StatusPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/status', { cache: 'no-store' });
      const json = await res.json();
      setData(json);
      if (json.error) setError(json.error);
    } catch (e) {
      setError(e.message || 'Status konnte nicht geladen werden');
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, []);

  const monitors = data?.monitors || [];
  const overallOk = data?.allUp;

  return (
    <div className="container" style={{ maxWidth: 720, paddingTop: '2rem' }}>
      <div style={{ marginBottom: '1rem' }}>
        <Link href="/" className="muted" style={{ fontSize: '0.9rem' }}>
          ← Zurück zum Panel
        </Link>
      </div>

      <div className="card">
        <div className="card-head" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <div className="logo-title" style={{ fontSize: '1.45rem' }}>
              VØRIX Status
            </div>
            <p className="muted" style={{ margin: '0.3rem 0 0', fontSize: '0.88rem' }}>
              Live-Status – Anzeige auf dieser Seite
            </p>
          </div>
          <button
            type="button"
            className="btn"
            onClick={load}
            disabled={loading}
            style={{ padding: '0.5rem 1rem' }}
          >
            {loading ? 'Lädt…' : 'Aktualisieren'}
          </button>
        </div>

        {/* UptimeRobot Badge – bleibt hier, kein Zwangs-Redirect */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1.35rem',
            padding: '1.25rem 1rem',
            borderRadius: 14,
            border: '1px solid rgba(155, 48, 255, 0.25)',
            background: 'rgba(10, 6, 20, 0.5)',
          }}
        >
          <picture>
            <source media="(prefers-color-scheme: dark)" srcSet={BADGE_DARK} />
            <img
              src={BADGE_LIGHT}
              alt="VorixSystems Status"
              width={181}
              height={20}
              style={{ display: 'block', maxWidth: '100%', height: 'auto' }}
            />
          </picture>
          {/* Fallback iframe falls SVG blockiert */}
          <iframe
            src={BADGE_IFRAME}
            title="VorixSystems"
            width={181}
            height={20}
            style={{ border: 0, colorScheme: 'light dark', maxWidth: '100%' }}
          />
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
            {error}
            {error.includes('UPTIMEROBOT_API_KEY') && (
              <span>
                {' '}
                Optional: API-Key in Vercel setzen für die Monitor-Liste unten.
              </span>
            )}
          </div>
        )}

        {monitors.length > 0 && (
          <>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '1rem',
                padding: '0.85rem 1rem',
                borderRadius: 14,
                background: overallOk
                  ? 'rgba(61, 214, 140, 0.1)'
                  : 'rgba(242, 85, 90, 0.1)',
                border: `1px solid ${
                  overallOk ? 'rgba(61,214,140,0.35)' : 'rgba(242,85,90,0.35)'
                }`,
              }}
            >
              <StatusDot up={!!overallOk} down={!overallOk} loading={false} />
              <div>
                <div style={{ fontWeight: 650 }}>
                  {overallOk ? 'Alle Monitore online' : 'Störungen erkannt'}
                </div>
                {data?.timestamp && (
                  <div className="muted" style={{ fontSize: '0.8rem', marginTop: 2 }}>
                    Stand: {new Date(data.timestamp).toLocaleString('de-DE')}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {monitors.map((m) => (
                <div
                  key={m.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.8rem 1rem',
                    borderRadius: 14,
                    border: '1px solid rgba(155, 48, 255, 0.2)',
                    background: 'rgba(10, 6, 20, 0.45)',
                  }}
                >
                  <StatusDot up={m.up} down={m.down} loading={false} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600 }}>{m.name}</div>
                    {m.uptimeRatio != null && (
                      <div className="muted" style={{ fontSize: '0.8rem', marginTop: 2 }}>
                        Uptime: {Number(m.uptimeRatio).toFixed(3)}%
                      </div>
                    )}
                  </div>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      color: m.down ? '#f2555a' : m.up ? '#3dd68c' : '#fbbf24',
                    }}
                  >
                    {m.statusLabel}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        <p className="muted" style={{ marginTop: '1.15rem', marginBottom: 0, fontSize: '0.78rem' }}>
          Badge von UptimeRobot – eingebettet auf dieser Seite, ohne automatische Weiterleitung.
        </p>
      </div>
    </div>
  );
}
