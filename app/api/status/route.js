import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const started = Date.now();
  const checks = {
    panel: { ok: true, label: 'Panel' },
    database: { ok: false, label: 'MongoDB' },
    discord: { ok: false, label: 'Discord API (Bot Token)' },
  };

  // MongoDB
  try {
    await connectDB();
    const state = mongoose.connection.readyState; // 1 = connected
    checks.database.ok = state === 1;
    checks.database.detail = state === 1 ? 'verbunden' : `State ${state}`;
  } catch (err) {
    checks.database.ok = false;
    checks.database.detail = err.message || 'Fehler';
  }

  // Discord Bot Token (optional – nur ob Token gültig ist)
  const token = process.env.DISCORD_BOT_TOKEN || process.env.BOT_TOKEN;
  if (!token) {
    checks.discord.ok = false;
    checks.discord.detail = 'Kein DISCORD_BOT_TOKEN gesetzt';
  } else {
    try {
      const res = await fetch('https://discord.com/api/v10/users/@me', {
        headers: { Authorization: `Bot ${token}` },
        cache: 'no-store',
      });
      if (res.ok) {
        const me = await res.json();
        checks.discord.ok = true;
        checks.discord.detail = me.username ? `${me.username}#${me.discriminator || '0'}` : 'OK';
        checks.discord.botId = me.id;
      } else {
        checks.discord.ok = false;
        checks.discord.detail = `HTTP ${res.status}`;
      }
    } catch (err) {
      checks.discord.ok = false;
      checks.discord.detail = err.message || 'Fehler';
    }
  }

  const allOk = Object.values(checks).every((c) => c.ok);
  const body = {
    ok: allOk,
    service: 'vorix-bot-panel',
    timestamp: new Date().toISOString(),
    latencyMs: Date.now() - started,
    checks,
  };

  return Response.json(body, {
    status: allOk ? 200 : 503,
    headers: {
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}
