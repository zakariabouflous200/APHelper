const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.db');

const authorizedDevs = ['1202396567093387327']; // Ajoute d'autres IDs si besoin

module.exports = {
  name: 'showprefix',
  description: 'Show the prefix of all servers using the bot',
  aliases: [],
  async execute(message, args, client) {
    if (!authorizedDevs.includes(message.author.id)) return;

    // Récupère tous les serveurs avec le bot encore dedans
    const rows = await new Promise((resolve, reject) => {
      db.all('SELECT guildId, prefix FROM config', (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    const filtered = [];
    for (const row of rows) {
      try {
        const guild = await client.guilds.fetch(row.guildId);
        if (guild) {
          filtered.push({
            name: guild.name,
            id: guild.id,
            prefix: row.prefix || '+'
          });
        }
      } catch (e) {} // Skip left servers
    }

    if (filtered.length === 0) {
      return message.reply({ content: 'No server found where the bot is still present.' });
    }

    // Pagination setup
    let page = 0;
    const perPage = 10;
    const totalPages = Math.ceil(filtered.length / perPage);

    const generateEmbed = () => {
      const slice = filtered.slice(page * perPage, (page + 1) * perPage);
      const lines = slice.map((s, i) =>
        `\`${page * perPage + i + 1}.\` **${s.name}** ┇ \`${s.prefix}\` ┇ \`${s.id}\``).join('\n');

      return new EmbedBuilder()
        .setTitle(`<:icons8server50:1392160489374748814>  Server Prefixes (${page + 1}/${totalPages})`)
        .setDescription(lines)
        .setColor(0x2f3136)
        .setFooter({ text: `Total: ${filtered.length} servers` })
        .setTimestamp();
    };

    const row = () =>
      new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('first').setLabel('<<').setStyle(ButtonStyle.Secondary).setDisabled(page === 0),
        new ButtonBuilder().setCustomId('prev').setLabel('<').setStyle(ButtonStyle.Secondary).setDisabled(page === 0),
        new ButtonBuilder().setCustomId('next').setLabel('>').setStyle(ButtonStyle.Secondary).setDisabled(page === totalPages - 1),
        new ButtonBuilder().setCustomId('last').setLabel('>>').setStyle(ButtonStyle.Secondary).setDisabled(page === totalPages - 1)
      );

    const msg = await message.channel.send({ embeds: [generateEmbed()], components: [row()] });

    const collector = msg.createMessageComponentCollector({
      filter: i => i.user.id === message.author.id,
      time: 5 * 60 * 1000
    });

    collector.on('collect', async i => {
      if (i.customId === 'first') page = 0;
      if (i.customId === 'prev') page = Math.max(0, page - 1);
      if (i.customId === 'next') page = Math.min(totalPages - 1, page + 1);
      if (i.customId === 'last') page = totalPages - 1;

      await i.update({ embeds: [generateEmbed()], components: [row()] });
    });

    collector.on('end', async () => {
      try {
        await msg.edit({ components: [] });
      } catch (e) {}
    });
  }
};
