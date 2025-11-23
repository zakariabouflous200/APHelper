const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'setup',
  description: 'Configure the server settings',

  async execute(message, args, client, db, config) {
    const prefix = config?.prefix || '+';
    const sub = args[1];

    const usageMap = {
      'verif': `<:icons8cmd64:1396276488625586197>   __Setup Verification__\n  ⮑  ${prefix}setup verif <@boy / ID> <@girl / ID> <@noverify / ID> <#logs / ID>`,
      'jail': `<:icons8cmd64:1396276488625586197>   __Setup Jail__\n  ⮑  ${prefix}setup jail <@jail / ID> <@booster / ID> <#logsJail / ID> <#logUnjail / ID>`,
      'staff': `<:icons8cmd64:1396276488625586197>   __Setup Staff__\n  ⮑  ${prefix}setup staff <@role1 / ID> [@role2 / ID ] [@role3 / ID ] [@role4 / ID ]`,
      'ban': `<:icons8cmd64:1396276488625586197>   __Setup Ban__\n  ⮑  ${prefix}setup ban <@role1 / ID> <#banLog / ID> <#unbanLog / ID> [@role2 / ID ] [@user1/ ID ] [@user2/ ID ]`,
      'guild': `<:icons8cmd64:1396276488625586197>   __Setup Tags__\n  ⮑  ${prefix}setup guild <tagBoy (optional)> <tagGirl (optional)>`,
      'set_logs_warn': `<:icons8cmd64:1396276488625586197>   __Setup Logs Warn__\n  ⮑  ${prefix}setup set_logs_warn <#channel / ID>`,
      'set_logs_move': `<:icons8cmd64:1396276488625586197>   __Setup Logs Move__\n  ⮑  ${prefix}setup set_logs_move <#channel / ID>`
    };

    if (!sub || (usageMap[sub] && args.length <= 2 && sub !== 'guild')) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setTitle('⌘ Setup Command')
          .setDescription(usageMap[sub] || Object.values(usageMap).join('\n\n'))
          .setColor(0x2f3136)
          .setTimestamp()
          .setFooter({ text: '𝐀𝐋𝐓 𝐅𝟒    • Setup Command' })
        ]
      });
    }

    const member = message.member;
    const botMember = message.guild.members.me;
    const isOwner = message.author.id === message.guild.ownerId;
    const isAdmin = member.permissions.has('Administrator');
    const hasHigherRole = member.roles.highest.comparePositionTo(botMember.roles.highest) > 0;

    if (!isOwner && (!isAdmin || !hasHigherRole)) {
      return message.reply({
        embeds: [new EmbedBuilder()
          .setTitle('<a:Warning:1383779546033160212>  Permission Denied')
          .setDescription("> Only the server owner or an admin with a role **above the bot** can use this command.")
          .setColor('Red')]
      });
    }

    config.guildId = message.guild.id;
    config.guildName = message.guild.name;

    const getId = v => v?.replace(/[<#@&>]/g, '');

    try {
      if (sub === 'verif') {
        [config.boyRoleId, config.girlRoleId, config.noVerifyRoleId, config.verifyLogChannelId] = args.slice(2, 6).map(getId);
      }

      if (sub === 'jail') {
        [config.jailRoleId, config.boosterRoleId, config.jailLogChannelId, config.unjailLogChannelId] = args.slice(2, 6).map(getId);
      }

      if (sub === 'staff') {
        config.staffRoleIds = args.slice(2).map(getId);
      }

      if (sub === 'ban') {
        config.banRoleIds = [getId(args[2])];
        if (args[5]) config.banRoleIds.push(getId(args[5]));
        config.banUserIds = [];
        if (args[6]) config.banUserIds.push(getId(args[6]));
        if (args[7]) config.banUserIds.push(getId(args[7]));
        config.banLogChannelId = getId(args[3]);
        config.unbanLogChannelId = getId(args[4]);
      }

      if (sub === 'guild') {
        config.tagBoy = args[2] || null;
        config.tagGirl = args[3] || null;
      }

      if (sub === 'set_logs_warn') {
        config.warnLogChannelId = getId(args[2]);
      }

      if (sub === 'set_logs_move') {
        config.moveLogChannelId = getId(args[2]);
      }

      db.run(
        `INSERT OR REPLACE INTO config (guildId, data) VALUES (?, ?)`,
        [message.guild.id, JSON.stringify(config)],
        err => {
          if (err) {
            console.error('[DB ERROR] setup:', err);
            return message.reply({
              embeds: [new EmbedBuilder()
                .setTitle('❌ SQL Error')
                .setDescription('An error occurred while saving the configuration.')
                .setColor('Red')]
            });
          }

          message.reply({
            embeds: [new EmbedBuilder()
              .setTitle('<a:verify:1387136120856383528>  Configuration Updated')
              .setDescription(`Subcommand: \`${sub}\`\nSettings have been successfully saved.`)
              .setColor('Green')]
          });
        }
      );

    } catch (err) {
      console.error('[SETUP ERROR]', err);
      return message.reply({
        embeds: [new EmbedBuilder()
          .setTitle('❌ Error')
          .setDescription('Check the provided arguments.\n' + usageMap[sub])
          .setColor('Red')]
      });
    }
  }
};
