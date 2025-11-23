const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');
const { getConfig } = require('../db');

module.exports = {
  name: 'help',
  description: 'Displays all commands',
  execute: async (message) => {
    const config = await getConfig(message.guild.id);
    const prefix = config?.prefix || '+';

    const pages = [
      // PAGE 1 — SETUP
      new EmbedBuilder()
        .setTitle('<:icons8virusfree40:1397275316031983697>   Setup Commands')
        .setDescription(
          `<:cmd7:1387156283878019185> \`${prefix}setup verif\`
> Set the boy/girl roles, unverified role, and log channel.

` +
          `<:cmd7:1387156283878019185> \`${prefix}setprefix <new prefix>\`
> Change the bot prefix for this server.

` +
          `<:cmd7:1387156283878019185> \`${prefix}setup jail\`
> Define the jail/booster roles and the jail/unjail log channels.

` +
          `<:cmd7:1387156283878019185> \`${prefix}setup staff\`
> Assign the roles allowed to use warn, jail, etc.

` +
          `<:cmd7:1387156283878019185> \`${prefix}setup ban\`
> Set the roles or users allowed to ban members.

` +
          `<:cmd7:1387156283878019185> \`${prefix}setup guild\`
> Set the default tags for boys and girls.

` +
          `<:cmd7:1387156283878019185> \`${prefix}setup set_logs_warn\`
> Set the log channel for warnings.

` +
          `<:cmd7:1387156283878019185> \`${prefix}setup set_logs_move\`
> Set the log channel for voice channel movements.

` +
          `<:cmd7:1387156283878019185> \`${prefix}config\`
> Show Config Setup.`
        )
        .setColor(0x2f3136)
        .setThumbnail("https://media.discordapp.net/attachments/1299884084356579439/1397619078285230120/Chat.png?ex=688261b2&is=68811032&hm=1993cda6239c4720e25fe57d56d367645f8088b3a4912f215dab255a29858a9c&=&format=webp&quality=lossless&width=935&height=975")
        .setFooter({
          text: "Bot developed by Zaw (@zawgoat)",
          iconURL: "https://media.discordapp.net/attachments/1282768849707733097/1387165388638523392/recorded-357905724564-ezgif.com-optimize.gif"
        })
        .setTimestamp(),

      // PAGE 2 — MODERATION
      new EmbedBuilder()
        .setTitle('<:icons8securityconfiguration40:1394463698378162236>  Moderation Commands')
        .setDescription(
          `<:cmd7:1387156283878019185> \`${prefix}vf\` 
          – Verify a member

` +
          `<:cmd7:1387156283878019185> \`${prefix}warn\`
           – Warn a member

` +
          `<:cmd7:1387156283878019185> \`${prefix}unwarn\`
           – Remove a warning

` +
          `<:cmd7:1387156283878019185> \`${prefix}warnlist\`
           – View a member's warns

` +
          `<:cmd7:1387156283878019185> \`${prefix}jail [reason]\` 
          – Jail a member

` +
          `<:cmd7:1387156283878019185> \`${prefix}unjail\` 
          – Unjail a member

` +
          `<:cmd7:1387156283878019185> \`${prefix}ban\` 
          – Ban a member

` +
          `<:cmd7:1387156283878019185> \`${prefix}unban\` 
          – Unban a member`
        )
        .setColor(0x2f3136)
        .setThumbnail("https://media.discordapp.net/attachments/1299884084356579439/1397619078285230120/Chat.png?ex=688261b2&is=68811032&hm=1993cda6239c4720e25fe57d56d367645f8088b3a4912f215dab255a29858a9c&=&format=webp&quality=lossless&width=935&height=975")
        .setFooter({
          text: "Bot developed by Zaw (@zawgoat)",
          iconURL: "https://media.discordapp.net/attachments/1282768849707733097/1387165388638523392/recorded-357905724564-ezgif.com-optimize.gif"
        })
        .setTimestamp(),

      // PAGE 3 — SECURITY
      new EmbedBuilder()
        .setTitle('<:icons8bulletcamera40:1397275984100855979>  Security Commands')
        .setDescription(
          `<:cmd7:1387156283878019185> \`${prefix}anti-bot\` 
          ✦ Blocks bot joins
` +
          `<:cmd7:1387156283878019185> \`${prefix}set-logs-anti-bot\` 
          ✦ Log channel for Anti bot joins

` +
          `<:cmd7:1387156283878019185> \`${prefix}anti-link\` 
          ✦ Auto-delete links
` +
          `<:cmd7:1387156283878019185> \`${prefix}set-logs-anti-link\` 
          ✦ Log channel for Anti links

` +
          `<:cmd7:1387156283878019185> \`${prefix}anti-token\` 
          ✦ Detect & delete token messages
` +
          `<:cmd7:1387156283878019185> \`${prefix}set-logs-anti-token\` 
          ✦ Log channel for Anti tokens

` +
          `<:cmd7:1387156283878019185> \`${prefix}anti-webhook on/off\` 
          ✦ Enable/disable anti-webhook
` +
          `<:cmd7:1387156283878019185> \`${prefix}set-logs-anti-webhook\` 
          ✦ Log channel for Anti webhooks

` +
          `<:cmd7:1387156283878019185> \`${prefix}security\` 
          ✦ Shows current security settings`
        )
        .setColor(0x2f3136)
        .setThumbnail("https://media.discordapp.net/attachments/1299884084356579439/1397619078285230120/Chat.png?ex=688261b2&is=68811032&hm=1993cda6239c4720e25fe57d56d367645f8088b3a4912f215dab255a29858a9c&=&format=webp&quality=lossless&width=935&height=975")
        .setFooter({
          text: "Bot developed by Zaw (@zawgoat)",
          iconURL: "https://media.discordapp.net/attachments/1282768849707733097/1387165388638523392/recorded-357905724564-ezgif.com-optimize.gif"
        })
        .setTimestamp(),

      // PAGE 4 — WHITELIST
      new EmbedBuilder()
        .setTitle('<:whitelst:1397276124224164142>   Whitelist Commands')
        .setDescription(
          `<:cmd7:1387156283878019185> \`${prefix}wl add <@bot>\` 
          𑁍 Whitelist a bot

` +
          `<:cmd7:1387156283878019185> \`${prefix}wl remove <@bot>\` 
          𑁍 Remove a bot from whitelist

` +
          `<:cmd7:1387156283878019185> \`${prefix}wl adduser <@user>\` 
          𑁍 Whitelist a user

` +
          `<:cmd7:1387156283878019185> \`${prefix}wl removeuser <@user>\` 
          𑁍 Remove a user from whitelist

` +
          `<:cmd7:1387156283878019185> \`${prefix}wl addrole <@user>\` 
          𑁍 Whitelist a role

` +
          `<:cmd7:1387156283878019185> \`${prefix}wl removerole <@user>\` 
          𑁍 Remove a role from whitelist

` +
          `<:cmd7:1387156283878019185> \`${prefix}wl list\` 
          𑁍 View whitelisted bots

` +
          `<:cmd7:1387156283878019185> \`${prefix}wl listrole\` 
          𑁍 View whitelisted roles

` +
          `<:cmd7:1387156283878019185> \`${prefix}wl listuser\` 
          𑁍 View whitelisted users`
        )
        .setColor(0x2f3136)
        .setThumbnail("https://media.discordapp.net/attachments/1299884084356579439/1397619078285230120/Chat.png?ex=688261b2&is=68811032&hm=1993cda6239c4720e25fe57d56d367645f8088b3a4912f215dab255a29858a9c&=&format=webp&quality=lossless&width=935&height=975")
        .setFooter({
          text: "Bot developed by Zaw (@zawgoat)",
          iconURL: "https://media.discordapp.net/attachments/1282768849707733097/1387165388638523392/recorded-357905724564-ezgif.com-optimize.gif"
        })
        .setTimestamp(),

      // PAGE 5 — GENERAL
      new EmbedBuilder()
        .setTitle('<:icons8webshield40:1394463435114151947>  General Commands')
        .setDescription(
          `<:cmd7:1387156283878019185>  \` avatar <user> / a <id>\` 
          ↝ Shows a user's global avatar
` +
          `<:cmd7:1387156283878019185> \`banner <user / id> / b <id>\` 
          ↝ Shows both global and server banner
` +
          `<:cmd7:1387156283878019185>  \`sb <user / id>\` 
          ↝ Shows only the server banner
` +
          `<:cmd7:1387156283878019185> \`gb <user / id>\` 
          ↝ Shows only the global banner
` +
          `<:cmd7:1387156283878019185> \`${prefix}stats\` 
          ↝ Show general stats about the server
` +
          `<:cmd7:1387156283878019185> \`${prefix}server\` 
          ↝ Displays detailed server information
` +
         `<:cmd7:1387156283878019185>  \`Aji <user / id>\` 
          ↝ Move User (ex : aji <@1202396567093387327> IdVC)`
        )
        .setColor(0x2f3136)
        .setThumbnail("https://media.discordapp.net/attachments/1299884084356579439/1397619078285230120/Chat.png?ex=688261b2&is=68811032&hm=1993cda6239c4720e25fe57d56d367645f8088b3a4912f215dab255a29858a9c&=&format=webp&quality=lossless&width=935&height=975")
        .setFooter({
          text: "Bot developed by Zaw (@zawgoat)",
          iconURL: "https://media.discordapp.net/attachments/1282768849707733097/1387165388638523392/recorded-357905724564-ezgif.com-optimize.gif"
        })
        .setTimestamp(),
    ];

    let currentPage = 0;

    const buttonRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('first').setLabel('<<').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('previous').setLabel('<').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('next').setLabel('>').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId('last').setLabel('>>').setStyle(ButtonStyle.Secondary)
    );

    const menuRow = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId('select_help_category')
        .setPlaceholder('Choose a Help Category')
        .addOptions([
          { label: 'Setup', value: '0', description: 'Configuration commands' },
          { label: 'Moderation', value: '1', description: 'Moderation tools' },
          { label: 'Security', value: '2', description: 'Anti-raid & protections' },
          { label: 'Whitelist', value: '3', description: 'Whitelist management' },
          { label: 'General', value: '4', description: 'General info (avatar, banner...)' }
        ])
    );

    const msg = await message.channel.send({
      embeds: [pages[currentPage]],
      components: [menuRow, buttonRow]
    });

    const collector = msg.createMessageComponentCollector({ time: 60000 });

    collector.on('collect', async (interaction) => {
      if (interaction.user.id !== message.author.id)
        return interaction.reply({ content: 'You can’t use this interaction.', ephemeral: true });

      if (interaction.isStringSelectMenu()) {
        currentPage = parseInt(interaction.values[0]);
      } else {
        switch (interaction.customId) {
          case 'first': currentPage = 0; break;
          case 'previous': currentPage = Math.max(currentPage - 1, 0); break;
          case 'next': currentPage = Math.min(currentPage + 1, pages.length - 1); break;
          case 'last': currentPage = pages.length - 1; break;
        }
      }

      await interaction.update({ embeds: [pages[currentPage]], components: [menuRow, buttonRow] });
    });

    collector.on('end', () => {
      msg.edit({ components: [] });
    });
  }
};
