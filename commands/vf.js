const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionsBitField,
  ComponentType
} = require('discord.js');
const globalConfig = require('../config.json');

module.exports = {
  name: 'v',
  aliases: ['vf'],
  description: 'Verify a user with Boy or Girl role and optional tag',
  async execute(message, args, client, db, config) {
    const prefix = config.prefix || '+';

    if (!args[1]) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setAuthor({ name: '⌘ Command' })
            .setDescription([
              '<:icons8cmd64:1396276488625586197>   Verify a user with the appropriate gender role.',
              '```',
              `   ⮑  ${prefix}v <@user|ID>`,
              '```'
            ].join('\n'))
            .setFooter({ text: '𝐀𝐋𝐓 𝐅𝟒    • Commands 𝐀𝐋𝐓 𝐅𝟒 ' })
            .setColor(0x2f3136)
            .setTimestamp()
        ]
      });
    }

    const isStaff = config.staffRoleIds?.some(id => message.member.roles.cache.has(id));
    const isAdmin = message.member.permissions.has(PermissionsBitField.Flags.Administrator);
    if (!isStaff && !isAdmin) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setDescription("⛔ You are not allowed to use this command.")
            .setColor(0x2f3136)
        ]
      });
    }

    const mention = args[1].match(/^<@!?(\d+)>$/);
    const userId = mention ? mention[1] : args[1];
    let member;
    try {
      member = await message.guild.members.fetch(userId);
    } catch {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setDescription("❌ Member not found.")
            .setColor(0x2f3136)
        ]
      });
    }

    if (member.roles.cache.has(config.boyRoleId) || member.roles.cache.has(config.girlRoleId)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setDescription(`<a:MV_animated_warn:1383792960117805077> 〆 This member is already verified.`)
            .setColor(0x2f3136)
            .setTimestamp()
        ]
      });
    }

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('verify_boy').setLabel('  ♂️ 〃Boy').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('verify_girl').setLabel('  ♀️ 〃Girl').setStyle(ButtonStyle.Danger)
    );

    const reply = await message.reply({
      embeds: [
        new EmbedBuilder()
          .setDescription(`<a:SoftbankQuestion:1387135126286372874> **Please choose the role to verify <@${member.id}>:**`)
          .setColor(0x2f3136)
          .setTimestamp()
      ],
      components: [row]
    });

    const collector = reply.createMessageComponentCollector({
      componentType: ComponentType.Button,
      time: 30000,
      max: 1
    });

    collector.on('collect', async (interaction) => {
      if (interaction.user.id !== message.author.id) {
        return interaction.reply({ content: "```⛔ You are not the command author.```", ephemeral: true });
      }

      await interaction.deferUpdate();

      const gender = interaction.customId === 'verify_boy' ? 'boy' : 'girl';
      const tag = gender === 'boy' ? config.tagBoy : config.tagGirl;
      const roleId = gender === 'boy' ? config.boyRoleId : config.girlRoleId;

      try {
        if (config.noVerifyRoleId && member.roles.cache.has(config.noVerifyRoleId)) {
          await member.roles.remove(config.noVerifyRoleId);
        }
        await member.roles.add(roleId);
      } catch {
        return message.channel.send({ content: "```❌ Failed to assign role.```" });
      }

      // ===== Nickname logic (GLOBAL display name + tag, trimmed to 32) =====
      if (tag) {
        // Prefer global profile name, then server display name, then username
        const srcName =
          member.user.globalName ||
          member.displayName ||
          member.user.username;

        // Remove spaces from the base name
        const cleaned = srcName.replace(/\s+/g, '');

        // Compose with tag and keep within Discord 32-char limit
        const tagWithSpace = `${tag} `;
        const MAX = 32;
        const allowedNameLength = Math.max(0, MAX - tagWithSpace.length);

        const trimmed = cleaned.length > allowedNameLength
          ? cleaned.slice(0, allowedNameLength)
          : cleaned;

        const finalNickname = `${tagWithSpace}${trimmed}`;

        try {
          await member.setNickname(finalNickname);
        } catch {
          await message.channel.send(
            `<:warning:1385756832643154042> Could not apply tag to <@${member.id}>: nickname too long or restricted.`
          );
        }
      }
      // ===== end nickname logic =====

      await reply.edit({
        embeds: [
          new EmbedBuilder()
            .setDescription(`<a:verify:1387136120856383528> 〆 Successfully Verified.`)
            .setColor(0x2f3136)
            .setTimestamp()
        ],
        components: []
      });

      await member.send({
  embeds: [
    new EmbedBuilder()
      .setAuthor({
        name: 'ALT F4 • Welcome',
        iconURL: member.displayAvatarURL({ dynamic: true }) // 👤 Member Avatar
      })
      .setTitle(`<a:SparkleStars:1387184554753790045> Welcome to **ALT F4** <a:SparkleStars:1387184554753790045>`)
      .setThumbnail(message.guild.iconURL({ dynamic: true }))
      .setDescription(
        `<a:sddd:1418666562226884761>  Hello <@${member.id}>! We're excited to have you in **${message.guild.name}**.\n\n` +

        `> <a:arrowblue:1418665463063515188>  **Presentation**\n` +
        `Share or read members’ intros here: <#1382523232271204494>\n\n` +

        `> <a:Animated_Arrow_White:1418665554125787259>  **Posting**\n` +
        `Post something you like or see others’ posts: <#1382523235069067327>\n\n` +

        `> <a:Animated_Arrow_Purple:1418665614792200232>  **Photo Challenge**\n` +
        `Join the challenge and share your best shots: <#1382523237937713252>\n\n` +

        `> <a:arrow2:1418666291111395552>  **Self Roles**\n` +
        `Pick your roles and customize your profile: <#1408461274089525400>\n\n` +


        `> <a:arrowyellow:1418665687441866854>  **Temp Voice**\n` +
        `Create your own voice channel here: <#1409649277952851968>\n\n` +


        `<a:ShyHands:1418666943275208857>  Enjoy your stay and make the most of it! <a:Cute_pink_heartx:1418667082458857552> `
      )
      .setImage(message.guild.bannerURL({ dynamic: true, size: 1024 })) 
      .setColor(0x2f3136)
      .setFooter({ text: 'By :*Zaw* @zawgoat' })
      .setTimestamp()
  ],
  components: [
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel('Instagram')
        .setStyle(ButtonStyle.Link) 
        .setEmoji('<:Instagram:1418667953427058832>')
        .setURL('https://www.instagram.com/altf4family/') 
    )
  ]
}).catch(() => {});

      const logChannel = await message.guild.channels.fetch(config.verifyLogChannelId).catch(() => null);
      if (logChannel) {
        logChannel.send({
          embeds: [
            new EmbedBuilder()
              .setAuthor({ name: ` • 𝐀𝐋𝐓 𝐅𝟒    Verification •`, iconURL: message.guild.iconURL() })
              .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
              .addFields(
                { name: "➥ Member Information", value: `**User :** ${member}\n**Tag :** \`${member.user.tag}\`\n**ID :** \`${member.id}\`` },
                { name: "➥ Verificator :", value: `**Verified By :** ${message.author}\n**Tag :** \`${message.author.tag}\`\n**ID :** \`${message.author.id}\`` },
                { name: "➥ Time Info", value: `**Joined :** <t:${Math.floor(member.joinedTimestamp / 1000)}:R>\n**Verified :** <t:${Math.floor(Date.now() / 1000)}:R>` },
                { name: "➥ Role & Account", value: `**Role Type :** <@&${roleId}>\n**Created :** <t:${Math.floor(member.user.createdTimestamp / 1000)}:R>` }
              )
              .setImage(globalConfig.banners.verify.log)
              .setColor(gender === 'boy' ? 0x00FF00 : 0xFF69B4)
              .setFooter({ text: `• 𝐀𝐋𝐓 𝐅𝟒   `, iconURL: message.guild.iconURL() })
              .setTimestamp()
          ]
        });
      }
    });
  }
};
