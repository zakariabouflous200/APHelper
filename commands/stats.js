const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'stats',
  aliases: ['stats'],
  description: 'Show general stats about the server',
  execute: async (message, args, client, db, config) => {
    const guild = message.guild;
    await guild.members.fetch();

    const totalMembers = guild.memberCount;
    const onlineMembers = guild.members.cache.filter(m => m.presence && m.presence.status !== 'offline').size;
    const inVoice = guild.members.cache.filter(m => m.voice.channel).size;
    const boostCount = guild.premiumSubscriptionCount;

    const embed = new EmbedBuilder()
      .setTitle(` __${guild.name}__ Stats ヤ `)
      .setColor(0x2f3136)
      .setDescription([
        `ㅤ<:icons8usergroups50:1392160487705284759>  |   **Members:** \`${totalMembers}\``,
        `ㅤ<:icons8voice641:1405479835412988028>   |   **In Voice:** \`${inVoice}\``,
        `ㅤ<:icons8rocket48:1405479924327776348>   |   **Boosts:** \`${boostCount}\``
      ].join('\n'))
      .setThumbnail(guild.iconURL({ dynamic: true }))
      .setTimestamp();

    return message.channel.send({ embeds: [embed] });
  }
};
