'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

function StatusDot({ ok, loading }) {
  const color = loading ? '#a78bfa' : ok ? '#3dd68c' : '#f2555a';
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
    } catch (e) {
      setError(e.message || 'Status konnte nicht geladen werden');
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  const checks = data?.checks || {};
  const rows = [
    { key: 'panel', title: 'Panel (Vercel)' },
    { key: 'database', title: 'Datenbank (MongoDB)' },
    { key: 'discord', title: 'Discord Bot Token' },
  ];

  return (
    <div className="container" style={{ maxWidth: 640, paddingTop: '2.5rem' }}>
      <div style={{ marginBottom: '1.25rem' }}>
        <Link href="/" className="muted" style={{ fontSize: '0.9rem' }}>
          ← Zurück
        </Link>
      </div>

      <div className="card">
        <div className="card-head" style={{ flexWrap: 'wrap' }}>
          <div>
            <div className="logo-title" style={{ fontSize: '1.5rem' }}>
              VØRIX Status
            </div>
            <p className="muted" style={{ margin: '0.35rem 0 0', fontSize: '0.9rem' }}>
              Systemzustand des Panels
            </p>
          </div>
          <button type="button" className="btn" onClick={load} disabled={loading} style={{ padding: '0.55rem 1rem' }}>
            {loading ? 'Prüft…' : 'Aktualisieren'}
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1.25rem',
            padding: '0.85rem 1rem',
            borderRadius: 14,
            background: data?.ok
              ? 'rgba(61, 214, 140, 0.1)'
              : loading
                ? 'rgba(155, 48, 255, 0.1)'
                : 'rgba(242, 85, 90, 0.1)',
            border: `1px solid ${data?.ok ? 'rgba(61,214,140,0.35)' : loading ? 'rgba(155,48,255,0.3)' : 'rgba(242,85,90,0.35)'}`,
          }}
        >
          <StatusDot ok={!!data?.ok} loading={loading && !data} />
          <div>
            <div style={{ fontWeight: 650 }}>
              {loading && !data
                ? 'Wird geprüft…'
                : data?.ok
                  ? 'Alle Systeme online'
                  : 'Eingeschränkt / Fehler'}
            </div>
            {data?.timestamp && (
              <div className="muted" style={{ fontSize: '0.8rem', marginTop: 2 }}>
                Stand: {new Date(data.timestamp).toLocaleString('de-DE')} · {data.latencyMs} ms
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {rows.map(({ key, title }) => {
            const c = checks[key];
            const ok = c?.ok;
            return (
              <div
                key={key}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  padding: '0.85rem 1rem',
                  borderRadius: 14,
                  border: '1px solid rgba(155, 48, 255, 0.2)',
                  background: 'rgba(10, 6, 20, 0.45)',
                }}
              >
                <StatusDot ok={!!ok} loading={loading && !c} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600 }}>{title}</div>
                  <div className="muted" style={{ fontSize: '0.85rem', marginTop: 2 }}>
                    {loading && !c
                      ? 'Prüfe…'
                      : c?.detail || (ok ? 'OK' : 'Nicht erreichbar')}
                  </div>
                </div>
                <span
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 650,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    color: loading && !c ? '#a78bfa' : ok ? '#3dd68c' : '#f2555a',
                  }}
                >
                  {loading && !c ? '…' : ok ? 'Online' : 'Offline'}
                </span>
              </div>
            );
          })}
        </div>

        <p className="muted" style={{ marginTop: '1.25rem', fontSize: '0.8rem', marginBottom: 0 }}>
          Hinweis: Der Discord-<strong>Bot-Prozess</strong> (Quaxly) läuft getrennt. Hier wird nur Panel, Datenbank und Bot-Token geprüft.
        </p>
      </div>
    </div>
  );
}
