'use client';

import { useSession, signIn, signOut } from 'next-auth/react';
import { useEffect, useState, useCallback, memo, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

function doSignOut() {
  signOut({ callbackUrl: '/' });
}

const emptyConfig = {
  serverDisplayName: '',
  teamName: '',
  enableWelcome: true,
  enableAutoRole: true,
  enableTickets: true,
  enableTicketAi: true,
  enableAnnounce: true,
  enableMcStatus: true,
  enableSupportVoice: true,
  enableModeration: true,
  enableAutomod: true,
  enableAntiRaid: true,
  enableMusic: true,
  musicVoiceChannelId: '',
  musicPlaylistText: '',
  teamRoleId: '',
  announceChannelId: '',
  announceRoleIds: [],
  ticketLogChannelId: '',
  modLogChannelId: '',
  supportVoiceChannelId: '',
  welcomeChannelId: '',
  autoRoleId: '',
  mcStatusChannelId: '',
  mcStatusIntervalMinutes: 5,
  mcStatusOnlyOnChange: true,
  mcHost: '',
  mcPort: '25565',
  mcPaper1Name: 'Paper 1',
  mcPaper1Host: '',
  mcPaper1Port: '25566',
  mcPaper2Name: 'Paper 2',
  mcPaper2Host: '',
  mcPaper2Port: '25567',
  mcPaper3Name: 'Paper 3',
  mcPaper3Host: '',
  mcPaper3Port: '25568',
  mcPaper4Name: 'Paper 4',
  mcPaper4Host: '',
  mcPaper4Port: '25569',
};

const INTERVAL_OPTIONS = [
  { value: 0, label: 'Kein Auto-Update (nur Knopf)' },
  { value: 1, label: 'Jede Minute' },
  { value: 2, label: 'Alle 2 Minuten' },
  { value: 5, label: 'Alle 5 Minuten' },
  { value: 10, label: 'Alle 10 Minuten' },
  { value: 15, label: 'Alle 15 Minuten' },
  { value: 30, label: 'Alle 30 Minuten' },
  { value: 60, label: 'Jede Stunde' },
];

const MAIN_SECTIONS = [
  { id: 'allgemein', label: 'Allgemein' },
  { id: 'welcome', label: 'Willkommen & Auto-Role' },
  { id: 'tickets', label: 'Tickets & Support' },
  { id: 'announce', label: 'Ankündigungen' },
  { id: 'mc', label: 'Minecraft Status' },
];

const MENU_ONLY_SECTIONS = [
  { id: 'moderation', label: 'Moderation & Automod' },
  { id: 'music', label: 'Musik' },
];

const SECTIONS = [...MAIN_SECTIONS, ...MENU_ONLY_SECTIONS];

const TextInput = memo(function TextInput({ label, value, onChange, placeholder, inputMode, fieldKey, hint, disabled }) {
  return (
    <div className={disabled ? 'field-disabled' : ''}>
      <label htmlFor={fieldKey}>{label}</label>
      {hint && <p className="muted" style={{ marginBottom: '0.35rem', fontSize: '0.85rem' }}>{hint}</p>}
      <input id={fieldKey} name={fieldKey} type="text" inputMode={inputMode || 'text'} autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} value={value ?? ''} placeholder={placeholder || ''} disabled={disabled} onChange={(e) => onChange(fieldKey, e.target.value)} />
    </div>
  );
});

const ChannelSelect = memo(function ChannelSelect({ label, value, onChange, channels, fieldKey, disabled }) {
  return (
    <div className={disabled ? 'field-disabled' : ''}>
      <label htmlFor={fieldKey}>{label}</label>
      <select id={fieldKey} name={fieldKey} value={value || ''} disabled={disabled} onChange={(e) => onChange(fieldKey, e.target.value)}>
        <option value="">— Nicht gesetzt —</option>
        {channels.map((c) => (
          <option key={c.id} value={c.id}>#{c.name}</option>
        ))}
      </select>
    </div>
  );
});

const RoleSelect = memo(function RoleSelect({ label, value, onChange, roles, fieldKey, disabled }) {
  return (
    <div className={disabled ? 'field-disabled' : ''}>
      <label htmlFor={fieldKey}>{label}</label>
      <select id={fieldKey} name={fieldKey} value={value || ''} disabled={disabled} onChange={(e) => onChange(fieldKey, e.target.value)}>
        <option value="">— Nicht gesetzt —</option>
        {roles.map((r) => (
          <option key={r.id} value={r.id}>@{r.name}</option>
        ))}
      </select>
    </div>
  );
});

function Toggle({ checked, onChange, label, id }) {
  return (
    <label className="toggle-row" htmlFor={id}>
      <span className="toggle-label">{label}</span>
      <div className="toggle-wrap">
        <input id={id} type="checkbox" className="toggle-input" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="toggle-slider" />
      </div>
    </label>
  );
}

export default function GuildSettings() {
  const { data: session, status } = useSession();
  const params = useParams();
  const router = useRouter();
  const guildId = params.guildId;

  const [textChannels, setTextChannels] = useState([]);
  const [voiceChannels, setVoiceChannels] = useState([]);
  const [roles, setRoles] = useState([]);
  const [guildName, setGuildName] = useState('');
  const [config, setConfig] = useState(emptyConfig);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [navOpen, setNavOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('allgemein');
  const profileRef = useRef(null);

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/');
  }, [status, router]);

  useEffect(() => {
    if (status !== 'authenticated' || !guildId) return;
    Promise.all([
      fetch(`/api/guilds/${guildId}/channels`).then((r) => r.json()),
      fetch(`/api/guilds/${guildId}/roles`).then((r) => r.json()),
      fetch(`/api/guilds/${guildId}/config`).then((r) => r.json()),
      fetch('/api/guilds').then((r) => r.json()).catch(() => []),
    ])
      .then(([ch, ro, cfg, guildsData]) => {
        if (ch.error) throw new Error(ch.error);
        if (ro.error) throw new Error(ro.error);
        if (cfg.error) throw new Error(cfg.error);
        setTextChannels(ch.text || []);
        setVoiceChannels(ch.voice || []);
        setRoles(ro || []);
        const guilds = Array.isArray(guildsData) ? guildsData : guildsData?.guilds || [];
        const g = Array.isArray(guilds) ? guilds.find((x) => x.id === guildId) : null;
        const name = g?.name || '';
        setGuildName(name);
        const intervalRaw = Number(cfg.mcStatusIntervalMinutes);
        const interval = Number.isFinite(intervalRaw) ? intervalRaw : 5;
        setConfig({
          ...emptyConfig,
          ...cfg,
          announceRoleIds: cfg.announceRoleIds || [],
          serverDisplayName: cfg.serverDisplayName || name || '',
          teamName: cfg.teamName || (name ? `${name} Team` : ''),
          enableWelcome: cfg.enableWelcome !== false,
          enableAutoRole: cfg.enableAutoRole !== false,
          enableTickets: cfg.enableTickets !== false,
          enableTicketAi: cfg.enableTicketAi !== false,
          enableAnnounce: cfg.enableAnnounce !== false,
          enableMcStatus: cfg.enableMcStatus !== false,
          enableSupportVoice: cfg.enableSupportVoice !== false,
          enableModeration: cfg.enableModeration !== false,
          enableAutomod: cfg.enableAutomod !== false,
          enableAntiRaid: cfg.enableAntiRaid !== false,
          enableMusic: cfg.enableMusic !== false,
          musicVoiceChannelId: cfg.musicVoiceChannelId || '',
          musicPlaylistText: Array.isArray(cfg.musicPlaylist) ? cfg.musicPlaylist.join('\n') : (cfg.musicPlaylistText || ''),
          modLogChannelId: cfg.modLogChannelId || '',
          mcStatusIntervalMinutes: interval,
          mcStatusOnlyOnChange: cfg.mcStatusOnlyOnChange !== false,
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [status, guildId]);

  useEffect(() => {
    function onDocClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    }
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  const setField = useCallback((key, value) => {
    setConfig((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'serverDisplayName') {
        const oldDefault = prev.serverDisplayName ? `${prev.serverDisplayName} Team` : '';
        if (!prev.teamName || prev.teamName === oldDefault) next.teamName = value ? `${value} Team` : '';
      }
      return next;
    });
  }, []);

  const setToggle = useCallback((key, value) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  }, []);

  const toggleAnnounceRole = useCallback((roleId) => {
    setConfig((prev) => {
      const current = prev.announceRoleIds || [];
      const next = current.includes(roleId) ? current.filter((id) => id !== roleId) : [...current, roleId];
      return { ...prev, announceRoleIds: next };
    });
  }, []);

  function openSection(id) {
    setActiveSection(id);
    setNavOpen(false);
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function save() {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) document.activeElement.blur();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const res = await fetch(`/api/guilds/${guildId}/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...config,
          enableMusic: true,
          musicPlaylist: (config.musicPlaylistText || '')
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 100),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Speichern fehlgeschlagen');
      setMessage('Gespeichert!');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  }

  if (status === 'unauthenticated') {
    return (<div className="container"><p className="muted">Weiterleitung...</p></div>);
  }
  if (status === 'loading' || loading) {
    return (<div className="container"><p className="muted">Laden...</p></div>);
  }

  const user = session?.user;
  const intervalValue = Number(config.mcStatusIntervalMinutes);
  const intervalKnown = INTERVAL_OPTIONS.some((o) => o.value === intervalValue);
  const sectionLabel = SECTIONS.find((s) => s.id === activeSection)?.label || 'Einstellungen';

  return (
    <div className="container">
      <header className="topbar">
        <button type="button" className="icon-btn" aria-label="Menü öffnen" onClick={() => { setNavOpen(true); setProfileOpen(false); }}>
          <span className="hamburger"><span /><span /><span /></span>
        </button>
        <div className="topbar-title">
          <div className="logo-title">{sectionLabel}</div>
          <p className="muted topbar-sub">{guildName || guildId}</p>
        </div>
        <div className="profile-menu" ref={profileRef}>
          <button type="button" className="avatar-btn" aria-label="Profilmenü" onClick={() => setProfileOpen((v) => !v)}>
            {user?.image ? (<img src={user.image} alt="" className="profile-avatar" />) : (
              <div className="profile-avatar profile-avatar-placeholder">{(user?.name || '?').charAt(0)}</div>
            )}
          </button>
          {profileOpen && (
            <div className="profile-dropdown">
              <div className="profile-dropdown-name">{user?.name || 'Discord'}</div>
              <button type="button" className="profile-dropdown-item danger" onClick={doSignOut}>Abmelden</button>
            </div>
          )}
        </div>
      </header>

      {navOpen && (
        <>
          <div className="nav-backdrop" onClick={() => setNavOpen(false)} />
          <aside className="nav-drawer">
            <div className="nav-drawer-head">
              <span className="logo-title">Funktionen</span>
              <button type="button" className="icon-btn" aria-label="Schließen" onClick={() => setNavOpen(false)}>✕</button>
            </div>
            <nav className="nav-sections">
              <div className="nav-section">
                <div className="nav-section-title">Server</div>
                <Link href="/dashboard" className="nav-item" onClick={() => setNavOpen(false)}>← Zurück zu Servern</Link>
              </div>
              <div className="nav-section">
                <div className="nav-section-title">Einstellungen</div>
                {MAIN_SECTIONS.map((item) => (
                  <button key={item.id} type="button" className={`nav-item${activeSection === item.id ? ' active' : ''}`} onClick={() => openSection(item.id)}>{item.label}</button>
                ))}
              </div>
              <div className="nav-section">
                <div className="nav-section-title">Erweitert</div>
                {MENU_ONLY_SECTIONS.map((item) => (
                  <button key={item.id} type="button" className={`nav-item${activeSection === item.id ? ' active' : ''}`} onClick={() => openSection(item.id)}>{item.label}</button>
                ))}
              </div>
              <div className="nav-section">
                <div className="nav-section-title">Konto</div>
                <button type="button" className="nav-item" onClick={() => { setNavOpen(false); doSignOut(); }}>Abmelden</button>
              </div>
            </nav>
          </aside>
        </>
      )}

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {activeSection === 'allgemein' && (
        <div className="card">
          <div className="card-head"><h3>Allgemein</h3></div>
          <p className="muted" style={{ marginBottom: '1rem' }}>Namen für Willkommen, Tickets und KI-Texte.</p>
          <div className="field-grid">
            <TextInput label="Server-Anzeigename" fieldKey="serverDisplayName" value={config.serverDisplayName} onChange={setField} placeholder={guildName || 'VØRIX SMP'} hint="Standard = Discord-Servername" />
            <TextInput label="Team-Name" fieldKey="teamName" value={config.teamName} onChange={setField} placeholder={config.serverDisplayName ? `${config.serverDisplayName} Team` : 'Servername Team'} hint="Standard = Anzeigename + Team" />
          </div>
          <RoleSelect label="Team-Rolle (für Mentions & Rechte)" fieldKey="teamRoleId" value={config.teamRoleId} onChange={setField} roles={roles} />
        </div>
      )}

      {activeSection === 'welcome' && (
        <div className={`card ${!config.enableWelcome && !config.enableAutoRole ? 'card-off' : ''}`}>
          <div className="card-head"><h3>Willkommen & Auto-Role</h3></div>
          <Toggle id="enableWelcome" label="Willkommensnachricht" checked={config.enableWelcome} onChange={(v) => setToggle('enableWelcome', v)} />
          <div className={config.enableWelcome ? '' : 'fields-off'}>
            <ChannelSelect label="Willkommens-Kanal" fieldKey="welcomeChannelId" value={config.welcomeChannelId} onChange={setField} channels={textChannels} disabled={!config.enableWelcome} />
          </div>
          <Toggle id="enableAutoRole" label="Auto-Role beim Joinen" checked={config.enableAutoRole} onChange={(v) => setToggle('enableAutoRole', v)} />
          <div className={config.enableAutoRole ? '' : 'fields-off'}>
            <RoleSelect label="Auto-Role" fieldKey="autoRoleId" value={config.autoRoleId} onChange={setField} roles={roles} disabled={!config.enableAutoRole} />
          </div>
        </div>
      )}

      {activeSection === 'tickets' && (
        <div className={`card ${!config.enableTickets && !config.enableSupportVoice ? 'card-off' : ''}`}>
          <div className="card-head"><h3>Tickets & Support</h3></div>
          <Toggle id="enableTickets" label="Ticket-System" checked={config.enableTickets} onChange={(v) => setToggle('enableTickets', v)} />
          <div className={config.enableTickets ? '' : 'fields-off'}>
            <ChannelSelect label="Ticket-Log Kanal" fieldKey="ticketLogChannelId" value={config.ticketLogChannelId} onChange={setField} channels={textChannels} disabled={!config.enableTickets} />
            <Toggle id="enableTicketAi" label="KI-Hilfe in Tickets" checked={config.enableTicketAi} onChange={(v) => setToggle('enableTicketAi', v)} />
            <p className="muted" style={{ marginBottom: '1rem', fontSize: '0.85rem' }}>
              An = Bot kann mit KI antworten (Gemini). Aus = nur Team, keine KI-Antworten.
            </p>
          </div>
          <Toggle id="enableSupportVoice" label="Support-Sprachkanal Logging" checked={config.enableSupportVoice} onChange={(v) => setToggle('enableSupportVoice', v)} />
          <div className={config.enableSupportVoice ? '' : 'fields-off'}>
            <ChannelSelect label="Support-Sprachkanal" fieldKey="supportVoiceChannelId" value={config.supportVoiceChannelId} onChange={setField} channels={voiceChannels} disabled={!config.enableSupportVoice} />
          </div>
        </div>
      )}

      {activeSection === 'moderation' && (
        <div className={`card ${!config.enableModeration ? 'card-off' : ''}`}>
          <div className="card-head"><h3>Moderation, Automod & Anti-Raid</h3></div>
          <Toggle id="enableModeration" label="Moderation-Befehle" checked={config.enableModeration} onChange={(v) => setToggle('enableModeration', v)} />
          <div className={config.enableModeration ? '' : 'fields-off'}>
            <ChannelSelect label="Mod-Log Kanal" fieldKey="modLogChannelId" value={config.modLogChannelId} onChange={setField} channels={textChannels} disabled={!config.enableModeration} />
            <Toggle id="enableAutomod" label="Automod (Spam & Invite-Links)" checked={config.enableAutomod} onChange={(v) => setToggle('enableAutomod', v)} />
            <Toggle id="enableAntiRaid" label="Anti-Raid (Massenjoin-Schutz)" checked={config.enableAntiRaid} onChange={(v) => setToggle('enableAntiRaid', v)} />
          </div>
        </div>
      )}

      {activeSection === 'announce' && (
        <div className={`card ${!config.enableAnnounce ? 'card-off' : ''}`}>
          <div className="card-head"><h3>Ankündigungen</h3></div>
          <Toggle id="enableAnnounce" label="Ankündigungen (!announce)" checked={config.enableAnnounce} onChange={(v) => setToggle('enableAnnounce', v)} />
          <div className={config.enableAnnounce ? '' : 'fields-off'}>
            <ChannelSelect label="Ankündigungs-Kanal" fieldKey="announceChannelId" value={config.announceChannelId} onChange={setField} channels={textChannels} disabled={!config.enableAnnounce} />
            <label>Ankündigungs-Rollen</label>
            <div className={`checkbox-list ${!config.enableAnnounce ? 'fields-off' : ''}`}>
              {roles.map((r) => (
                <label key={r.id} className="checkbox-item">
                  <input type="checkbox" checked={(config.announceRoleIds || []).includes(r.id)} disabled={!config.enableAnnounce} onChange={() => toggleAnnounceRole(r.id)} />
                  <span>@{r.name}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeSection === 'mc' && (
        <div className={`card ${!config.enableMcStatus ? 'card-off' : ''}`}>
          <div className="card-head"><h3>Minecraft Status</h3></div>
          <Toggle id="enableMcStatus" label="Minecraft Status-Updates" checked={config.enableMcStatus} onChange={(v) => setToggle('enableMcStatus', v)} />
          <div className={config.enableMcStatus ? '' : 'fields-off'}>
            <ChannelSelect label="Status-Kanal" fieldKey="mcStatusChannelId" value={config.mcStatusChannelId} onChange={setField} channels={textChannels} disabled={!config.enableMcStatus} />
            <div className={!config.enableMcStatus ? 'field-disabled' : ''}>
              <label htmlFor="mcStatusIntervalMinutes">Auto-Update Intervall</label>
              <select id="mcStatusIntervalMinutes" value={intervalKnown ? String(intervalValue) : String(intervalValue || 5)} disabled={!config.enableMcStatus} onChange={(e) => setField('mcStatusIntervalMinutes', Number(e.target.value))}>
                {INTERVAL_OPTIONS.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
              </select>
            </div>
            <Toggle id="mcStatusOnlyOnChange" label="Nur senden wenn sich etwas ändert" checked={config.mcStatusOnlyOnChange} onChange={(v) => setToggle('mcStatusOnlyOnChange', v)} />
          </div>
        </div>
      )}

      {activeSection === 'music' && (
        <div className="card">
          <div className="card-head"><h3>Musik</h3></div>
          <p className="muted" style={{ marginBottom: '1rem' }}>
            24/7-Kanal und Playlist. Playlist läuft in Endlosschleife, aber nur wenn jemand im Sprachkanal ist.
            Mit !play hat der Wunsch-Song Vorrang; danach geht die Playlist weiter.
          </p>
          <ChannelSelect
            label="24/7 Musik-Sprachkanal"
            fieldKey="musicVoiceChannelId"
            value={config.musicVoiceChannelId}
            onChange={setField}
            channels={voiceChannels}
          />
          <div style={{ marginTop: '1rem' }}>
            <label htmlFor="musicPlaylistText">Playlist (ein Eintrag pro Zeile)</label>
            <p className="muted" style={{ marginBottom: '0.35rem', fontSize: '0.85rem' }}>
              SoundCloud-Links oder Suchbegriffe. Max. 100 Zeilen.
            </p>
            <textarea
              id="musicPlaylistText"
              name="musicPlaylistText"
              rows={10}
              value={config.musicPlaylistText || ''}
              onChange={(e) => setField('musicPlaylistText', e.target.value)}
              placeholder={'lofi hip hop\nhttps://soundcloud.com/...\nThriller Michael Jackson'}
              style={{
                width: '100%',
                appearance: 'none',
                border: '1px solid rgba(155, 48, 255, 0.25)',
                background: 'rgba(10, 6, 20, 0.65)',
                color: 'inherit',
                borderRadius: 12,
                padding: '0.7rem 0.8rem',
                fontSize: '0.95rem',
                fontFamily: 'inherit',
                resize: 'vertical',
                outline: 'none',
              }}
            />
          </div>
        </div>
      )}

      <div className="sticky-save">
        <button type="button" className="btn" onClick={save} disabled={saving}>{saving ? 'Speichert...' : 'Einstellungen speichern'}</button>
      </div>
    </div>
  );
}
