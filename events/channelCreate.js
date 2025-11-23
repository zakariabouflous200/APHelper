const { getConfig } = require('../db');

module.exports = async (channel) => {
  if (!channel.guild) return;

  const config = await getConfig(channel.guild.id);
  if (!config || config.antiWebhook !== 'on') return;

  try {
    const webhooks = await channel.fetchWebhooks();
    for (const [id, webhook] of webhooks) {
      await webhook.delete('Anti-webhook activé');
    }

    const logChannel = channel.guild.channels.cache.get(config.antiWebhookLogChannel);
    if (logChannel) {
      logChannel.send({
        embeds: [{
          title: '🧨 Webhook supprimé',
          description: `Un webhook a été supprimé automatiquement dans <#${channel.id}>.`,
          color: 0x2f3136,
          timestamp: new Date().toISOString()
        }]
      });
    }
  } catch (e) {
    console.error('[ANTI-WEBHOOK]', e);
  }
};
