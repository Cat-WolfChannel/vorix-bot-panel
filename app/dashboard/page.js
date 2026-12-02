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

      <h2 style={{ marginBottom: '1.15rem', fontSize: '1.1rem', opacity: 0.95 }}>
        Deine Server
      </h2>
      <p className="muted" style={{ marginTop: '-0.65rem', marginBottom: '1.15rem' }}>
        Bot ist online · Server auswählen zum Einstellen
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="muted">Server werden geladen...</p>
      ) : guilds.length === 0 ? (
        <div className="card">
          <p className="muted">
            Der Bot ist auf keinem Server, oder der Bot-Token fehlt in den
            Environment Variables.
          </p>
        </div>
      ) : (
        <div className="guild-grid">
          {guilds.map((g) => (
            <Link key={g.id} href={`/dashboard/${g.id}`} className="guild-card">
              {g.icon ? (
                <img src={g.icon} alt="" className="guild-icon" />
              ) : (
                <div className="guild-icon-placeholder">
                  {g.name?.charAt(0) || '?'}
                </div>
              )}
              <span>{g.name}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
