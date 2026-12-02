'use client';

import { useSession, signIn, signOut } from 'next-auth/react';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

function doSignOut() {
  signOut({ callbackUrl: '/' });
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [guilds, setGuilds] = useState([]);
  const [botError, setBotError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [navOpen, setNavOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/');
      return;
    }
    if (status !== 'authenticated') return;

    setLoading(true);
    fetch('/api/guilds')
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Fehler');
        const list = Array.isArray(data) ? data : Array.isArray(data?.guilds) ? data.guilds : [];
        setGuilds(list);
        if (!Array.isArray(data) && data?.botError) setBotError(String(data.botError));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [status, router]);

  useEffect(() => {
    function onDocClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  if (status === 'unauthenticated') {
    return (
      <div className="container">
        <p className="muted">Weiterleitung...</p>
      </div>
    );
  }

  if (status === 'loading') {
    return (
      <div className="container">
        <p className="muted">Laden...</p>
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
              <button type="button" className="profile-dropdown-item danger" onClick={doSignOut}>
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
                    doSignOut();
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
        <h2 className="servers-heading">Meine Server</h2>
        <p className="muted servers-sub">
          Server mit Bot und Server, auf denen du ihn noch einladen kannst
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {botError && (
        <div className="alert alert-error">
          Bot-Liste: {botError}. Prüfe DISCORD_BOT_TOKEN in Vercel.
        </div>
      )}

      {loading ? (
        <p className="muted">Server werden geladen...</p>
      ) : guilds.length === 0 ? (
        <div className="card">
          <p className="muted">
            Keine Server gefunden.
          </p>
        </div>
      ) : (
        <>
          <div className="server-group">
            <div className="server-group-label">
              <span className="dot dot-online" /> Bot ist drauf ({withBot.length})
            </div>
            {withBot.length === 0 ? (
              <div className="card">
                <p className="muted" style={{ margin: 0 }}>
                  Der Bot ist auf keinem deiner Server. Lade ihn unten bei einem Server ein.
                </p>
              </div>
            ) : (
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
                      <span className="guild-badge badge-online">Bot online</span>
                    </div>
                    <span className="guild-arrow">→</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="server-group">
            <div className="server-group-label">
              <span className="dot dot-offline" /> Ohne Bot ({withoutBot.length})
            </div>
            {withoutBot.length === 0 ? (
              <div className="card">
                <p className="muted" style={{ margin: 0 }}>
                  Auf allen deinen Admin-Servern ist der Bot bereits.
                </p>
              </div>
            ) : (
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
                      <span className="guild-badge badge-invite">Bot fehlt</span>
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
            )}
          </div>
        </>
      )}
    </div>
  );
}
