const { EmbedBuilder, PermissionsBitField } = require("discord.js");
const { getConfig } = require("../db");

module.exports = {
  name: "roleactive",
  description: "Give active roles to a member",
  async execute(message, args, client, db, config, prefixUsed) {
    const guildConfig = await getConfig(message.guild.id);
    const isStaff = guildConfig?.staffRoleIds?.some(id => message.member.roles.cache.has(id));
    const isAdmin = message.member.permissions.has(PermissionsBitField.Flags.Administrator);

    if (!isStaff && !isAdmin) {
      return message.reply({ embeds: [new EmbedBuilder().setDescription("⛔ Only staff or admins can use this command.").setColor(0x2f3136)] });
    }

    const target = message.mentions.members.first() || await message.guild.members.fetch(args[0]).catch(() => null);
    if (!target) return message.reply({ embeds: [new EmbedBuilder().setDescription("❌ Member not found.").setColor(0x2f3136)] });

    try {
      await target.roles.add(["1395789428114325547", "1395784693097693365"]);
      return message.reply({ embeds: [new EmbedBuilder().setDescription(`<a:M_SYyess:1385758096655384626>  Roles **active** added to ${target}`).setColor(0x2f3136)] });
    } catch {
      return message.reply({ embeds: [new EmbedBuilder().setDescription("⚠️ Failed to add roles. Check my permissions.").setColor(0x2f3136)] });
    }
  }
};
