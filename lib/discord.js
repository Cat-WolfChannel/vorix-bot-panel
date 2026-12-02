const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const API = 'https://discord.com/api/v10';

async function botFetch(path) {
  if (!BOT_TOKEN) {
    throw new Error('DISCORD_BOT_TOKEN fehlt');
  }
  const res = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bot ${BOT_TOKEN}` },
    next: { revalidate: 0 },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Discord API ${res.status}: ${text}`);
  }
  return res.json();
}

export async function getBotGuilds() {
  return botFetch('/users/@me/guilds');
}

export async function getUserGuilds(accessToken) {
  const res = await fetch(`${API}/users/@me/guilds`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    next: { revalidate: 0 },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Discord User API ${res.status}: ${text}`);
  }
  return res.json();
}

/** Administrator bit (1 << 3) */
export function hasAdministrator(permissions) {
  try {
    const p = BigInt(permissions ?? 0);
    return (p & 8n) === 8n;
  } catch {
    return false;
  }
}

/** Manage Guild bit (1 << 5) – reicht oft für Bot-Einstellungen */
export function hasManageGuild(permissions) {
  try {
    const p = BigInt(permissions ?? 0);
    return (p & 32n) === 32n;
  } catch {
    return false;
  }
}

/** Owner, Admin oder Server verwalten */
export function canManageGuild(guild) {
  if (!guild) return false;
  if (guild.owner === true) return true;
  return hasAdministrator(guild.permissions) || hasManageGuild(guild.permissions);
}

/** Empfohlene Bot-Rechte für Invite-Link */
export function getBotInvitePermissions() {
  return (
    16n | // MANAGE_CHANNELS
    268435456n | // MANAGE_ROLES
    1024n | // VIEW_CHANNEL
    2048n | // SEND_MESSAGES
    8192n | // MANAGE_MESSAGES
    16384n | // EMBED_LINKS
    32768n | // ATTACH_FILES
    65536n | // READ_MESSAGE_HISTORY
    131072n | // MENTION_EVERYONE
    64n | // ADD_REACTIONS
    1048576n // CONNECT
  ).toString();
}

export function buildBotInviteUrl(guildId) {
  const clientId = process.env.DISCORD_CLIENT_ID;
  if (!clientId) return null;
  const perms = getBotInvitePermissions();
  const base = `https://discord.com/oauth2/authorize?client_id=${encodeURIComponent(clientId)}&permissions=${perms}&scope=bot%20applications.commands`;
  return guildId ? `${base}&guild_id=${encodeURIComponent(guildId)}&disable_guild_select=true` : base;
}

export async function getGuildChannels(guildId) {
  return botFetch(`/guilds/${guildId}/channels`);
}

export async function getGuildRoles(guildId) {
  const roles = await botFetch(`/guilds/${guildId}/roles`);
  return roles.filter((r) => r.name !== '@everyone').sort((a, b) => b.position - a.position);
}

export async function getGuild(guildId) {
  return botFetch(`/guilds/${guildId}`);
}
