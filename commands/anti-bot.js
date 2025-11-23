const { EmbedBuilder, PermissionsBitField } = require('discord.js');

module.exports = {
  name: 'anti-bot',
  description: 'Enable or disable anti-bot protection.',
  async execute(message, args, client, db, config, prefix) {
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
            .setDescription('Only the **server owner** or an **admin with a higher role than the bot** can use this command.')
            .setColor(0x2f3136)
        ]
      });
    }

    const sub = args[1];

    if (!['on', 'off'].includes(sub)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setAuthor({ name: '⌘ Command' })
            .setDescription([
              '<:icons8cmd64:1396276488625586197>   Enable or disable the anti-bot system.',
              '```',
              `   ⮑  ${prefix}anti-bot <on|off>  `,
              '```'
            ].join('\n'))
            .setColor(0x2f3136)
            .setFooter({ text: '𝐀𝐋𝐓 𝐅𝟒    • Commands 𝐀𝐋𝐓 𝐅𝟒 ' })
            .setTimestamp()
        ]
      });
    }

    config.antiBot = sub === 'on';

    db.run(
      `UPDATE config SET data = ? WHERE guildId = ?`,
      [JSON.stringify(config), message.guild.id],
      err => {
        if (err) {
          console.error('[SQLITE ERROR] anti-bot:', err);
          return message.reply({
            embeds: [
              new EmbedBuilder()
                .setTitle('❌ Error')
                .setDescription('An error occurred while updating the configuration.')
                .setColor(0x2f3136)
            ]
          });
        }

        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setDescription(`<:nounnorobots456621removebgprevie:1396276476080296017>   Anti-bot protection has been **${sub === 'on' ? 'enabled' : 'disabled'}**.`)
              .setColor(0x2f3136)
          ]
        });
      }
    );
  }
};
