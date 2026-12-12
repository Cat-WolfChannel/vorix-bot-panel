import { getServerSession } from 'next-auth';
import { authOptions, isOwner } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import GuildConfig from '@/lib/models/GuildConfig';

const empty = {
  guildId: '',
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
  teamRoleId: '',
  announceChannelId: '',
  announceRoleIds: [],
  ticketLogChannelId: '',
  modLogChannelId: '',
  supportVoiceChannelId: '',
  musicVoiceChannelId: '',
  musicPlaylist: [],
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

function clampInterval(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 5;
  if (n === 0) return 0;
  return Math.min(1440, Math.max(1, Math.round(n)));
}

export async function GET(_req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.discordId || !isOwner(session.user.discordId)) {
    return Response.json({ error: 'Kein Zugriff' }, { status: 403 });
  }

  try {
    await connectDB();
    const config = await GuildConfig.findOne({ guildId: params.id });
    return Response.json(config || { ...empty, guildId: params.id });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.discordId || !isOwner(session.user.discordId)) {
    return Response.json({ error: 'Kein Zugriff' }, { status: 403 });
  }

  try {
    const body = await req.json();
    await connectDB();

    const config = await GuildConfig.findOneAndUpdate(
      { guildId: params.id },
      {
        guildId: params.id,
        serverDisplayName: body.serverDisplayName || '',
        teamName: body.teamName || '',
        enableWelcome: body.enableWelcome !== false,
        enableAutoRole: body.enableAutoRole !== false,
        enableTickets: body.enableTickets !== false,
        enableTicketAi: body.enableTicketAi !== false,
        enableAnnounce: body.enableAnnounce !== false,
        enableMcStatus: body.enableMcStatus !== false,
        enableSupportVoice: body.enableSupportVoice !== false,
        enableModeration: body.enableModeration !== false,
        enableAutomod: body.enableAutomod !== false,
        enableAntiRaid: body.enableAntiRaid !== false,
        enableMusic: body.enableMusic !== false,
        teamRoleId: body.teamRoleId || '',
        announceChannelId: body.announceChannelId || '',
        announceRoleIds: body.announceRoleIds || [],
        ticketLogChannelId: body.ticketLogChannelId || '',
        modLogChannelId: body.modLogChannelId || '',
        supportVoiceChannelId: body.supportVoiceChannelId || '',
        musicVoiceChannelId: body.musicVoiceChannelId || '',
        musicPlaylist: Array.isArray(body.musicPlaylist)
          ? body.musicPlaylist.map((s) => String(s).trim()).filter(Boolean).slice(0, 100)
          : (typeof body.musicPlaylistText === 'string'
            ? body.musicPlaylistText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).slice(0, 100)
            : []),
        welcomeChannelId: body.welcomeChannelId || '',
        autoRoleId: body.autoRoleId || '',
        mcStatusChannelId: body.mcStatusChannelId || '',
        mcStatusIntervalMinutes: clampInterval(body.mcStatusIntervalMinutes),
        mcStatusOnlyOnChange: body.mcStatusOnlyOnChange !== false,
        mcHost: body.mcHost || '',
        mcPort: body.mcPort || '25565',
        mcPaper1Name: body.mcPaper1Name || 'Paper 1',
        mcPaper1Host: body.mcPaper1Host || '',
        mcPaper1Port: body.mcPaper1Port || '25566',
        mcPaper2Name: body.mcPaper2Name || 'Paper 2',
        mcPaper2Host: body.mcPaper2Host || '',
        mcPaper2Port: body.mcPaper2Port || '25567',
        mcPaper3Name: body.mcPaper3Name || 'Paper 3',
        mcPaper3Host: body.mcPaper3Host || '',
        mcPaper3Port: body.mcPaper3Port || '25568',
        mcPaper4Name: body.mcPaper4Name || 'Paper 4',
        mcPaper4Host: body.mcPaper4Host || '',
        mcPaper4Port: body.mcPaper4Port || '25569',
      },
      { upsert: true, new: true }
    );

    return Response.json({ ok: true, config });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
