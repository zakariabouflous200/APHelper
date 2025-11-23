const { EmbedBuilder, ChannelType, PermissionsBitField } = require('discord.js');
const { saveConfig } = require('../db');

module.exports = client => {
  client.on('guildCreate', async guild => {
    const config = {
      guildId: guild.id,
      guildName: guild.name,
      tagBoy: null,
      tagGirl: null
    };

    try {
      await saveConfig(guild.id, config);
      console.log(`[GUILD SETUP] Automatically saved config for ${guild.name}`);
    } catch (err) {
      console.error('[GUILD SETUP ERROR]', err);
    }

    const embed = new EmbedBuilder()
      .setColor(0x2f3136)
      .setTitle('<:𝐀𝐋𝐓 𝐅𝟒 _bot:1394864404872560860>  Welcome to 𝐀𝐋𝐓 𝐅𝟒    ❖')
      .setDescription(
        `<a:Animated_Arrow_White:1383779780620451951>  Hey, thank you for adding **𝐀𝐋𝐓 𝐅𝟒 ** to your server **${guild.name}**!\n\n` +
        `<a:Warning:1383779546033160212>  Here's what you need to know:\n\n` +
        `• **To view all commands**: \`+help\`\n` +
        `• **To start the setup by /slash cmd **: Use \`/setup\` to configure verification, jail, bans and more.\n\n` +
        `• **To start the setup by cmd  **: Use \`+help => Setup Commands \` Or \`+setup \` to configure verification, jail, bans and more.`
      )
      .setFooter({ text: '𝐀𝐋𝐓 𝐅𝟒    • dev : Zaw (@zawgoat)' })
      .setTimestamp();

    // 1. Envoi du DM au owner
    const owner = await guild.fetchOwner().catch(() => null);
    if (owner) {
      owner.send({ embeds: [embed] }).catch(err => {
        console.warn('[DM FAILED]', err.message);
      });
    }

    // 2. Envoi dans le premier salon textuel où le bot peut parler
    const textChannel = guild.channels.cache.find(
      ch => ch.type === ChannelType.GuildText &&
      ch.permissionsFor(guild.members.me)?.has(PermissionsBitField.Flags.SendMessages)
    );

    if (textChannel) {
      textChannel.send({ embeds: [embed] }).catch(err => {
        console.warn('[SERVER MESSAGE FAILED]', err.message);
      });
    }
  });
};
