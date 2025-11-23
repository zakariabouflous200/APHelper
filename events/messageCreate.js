const { EmbedBuilder } = require('discord.js');
const { getConfig } = require('../db');
const fs = require('fs');

module.exports = async (message) => {
  if (!message.guild || !message.content) return;

  const config = await getConfig(message.guild.id);
  if (!config || !config.antiLink) return;

  // ✅ Load whitelist data
  let whitelist = {};
  try {
    whitelist = JSON.parse(fs.readFileSync('./whitelist.json', 'utf8'));
  } catch {
    whitelist = {};
  }

  const guildWl = whitelist[message.guild.id] || {
    userIds: [],
    botIds: [],
    roleIds: []
  };

  const isWhitelisted =
    guildWl.userIds.includes(message.author.id) ||
    (message.author.bot && guildWl.botIds.includes(message.author.id)) ||
    (message.member && message.member.roles.cache.some(role => guildWl.roleIds.includes(role.id)));

  if (isWhitelisted) return;

  // 🔒 Check for suspicious links
  const linkRegex = /(discord\.gg\/|\.gg\/|gg\/|\. ?gg\/|gg ?\/|steamcommunity\.com|\/invite)/i;
  if (!linkRegex.test(message.content)) return;

  try {
    await message.delete();

    const embed = new EmbedBuilder()
      .setAuthor({ name: '• 𝐀𝐋𝐓 𝐅𝟒    Anti-Link •', iconURL: message.guild.iconURL() })
      .setThumbnail(message.author.displayAvatarURL({ dynamic: true }))
      .addFields(
        { name: "➥ Author", value: `${message.author} | \`${message.author.tag}\``, inline: false },
        { name: "➥ User ID", value: `\`${message.author.id}\``, inline: true },
        { name: "➥ Channel", value: `<#${message.channel.id}>`, inline: true },
        { name: "➥ Message Content", value: `\`\`\`${message.content.slice(0, 300) || 'No content'}\`\`\``, inline: false },
        { name: "➥ Time", value: `<t:${Math.floor(Date.now() / 1000)}:R>`, inline: false }
      )
      .setColor('Orange')
      .setFooter({ text: `Server : ${message.guild.name}`, iconURL: message.guild.iconURL() })
      .setTimestamp();

    const logChannel = message.guild.channels.cache.get(config.antiLinkLogChannelId);
    if (logChannel) logChannel.send({ embeds: [embed] }).catch(() => {});
  } catch (err) {
    console.error('[ANTI-LINK ERROR]', err);
  }
};
