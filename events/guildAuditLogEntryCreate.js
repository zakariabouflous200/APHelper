const { EmbedBuilder, AuditLogEvent } = require('discord.js');
const fs = require('fs');
const { getConfigSync } = require('../db');

module.exports = async (entry, guild) => {
  if (entry.action !== AuditLogEvent.WebhookCreate) return;

  const executor = entry.executor;
  const config = getConfigSync(guild.id);
  if (!config || config.antiWebhook !== 'on') return;

  const whitelist = JSON.parse(fs.readFileSync('./whitelist.json', 'utf-8')) || {};
  const whitelistEntry = whitelist[guild.id] || {};
  const isWhitelisted =
    whitelistEntry.userIds?.includes(executor.id) || whitelistEntry.botIds?.includes(executor.id);

  if (isWhitelisted) return;

  try {
    const webhooks = await guild.fetchWebhooks();
    const targetWebhook = webhooks.find(w => w.owner?.id === executor.id);

    if (targetWebhook) {
      await targetWebhook.delete('Anti-webhook system');
    }

    const logChannel = guild.channels.cache.get(config.antiWebhookLogChannelId);
    if (logChannel) {
      const embed = new EmbedBuilder()
        .setAuthor({ name: `• 𝐀𝐋𝐓 𝐅𝟒    Anti-Webhook •`, iconURL: guild.iconURL() })
        .setThumbnail(executor.displayAvatarURL({ dynamic: true }))
        .addFields(
          {
            name: '➥ Webhook Creator',
            value: `User: <@${executor.id}>\nTag: \`${executor.tag}\`\nID: \`${executor.id}\``
          },
          {
            name: '➥ Action Taken',
            value: `A webhook was **automatically deleted**.`
          },
          {
            name: '➥ Location',
            value: `Channel: <#${entry.target.channelId || 'Unknown'}>`
          },
          {
            name: '➥ Server Info',
            value: `Server: \`${guild.name}\`\nTime: <t:${Math.floor(Date.now() / 1000)}:R>`
          }
        )
        .setFooter({ text: `${guild.name} • 𝐀𝐋𝐓 𝐅𝟒   `, iconURL: guild.iconURL() })
        .setColor('Red')
        .setTimestamp();

      await logChannel.send({ embeds: [embed] }).catch(() => {});
    }
  } catch (err) {
    console.error('[ANTI-WEBHOOK - AUDIT LOG]', err);
  }
};
