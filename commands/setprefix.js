const { EmbedBuilder, PermissionsBitField } = require('discord.js');
const { saveConfig } = require('../db');

module.exports = {
  name: 'setprefix',
  aliases: [],
  async execute(message, args, client, db, config) {
    const member = message.member;
    const botMember = message.guild.members.me;

    const isOwner = message.guild.ownerId === member.id;
    const isAdmin = member.permissions.has(PermissionsBitField.Flags.Administrator);
    const isAboveBot = member.roles.highest.comparePositionTo(botMember.roles.highest) > 0;

    if (!isOwner && (!isAdmin || !isAboveBot)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor('Red')
            .setTitle('⛔ Permission Denied')
            .setDescription('Only the **server owner** or an **admin with a higher role than the bot** can change the prefix.')
        ]
      });
    }

    const newPrefix = args[1];
    const currentPrefix = config?.prefix || '+';

    if (!newPrefix) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setAuthor({ name: '⌘ Command' })
            .setDescription([
              '<:icons8cmd64:1396276488625586197>   Change the command prefix for this server.',
              '```',
              `   ⮑  ${currentPrefix}setprefix <new_prefix>`,
              '```'
            ].join('\n'))
            .setFooter({ text: '𝐀𝐋𝐓 𝐅𝟒    • Commands 𝐀𝐋𝐓 𝐅𝟒 ' })
            .setColor(0x2f3136)
            .setTimestamp()
        ]
      });
    }

    if (newPrefix.length > 3) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor('Red')
            .setDescription('❌ The prefix must be 1 to 3 characters long.')
        ]
      });
    }

    db.run(`UPDATE config SET prefix = ? WHERE guildId = ?`, [newPrefix, message.guild.id], (err) => {
      if (err) {
        console.error('[DB ERROR]', err);
        return message.reply({
          embeds: [
            new EmbedBuilder()
              .setColor('Red')
              .setDescription('❌ Failed to update the prefix.')
          ]
        });
      }

      config.prefix = newPrefix;
      saveConfig(message.guild.id, config);

      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor('Green')
            .setDescription(`<a:verify:1387136120856383528>  Prefix has been successfully updated to \`${newPrefix}\``)
        ]
      });
    });
  }
};
