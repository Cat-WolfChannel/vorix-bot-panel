import { getServerSession } from 'next-auth';
import { authOptions, isOwner } from '@/lib/auth';
import {
  getBotGuilds,
  getUserGuilds,
  canManageGuild,
  buildBotInviteUrl,
} from '@/lib/discord';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.discordId) {
    return Response.json({ error: 'Nicht eingeloggt' }, { status: 401 });
  }
  if (!isOwner(session.user.discordId)) {
    return Response.json({ error: 'Kein Zugriff' }, { status: 403 });
  }

  try {
    const accessToken = session.accessToken;
    if (!accessToken) {
      return Response.json(
        { error: 'Kein Discord-Token – bitte neu anmelden' },
        { status: 401 }
      );
    }

    let botGuilds = [];
    let botError = null;
    try {
      botGuilds = await getBotGuilds();
    } catch (err) {
      botError = err.message || 'Bot-Server konnten nicht geladen werden';
      botGuilds = [];
    }

    const userGuilds = await getUserGuilds(accessToken);
    const botIds = new Set((botGuilds || []).map((g) => g.id));

    // Alle Server des Users, die er verwalten kann (Owner / Admin / Manage Guild)
    const manageable = (userGuilds || []).filter((g) => canManageGuild(g));

    const list = manageable
      .map((g) => {
        const botPresent = botIds.has(g.id);
        return {
          id: g.id,
          name: g.name,
          icon: g.icon
            ? `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png?size=128`
            : null,
          botPresent,
          owner: !!g.owner,
          inviteUrl: botPresent ? null : buildBotInviteUrl(g.id),
        };
      })
      .sort((a, b) => {
        // Zuerst Server mit Bot, dann ohne
        if (a.botPresent !== b.botPresent) return a.botPresent ? -1 : 1;
        return (a.name || '').localeCompare(b.name || '', 'de');
      });

    return Response.json({
      guilds: list,
      botGuildCount: botIds.size,
      botError,
    });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
