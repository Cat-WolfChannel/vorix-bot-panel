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
  teamRoleId: String,
  announceChannelId: String,
  announceRoleIds: [String],
  ticketLogChannelId: String,
  supportVoiceChannelId: String,
  welcomeChannelId: String,
  autoRoleId: String,
  mcStatusChannelId: String,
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
