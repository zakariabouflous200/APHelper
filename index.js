const { Client, GatewayIntentBits, Partials, EmbedBuilder,ActionRowBuilder,
  ButtonBuilder, ButtonStyle, Collection, ActivityType, ChannelType, PermissionsBitField, AuditLogEvent } = require('discord.js');
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildWebhooks,
    GatewayIntentBits.GuildMembers
  ],
  partials: [Partials.Message, Partials.Channel, Partials.GuildMember]
});

const fs = require('fs');
const path = require('path');
require('dotenv').config();
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.db');
const { getConfig, init: initDB, saveConfig } = require('./db.js');
const { joinVoiceChannel } = require('@discordjs/voice');
const guildMemberAddHandler = require('./events/guildMemberAdd.js');

// === EVENTS AUTO-LOAD ===
const eventsPath = path.join(__dirname, 'events');
fs.readdirSync(eventsPath).forEach(file => {
  const event = require(`./events/${file}`);
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args, client));
  } else {
    client.on(event.name, (...args) => event.execute(...args, client));
  }
});

// === GUILD CREATE (auto-save config + welcome embed) ===
client.on('guildCreate', async guild => {
  const config = {
    guildId: guild.id,
    guildName: guild.name,
    tagBoy: null,
    tagGirl: null,
    prefix: '+'
  };

  try {
    await saveConfig(guild.id, config);
    console.log(`[GUILD SETUP] Automatically saved config for ${guild.name}`);
  } catch (err) {
    console.error('[GUILD SETUP ERROR]', err);
  }

  const welcomeEmbed = new EmbedBuilder()
    .setColor(0x2f3136)
    .setTitle('<:𝐀𝐋𝐓 𝐅𝟒 _bot:1394864404872560860>  Welcome to 𝐀𝐋𝐓 𝐅𝟒    ❖')
      .setDescription(
        `<a:Animated_Arrow_White:1383779780620451951>  Hey, thank you for adding **𝐀𝐋𝐓 𝐅𝟒 ** to your server **${guild.name}**!\n\n` +
        `<a:Warning:1383779546033160212>  Here's what you need to know:\n\n` +
        `• **To view all commands**: \`+help\`\n` +
        `• **To start the setup by /slash cmd **: Use \`/setup\` to configure verification, jail, bans and more.\n\n` +
        `• **To start the setup by cmd  **: Use \`+help => Setup Commands \` Or \` +setup \` to configure verification, jail, bans and more.` 
       
      )
      .setFooter({ text: '𝐀𝐋𝐓 𝐅𝟒    • dev : Zaw (@zawgoat)' })
      .setTimestamp();

  setTimeout(async () => {
    const owner = await guild.fetchOwner().catch(() => null);
    if (owner) {
      owner.send({ embeds: [welcomeEmbed] }).catch(err => {
        console.warn('[DM FAILED]', err.message);
      });
    }

    const textChannel = guild.channels.cache.find(
      ch => ch.type === ChannelType.GuildText &&
      ch.permissionsFor(guild.members.me)?.has(PermissionsBitField.Flags.SendMessages)
    );

    if (textChannel) {
      textChannel.send({ embeds: [welcomeEmbed] }).catch(err => {
        console.warn('[SERVER CHANNEL FAILED]', err.message);
      });
    }
  }, 3000);
});

// === ANTI-WEBHOOK SYSTEM ===
client.on('webhooksUpdate', async (channel) => {
  const config = await getConfig(channel.guild.id);
  if (!config?.antiWebhook || config.antiWebhook === 'off') return;

  const whitelistData = JSON.parse(fs.readFileSync('./whitelist.json', 'utf-8'));
  const userWhitelist = whitelistData?.[channel.guild.id]?.userIds || [];

  const webhooks = await channel.fetchWebhooks().catch(() => []);
  for (const [, webhook] of webhooks) {
    const logs = await channel.guild.fetchAuditLogs({ type: AuditLogEvent.WebhookCreate, limit: 1 }).catch(() => null);
    const entry = logs?.entries.first();
    const executor = entry?.executor; // ✅ Ceci est nécessaire

    if (!executor || userWhitelist.includes(executor.id)) continue;

    await webhook.delete().catch(() => {});

    const logChannelId = config.antiWebhookLogChannelId;
    if (logChannelId) {
      const logChannel = await channel.guild.channels.fetch(logChannelId).catch(() => null);
      if (logChannel?.isTextBased()) {
        const embed = new EmbedBuilder()
          .setAuthor({ name: '• 𝐀𝐋𝐓 𝐅𝟒    Anti-Webhook •', iconURL: executor.displayAvatarURL({ dynamic: true }) })
          .addFields(
            { name: '➥ Author', value: `<@${executor.id}> | \`${executor.username}\``, inline: true },
            { name: '➥ User ID', value: `\`${executor.id}\``, inline: true },
            { name: '➥ Channel', value: `<#${channel.id}>`, inline: false },
            { name: '➥ Time', value: `<t:${Math.floor(Date.now() / 1000)}:R>`, inline: false }
          )
          .setThumbnail(executor.displayAvatarURL({ dynamic: true }))
          .setColor(0x2f3136)
          .setFooter({ text: `Server : ${channel.guild.name}`, iconURL: channel.guild.iconURL() })
          .setTimestamp();

        logChannel.send({ embeds: [embed] }).catch(() => {});
      }
    }
  }
});


// === AUDIT LOG HANDLER ===
client.on('guildAuditLogEntryCreate', async (entry, guild) => {
  const handler = require('./events/guildAuditLogEntryCreate.js');
  handler(entry, guild);
});

// === ANTI-LINK HANDLER ===
const antiLinkHandler = require('./events/messageCreate.js');
client.on('messageCreate', async message => {
  await antiLinkHandler(message);
});

// === READY ===
client.once('ready', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  client.user.setActivity('Zaw & Ice ひ', { type: ActivityType.Custom });

  const autoGuildId = '1388616383012798576';
  const autoVoiceChannelId = '1391259681934147726';
  const guild = client.guilds.cache.get(autoGuildId);
  if (guild) {
    const channel = guild.channels.cache.get(autoVoiceChannelId);
    if (channel && channel.isVoiceBased()) {
      joinVoiceChannel({
        channelId: channel.id,
        guildId: guild.id,
        adapterCreator: guild.voiceAdapterCreator
      });
      console.log(`🔁 Auto-reconnected to VC: ${channel.name}`);
    }
  }

  initDB();
});

// === PREFIX COMMANDS ===
client.commands = new Map();
const commandFiles = fs.readdirSync('./commands').filter(f => f.endsWith('.js'));
for (const file of commandFiles) {
  const cmd = require(`./commands/${file}`);
  client.commands.set(cmd.name, cmd);
  if (cmd.aliases) {
    for (const alias of cmd.aliases) client.commands.set(alias, cmd);
  }
}

// === SLASH COMMANDS ===
client.slashCommands = new Collection();
const slashPath = path.join(__dirname, 'commands/slash');
fs.readdirSync(slashPath).forEach(folder => {
  const folderPath = path.join(slashPath, folder);
  if (fs.lstatSync(folderPath).isDirectory()) {
    fs.readdirSync(folderPath).forEach(file => {
      const command = require(path.join(folderPath, file));
      if (command.data && command.execute) {
        client.slashCommands.set(command.data.name, command);
      }
    });
  }
});

// === COOLDOWN SYSTEM ===
const cooldowns = new Map();


// === MESSAGE HANDLER (PREFIX + showprefix pagination) ===
client.on('messageCreate', async message => {
  if (message.author.bot || !message.guild) return;

  const devs = ['1202396567093387327','940704106513825842']; // ➕ Ajoute d'autres IDs si besoin

  if (message.content.startsWith('+showprefix') && devs.includes(message.author.id)) {
    try {
      const dbAll = await new Promise((resolve, reject) => {
        db.all('SELECT guildId, prefix FROM config', (err, rows) => {
          if (err) return reject(err);
          resolve(rows);
        });
      });

      // Serveurs où le bot est encore
      const filtered = [];
      for (const row of dbAll) {
        try {
          const guild = await client.guilds.fetch(row.guildId);
          if (guild) {
            filtered.push({
              name: guild.name,
              id: guild.id,
              prefix: row.prefix || '+'
            });
          }
        } catch {}
      }

      if (filtered.length === 0) {
        return message.reply({ content: 'No server found where the bot is still present.' });
      }

      let page = 0;
      const perPage = 10;
      const totalPages = Math.ceil(filtered.length / perPage);

      const generateEmbed = () => {
        const slice = filtered.slice(page * perPage, (page + 1) * perPage);
        const content = slice.map((s, i) =>
          `\`${page * perPage + i + 1}.\` **${s.name}** ┇ \`${s.prefix}\` ┇ \`${s.id}\``).join('\n');

        return new EmbedBuilder()
          .setTitle(`<:icons8server50:1392160489374748814>  Server Prefixes (${page + 1}/${totalPages})`)
          .setDescription(content)
          .setColor(0x2f3136)
          .setFooter({ text: `Total: ${filtered.length} servers` })
          .setTimestamp();
      };

      const row = () =>
        new ActionRowBuilder().addComponents(
          new ButtonBuilder().setCustomId('first').setLabel('<<').setStyle(ButtonStyle.Secondary).setDisabled(page === 0),
          new ButtonBuilder().setCustomId('prev').setLabel('<').setStyle(ButtonStyle.Secondary).setDisabled(page === 0),
          new ButtonBuilder().setCustomId('next').setLabel('>').setStyle(ButtonStyle.Secondary).setDisabled(page === totalPages - 1),
          new ButtonBuilder().setCustomId('last').setLabel('>>').setStyle(ButtonStyle.Secondary).setDisabled(page === totalPages - 1)
        );

      const msg = await message.channel.send({ embeds: [generateEmbed()], components: [row()] });

      const collector = msg.createMessageComponentCollector({
        filter: i => i.user.id === message.author.id,
        time: 5 * 60 * 1000
      });

      collector.on('collect', async i => {
        if (i.customId === 'first') page = 0;
        if (i.customId === 'prev') page = Math.max(0, page - 1);
        if (i.customId === 'next') page = Math.min(totalPages - 1, page + 1);
        if (i.customId === 'last') page = totalPages - 1;

        await i.update({ embeds: [generateEmbed()], components: [row()] });
      });

      collector.on('end', async () => {
        try {
          await msg.edit({ components: [] });
        } catch {}
      });

      return;
    } catch (err) {
      console.error('showprefix error:', err);
      return message.reply('❌ Failed to fetch prefixes.');
    }
  }

  // === Commande prefix normale ===
  const config = await getConfig(message.guild.id);
  const prefix = config?.prefix || '+';
  if (!message.content.startsWith(prefix)) return;

  const args = message.content.trim().split(/\s+/);
  const commandName = args[0].slice(prefix.length).toLowerCase();
  const command = client.commands.get(commandName);
  if (!command) return;

  try {
    await command.execute(message, args, client, db, config, prefix);
  } catch (err) {
    console.error(`[ERROR] ${commandName}:`, err);
    message.reply('❌ An error occurred while executing this command.');
  }
});
// === SLASH HANDLER ===
client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.slashCommands.get(interaction.commandName);
  if (!command) return;

  let config = null;
  if (interaction.commandName !== 'setup') {
    config = await getConfig(interaction.guild.id);
    if (!config) {
      return interaction.reply({
        content: '❌ Ce serveur n\'est pas encore configuré via /setup.',
        ephemeral: true
      });
    }
  }

  try {
    await command.execute(interaction, db, config);
  } catch (error) {
    console.error('[SLASH ERROR]', error);
    await interaction.reply({ content: '❌ Une erreur est survenue.', ephemeral: true });
  }
});

// === AUTO-REJAIL SYSTEM ===
client.on('guildMemberAdd', member => {
  guildMemberAddHandler(member, db, getConfig);
});

// === MODULES ===
require('./max.js')(client);

// === ERROR HANDLING ===
process.on('uncaughtException', (err) => {
  console.error('[UNCAUGHT EXCEPTION]', err);
});
process.on('unhandledRejection', (reason, promise) => {
  console.error('[UNHANDLED REJECTION]', reason);
});

// === LOGIN ===
client.login(process.env.DISCORD_TOKEN);
