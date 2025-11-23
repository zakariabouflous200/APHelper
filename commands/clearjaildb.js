const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } = require('discord.js');

module.exports = {
  name: 'clearjaildb',
  description: 'Clear the entire jail backup database (admin only, with confirmation)',
  execute: async (message, args, client, db, config) => {
    if (message.guild.id !== config.allowedGuildId) return;

    const ownerIds = ['1202396567093387327', '1150784014513340467'];
    if (!ownerIds.includes(message.author.id)) {
      return message.reply("```❌ You do not have permission to run this command.```");
    }

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('confirm_clear')
        .setLabel('✅ Confirm')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('cancel_clear')
        .setLabel('❌ Cancel')
        .setStyle(ButtonStyle.Secondary)
    );

    const embed = new EmbedBuilder()
      .setTitle('⚠️ Confirm Jail DB Reset')
      .setDescription('Are you sure you want to permanently delete all jail backups for this server?\nThis action **cannot** be undone.')
      .setColor(0x2f3136)
      .setTimestamp();

    const confirmationMessage = await message.reply({ embeds: [embed], components: [row] });

    const collector = confirmationMessage.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: 15000,
      max: 1
    });

    collector.on('collect', async interaction => {
      if (interaction.user.id !== message.author.id) {
        return interaction.reply({ content: "❌ You are not authorized to interact with this confirmation.", ephemeral: true });
      }

      if (interaction.customId === 'confirm_clear') {
        db.run("DELETE FROM jailBackup WHERE guildId = ?", [message.guild.id], function (err) {
          if (err) {
            return interaction.update({
              content: "❌ Error while clearing the jail database.",
              components: [],
              embeds: []
            });
          }

          return interaction.update({
            content: `<a:valid_yougataga_1:1385760540873195530>  〆 Jail database cleared for **${message.guild.name}**.`,
            components: [],
            embeds: []
          });
        });
      } else if (interaction.customId === 'cancel_clear') {
        return interaction.update({
          content: "❌ Jail database reset cancelled.",
          components: [],
          embeds: []
        });
      }
    });

    collector.on('end', collected => {
      if (collected.size === 0) {
        confirmationMessage.edit({
          content: "⌛ Confirmation timed out. No changes were made.",
          components: [],
          embeds: []
        });
      }
    });
  }
};
