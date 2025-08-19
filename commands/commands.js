const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');

const commands = [
  new SlashCommandBuilder()
    .setName('private')
    .setDescription('Create a private channel')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .addUserOption(option => 
      option.setName('user')
        .setDescription('The user to create channel for')
        .setRequired(true)),
  
  new SlashCommandBuilder()
    .setName('use')
    .setDescription('Use a revival')
    .addUserOption(option => 
      option.setName('user')
        .setDescription('The user to use revival for')
        .setRequired(true)),
  
  new SlashCommandBuilder()
    .setName('link')
    .setDescription('Link your Minecraft account')
    .addStringOption(option => 
      option.setName('username')
        .setDescription('Your Minecraft username')
        .setRequired(true)),
  
  new SlashCommandBuilder()
    .setName('relink')
    .setDescription('Relink your Minecraft account')
    .addStringOption(option => 
      option.setName('username')
        .setDescription('Your new Minecraft username')
        .setRequired(true)),
  
  new SlashCommandBuilder()
    .setName('revivals')
    .setDescription('Manage revivals')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .addSubcommand(subcommand =>
      subcommand
        .setName('add')
        .setDescription('Add revivals to a user')
        .addUserOption(option => option.setName('user').setDescription('The user').setRequired(true))
        .addIntegerOption(option => option.setName('number').setDescription('Number of revivals').setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('clear')
        .setDescription('Remove revivals from a user')
        .addUserOption(option => option.setName('user').setDescription('The user').setRequired(true))
        .addIntegerOption(option => option.setName('number').setDescription('Number of revivals').setRequired(true))),
  
  new SlashCommandBuilder()
    .setName('pe')
    .setDescription('Manage private events')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .addSubcommand(subcommand =>
      subcommand
        .setName('add')
        .setDescription('Add PE to a user')
        .addUserOption(option => option.setName('user').setDescription('The user').setRequired(true))
        .addIntegerOption(option => option.setName('number').setDescription('Number of PE').setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('clear')
        .setDescription('Remove PE from a user')
        .addUserOption(option => option.setName('user').setDescription('The user').setRequired(true))
        .addIntegerOption(option => option.setName('number').setDescription('Number of PE').setRequired(true))),
  
  new SlashCommandBuilder()
    .setName('wins')
    .setDescription('Manage wins')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .addSubcommand(subcommand =>
      subcommand
        .setName('add')
        .setDescription('Add wins to a user')
        .addUserOption(option => option.setName('user').setDescription('The user').setRequired(true))
        .addIntegerOption(option => option.setName('number').setDescription('Number of wins').setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('clear')
        .setDescription('Remove wins from a user')
        .addUserOption(option => option.setName('user').setDescription('The user').setRequired(true))
        .addIntegerOption(option => option.setName('number').setDescription('Number of wins').setRequired(true))),
  
  new SlashCommandBuilder()
    .setName('rg')
    .setDescription('Manage RGC gifts')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .addSubcommand(subcommand =>
      subcommand
        .setName('add')
        .setDescription('Add RGC gifts to a user')
        .addUserOption(option => option.setName('user').setDescription('The user').setRequired(true))
        .addIntegerOption(option => option.setName('number').setDescription('Number of gifts').setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('clear')
        .setDescription('Remove RGC gifts from a user')
        .addUserOption(option => option.setName('user').setDescription('The user').setRequired(true))
        .addIntegerOption(option => option.setName('number').setDescription('Number of gifts').setRequired(true))),
  
  new SlashCommandBuilder()
    .setName('resetstats')
    .setDescription('Reset all user statistics')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator),
  
  new SlashCommandBuilder()
    .setName('resetuser')
    .setDescription('Reset statistics for a specific user')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .addUserOption(option => 
      option.setName('user')
        .setDescription('The user to reset stats for')
        .setRequired(true)),
  
  new SlashCommandBuilder()
    .setName('status')
    .setDescription('Check user\'s revivals')
    .addUserOption(option => 
      option.setName('user')
        .setDescription('The user to check')
        .setRequired(true)),
  
  new SlashCommandBuilder()
    .setName('info')
    .setDescription('Check user\'s stats')
    .addUserOption(option => 
      option.setName('user')
        .setDescription('The user to check')
        .setRequired(true)),
  
  new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Show top 5 users in wins and RGC gifts')
    .setDMPermission(false),
  
  new SlashCommandBuilder()
    .setName('help')
    .setDescription('Show all available commands'),
  
  new SlashCommandBuilder()
    .setName('rgcinfo')
    .setDescription('What is RGC?'),
  
  new SlashCommandBuilder()
    .setName('joiningc')
    .setDescription('How to join RGC'),
  
  new SlashCommandBuilder()
    .setName('stats')
    .setDescription('Edit user statistics with interactive menu')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .addUserOption(option => 
      option.setName('user')
        .setDescription('The user to edit stats for')
        .setRequired(true)),

  new SlashCommandBuilder()
    .setName('autorespond')
    .setDescription('Manage auto-responses')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.Administrator)
    .addSubcommand(subcommand =>
      subcommand
        .setName('add')
        .setDescription('Add a new auto-response')
        .addStringOption(option => option.setName('trigger').setDescription('Trigger word/phrase or regex pattern (/pattern/)').setRequired(true))
        .addStringOption(option => option.setName('response').setDescription('Response message (prefix with "embed:" for embed response)').setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('remove')
        .setDescription('Remove an auto-response')
        .addStringOption(option => option.setName('trigger').setDescription('Trigger word/phrase to remove').setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('list')
        .setDescription('List all auto-responses')),

  new SlashCommandBuilder()
    .setName('mcinfo')
    .setDescription('Get detailed Minecraft account information')
    .addUserOption(option => 
      option.setName('user')
        .setDescription('The user to check (defaults to yourself)')
        .setRequired(false))
];

module.exports = { commands };
