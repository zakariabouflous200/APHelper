const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'server',
  aliases: ['serverinfo'],
  description: 'Displays detailed server information',
  execute: async (message, args, client, db, config) => {
    const guild = message.guild;
    await guild.fetch();

    const owner = await guild.fetchOwner();
    const createdAt = `<t:${Math.floor(guild.createdTimestamp / 1000)}:F> ( <t:${Math.floor(guild.createdTimestamp / 1000)}:R> )`;
    const totalChannels = guild.channels.cache.size;
    const categories = guild.channels.cache.filter(c => c.type === 4).size;
    const textChannels = guild.channels.cache.filter(c => c.type === 0).size;
    const voiceChannels = guild.channels.cache.filter(c => c.type === 2).size;
    const roleCount = guild.roles.cache.size;
    const boostCount = guild.premiumSubscriptionCount;
    const boostLevel = guild.premiumTier;
    const banner = guild.bannerURL({ size: 1024 });

    const embed = new EmbedBuilder()
      .setAuthor({ name: guild.name, iconURL: guild.iconURL({ dynamic: true }) })
      .setThumbnail(guild.iconURL({ dynamic: true }))
      .setColor(0x2f3136)
      .addFields(
        { name: 'ㅤ<:crown_drax:1391070112756531320>ㅤServer Owner :', value: `ㅤㅤ${owner} (\`${owner.id}\`)`, inline: false },
        { name: 'ㅤ<:ID:1405480241824141383> ㅤID Server :', value: `ㅤ\`${guild.id}\``, inline: false },
        { name: 'ㅤ<:icons8playlist50:1396276490949103707>  ㅤDescription : ', value: guild.description || 'ㅤㅤNo description set.', inline: false },
        { name: 'ㅤ<:icons8usergroups50:1392160487705284759>ㅤMembers :', value: `ㅤㅤㅤㅤㅤ${guild.memberCount}`, inline: true },
        { name: 'ㅤ<:icons8roles64:1392121089622016112>ㅤRoles :', value: `ㅤㅤㅤㅤ${roleCount}`, inline: true },
        {
          name: 'ㅤ<:icons8layout24:1396276489795801180> ㅤChannels :',
          value: [
            `ㅤ• ${categories} Categories`,
            `ㅤ• ${textChannels} Text`,
            `ㅤ• ${voiceChannels} Voice`,
            `ㅤ• ${totalChannels} Total`
          ].join('\n'),
          inline: false
        },
        { name: 'ㅤ<:icons8rocket48:1405479924327776348> ㅤServer Boost Status :', value: `ㅤㅤㅤㅤ${boostCount} Boosts (Level ${boostLevel})`, inline: true },
        { name: 'ㅤ<:CREATE:1405481076415135794> ㅤCreated :', value: createdAt, inline: false }
      )
      .setFooter({ text: `${guild.name} • Server Info`, iconURL: guild.iconURL({ dynamic: true }) })
      .setTimestamp();

    if (banner) embed.setImage(banner);

    return message.channel.send({ embeds: [embed] });
  }
};
