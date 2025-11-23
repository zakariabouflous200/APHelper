const { EmbedBuilder } = require('discord.js');
const { joinVoiceChannel } = require('@discordjs/voice');

module.exports = {
  name: 'join',
  description: 'Join a voice channel',
  aliases: [],
  
  async execute(message, args, client) {
    const vcId = args[1] || message.member.voice?.channelId;

    if (!vcId) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor('#ff0000')
            .setDescription('❌ You must provide a voice channel ID or be in one.')
        ]
      });
    }

    const channel = message.guild.channels.cache.get(vcId);
    if (!channel || !channel.isVoiceBased()) {
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor('#ff0000')
            .setDescription('❌ Invalid or non-existent voice channel.')
        ]
      });
    }

    try {
      joinVoiceChannel({
        channelId: channel.id,
        guildId: message.guild.id,
        adapterCreator: message.guild.voiceAdapterCreator
      });

      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor('#00bfff')
            .setDescription(`<a:verify:1387136120856383528>  Joined voice channel: **${channel.name}**`)
        ]
      });
    } catch (err) {
      console.error('[JOIN ERROR]', err);
      return message.reply({
        embeds: [
          new EmbedBuilder()
            .setColor('#ff0000')
            .setDescription('❌ Failed to join the voice channel.')
        ]
      });
    }
  }
};
