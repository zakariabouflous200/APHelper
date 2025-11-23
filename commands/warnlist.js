const { EmbedBuilder } = require('discord.js');
const globalConfig = require('../config.json');

module.exports = {
  name: 'warnlist',
  description: 'Show all warns for a specific member',
  async execute(message, args, client, db, config) {
    const prefix = config.prefix || '+';

    if (!args[1]) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setAuthor({ name: '⌘ Command' })
            .setDescription([
              '<:icons8cmd64:1396276488625586197>   View all warns for a member.',
              '```',
              `   ⮑  ${prefix}warnlist <@user|ID>`,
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
        embeds: [
          new EmbedBuilder()
            .setDescription('❌ Member not found.')
            .setColor(0x2f3136)
        ]
      });
    }

    db.all("SELECT * FROM warns WHERE guildId = ? AND userId = ?", [message.guild.id, member.id], (err, rows) => {
      if (err) {
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setDescription('❌ Database error.')
              .setColor(0x2f3136)
          ]
        });
      }

      if (!rows || rows.length === 0) {
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setDescription(`<a:Verify:1383792072821313566>  No warns found for ${member}.`)
              .setColor(0x2f3136)
          ]
        });
      }

      const embed = new EmbedBuilder()
        .setTitle(`Warns for ${member.user.tag}`)
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .setColor(0xFFA500)
        .setFooter({ text: `Total: ${rows.length} warn(s)` })
        .setTimestamp();

      rows.forEach((row, i) => {
        embed.addFields({
          name: `⚠️ Warn #${i + 1}`,
          value: `> **Reason:** ${row.reason}\n> **By:** <@${row.staffId}>\n> **Date:** <t:${Math.floor(new Date(row.date).getTime() / 1000)}:R>`
        });
      });

      message.reply({ embeds: [embed] });
    });
  }
};
