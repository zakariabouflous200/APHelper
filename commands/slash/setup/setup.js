const { SlashCommandBuilder, PermissionFlagsBits, ChannelType, EmbedBuilder } = require('discord.js');
const { saveConfig, getConfig } = require('../../../db');

// Fonction pour extraire un rôle ID à partir d'un tag <@&...> ou ID brut
function extractRoleId(input) {
  if (!input) return null;
  const match = input.match(/^<@&(\d+)>$/);
  return match ? match[1] : input;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Configure server settings')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)

    // --- Verif ---
    .addSubcommand(sub =>
      sub.setName('verif')
        .setDescription('Setup verification roles')
        .addChannelOption(opt => opt.setName('log_channel').setDescription('Log channel').setRequired(true))
        .addStringOption(opt => opt.setName('boy').setDescription('Boy role or ID').setRequired(false))
        .addStringOption(opt => opt.setName('girl').setDescription('Girl role or ID').setRequired(false))
        .addStringOption(opt => opt.setName('no_verify').setDescription('No-verify role or ID').setRequired(false))
    )

    // --- Jail ---
    .addSubcommand(sub =>
      sub.setName('jail')
        .setDescription('Setup jail settings')
        .addChannelOption(opt => opt.setName('log_channel').setDescription('Jail log channel').setRequired(true))
        .addChannelOption(opt => opt.setName('unjail_log_channel').setDescription('Unjail log channel').setRequired(true))
        .addStringOption(opt => opt.setName('jail_role').setDescription('Jail role or ID').setRequired(false))
        .addStringOption(opt => opt.setName('booster_role').setDescription('Booster role or ID').setRequired(false))
    )

    // --- Staff ---
    .addSubcommand(sub =>
      sub.setName('staff')
        .setDescription('Setup staff roles')
        .addStringOption(opt => opt.setName('role1').setDescription('Staff role 1').setRequired(true))
        .addStringOption(opt => opt.setName('role2').setDescription('Staff role 2').setRequired(false))
        .addStringOption(opt => opt.setName('role3').setDescription('Staff role 3').setRequired(false))
        .addStringOption(opt => opt.setName('role4').setDescription('Staff role 4').setRequired(false))
    )

    // --- Ban ---
    .addSubcommand(sub =>
      sub.setName('ban')
        .setDescription('Setup ban system')
        .addStringOption(opt => opt.setName('ban_role1').setDescription('Ban role 1').setRequired(true))
        .addChannelOption(opt => opt.setName('ban_log').setDescription('Ban log channel').setRequired(true))
        .addChannelOption(opt => opt.setName('unban_log').setDescription('Unban log channel').setRequired(true))
        .addStringOption(opt => opt.setName('ban_role2').setDescription('Ban role 2').setRequired(false))
        .addUserOption(opt => opt.setName('ban_user1').setDescription('Authorized user 1').setRequired(false))
        .addUserOption(opt => opt.setName('ban_user2').setDescription('Authorized user 2').setRequired(false))
    )

    // --- Guild Tags ---
    .addSubcommand(sub =>
      sub.setName('guild')
        .setDescription('Setup server tags')
        .addStringOption(opt => opt.setName('tagboy').setDescription('Tag for boys').setRequired(false))
        .addStringOption(opt => opt.setName('taggirl').setDescription('Tag for girls').setRequired(false))
    )

    // --- Warn Logs ---
    .addSubcommand(sub =>
      sub.setName('set_logs_warn')
        .setDescription('Set warn log channel')
        .addChannelOption(opt => opt.setName('channel').setDescription('Warn logs channel').addChannelTypes(ChannelType.GuildText).setRequired(true))
    )

    // --- Voice Move Logs ---
    .addSubcommand(sub =>
      sub.setName('set_logs_move')
        .setDescription('Set voice movement log channel')
        .addChannelOption(opt => opt.setName('channel').setDescription('Voice move log channel').addChannelTypes(ChannelType.GuildText).setRequired(true))
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;
    const guildName = interaction.guild.name;

    const member = interaction.member;
    const botMember = await interaction.guild.members.fetch(interaction.client.user.id);

    const isOwner = interaction.user.id === interaction.guild.ownerId;
    const isAdmin = member.permissions.has(PermissionFlagsBits.Administrator);
    const hasHigherRole = member.roles.highest.comparePositionTo(botMember.roles.highest) > 0;

    if (!isOwner && (!isAdmin || !hasHigherRole)) {
      const embed = new EmbedBuilder()
        .setTitle('<a:Warning:1383779546033160212> Permission Denied')
        .setDescription('Only the server owner or an admin with a role **above the bot** can use this command.')
        .setColor('Red');
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    let config = await getConfig(guildId) || {};
    config.guildId = guildId;
    config.guildName = guildName;

    // --- Verif ---
    if (sub === 'verif') {
      config.boyRoleId = extractRoleId(interaction.options.getString('boy'));
      config.girlRoleId = extractRoleId(interaction.options.getString('girl'));
      config.noVerifyRoleId = extractRoleId(interaction.options.getString('no_verify'));
      config.verifyLogChannelId = interaction.options.getChannel('log_channel').id;
    }

    // --- Jail ---
    if (sub === 'jail') {
      config.jailRoleId = extractRoleId(interaction.options.getString('jail_role'));
      config.boosterRoleId = extractRoleId(interaction.options.getString('booster_role'));
      config.jailLogChannelId = interaction.options.getChannel('log_channel').id;
      config.unjailLogChannelId = interaction.options.getChannel('unjail_log_channel').id;
    }

    // --- Staff ---
    if (sub === 'staff') {
      config.staffRoleIds = [
        extractRoleId(interaction.options.getString('role1')),
        extractRoleId(interaction.options.getString('role2')),
        extractRoleId(interaction.options.getString('role3')),
        extractRoleId(interaction.options.getString('role4')),
      ].filter(Boolean);
    }

    // --- Ban ---
    if (sub === 'ban') {
      config.banRoleIds = [
        extractRoleId(interaction.options.getString('ban_role1')),
        extractRoleId(interaction.options.getString('ban_role2'))
      ].filter(Boolean);
      config.banUserIds = [
        interaction.options.getUser('ban_user1')?.id,
        interaction.options.getUser('ban_user2')?.id
      ].filter(Boolean);
      config.banLogChannelId = interaction.options.getChannel('ban_log').id;
      config.unbanLogChannelId = interaction.options.getChannel('unban_log').id;
    }

    // --- Guild Tags ---
    if (sub === 'guild') {
      config.tagBoy = interaction.options.getString('tagboy') || null;
      config.tagGirl = interaction.options.getString('taggirl') || null;
    }

    // --- Warn Logs ---
    if (sub === 'set_logs_warn') {
      config.warnLogChannelId = interaction.options.getChannel('channel').id;
    }

    // --- Voice Move Logs ---
    if (sub === 'set_logs_move') {
      config.moveLogChannelId = interaction.options.getChannel('channel').id;
    }

    await saveConfig(guildId, config);

    const embed = new EmbedBuilder()
      .setTitle('<a:verify:1387136120856383528> Configuration Saved')
      .setDescription(`Subcommand: \`${sub}\`\nSettings successfully saved for this server.`)
      .setColor(0x2f3136)
      .setTimestamp();

    return interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
