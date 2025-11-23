const { EmbedBuilder, PermissionsBitField } = require('discord.js');
const fs = require('fs');

module.exports = {
  name: 'anti-webhook',
  description: 'Enable or disable the anti-webhook system.',
  async execute(message, args, client, db, config) {
    const prefix = config?.prefix || '+';

    const botMember = await message.guild.members.fetch(client.user.id);
    const authorMember = message.member;

    const whitelistData = JSON.parse(fs.readFileSync('./whitelist.json', 'utf-8'));
    const userWhitelist = whitelistData?.[message.guild.id]?.userIds || [];

    const isOwner = message.guild.ownerId === authorMember.id;
    const isAdmin = authorMember.permissions.has(PermissionsBitField.Flags.Administrator);
    const isAboveBot = authorMember.roles.highest.comparePositionTo(botMember.roles.highest) > 0;
    const isWhitelistedUser = userWhitelist.includes(authorMember.id);

    if (!isOwner && (!isAdmin || !isAboveBot) && !isWhitelistedUser) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setTitle('⛔ Permission Denied')
            .setDescription('Only the **server owner**, a **whitelisted user**, or an **admin with a higher role than the bot** can use this command.')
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
              '<:icons8cmd64:1396276488625586197>   Enable or disable the anti-webhook system.',
              '```',
              `   ⮑  ${prefix}anti-webhook <on|off>  `,
              '```'
            ].join('\n'))
            .setColor(0x2f3136)
            .setFooter({ text: '𝐀𝐋𝐓 𝐅𝟒    • Commands 𝐀𝐋𝐓 𝐅𝟒 ' })
            .setTimestamp()
        ]
      });
    }

    config.antiWebhook = sub === 'on';

    db.run(
      `UPDATE config SET data = ? WHERE guildId = ?`,
      [JSON.stringify(config), message.guild.id],
      err => {
        if (err) {
          console.error('[SQLite Error] anti-webhook:', err);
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
              .setDescription(`<:webhokremovebgpreview:1396276469973385357> Anti-webhook protection has been **${sub === 'on' ? 'enabled' : 'disabled'}**.`)
              .setColor(0x2f3136)
          ]
        });
      }
    );
  }
};
