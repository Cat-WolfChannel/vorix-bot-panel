'use client';

import { useSession, signIn, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';

const BADGE_LIGHT =
  'https://badge.uptimerobot.com/psp/3fb68d034598af5844f26b41961a945a.svg?style=logo&theme=light';
const BADGE_DARK =
  'https://badge.uptimerobot.com/psp/3fb68d034598af5844f26b41961a945a.svg?style=logo&theme=dark';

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

          <div
            style={{
              marginTop: '1.5rem',
              paddingTop: '1.15rem',
              borderTop: '1px solid rgba(155, 48, 255, 0.2)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.65rem',
            }}
          >
            <Link href="/status" className="muted" style={{ fontSize: '0.85rem' }}>
              Systemstatus
            </Link>
            <picture>
              <source media="(prefers-color-scheme: dark)" srcSet={BADGE_DARK} />
              <img
                src={BADGE_LIGHT}
                alt="VorixSystems Status"
                width={181}
                height={20}
                style={{ display: 'block' }}
              />
            </picture>
          </div>
        </div>

        <p className="landing-foot muted">Nur für freigeschaltete Accounts</p>
      </div>
    </div>
  );
}
