const { EmbedBuilder, PermissionsBitField } = require('discord.js');
const { getConfig } = require('../db');

module.exports = {
  name: 'unban',
  description: 'Unban a user by ID',
  async execute(message, args, client, db, config, prefixUsed) {
    const prefix = prefixUsed || '+';
    const guildConfig = await getConfig(message.guild.id);
    if (!guildConfig) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setDescription('❌ This server is not configured. Use `/setup`.')
          .setColor(0x2f3136)
        ]
      });
    }

    const isBanAuthorized =
      guildConfig.banRoleIds?.some(id => message.member.roles.cache.has(id)) ||
      guildConfig.banUserIds?.includes(message.author.id) ||
      message.member.permissions.has(PermissionsBitField.Flags.Administrator);

    if (!isBanAuthorized) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setDescription("⛔ You don't have permission to unban users.")
          .setColor(0x2f3136)
        ]
      });
    }

    const userId = args[1];

    if (!userId) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setAuthor({ name: '⌘ Command' })
          .setDescription([
            '<:icons8cmd64:1396276488625586197>   Unban a user by their Discord ID.',
            '```',
            `   ⮑  ${prefix}unban <user_id>`,
            '```'
          ].join('\n'))
          .setFooter({ text: '𝐀𝐋𝐓 𝐅𝟒    • Commands 𝐀𝐋𝐓 𝐅𝟒 ' })
          .setColor(0x2f3136)
          .setTimestamp()
        ]
      });
    }

    try {
      await message.guild.members.unban(userId);
    } catch {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setDescription("❌ Failed to unban. The user may not be banned.")
          .setColor(0x2f3136)
        ]
      });
    }

    const logChannel = await message.guild.channels.fetch(guildConfig.unbanLogChannelId).catch(() => null);
    if (logChannel) {
      logChannel.send({
        embeds: [
          new EmbedBuilder()
            .setAuthor({ name: `${message.guild.name} • Unban Logs`, iconURL: message.guild.iconURL() })
            .addFields(
              { name: "➥ Unbanned User", value: `ID: \`${userId}\`` },
              { name: "➥ Admin", value: `${message.author} | \`${message.author.id}\`` },
              { name: "➥ Time", value: `<t:${Math.floor(Date.now() / 1000)}:R>` }
            )
            .setImage(guildConfig?.banners?.ban?.log || null)
            .setFooter({ text: `${message.guild.name} • 𝐀𝐋𝐓 𝐅𝟒   `, iconURL: message.guild.iconURL() })
            .setColor(0x2f3136)
            .setTimestamp()
        ]
      });
    }

    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setDescription(`<a:valid_yougataga_1:1385760540873195530> 〆 User has been unbanned.`)
          .setColor(0x2f3136)
      ]
    });
  }
};
