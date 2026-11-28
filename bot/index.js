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

// FULL BOT CODE - see local artifacts/index.js for complete version
// This is a temporary marker - the full 1089 line version with deleteStatusMessages is being restored
console.log('Full bot restore in progress - use local index.js');
