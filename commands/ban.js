const { EmbedBuilder } = require('discord.js');
const { getConfig } = require('../db');
const globalConfig = require('../config.json');
module.exports = {
  name: 'ban',
  description: 'Ban a member with a reason',
  async execute(message, args, client, db, config, prefixUsed) {
    const prefix = prefixUsed || '+';
    const guildId = message.guild.id;
    if (!config) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setDescription('❌ This server is not configured. Use `/setup`.')
          .setColor(0x2f3136)
        ]
      });
    }

    

    const isBanAuthorized =
      config.banRoleIds?.some(id => message.member.roles.cache.has(id)) ||
      config.banUserIds?.includes(message.author.id);

    if (!isBanAuthorized) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setDescription('⛔ You do not have permission to ban members.')
          .setColor(0x2f3136)
        ]
      });
    }

    if (!args[1]) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setAuthor({ name: '⌘ Command' })
          .setDescription([
            '<:icons8cmd64:1396276488625586197>   Ban a member from the server.',
            '```',
            `   ⮑  ${prefix}ban <@user|ID> [reason]`,
            '```'
          ].join('\n'))
          .setColor(0x2f3136)
          .setFooter({ text: '𝐀𝐋𝐓 𝐅𝟒 • Commands ' })
          .setTimestamp()]
      });
    }

    const mention = args[1].match(/^<@!?(\d+)>$/);
    const userId = mention ? mention[1] : args[1];

    let member;
    try {
      member = await message.guild.members.fetch(userId);
    } catch {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setDescription('❌ Member not found.')
          .setColor(0x2f3136)
        ]
      });
    }
    if (member.user.bot) {
  return message.reply({
    embeds: [new EmbedBuilder()
      .setDescription("❌ You cannot Ban a bot Azebi.")
      .setColor(0x2f3136).setTimestamp()]
  });
}

    if (member.id === message.author.id) {
  return message.reply({
    embeds: [new EmbedBuilder()
      .setDescription("❌ You cannot ban yourself.")
      .setColor(0x2f3136)
    ]
  });
}
const botMember = message.guild.members.me;

if (message.author.id !== message.guild.ownerId) {
  const targetPosition = member.roles.highest.position;
  const authorPosition = message.member.roles.highest.position;
  const botPosition = botMember.roles.highest.position;

  if (targetPosition >= authorPosition) {
    return message.reply({
      embeds: [new EmbedBuilder()
        .setDescription("❌ You do not have permission to ban someone with a higher or equal role than you.")
        .setColor(0x2f3136)
      ]
    });
  }

  if (targetPosition >= botPosition) {
    return message.reply({
      embeds: [new EmbedBuilder()
        .setDescription("❌ I cannot ban this member because their role is higher or equal to mine.")
        .setColor(0x2f3136)
      ]
    });
  }
}

    if (!member.bannable) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setDescription("❌ I can't ban this member (likely due to role hierarchy or missing permissions).")
          .setColor(0x2f3136)
        ]
      });
    }

    const reason = args.slice(2).join(" ") || "No reason provided.";

    // Attempt DM
    await member.send({
      embeds: [
        new EmbedBuilder()
          .setTitle(`<a:4889_Banned:1388628564018069747> You have been banned from ${message.guild.name}`)
          .setDescription(`> 📝 Reason: ${reason}`)
          .setImage(globalConfig?.banners?.ban?.dm || null)
          .setColor(0x2f3136)
          .setTimestamp()
      ]
    }).catch(() => {});

    // Ban the member
    const banSuccess = await member.ban({ reason }).catch(() => null);
    if (!banSuccess) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setDescription('❌ Failed to ban the member.')
          .setColor(0x2f3136)
        ]
      });
    }

    // Log to log channel
    const logChannel = await message.guild.channels.fetch(config.banLogChannelId).catch(() => null);
    if (logChannel) {
      logChannel.send({
        embeds: [
          new EmbedBuilder()
            .setAuthor({ name: `${message.guild.name} • Ban Logs`, iconURL: message.guild.iconURL() })
            .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
            .addFields(
              { name: '➥ Member', value: `${member} | \`${member.id}\`` },
              { name: '➥ Admin', value: `${message.author} | \`${message.author.id}\`` },
              { name: '➥ Reason', value: reason },
              { name: '➥ Time', value: `<t:${Math.floor(Date.now() / 1000)}:R>` }
            )
            .setImage(globalConfig?.banners?.ban?.log || null)
            .setFooter({ text: `${message.guild.name} • Lilia ザウ`, iconURL: message.guild.iconURL() })
            .setColor(0x2f3136)
            .setTimestamp()
        ]
      });
    }

    // Final confirmation
    return message.reply({
      embeds: [
        new EmbedBuilder()
          .setDescription(`<a:4889_Banned:1388628564018069747> 〆 Member has been banned.`)
          .setColor(0x2f3136)
      ]
    });
  }
};
