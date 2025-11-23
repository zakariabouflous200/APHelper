const { EmbedBuilder, PermissionsBitField } = require("discord.js");

module.exports = {
  name: "jailogs",
  description: "Show jail history of a member",
  async execute(message, args, client, db, config) {
    const prefix = config.prefix || "+";

    // Check staff / admin permission
    const isStaff = message.member.roles.cache.some(r => config.staffRoleIds.includes(r.id)) ||
      message.member.permissions.has(PermissionsBitField.Flags.Administrator);

    if (!isStaff) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setDescription("<a:Warning:1383779546033160212> Only **staff members** or **admins** can use this command.")
            .setColor(0x2f3136)
            .setTimestamp(),
        ],
      });
    }

    // Argument check
    if (!args[1]) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setTitle("⌘ Command")
            .setDescription([
              "View jail/un-jail history of a member:",
              "```",
              `   ⮑  ${prefix}jailogs <@user|ID|username>`,
              "```",
            ].join("\n"))
            .setColor(0x2f3136)
            .setTimestamp(),
        ],
      });
    }

    // Try to extract mention or ID
    const mention = args[1].match(/^<@!?(\d+)>$/);
    let userId = mention ? mention[1] : args[1];

    let member;
    try {
      // First try by ID
      member = await message.guild.members.fetch(userId).catch(() => null);

      // If not found and user wrote username
      if (!member) {
        const searchName = args.slice(1).join(" ").toLowerCase();
        member = message.guild.members.cache.find(m =>
          m.user.username.toLowerCase().includes(searchName) ||
          (m.nickname && m.nickname.toLowerCase().includes(searchName))
        );
        if (member) userId = member.id;
      }
    } catch {
      member = null;
    }

    if (!member) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setDescription("❌ Member not found.")
            .setColor(0x2f3136),
        ],
      });
    }

    // Get logs from DB
    let logs = [];
    await new Promise((resolve) => {
      db.all(
        "SELECT * FROM jailLogs WHERE guildId = ? AND userId = ? ORDER BY date ASC",
        [message.guild.id, userId],
        (err, rows) => {
          if (!err && rows) logs = rows;
          resolve();
        }
      );
    });

    if (logs.length === 0) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setDescription(`✅ No jail history found for ${member}.`)
            .setColor(0x2f3136),
        ],
      });
    }

    const jailedCount = logs.filter((l) => l.action === "jail").length;
    const unjailedCount = logs.filter((l) => l.action === "unjail").length;

    const embed = new EmbedBuilder()
      .setTitle(`📚 Jail Logs for ${member.user.tag}`)
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
      .setColor(0x2f3136)
      .setFooter({
        text: `Total: ${jailedCount} jailed • ${unjailedCount} unjailed`,
      })
      .setTimestamp();

    logs.forEach((log, i) => {
      embed.addFields({
        name: `${log.action === "jail" ? "🚨 Jailed" : "✅ Unjailed"} #${i + 1}`,
        value:
          `> **By:** <@${log.staffId}>\n` +
          (log.reason ? `> **Reason:** ${log.reason}\n` : "") +
          `> **Date:** <t:${Math.floor(new Date(log.date).getTime() / 1000)}:R>`,
      });
    });

    return message.reply({ embeds: [embed] });
  },
};
