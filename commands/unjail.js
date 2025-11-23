const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionsBitField } = require('discord.js');
const { getConfig } = require('../db');
const globalConfig = require('../config.json');

module.exports = {
  name: 'unjail',
  description: 'Remove jail role from a member',
  async execute(message, args, client, db, config, prefixUsed) {
    const prefix = prefixUsed || '+';
    const guildConfig = await getConfig(message.guild.id);
    if (!guildConfig) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setDescription("❌ This server is not configured yet. Use `/setup`.")
          .setColor(0x2f3136)
        ]
      });
    }

    const isStaff = guildConfig.staffRoleIds?.some(id => message.member.roles.cache.has(id));
    const isAdmin = message.member.permissions.has(PermissionsBitField.Flags.Administrator);
    if (!isStaff && !isAdmin) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setDescription("⛔ You don't have permission to use this command.")
          .setColor(0x2f3136)
        ]
      });
    }

    if (!args[1]) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setAuthor({ name: '⌘ Command' })
            .setDescription([
              '<:icons8cmd64:1396276488625586197>   Unjail a previously jailed member.',
              '```',
              `   ⮑  ${prefix}unjail <@user|ID>`,
              '```'
            ].join('\n'))
            .setFooter({ text: '𝐀𝐋𝐓 𝐅𝟒    • Commands 𝐀𝐋𝐓 𝐅𝟒 ' })
            .setColor(0x2f3136)
            .setTimestamp()
        ]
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
          .setDescription("❌ Member not found.")
          .setColor(0x2f3136)
        ]
      });
    }

    if (!member.roles.cache.has(guildConfig.jailRoleId)) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setDescription("❌ This member is not jailed.")
          .setColor(0x2f3136)
        ]
      });
    }

    db.get("SELECT roles FROM jailBackup WHERE guildId = ? AND userId = ?", [message.guild.id, member.id], async (err, row) => {
      if (err || !row) {
        return message.reply({
          embeds: [new EmbedBuilder()
            .setDescription("⚠️ No role backup found for this member.")
            .setColor(0x2f3136)
          ]
        });
      }

      const rolesToRestore = row.roles.split(',').filter(r => r !== guildConfig.jailRoleId);

      try {
        await member.roles.set(rolesToRestore);
        db.run("DELETE FROM jailBackup WHERE guildId = ? AND userId = ?", [message.guild.id, member.id]);

        // سجل unjail فـ jailLogs
        db.run(
          "CREATE TABLE IF NOT EXISTS jailLogs (guildId TEXT, userId TEXT, action TEXT, staffId TEXT, reason TEXT, date TEXT)"
        );
        db.run(
          "INSERT INTO jailLogs (guildId, userId, action, staffId, reason, date) VALUES (?, ?, ?, ?, ?, ?)",
          [message.guild.id, member.id, "unjail", message.author.id, "Unjail command", new Date().toISOString()]
        );
      } catch {
        return message.reply({
          embeds: [new EmbedBuilder()
            .setDescription("❌ Failed to restore roles.")
            .setColor(0x2f3136)
          ]
        });
      }

      // DM مع زر VC Tempy
      await member.send({
        embeds: [
          new EmbedBuilder()
            .setTitle(`<a:peepoclap:1387137559959961752> You have been unjailed in ${message.guild.name}`)
            .setColor(0x2f3136)
            .setImage(globalConfig?.banners?.unjail?.dm || null)
            .setTimestamp()
        ],
        components: [
          new ActionRowBuilder().addComponents(
            new ButtonBuilder()
              .setLabel('VC Tempy')
              .setStyle(ButtonStyle.Link)
              .setEmoji('🎙️')
              .setURL('https://canary.discord.com/channels/958340966396350514/1409649277952851968')
          )
        ]
      }).catch(() => {});

      // Logs channel
      const logChannel = await message.guild.channels.fetch(guildConfig.unjailLogChannelId).catch(() => null);
      if (logChannel) {
        logChannel.send({
          embeds: [
            new EmbedBuilder()
              .setAuthor({ name: `${message.guild.name} • Unjail Logs`, iconURL: message.guild.iconURL() })
              .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
              .addFields(
                { name: "➥ Member", value: `${member} | \`${member.id}\`` },
                { name: "➥ Admin", value: `${message.author} | \`${message.author.id}\`` },
                { name: "➥ Time", value: `<t:${Math.floor(Date.now() / 1000)}:R>` }
              )
              .setImage(globalConfig?.banners?.unjail?.log || null)
              .setFooter({ text: `${message.guild.name} • 𝐀𝐋𝐓 𝐅𝟒   `, iconURL: message.guild.iconURL() })
              .setColor(0x2f3136)
              .setTimestamp()
          ]
        });
      }

      return message.reply({
        embeds: [new EmbedBuilder()
          .setDescription(`<a:valid_yougataga_1:1385760540873195530> 〆 Unjail successful.`)
          .setColor(0x2f3136)
        ]
      });
    });
  }
};
