const { Client, GatewayIntentBits, REST, Routes } = require('discord.js');
const { commands } = require('./commands/commands');
const { handleCommand } = require('./handlers/commandHandler');
const { handleAutoResponse } = require('./handlers/autoResponseHandler');
const { saveData, loadData, initializeData } = require('./utils/dataManager');
require('dotenv').config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// Initialize data storage
initializeData();

client.once('ready', async () => {
  console.log(`Logged in as ${client.user.tag}!`);
  
  // Register slash commands
  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  
  try {
    console.log('Started refreshing application (/) commands.');
    
    // Register commands globally or to specific guild
    const route = process.env.GUILD_ID 
      ? Routes.applicationGuildCommands(client.user.id, process.env.GUILD_ID)
      : Routes.applicationCommands(client.user.id);
    
    await rest.put(route, { body: commands.map(command => command.toJSON()) });
    
    const scope = process.env.GUILD_ID ? 'guild' : 'global';
    console.log(`Successfully reloaded application (/) commands (${scope}).`);
  } catch (error) {
    console.error('Error registering commands:', error);
  }
});

// Handle slash commands
client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand() && !interaction.isButton()) return;
  
  try {
    await handleCommand(interaction, client);
  } catch (error) {
    console.error('Error handling interaction:', error);
    
    const errorMessage = { 
      content: 'There was an error while executing this command!', 
      ephemeral: true 
    };
    
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(errorMessage);
    } else {
      await interaction.reply(errorMessage);
    }
  }
});

// Handle auto-responses
client.on('messageCreate', async message => {
  if (message.author.bot) return;
  
  try {
    await handleAutoResponse(message);
  } catch (error) {
    console.error('Error handling auto-response:', error);
  }
});

// Save data on process exit
process.on('SIGINT', () => {
  console.log('Saving data before exit...');
  saveData();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('Saving data before exit...');
  saveData();
  process.exit(0);
});

// Auto-save data every 5 minutes
setInterval(() => {
  saveData();
}, 5 * 60 * 1000);

client.login(process.env.DISCORD_TOKEN);
