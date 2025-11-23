const { EmbedBuilder, PermissionsBitField } = require('discord.js');

module.exports = {
  name: 'anti-token',
  description: 'Enable or disable anti-token protection.',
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
              '<:icons8cmd64:1396276488625586197>   Enable or disable the anti-token system.',
              '```',
              `   ⮑  ${prefix}anti-token <on|off> `,
              '```'
            ].join('\n'))
            .setColor(0x2f3136)
            .setFooter({ text: '𝐀𝐋𝐓 𝐅𝟒    • Commands 𝐀𝐋𝐓 𝐅𝟒 ' })
            .setTimestamp()
        ]
      });
    }

    config.antiToken = sub === 'on';

    db.run(
      `UPDATE config SET data = ? WHERE guildId = ?`,
      [JSON.stringify(config), message.guild.id],
      err => {
        if (err) {
          console.error('[SQLite Error] anti-token:', err);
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
              .setDescription(`<:token:1397277445719326791>   Anti-token protection has been **${sub === 'on' ? 'enabled' : 'disabled'}**.`)
              .setColor(0x2f3136)
          ]
        });
      }
    );
  }
};
