import { getServerSession } from 'next-auth';
import { authOptions, isOwner } from '@/lib/auth';
import {
  getBotGuilds,
  getUserGuilds,
  hasAdministrator,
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

    const [userGuilds, botGuilds] = await Promise.all([
      getUserGuilds(accessToken),
      getBotGuilds().catch(() => []),
    ]);

    const botIds = new Set((botGuilds || []).map((g) => g.id));

    const adminGuilds = (userGuilds || [])
      .filter((g) => g.owner === true || hasAdministrator(g.permissions))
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
        if (a.botPresent !== b.botPresent) return a.botPresent ? -1 : 1;
        return (a.name || '').localeCompare(b.name || '', 'de');
      });

    return Response.json(adminGuilds);
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
