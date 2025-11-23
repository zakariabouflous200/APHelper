const { AuditLogEvent, EmbedBuilder } = require('discord.js');
const { getConfig } = require('../db');

module.exports = async (entry, guild) => {
  const config = await getConfig(guild.id);
  if (!config?.antiWebhook) return;

  if (entry.action !== AuditLogEvent.WebhookCreate) return;

  try {
    const webhookId = entry.target?.id;
    if (!webhookId) return;

    const webhook = await guild.fetchWebhook(webhookId).catch(() => null);
    if (!webhook) return;

    await webhook.delete('Anti-webhook activé');

    const logChannelId = config.antiWebhookLogChannelId;
    const logChannel = guild.channels.cache.get(logChannelId);
    if (logChannel) {
      const embed = new EmbedBuilder()
        .setTitle('🪝 Webhook supprimé automatiquement')
        .setDescription(`Un webhook a été supprimé car l’anti-webhook est actif.`)
        .addFields(
          { name: 'Utilisateur', value: `<@${entry.executor.id}>`, inline: true },
          { name: 'Salon', value: `<#${webhook.channelId}>`, inline: true },
          { name: 'Nom', value: webhook.name, inline: true }
        )
        .setColor('Red')
        .setTimestamp();

      logChannel.send({ embeds: [embed] });
    }

  } catch (err) {
    console.error('[ANTIWEBHOOK ERROR]', err);
  }
};
