'use client';

import { useSession, signIn, signOut } from 'next-auth/react';
import { useEffect, useState, useCallback, memo } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

const emptyConfig = {
  serverDisplayName: '',
  teamName: '',
  enableWelcome: true,
  enableAutoRole: true,
  enableTickets: true,
  enableAnnounce: true,
  enableMcStatus: true,
  enableSupportVoice: true,
  teamRoleId: '',
  announceChannelId: '',
  announceRoleIds: [],
  ticketLogChannelId: '',
  supportVoiceChannelId: '',
  welcomeChannelId: '',
  autoRoleId: '',
  mcStatusChannelId: '',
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

const TextInput = memo(function TextInput({ label, value, onChange, placeholder, inputMode, fieldKey, hint, disabled }) {
  return (
    <div className={disabled ? 'field-disabled' : ''}>
      <label htmlFor={fieldKey}>{label}</label>
      {hint && <p className="muted" style={{ marginBottom: '0.35rem', fontSize: '0.85rem' }}>{hint}</p>}
      <input
        id={fieldKey}
        name={fieldKey}
        type="text"
        inputMode={inputMode || 'text'}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        value={value ?? ''}
        placeholder={placeholder || ''}
        disabled={disabled}
        onChange={(e) => onChange(fieldKey, e.target.value)}
      />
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
        <input
          id={id}
          type="checkbox"
          className="toggle-input"
          checked={!!checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="toggle-slider" />
      </div>
    </label>
  );
}

export default function GuildSettings() {
  const { data: session, status } = useSession();
  const params = useParams();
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

  useEffect(() => {
    if (status !== 'authenticated' || !guildId) return;

    Promise.all([
      fetch(`/api/guilds/${guildId}/channels`).then((r) => r.json()),
      fetch(`/api/guilds/${guildId}/roles`).then((r) => r.json()),
      fetch(`/api/guilds/${guildId}/config`).then((r) => r.json()),
      fetch('/api/guilds').then((r) => r.json()).catch(() => []),
    ])
      .then(([ch, ro, cfg, guilds]) => {
        if (ch.error) throw new Error(ch.error);
        if (ro.error) throw new Error(ro.error);
        if (cfg.error) throw new Error(cfg.error);
        setTextChannels(ch.text || []);
        setVoiceChannels(ch.voice || []);
        setRoles(ro || []);
        const g = Array.isArray(guilds) ? guilds.find((x) => x.id === guildId) : null;
        const name = g?.name || '';
        setGuildName(name);
        setConfig({
          ...emptyConfig,
          ...cfg,
          announceRoleIds: cfg.announceRoleIds || [],
          serverDisplayName: cfg.serverDisplayName || name || '',
          teamName: cfg.teamName || (name ? `${name} Team` : ''),
          enableWelcome: cfg.enableWelcome !== false,
          enableAutoRole: cfg.enableAutoRole !== false,
          enableTickets: cfg.enableTickets !== false,
          enableAnnounce: cfg.enableAnnounce !== false,
          enableMcStatus: cfg.enableMcStatus !== false,
          enableSupportVoice: cfg.enableSupportVoice !== false,
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [status, guildId]);

  const setField = useCallback((key, value) => {
    setConfig((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'serverDisplayName') {
        const oldDefault = prev.serverDisplayName ? `${prev.serverDisplayName} Team` : '';
        if (!prev.teamName || prev.teamName === oldDefault) {
          next.teamName = value ? `${value} Team` : '';
        }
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
      const next = current.includes(roleId)
        ? current.filter((id) => id !== roleId)
        : [...current, roleId];
      return { ...prev, announceRoleIds: next };
    });
  }, []);

  async function save() {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const res = await fetch(`/api/guilds/${guildId}/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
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

  if (status === 'loading' || loading) {
    return (
      <div className="container">
        <p className="muted">Laden...</p>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="container">
        <button className="btn" onClick={() => signIn('discord')}>
          Mit Discord anmelden
        </button>
      </div>
    );
  }

  const user = session?.user;

  return (
    <div className="container">
      {/* Header mit Discord-Profilbild */}
      <div className="header profile-header">
        <div className="profile-left">
          <Link href="/dashboard" className="muted back-link">
            ← Zurück
          </Link>
          <div className="profile-row">
            {user?.image ? (
              <img src={user.image} alt="" className="profile-avatar" />
            ) : (
              <div className="profile-avatar profile-avatar-placeholder">
                {(user?.name || '?').charAt(0)}
              </div>
            )}
            <div>
              <div className="logo-title">Server einstellen</div>
              <p className="muted" style={{ marginTop: '0.15rem' }}>
                {user?.name || 'Discord'} · {guildName || guildId}
              </p>
            </div>
          </div>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => signOut()}>
          Abmelden
        </button>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Kategorie: Allgemein / Namen */}
      <div className="card">
        <div className="card-head">
          <h3>Allgemein</h3>
        </div>
        <p className="muted" style={{ marginBottom: '1rem' }}>
          Namen für Willkommen, Tickets und KI-Texte.
        </p>
        <div className="field-grid">
          <TextInput
            label="Server-Anzeigename"
            fieldKey="serverDisplayName"
            value={config.serverDisplayName}
            onChange={setField}
            placeholder={guildName || 'VØRIX SMP'}
            hint="Standard = Discord-Servername"
          />
          <TextInput
            label="Team-Name"
            fieldKey="teamName"
            value={config.teamName}
            onChange={setField}
            placeholder={config.serverDisplayName ? `${config.serverDisplayName} Team` : 'Servername Team'}
            hint="Standard = Anzeigename + „ Team“"
          />
        </div>
        <RoleSelect
          label="Team-Rolle (für Mentions & Rechte)"
          fieldKey="teamRoleId"
          value={config.teamRoleId}
          onChange={setField}
          roles={roles}
        />
      </div>

      {/* Kategorie: Willkommen & Auto-Role */}
      <div className={`card ${!config.enableWelcome && !config.enableAutoRole ? 'card-off' : ''}`}>
        <div className="card-head">
          <h3>Willkommen & Auto-Role</h3>
        </div>
        <Toggle
          id="enableWelcome"
          label="Willkommensnachricht"
          checked={config.enableWelcome}
          onChange={(v) => setToggle('enableWelcome', v)}
        />
        <div className={config.enableWelcome ? '' : 'fields-off'}>
          <ChannelSelect
            label="Willkommens-Kanal"
            fieldKey="welcomeChannelId"
            value={config.welcomeChannelId}
            onChange={setField}
            channels={textChannels}
            disabled={!config.enableWelcome}
          />
        </div>
        <Toggle
          id="enableAutoRole"
          label="Auto-Role beim Joinen"
          checked={config.enableAutoRole}
          onChange={(v) => setToggle('enableAutoRole', v)}
        />
        <div className={config.enableAutoRole ? '' : 'fields-off'}>
          <RoleSelect
            label="Auto-Role"
            fieldKey="autoRoleId"
            value={config.autoRoleId}
            onChange={setField}
            roles={roles}
            disabled={!config.enableAutoRole}
          />
        </div>
      </div>

      {/* Kategorie: Tickets & Support */}
      <div className={`card ${!config.enableTickets && !config.enableSupportVoice ? 'card-off' : ''}`}>
        <div className="card-head">
          <h3>Tickets & Support</h3>
        </div>
        <Toggle
          id="enableTickets"
          label="Ticket-System"
          checked={config.enableTickets}
          onChange={(v) => setToggle('enableTickets', v)}
        />
        <div className={config.enableTickets ? '' : 'fields-off'}>
          <ChannelSelect
            label="Ticket-Log Kanal"
            fieldKey="ticketLogChannelId"
            value={config.ticketLogChannelId}
            onChange={setField}
            channels={textChannels}
            disabled={!config.enableTickets}
          />
        </div>
        <Toggle
          id="enableSupportVoice"
          label="Support-Sprachkanal Logging"
          checked={config.enableSupportVoice}
          onChange={(v) => setToggle('enableSupportVoice', v)}
        />
        <div className={config.enableSupportVoice ? '' : 'fields-off'}>
          <ChannelSelect
            label="Support-Sprachkanal"
            fieldKey="supportVoiceChannelId"
            value={config.supportVoiceChannelId}
            onChange={setField}
            channels={voiceChannels}
            disabled={!config.enableSupportVoice}
          />
        </div>
      </div>

      {/* Kategorie: Ankündigungen */}
      <div className={`card ${!config.enableAnnounce ? 'card-off' : ''}`}>
        <div className="card-head">
          <h3>Ankündigungen</h3>
        </div>
        <Toggle
          id="enableAnnounce"
          label="Ankündigungen (!announce)"
          checked={config.enableAnnounce}
          onChange={(v) => setToggle('enableAnnounce', v)}
        />
        <div className={config.enableAnnounce ? '' : 'fields-off'}>
          <ChannelSelect
            label="Ankündigungs-Kanal"
            fieldKey="announceChannelId"
            value={config.announceChannelId}
            onChange={setField}
            channels={textChannels}
            disabled={!config.enableAnnounce}
          />
          <label>Ankündigungs-Rollen (dürfen !announce nutzen)</label>
          <div className={`checkbox-list ${!config.enableAnnounce ? 'fields-off' : ''}`}>
            {roles.length === 0 ? (
              <p className="muted" style={{ padding: '0.75rem' }}>Keine Rollen gefunden</p>
            ) : (
              roles.map((r) => (
                <label key={r.id} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={(config.announceRoleIds || []).includes(r.id)}
                    disabled={!config.enableAnnounce}
                    onChange={() => toggleAnnounceRole(r.id)}
                  />
                  <span>@{r.name}</span>
                </label>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Kategorie: Minecraft Status */}
      <div className={`card ${!config.enableMcStatus ? 'card-off' : ''}`}>
        <div className="card-head">
          <h3>Minecraft Status</h3>
        </div>
        <Toggle
          id="enableMcStatus"
          label="Minecraft Status-Updates"
          checked={config.enableMcStatus}
          onChange={(v) => setToggle('enableMcStatus', v)}
        />
        <div className={config.enableMcStatus ? '' : 'fields-off'}>
          <p className="muted" style={{ marginBottom: '1rem' }}>
            Host/IP und Port. Leer = nicht anzeigen. Bot löscht nur Status-Nachrichten in diesem Kanal.
          </p>
          <ChannelSelect
            label="Status-Kanal"
            fieldKey="mcStatusChannelId"
            value={config.mcStatusChannelId}
            onChange={setField}
            channels={textChannels}
            disabled={!config.enableMcStatus}
          />
          <div className="field-grid">
            <TextInput label="Velocity / Proxy Host" fieldKey="mcHost" value={config.mcHost} onChange={setField} placeholder="play.example.com" disabled={!config.enableMcStatus} />
            <TextInput label="Velocity / Proxy Port" fieldKey="mcPort" value={config.mcPort} onChange={setField} placeholder="25565" inputMode="numeric" disabled={!config.enableMcStatus} />
            <TextInput label="Paper 1 Name" fieldKey="mcPaper1Name" value={config.mcPaper1Name} onChange={setField} disabled={!config.enableMcStatus} />
            <TextInput label="Paper 1 Host" fieldKey="mcPaper1Host" value={config.mcPaper1Host} onChange={setField} disabled={!config.enableMcStatus} />
            <TextInput label="Paper 1 Port" fieldKey="mcPaper1Port" value={config.mcPaper1Port} onChange={setField} inputMode="numeric" disabled={!config.enableMcStatus} />
            <TextInput label="Paper 2 Name" fieldKey="mcPaper2Name" value={config.mcPaper2Name} onChange={setField} disabled={!config.enableMcStatus} />
            <TextInput label="Paper 2 Host" fieldKey="mcPaper2Host" value={config.mcPaper2Host} onChange={setField} disabled={!config.enableMcStatus} />
            <TextInput label="Paper 2 Port" fieldKey="mcPaper2Port" value={config.mcPaper2Port} onChange={setField} inputMode="numeric" disabled={!config.enableMcStatus} />
            <TextInput label="Paper 3 Name" fieldKey="mcPaper3Name" value={config.mcPaper3Name} onChange={setField} disabled={!config.enableMcStatus} />
            <TextInput label="Paper 3 Host" fieldKey="mcPaper3Host" value={config.mcPaper3Host} onChange={setField} disabled={!config.enableMcStatus} />
            <TextInput label="Paper 3 Port" fieldKey="mcPaper3Port" value={config.mcPaper3Port} onChange={setField} inputMode="numeric" disabled={!config.enableMcStatus} />
            <TextInput label="Paper 4 Name" fieldKey="mcPaper4Name" value={config.mcPaper4Name} onChange={setField} disabled={!config.enableMcStatus} />
            <TextInput label="Paper 4 Host" fieldKey="mcPaper4Host" value={config.mcPaper4Host} onChange={setField} disabled={!config.enableMcStatus} />
            <TextInput label="Paper 4 Port" fieldKey="mcPaper4Port" value={config.mcPaper4Port} onChange={setField} inputMode="numeric" disabled={!config.enableMcStatus} />
          </div>
        </div>
      </div>

      <div className="sticky-save">
        <button type="button" className="btn" onClick={save} disabled={saving}>
          {saving ? 'Speichert...' : 'Einstellungen speichern'}
        </button>
      </div>
    </div>
  );
}
