const { EmbedBuilder, PermissionsBitField } = require('discord.js');

module.exports = {
  name: 'set-logs-anti-link',
  description: 'Set the log channel for the anti-link system',
  async execute(message, args, client, db, config, prefixUsed) {
    const prefix = prefixUsed || '+';
    const botMember = await message.guild.members.fetch(client.user.id);
    const authorMember = message.member;

    const isOwner = message.guild.ownerId === authorMember.id;
    const isAdmin = authorMember.permissions.has(PermissionsBitField.Flags.Administrator);
    const isAboveBot = authorMember.roles.highest.comparePositionTo(botMember.roles.highest) > 0;

    if (!isOwner && (!isAdmin || !isAboveBot)) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setColor(0x2f3136)
          .setTitle("<a:Warning:1383779546033160212>  Permission Denied")
          .setDescription("Only the **owner**, or **admin above the bot** can configure logs.")
          .setTimestamp()]
      });
    }

    const channelId = args[1];
    if (!channelId) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setAuthor({ name: '⌘ Command' })
          .setDescription([
            '<:icons8cmd64:1396276488625586197>   Set the log channel for anti-link events.',
            '```',
            `   ⮑  ${prefix}set-logs-anti-link <channel_id>`,
            '```'
          ].join('\n'))
          .setFooter({ text: '𝐀𝐋𝐓 𝐅𝟒    • Commands 𝐀𝐋𝐓 𝐅𝟒 ' })
          .setColor(0x2f3136)
          .setTimestamp()]
      });
    }

    if (!/^\d{17,19}$/.test(channelId)) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setTitle('❌ Invalid Channel ID')
          .setDescription('Please provide a valid channel ID.\nExample: `123456789012345678`')
          .setColor(0x2f3136)]
      });
    }

    const channel = message.guild.channels.cache.get(channelId);
    if (!channel) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setTitle('❌ Channel Not Found')
          .setDescription('Make sure the channel exists and I can access it.')
          .setColor(0x2f3136)]
      });
    }

    const perms = channel.permissionsFor(botMember);
    if (!perms?.has(PermissionsBitField.Flags.SendMessages)) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setTitle('<a:Warning:1383779546033160212>  Missing Permissions')
          .setDescription(`I don't have permission to send messages in <#${channelId}>.`)
          .setColor(0x2f3136)]
      });
    }

    // ✅ Save config
    config.antiLinkLogChannelId = channelId;
    db.run(
      `INSERT OR REPLACE INTO config (guildId, data) VALUES (?, ?)`,
      [message.guild.id, JSON.stringify(config)],
      err => {
        if (err) {
          console.error('[DB ERROR] set-logs-anti-link:', err);
          return message.reply({
            embeds: [new EmbedBuilder()
              .setTitle('❌ Database Error')
              .setDescription('An error occurred while saving the configuration.')
              .setColor('Red')]
          });
        }

        // ✅ Styled confirmation embed
        const embed = new EmbedBuilder()
          .setAuthor({ name: `• 𝐀𝐋𝐓 𝐅𝟒    Logs •`, iconURL: message.guild.iconURL() })
          .addFields(
            { name: "➥ Configured By", value: `${message.author} | \`${message.author.id}\``, inline: false },
            { name: "➥ Log Type", value: `Anti-Link Logs`, inline: true },
            { name: "➥ Channel Set", value: `<#${channelId}>`, inline: true },
            { name: "➥ Time", value: `<t:${Math.floor(Date.now() / 1000)}:R>`, inline: false }
          )
          .setThumbnail(message.author.displayAvatarURL({ dynamic: true }))
          .setColor(0x2f3136)
          .setTimestamp()
          .setFooter({ text: `Server : ${message.guild.name}`, iconURL: message.guild.iconURL() });

        return message.channel.send({ embeds: [embed] });
      }
    );
  }
};
