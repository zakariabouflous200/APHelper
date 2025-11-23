const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'security',
  description: 'Show  Security Settings',
  execute: async (message, args, client, db, config) => {
    try {
      const embed = new EmbedBuilder()
        .setTitle(" ㅤㅤ<:icons8bulletcamera40:1397275984100855979> Security Settings Panel")
        .setColor(0x2f3136)
        .setDescription(
          `• Anti-Bot: ${config.antiBot ? '<a:1080457461816905769:1394847277981372607>  ON' : '<a:offline:1394847596182507610>  OFF'}\n` +
          `• Anti-Link: ${config.antiLink ? '<a:1080457461816905769:1394847277981372607>  ON' : '<a:offline:1394847596182507610>  OFF'}\n` +
          `• Anti-Token: ${config.antiToken ? '<a:1080457461816905769:1394847277981372607>  ON' : '<a:offline:1394847596182507610>  OFF'}\n` +
          `• Anti-Webhook: ${config.antiWebhook ? '<a:1080457461816905769:1394847277981372607>  ON' : '<a:offline:1394847596182507610>  OFF'}\n\n` +
          ` ㅤㅤ<:icons8document48:1397276723975815380>   **__Logs Channels__**\n` +
          `• Anti-Bot Logs: <#${config.antiBotLogChannelId || '❌Not set'}>\n` +
          `• Anti-Link Logs: <#${config.antiLinkLogChannelId || '❌Not set'}>\n` +
          `• Anti-Token Logs: <#${config.antiTokenLogChannelId || '❌Not set'}>\n` +
          `• Anti-Webhook Logs: <#${config.antiWebhookLogChannelId || '❌Not set'}>`
        )
        .setFooter({ text: '𝐀𝐋𝐓 𝐅𝟒    - Security' })
        .setTimestamp();

      return message.reply({ embeds: [embed] });
    } catch (err) {
      return message.reply({
        embeds: [new EmbedBuilder().setDescription("❌ Erreur lors de la lecture des paramètres de sécurité.").setColor('Red')]
      });
    }
  }
};
