const { EmbedBuilder, PermissionsBitField } = require('discord.js');
const { getConfig } = require('../db');
module.exports = {
  name: 'unwarn',
  description: 'Remove the latest warning from a member',
  async execute(message, args, client, db, config, prefixUsed) {
    const prefix = prefixUsed || '+';

    if (!args[1]) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setAuthor({ name: '⌘ Command' })
            .setDescription([
              '<:icons8cmd64:1396276488625586197>   Remove the most recent warn from a user.',
              '```',
              `   ⮑  ${prefix}unwarn <@user|ID>`,
              '```'
            ].join('\n'))
            .setFooter({ text: '𝐀𝐋𝐓 𝐅𝟒    • Commands 𝐀𝐋𝐓 𝐅𝟒 ' })
            .setColor(0x2f3136)
            .setTimestamp()
        ]
      });
    }

    const allowed = message.member.roles.cache.some(r => config.staffRoleIds.includes(r.id)) ||
      message.member.permissions.has(PermissionsBitField.Flags.Administrator);

    if (!allowed) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setDescription("<a:Warning:1383779546033160212>  Only **staff members** or **admins** can use this command.")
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

    // Check last warn
    db.get(`
      SELECT rowid, * FROM warns 
      WHERE guildId = ? AND userId = ?
      ORDER BY date DESC LIMIT 1
    `, [message.guild.id, member.id], (err, row) => {
      if (err || !row) {
        return message.reply({
          embeds: [new EmbedBuilder()
            .setDescription("❌ No warn found for this member.")
            .setColor(0x2f3136)
          ]
        });
      }

      // Remove last warn
      db.run(`DELETE FROM warns WHERE rowid = ?`, [row.rowid]);

      // Log channel
      message.guild.channels.fetch(config.warnLogChannelId).then(logChannel => {
        if (logChannel) {
          logChannel.send({
            embeds: [
              new EmbedBuilder()
                .setAuthor({ name: `• Unwarn Logs`, iconURL: message.guild.iconURL() })
                .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
                .addFields(
                  { name: "➥ Member", value: `**${member.user.tag}** (\`${member.id}\`)` },
                  { name: "➥ Removed by", value: `**${message.author.tag}** (\`${message.author.id}\`)` },
                  { name: "➥ Original Reason", value: row.reason || 'No reason provided' },
                  { name: "➥ Date of Original Warn", value: `<t:${Math.floor(new Date(row.date).getTime() / 1000)}:R>` }
                )
                .setFooter({ text: `${message.guild.name} • 𝐀𝐋𝐓 𝐅𝟒   `, iconURL: message.guild.iconURL() })
                .setColor(0x00FF99)
                .setTimestamp()
            ]
          });
        }
      }).catch(() => {});

      // Confirmation
      message.reply({
        embeds: [
          new EmbedBuilder()
            .setDescription(`<a:valid_yougataga_1:1385760540873195530> 〆 Last warn removed from ${member}`)
            .setColor(0x2f3136)
            .setTimestamp()
        ]
      });
    });
  }
};
