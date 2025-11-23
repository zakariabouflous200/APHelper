const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const commands = [];

const setupCommandsPath = path.join(__dirname, 'commands/slash/setup');
const commandFiles = fs.readdirSync(setupCommandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(`./commands/slash/setup/${file}`);
  commands.push(command.data.toJSON());
}

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log('[DEPLOY] Started refreshing application (/) commands...');
    await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID),
      { body: commands }
    );
    console.log('[DEPLOY] Successfully reloaded application (/) commands.');
  } catch (error) {
    console.error(error);
  }
})();
