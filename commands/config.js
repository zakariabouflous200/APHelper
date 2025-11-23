const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'config',
  description: 'Display the current server configuration',
  async execute(message, args, client, db, config) {
    const guild = message.guild;

    const resolveChannel = id => {
      const ch = guild.channels.cache.get(id);
      return ch ? `<#${ch.id}>` : '`❌ Not set`';
    };

    const resolveRole = id => {
      const role = guild.roles.cache.get(id);
      return role ? `<@&${role.id}>` : '`❌ Not set`';
    };

    const resolveRolesList = arr =>
      Array.isArray(arr) && arr.length > 0
        ? arr.map(rid => resolveRole(rid)).join(', ')
        : '`None`';

    const resolveUsersList = arr =>
      Array.isArray(arr) && arr.length > 0
        ? arr.map(uid => `<@${uid}>`).join(', ')
        : '`None`';

    const embed = new EmbedBuilder()
      .setTitle(' ㅤㅤㅤㅤㅤㅤ<a:icons8setting:1394460636116680905>  **__Server Configuration__**')
      .setColor(0x2f3136)
      .addFields(
        // 🛡️ SECURITY
        {
          name: 'ㅤㅤㅤ<:icons8bulletcamera40:1397275984100855979> __Security__',
          value:
            `ㅤAnti-Bot: ${config.antiBot ? '<a:1080457461816905769:1394847277981372607> ' : '<a:offline:1394847596182507610> '}\n` +
            `ㅤAnti-Link: ${config.antiLink ? '<a:1080457461816905769:1394847277981372607> ' : '<a:offline:1394847596182507610> '}\n` +
            `ㅤAnti-Token: ${config.antiToken ? '<a:1080457461816905769:1394847277981372607> ' : '<a:offline:1394847596182507610> '}\n` +
            `ㅤAnti-Webhook: ${config.antiWebhook ? '<a:1080457461816905769:1394847277981372607> ' : '<a:offline:1394847596182507610> '}`
        },

        // <:icons8virusfree40:1397275316031983697>   ROLES
        {
          name: 'ㅤㅤㅤ<:icons8virusfree40:1397275316031983697>   __Roles__',
          value:
            `ㅤJail Role: ${resolveRole(config.jailRoleId)}\n` +
            `ㅤBoy Role: ${resolveRole(config.boyRoleId)}\n` +
            `ㅤGirl Role: ${resolveRole(config.girlRoleId)}\n` +
            `ㅤNoVerify Role: ${resolveRole(config.noVerifyRoleId)}\n`+
            `ㅤBoy Role: ${resolveRole(config.boyRoleId)}\n` +
            `ㅤGirl Role: ${resolveRole(config.girlRoleId)}\n` +
            `ㅤStaff Roles: ${resolveRolesList(config.staffRoleIds)}\n` +
            `ㅤBan Roles: ${resolveRolesList(config.banRoleIds)}\n` +
            `ㅤBan Users: ${resolveUsersList(config.banUserIds)}\n` +
            `ㅤBoy Tag: \`${config.tagBoy || 'Not set'}\`\n` +
            `ㅤGirl Tag: \`${config.tagGirl || 'Not set'} \`` 
        },

        // 🪵 SECURITY LOGS
        {
          name: 'ㅤㅤㅤ<:icons8document48:1397276723975815380>    __Logs__ ',
          value:
            `ㅤAnti-Bot Logs: ${resolveChannel(config.antiBotLogChannelId)}\n` +
            `ㅤAnti-Link Logs: ${resolveChannel(config.antiLinkLogChannelId)}\n` +
            `ㅤAnti-Token Logs: ${resolveChannel(config.antiTokenLogId)}\n` +
            `ㅤAnti-Webhook Logs: ${resolveChannel(config.antiWebhookLogChannelId)}\n` +
            `ㅤWarn Logs: ${resolveChannel(config.warnLogChannelId)}\n` +
            `ㅤBan Logs: ${resolveChannel(config.banLogChannelId)}\n` +
            `ㅤUnban Logs: ${resolveChannel(config.unbanLogChannelId)}\n` +
            `ㅤMove Logs: ${resolveChannel(config.moveLogChannelId)}\n` +
            `ㅤUnjail Logs: ${resolveChannel(config.unjailLogChannelId)}\n` +
            `ㅤVerify Log Channel: ${resolveChannel(config.verifyLogChannelId)}`
        }
      )
      .setFooter({ text: `Server: ${guild.name}` })
      .setTimestamp();

    message.reply({ embeds: [embed] });
  }
};
