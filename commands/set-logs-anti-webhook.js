const { EmbedBuilder, PermissionsBitField } = require('discord.js');

module.exports = {
  name: 'set-logs-anti-webhook',
  description: 'Set the log channel for the anti-webhook system',
  async execute(message, args, client, db, config, prefixUsed) {
    const prefix = prefixUsed || '+';
    const botMember = await message.guild.members.fetch(client.user.id);
    const authorMember = message.member;

    const isOwner = message.guild.ownerId === authorMember.id;
    const isAdmin = authorMember.permissions.has(PermissionsBitField.Flags.Administrator);
    const isAboveBot = authorMember.roles.highest.comparePositionTo(botMember.roles.highest) > 0;

    if (!isOwner && (!isAdmin || !isAboveBot)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setTitle('⛔ Permission Denied')
            .setDescription('Only the **server owner** or an **admin with a higher role than the bot** can configure the logs.')
            .setColor('Red')
        ]
      });
    }

    const channelId = args[1];

    if (!channelId) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setAuthor({ name: '⌘ Command' })
            .setDescription([
              '<:icons8cmd64:1396276488625586197>   Set the log channel for anti-webhook events.',
              '```',
              `   ⮑  ${prefix}set-logs-anti-webhook <channel_id>`,
              '```'
            ].join('\n'))
            .setFooter({ text: '𝐀𝐋𝐓 𝐅𝟒    • Commands 𝐀𝐋𝐓 𝐅𝟒 ' })
            .setColor(0x2f3136)
            .setTimestamp()
        ]
      });
    }

    if (!/^\d{17,19}$/.test(channelId)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setTitle('❌ Invalid Channel ID')
            .setDescription('Please provide a valid channel ID.\nExample: `+set-logs-anti-webhook 123456789012345678`')
            .setColor('Red')
        ]
      });
    }

    const channel = message.guild.channels.cache.get(channelId);
    if (!channel) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setTitle('❌ Channel Not Found')
            .setDescription('Make sure the channel exists and I can access it.')
            .setColor('Red')
        ]
      });
    }

    const perms = channel.permissionsFor(botMember);
    if (!perms?.has(PermissionsBitField.Flags.SendMessages)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setTitle('<a:Warning:1383779546033160212>  Missing Permissions')
            .setDescription(`I don't have permission to send messages in <#${channelId}>.`)
            .setColor('Red')
        ]
      });
    }

    config.antiWebhookLogChannelId = channelId;

    db.run(
      `INSERT OR REPLACE INTO config (guildId, data) VALUES (?, ?)`,
      [message.guild.id, JSON.stringify(config)],
      err => {
        if (err) {
          console.error('[DB ERROR] set-logs-anti-webhook:', err);
          return message.reply({
            embeds: [
              new EmbedBuilder()
                .setTitle('❌ Database Error')
                .setDescription('An error occurred while saving to the database.')
                .setColor('Red')
            ]
          });
        }

        // ✅ Styled Confirmation Embed
        const embed = new EmbedBuilder()
          .setAuthor({ name: `• 𝐀𝐋𝐓 𝐅𝟒    Logs •`, iconURL: message.guild.iconURL() })
          .addFields(
            { name: "➥ Configured By", value: `${message.author} | \`${message.author.id}\``, inline: false },
            { name: "➥ Log Type", value: `Anti-Webhook Logs`, inline: true },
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
