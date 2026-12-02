require('dotenv').config();
const {
  Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder,
  StringSelectMenuBuilder, UserSelectMenuBuilder, ButtonBuilder,
  ButtonStyle, ChannelType, PermissionFlagsBits, Partials
} = require('discord.js');
const util = require('minecraft-server-util');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildVoiceStates
  ],
  partials: [Partials.Channel]
});

const guildConfigSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  serverDisplayName: String,
  teamName: String,
  enableWelcome: { type: Boolean, default: true },
  enableAutoRole: { type: Boolean, default: true },
  enableTickets: { type: Boolean, default: true },
  enableAnnounce: { type: Boolean, default: true },
  enableMcStatus: { type: Boolean, default: true },
  enableSupportVoice: { type: Boolean, default: true },
  teamRoleId: String,
  announceChannelId: String,
  announceRoleIds: [String],
  ticketLogChannelId: String,
  supportVoiceChannelId: String,
  welcomeChannelId: String,
  autoRoleId: String,
  mcStatusChannelId: String,
  mcStatusIntervalMinutes: { type: Number, default: 5 },
  mcStatusOnlyOnChange: { type: Boolean, default: true },
  mcHost: String,
  mcPort: String,
  mcPaper1Name: String,
  mcPaper1Host: String,
  mcPaper1Port: String,
  mcPaper2Name: String,
  mcPaper2Host: String,
  mcPaper2Port: String,
  mcPaper3Name: String,
  mcPaper3Host: String,
  mcPaper3Port: String,
  mcPaper4Name: String,
  mcPaper4Host: String,
  mcPaper4Port: String,
});

const GuildConfig =
  mongoose.models.GuildConfig ||
  mongoose.model('GuildConfig', guildConfigSchema);

async function connectMongo() {
  if (!process.env.MONGODB_URI) return;
  if (mongoose.connection.readyState === 1) return;
  await mongoose.connect(process.env.MONGODB_URI);
}

async function getConfig(guildId) {
  try {
    await connectMongo();
    const doc = await GuildConfig.findOne({ guildId }).lean();
    if (!doc) return null;
    return {
      serverDisplayName: doc.serverDisplayName || '',
      teamName: doc.teamName || '',
      enableWelcome: doc.enableWelcome !== false,
      enableAutoRole: doc.enableAutoRole !== false,
      enableTickets: doc.enableTickets !== false,
      enableAnnounce: doc.enableAnnounce !== false,
      enableMcStatus: doc.enableMcStatus !== false,
      enableSupportVoice: doc.enableSupportVoice !== false,
      teamRoleId: doc.teamRoleId || '',
      announceChannelId: doc.announceChannelId || '',
      announceRoleIds: doc.announceRoleIds || [],
      ticketLogChannelId: doc.ticketLogChannelId || '',
      supportVoiceChannelId: doc.supportVoiceChannelId || '',
      welcomeChannelId: doc.welcomeChannelId || '',
      autoRoleId: doc.autoRoleId || '',
      mcStatusChannelId: doc.mcStatusChannelId || '',
      mcStatusIntervalMinutes:
        typeof doc.mcStatusIntervalMinutes === 'number' ? doc.mcStatusIntervalMinutes : 5,
      mcStatusOnlyOnChange: doc.mcStatusOnlyOnChange !== false,
      mcHost: doc.mcHost || '',
      mcPort: doc.mcPort || '25565',
      mcPaper1Name: doc.mcPaper1Name || 'Paper 1',
      mcPaper1Host: doc.mcPaper1Host || '',
      mcPaper1Port: doc.mcPaper1Port || '25566',
      mcPaper2Name: doc.mcPaper2Name || 'Paper 2',
      mcPaper2Host: doc.mcPaper2Host || '',
      mcPaper2Port: doc.mcPaper2Port || '25567',
      mcPaper3Name: doc.mcPaper3Name || 'Paper 3',
      mcPaper3Host: doc.mcPaper3Host || '',
      mcPaper3Port: doc.mcPaper3Port || '25568',
      mcPaper4Name: doc.mcPaper4Name || 'Paper 4',
      mcPaper4Host: doc.mcPaper4Host || '',
      mcPaper4Port: doc.mcPaper4Port || '25569',
    };
  } catch (err) {
    console.log('getConfig Fehler:', err.message);
    return null;
  }
}

// FULL_BOT_MARKER_PART1
console.log('Bot index partial - use artifacts/index.js for full file');
client.login(process.env.DISCORD_BOT_TOKEN);
