'use client';

import { useSession, signIn, signOut } from 'next-auth/react';
import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';

export default function Dashboard() {
  const { data: session, status } = useSession();
  const [guilds, setGuilds] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [navOpen, setNavOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    if (status === 'unauthenticated') return;
    if (status !== 'authenticated') return;

    fetch('/api/guilds')
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Fehler');
        setGuilds(data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [status]);

  useEffect(() => {
    function onDocClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  if (status === 'loading') {
    return (
      <div className="container">
        <p className="muted">Laden...</p>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="container">
        <div className="hero">
          <p className="muted">Bitte zuerst anmelden.</p>
          <button className="btn" onClick={() => signIn('discord')}>
            Mit Discord anmelden
          </button>
        </div>
      </div>
    );
  }

  const user = session?.user;
  const withBot = guilds.filter((g) => g.botPresent);
  const withoutBot = guilds.filter((g) => !g.botPresent);

  return (
    <div className="container">
      <header className="topbar">
        <button
          type="button"
          className="icon-btn"
          aria-label="Menü öffnen"
          onClick={() => {
            setNavOpen(true);
            setProfileOpen(false);
          }}
        >
          <span className="hamburger">
            <span />
            <span />
            <span />
          </span>
        </button>

        <div className="topbar-title">
          <div className="logo-title">VØRIX Panel</div>
        </div>

        <div className="profile-menu" ref={profileRef}>
          <button
            type="button"
            className="avatar-btn"
            aria-label="Profilmenü"
            onClick={() => setProfileOpen((v) => !v)}
          >
            {user?.image ? (
              <img src={user.image} alt="" className="profile-avatar" />
            ) : (
              <div className="profile-avatar profile-avatar-placeholder">
                {(user?.name || '?').charAt(0)}
              </div>
            )}
          </button>
          {profileOpen && (
            <div className="profile-dropdown">
              <div className="profile-dropdown-name">{user?.name || 'Discord'}</div>
              <button type="button" className="profile-dropdown-item danger" onClick={() => signOut()}>
                Abmelden
              </button>
            </div>
          )}
        </div>
      </header>

      {navOpen && (
        <>
          <div className="nav-backdrop" onClick={() => setNavOpen(false)} />
          <aside className="nav-drawer">
            <div className="nav-drawer-head">
              <span className="logo-title">Menü</span>
              <button type="button" className="icon-btn" aria-label="Schließen" onClick={() => setNavOpen(false)}>
                ✕
              </button>
            </div>
            <nav className="nav-sections">
              <div className="nav-section">
                <div className="nav-section-title">Übersicht</div>
                <button
                  type="button"
                  className="nav-item active"
                  onClick={() => setNavOpen(false)}
                >
                  Server-Liste
                </button>
              </div>
              <div className="nav-section">
                <div className="nav-section-title">Konto</div>
                <button
                  type="button"
                  className="nav-item"
                  onClick={() => {
                    setNavOpen(false);
                    signOut();
                  }}
                >
                  Abmelden
                </button>
              </div>
            </nav>
          </aside>
        </>
      )}

      <div className="servers-hero">
        <h2 className="servers-heading">Deine Server</h2>
        <p className="muted servers-sub">
          Nur Server, auf denen du <strong>Administrator</strong> bist
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="muted">Server werden geladen...</p>
      ) : guilds.length === 0 ? (
        <div className="card">
          <p className="muted">
            Keine Server gefunden, auf denen du Administrator bist.
          </p>
        </div>
      ) : (
        <>
          {withBot.length > 0 && (
            <div className="server-group">
              <div className="server-group-label">
                <span className="dot dot-online" /> Bot ist online
              </div>
              <div className="guild-grid">
                {withBot.map((g) => (
                  <Link key={g.id} href={`/dashboard/${g.id}`} className="guild-card guild-card-online">
                    <div className="guild-card-glow" />
                    {g.icon ? (
                      <img src={g.icon} alt="" className="guild-icon" />
                    ) : (
                      <div className="guild-icon-placeholder">
                        {g.name?.charAt(0) || '?'}
                      </div>
                    )}
                    <div className="guild-meta">
                      <span className="guild-name">{g.name}</span>
                      <span className="guild-badge badge-online">Bereit</span>
                    </div>
                    <span className="guild-arrow">→</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {withoutBot.length > 0 && (
            <div className="server-group">
              <div className="server-group-label">
                <span className="dot dot-offline" /> Bot fehlt – einladen
              </div>
              <div className="guild-grid">
                {withoutBot.map((g) => (
                  <div key={g.id} className="guild-card guild-card-offline">
                    {g.icon ? (
                      <img src={g.icon} alt="" className="guild-icon guild-icon-dim" />
                    ) : (
                      <div className="guild-icon-placeholder guild-icon-dim">
                        {g.name?.charAt(0) || '?'}
                      </div>
                    )}
                    <div className="guild-meta">
                      <span className="guild-name">{g.name}</span>
                      <span className="guild-badge badge-invite">Du musst ihn einladen</span>
                    </div>
                    {g.inviteUrl ? (
                      <a
                        className="btn btn-sm btn-invite"
                        href={g.inviteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Einladen
                      </a>
                    ) : (
                      <span className="muted" style={{ fontSize: '0.8rem' }}>Kein Link</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
