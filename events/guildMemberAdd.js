const { EmbedBuilder, PermissionsBitField } = require('discord.js');
const fs = require('fs');

module.exports = async (member, db, getConfig) => {
  if (!member.guild || !member.user) return;
  if (!member.user.bot) return;

  const config = await getConfig(member.guild.id);
  if (!config || !config.antiBot) return;

  const botMember = member.guild.members.me;

  // Charger la whitelist
  let whitelist = {};
  try {
    whitelist = JSON.parse(fs.readFileSync('./whitelist.json', 'utf8'));
  } catch {
    whitelist = {};
  }

  const wl = whitelist[member.guild.id] || {
    userIds: [],
    botIds: [],
    roleIds: []
  };

  // Ne pas kick si le bot est whitelisté lui-même
  if (wl.botIds.includes(member.id)) return;

  // Vérifie qui a ajouté le bot (via audit logs)
  let inviterId = null;
  try {
    const auditLogs = await member.guild.fetchAuditLogs({ type: 28, limit: 5 }); // BOT_ADD
    const entry = auditLogs.entries.find(e => e.target.id === member.id);
    if (entry) inviterId = entry.executor?.id;
  } catch (err) {
    console.error('[ANTI-BOT AUDIT ERROR]', err);
  }

  const inviter = inviterId ? await member.guild.members.fetch(inviterId).catch(() => null) : null;

  const isInviterWhitelisted = inviter && (
    wl.userIds.includes(inviter.id) ||
    inviter.roles.cache.some(role => wl.roleIds.includes(role.id))
  );

  // Si l'inviteur n'est pas whitelisté, on kick le bot
  if (!isInviterWhitelisted) {
    try {
      await member.kick('Anti-bot system is enabled.');
      console.log(`[ANTI-BOT] ${member.user.tag} was auto-kicked.`);

      const logChannel = member.guild.channels.cache.get(config.antiBotLogChannelId);
      if (logChannel?.permissionsFor(botMember).has(PermissionsBitField.Flags.SendMessages)) {
        const embed = new EmbedBuilder()
          .setAuthor({ name: '• 𝐀𝐋𝐓 𝐅𝟒    Anti-Bot', iconURL: member.guild.iconURL() })
          .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
          .addFields(
            { name: '➥ Bot', value: `${member.user.tag} | \`${member.id}\`` },
            { name: '➥ Invited by', value: inviter ? `${inviter} | \`${inviter.id}\`` : '`Unknown`' },
            { name: '➥ Action', value: `Bot was **auto-kicked**`, inline: true },
            { name: '➥ Time', value: `<t:${Math.floor(Date.now() / 1000)}:R>`, inline: true }
          )
          .setColor('Red')
          .setFooter({ text: `${member.guild.name} • 𝐀𝐋𝐓 𝐅𝟒   `, iconURL: member.guild.iconURL() })
          .setTimestamp();
        await logChannel.send({ embeds: [embed] });
      }
    } catch (err) {
      console.error('[ANTI-BOT KICK ERROR]', err);
    }
  }


  // === 🧪 ANTI-TOKEN ===
  if (config.antiToken && !isWhitelisted) {
    const accountAge = Date.now() - member.user.createdTimestamp;
    const oneMonth = 30 * 24 * 60 * 60 * 1000;

    if (accountAge < oneMonth) {
      try {
        const rolesToRemove = member.roles.cache.filter(role =>
          role.id !== member.guild.id &&
          role.id !== config.jailRoleId &&
          !role.managed
        );

        await member.roles.remove(rolesToRemove, 'Account too new (anti-token)');
        await member.roles.add(config.jailRoleId, 'Account too new (anti-token)');
        console.log(`[ANTI-TOKEN] ${member.user.tag} was jailed automatically.`);

        await member.send({
          embeds: [
            new EmbedBuilder()
              .setTitle('🚨 Account Restricted')
              .setDescription(`You have been jailed in **${member.guild.name}** because your account is too new.\n\nYou can contact a moderator if this is an error.`)
              .setColor('Orange')
              .setFooter({ text: '𝐀𝐋𝐓 𝐅𝟒    Security System' })
              .setTimestamp()
          ]
        }).catch(() => {});

        const logChannel = member.guild.channels.cache.get(config.antiTokenLogId);
        if (logChannel?.permissionsFor(botMember).has(PermissionsBitField.Flags.SendMessages)) {
          const embed = new EmbedBuilder()
            .setAuthor({ name: '• 𝐀𝐋𝐓 𝐅𝟒    Anti-Token', iconURL: member.guild.iconURL() })
            .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
            .addFields(
              { name: '➥ Member', value: `${member} | \`${member.id}\`` },
              { name: '➥ Account Created', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>` },
              { name: '➥ Action', value: `Assigned <@&${config.jailRoleId}> due to young account.` }
            )
            .setColor('Orange')
            .setFooter({ text: `${member.guild.name} • 𝐀𝐋𝐓 𝐅𝟒   `, iconURL: member.guild.iconURL() })
            .setTimestamp();
          await logChannel.send({ embeds: [embed] });
        }
      } catch (err) {
        console.error('[ANTI-TOKEN ERROR]', err);
      }
    }
  }
};
