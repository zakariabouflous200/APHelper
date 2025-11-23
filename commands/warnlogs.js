const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");

module.exports = {
  name: "warnlogs",
  description: "Show all warn logs in this server (paginated)",
  async execute(message, args, client, db, config) {
    // Fetch all warns for this guild
    let rows = [];
    await new Promise((resolve) => {
      db.all("SELECT * FROM warns WHERE guildId = ?", [message.guild.id], (err, data) => {
        if (!err && data) rows = data;
        resolve();
      });
    });

    if (rows.length === 0) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setDescription("✅ No warns found in this server.")
            .setColor(0x2f3136),
        ],
      });
    }

    // Pagination variables
    const warnsPerPage = 5;
    let currentPage = 0;
    const totalPages = Math.ceil(rows.length / warnsPerPage);

    // Function to build embed for a given page
    const buildEmbed = (page) => {
      const start = page * warnsPerPage;
      const end = start + warnsPerPage;
      const sliced = rows.slice(start, end);

      const embed = new EmbedBuilder()
        .setTitle(`⚠️ Warn Logs (${rows.length} total)`)
        .setColor(0xFFA500)
        .setFooter({ text: `Page ${page + 1} of ${totalPages}` })
        .setTimestamp();

      sliced.forEach((row, i) => {
        embed.addFields({
          name: `#${start + i + 1} • User <@${row.userId}>`,
          value:
            `> **Reason:** ${row.reason}\n` +
            `> **By:** <@${row.staffId}>\n` +
            `> **Date:** <t:${Math.floor(new Date(row.date).getTime() / 1000)}:R>`,
        });
      });

      return embed;
    };

    // First embed
    const embedMessage = await message.reply({
      embeds: [buildEmbed(currentPage)],
      components: [
        new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId("prev")
            .setLabel("⬅️")
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(true),
          new ButtonBuilder()
            .setCustomId("next")
            .setLabel("➡️")
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(totalPages <= 1)
        ),
      ],
    });

    // Collector for buttons
    const collector = embedMessage.createMessageComponentCollector({
      time: 1000 * 60 * 5, // 5 min
    });

    collector.on("collect", async (interaction) => {
      if (interaction.user.id !== message.author.id) {
        return interaction.reply({
          content: "❌ Only the command author can use these buttons.",
          ephemeral: true,
        });
      }

      if (interaction.customId === "prev") {
        currentPage--;
      } else if (interaction.customId === "next") {
        currentPage++;
      }

      await interaction.update({
        embeds: [buildEmbed(currentPage)],
        components: [
          new ActionRowBuilder().addComponents(
            new ButtonBuilder()
              .setCustomId("prev")
              .setLabel("⬅️")
              .setStyle(ButtonStyle.Secondary)
              .setDisabled(currentPage === 0),
            new ButtonBuilder()
              .setCustomId("next")
              .setLabel("➡️")
              .setStyle(ButtonStyle.Secondary)
              .setDisabled(currentPage === totalPages - 1)
          ),
        ],
      });
    });

    collector.on("end", async () => {
      await embedMessage.edit({
        components: [
          new ActionRowBuilder().addComponents(
            new ButtonBuilder()
              .setCustomId("prev")
              .setLabel("⬅️")
              .setStyle(ButtonStyle.Secondary)
              .setDisabled(true),
            new ButtonBuilder()
              .setCustomId("next")
              .setLabel("➡️")
              .setStyle(ButtonStyle.Secondary)
              .setDisabled(true)
          ),
        ],
      });
    });
  },
};
