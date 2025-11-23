const { EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = './whitelist.json';

let data = {};
try {
  data = JSON.parse(fs.readFileSync(path));
} catch {
  data = {};
}

function save() {
  fs.writeFileSync(path, JSON.stringify(data, null, 2));
}

module.exports = {
  name: 'wl',
  description: 'Manage bot/user/role whitelist',
  async execute(message, args, client, db, config) {
    const guildId = message.guild.id;
    const prefix = config.prefix || '+';

    if (!data[guildId]) {
  data[guildId] = { botIds: [], userIds: [], roleIds: [] };
} else {
  if (!data[guildId].botIds) data[guildId].botIds = [];
  if (!data[guildId].userIds) data[guildId].userIds = [];
  if (!data[guildId].roleIds) data[guildId].roleIds = [];
}

const wlData = data[guildId];

    const author = message.member;
    const botMember = message.guild.members.me;

    const isOwner = message.author.id === '1202396567093387327';
    const isAdmin = author.permissions.has('Administrator');
    const isAbove = author.roles.highest.position > botMember.roles.highest.position;

    if (!isOwner && (!isAdmin || !isAbove)) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0x2f3136)
            .setDescription('<a:Warning:1383779546033160212>  You must be an Administrator **above the bot** or the bot owner to use this command.')
        ]
      });
    }

    const sub = args[1];
    const value = args[2];
    const id = value?.match(/^<@!?(\d+)>$/)?.[1] || value?.match(/^<@&?(\d+)>$/)?.[1] || value;

    const usageEmbed = new EmbedBuilder()
      .setAuthor({ name: '⌘ Command' })
      .setDescription([
        '<:icons8cmd64:1396276488625586197>   Manage the bot/user/role whitelist for this server.',
        '```',
        `   ⮑  ${prefix}wl add <@bot / ID >`,
        `   ⮑  ${prefix}wl remove <@bot/ ID >`,
        `   ⮑  ${prefix}wl adduser <@user/ ID >`,
        `   ⮑  ${prefix}wl removeuser <@user/ ID >`,
        `   ⮑  ${prefix}wl addrole <@role/ ID >`,
        `   ⮑  ${prefix}wl removerole <@role/ ID >`,
        `   ⮑  ${prefix}wl list`,
        `   ⮑  ${prefix}wl listuser`,
        `   ⮑  ${prefix}wl listrole`,
        '```'
      ].join('\n'))
      .setFooter({ text: '𝐀𝐋𝐓 𝐅𝟒    • Whitelist System' })
      .setColor(0x2f3136)
      .setTimestamp();

    if (!sub) return message.reply({ embeds: [usageEmbed] });

    const embed = new EmbedBuilder().setColor(0x2f3136);

    if (sub === 'add') {
      if (!id) return message.reply({ embeds: [embed.setDescription('❌ Please mention a **bot** or provide its ID.')] });
      if (wlData.botIds.includes(id)) return message.reply({ embeds: [embed.setDescription('<a:verify:1387136120856383528>  Bot already whitelisted.')] });
      wlData.botIds.push(id);
      save();
      return message.reply({ embeds: [embed.setDescription(`<a:verify:1387136120856383528>  Bot <@${id}> added to whitelist.`)] });
    }

    if (sub === 'remove') {
      if (!id) return message.reply({ embeds: [embed.setDescription('❌ Please mention a **bot** or provide its ID.')] });
      if (!wlData.botIds.includes(id)) return message.reply({ embeds: [embed.setDescription('ℹ️ Bot not in whitelist.')] });
      wlData.botIds = wlData.botIds.filter(b => b !== id);
      save();
      return message.reply({ embeds: [embed.setDescription(`<a:valid_yougataga_1:1385760540873195530>  Bot <@${id}> removed from whitelist.`)] });
    }

    if (sub === 'adduser') {
      if (!id) return message.reply({ embeds: [embed.setDescription('❌ Please mention a **user** or provide their ID.')] });
      if (wlData.userIds.includes(id)) return message.reply({ embeds: [embed.setDescription('<a:verify:1387136120856383528>  User already whitelisted.')] });
      wlData.userIds.push(id);
      save();
      return message.reply({ embeds: [embed.setDescription(`<a:verify:1387136120856383528>  User <@${id}> added to whitelist.`)] });
    }

    if (sub === 'removeuser') {
      if (!id) return message.reply({ embeds: [embed.setDescription('❌ Please mention a **user** or provide their ID.')] });
      if (!wlData.userIds.includes(id)) return message.reply({ embeds: [embed.setDescription('<a:MV_animated_warn:1383792960117805077>  User not in whitelist.')] });
      wlData.userIds = wlData.userIds.filter(u => u !== id);
      save();
      return message.reply({ embeds: [embed.setDescription(`<a:valid_yougataga_1:1385760540873195530>  User <@${id}> removed from whitelist.`)] });
    }

    if (sub === 'addrole') {
      if (!id) return message.reply({ embeds: [embed.setDescription('❌ Please mention a **role** or provide its ID.')] });
      if (wlData.roleIds.includes(id)) return message.reply({ embeds: [embed.setDescription('<a:verify:1387136120856383528>  Role already whitelisted.')] });
      wlData.roleIds.push(id);
      save();
      return message.reply({ embeds: [embed.setDescription(`<a:verify:1387136120856383528>  Role <@&${id}> added to whitelist.`)] });
    }

    if (sub === 'removerole') {
      if (!id) return message.reply({ embeds: [embed.setDescription('❌ Please mention a **role** or provide its ID.')] });
      if (!wlData.roleIds.includes(id)) return message.reply({ embeds: [embed.setDescription('<a:MV_animated_warn:1383792960117805077>  Role not in whitelist.')] });
      wlData.roleIds = wlData.roleIds.filter(r => r !== id);
      save();
      return message.reply({ embeds: [embed.setDescription(`<a:valid_yougataga_1:1385760540873195530>  Role <@&${id}> removed from whitelist.`)] });
    }

    if (sub === 'list') {
      const list = wlData.botIds.length
        ? wlData.botIds.map(id => `• <@${id}> (\`${id}\`)`).join('\n')
        : 'No bots whitelisted.';
      return message.reply({
        embeds: [
          embed.setTitle('<:whitelst:1397276124224164142>   Whitelisted Bots').setDescription(list)
        ]
      });
    }

    if (sub === 'listuser') {
      const list = wlData.userIds.length
        ? wlData.userIds.map(id => `• <@${id}> (\`${id}\`)`).join('\n')
        : 'No users whitelisted.';
      return message.reply({
        embeds: [
          embed.setTitle('<:whitelst:1397276124224164142>   Whitelisted Users').setDescription(list)
        ]
      });
    }

    if (sub === 'listrole') {
      const list = wlData.roleIds.length
        ? wlData.roleIds.map(id => `• <@&${id}> (\`${id}\`)`).join('\n')
        : 'No roles whitelisted.';
      return message.reply({
        embeds: [
          embed.setTitle('<:icons8admin503:1392121395340640277>   Whitelisted Roles').setDescription(list)
        ]
      });
    }

    return message.reply({ embeds: [embed.setDescription('❌ Invalid sub-command. Use `' + prefix + 'wl` to see all options.')] });
  }
};
