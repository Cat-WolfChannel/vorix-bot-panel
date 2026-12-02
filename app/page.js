'use client';

import { useSession, signIn, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [status, router]);

  return (
    <div className="landing">
      <div className="landing-bg" aria-hidden="true" />

      <div className="container landing-inner">
        <div className="landing-card">
          <div className="landing-badge">Discord Control Panel</div>

          <h1 className="logo-title landing-title">VØRIX Bot Panel</h1>

          <p className="landing-lead">
            Steuere deinen Discord-Bot: Server auswählen, Kanäle und Rollen
            einstellen – alles an einem Ort.
          </p>

          <ul className="landing-features">
            <li>Tickets & Support</li>
            <li>Willkommen & Auto-Role</li>
            <li>Minecraft Status</li>
            <li>Ankündigungen</li>
          </ul>

          <div className="landing-actions">
            {status === 'loading' ? (
              <p className="muted">Laden...</p>
            ) : session ? (
              <div className="landing-btn-row">
                <button className="btn" onClick={() => router.push('/dashboard')}>
                  Zum Dashboard
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => signOut({ callbackUrl: '/' })}
                >
                  Abmelden
                </button>
              </div>
            ) : (
              <button className="btn" onClick={() => signIn('discord')}>
                Mit Discord anmelden
              </button>
            )}
          </div>
        </div>

        <p className="landing-foot muted">Nur für freigeschaltete Accounts</p>
      </div>
    </div>
  );
}
