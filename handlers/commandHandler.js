const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionsBitField, AttachmentBuilder } = require('discord.js');
const { getMinecraftData } = require('../utils/minecraftApi');
const { 
  userRevivals, 
  userPE, 
  userWins, 
  userGifts, 
  minecraftAccounts, 
  autoResponses,
  updateUserStat,
  getUserStats,
  resetAllStats,
  resetUserStats 
} = require('../utils/dataManager');
const path = require('path');
const fs = require('fs');

async function handleCommand(interaction, client) {
  const { commandName } = interaction;

  switch (commandName) {
    case 'private':
      await handlePrivateCommand(interaction);
      break;
    
    case 'use':
      await handleUseCommand(interaction);
      break;
    
    case 'link':
    case 'relink':
      await handleLinkCommand(interaction);
      break;
    
    case 'revivals':
    case 'pe':
    case 'wins':
    case 'rg':
      await handleStatsManagement(interaction);
      break;
    
    case 'resetstats':
      await handleResetStats(interaction);
      break;
    
    case 'resetuser':
      await handleResetUser(interaction);
      break;
    
    case 'status':
      await handleStatusCommand(interaction);
      break;
    
    case 'info':
      await handleInfoCommand(interaction);
      break;
    
    case 'mcinfo':
      await handleMcInfoCommand(interaction);
      break;
    
    case 'leaderboard':
      await handleLeaderboard(interaction);
      break;
    
    case 'help':
      await handleHelpCommand(interaction);
      break;
    
    case 'rgcinfo':
      await handleRgcInfoCommand(interaction);
      break;
    
    case 'joiningc':
      await handleJoiningCommand(interaction);
      break;
    
    case 'stats':
      await handleInteractiveStats(interaction);
      break;
    
    case 'autorespond':
      await handleAutoRespondCommand(interaction);
      break;
    
    default:
      if (interaction.isButton()) {
        await handleButtonInteraction(interaction);
      }
      break;
  }
}

async function handlePrivateCommand(interaction) {
  const targetUser = interaction.options.getUser('user');
  const guild = interaction.guild;
  
  try {
    const channel = await guild.channels.create({
      name: `private-${targetUser.username}`,
      type: ChannelType.GuildText,
      permissionOverwrites: [
        {
          id: guild.roles.everyone,
          deny: [PermissionsBitField.Flags.ViewChannel],
        },
        {
          id: targetUser.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.ReadMessageHistory,
          ],
        },
        {
          id: interaction.user.id,
          allow: [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.ReadMessageHistory,
          ],
        },
      ],
    });

    await interaction.reply({ 
      content: `✅ Private channel ${channel} created for ${targetUser}!`, 
      ephemeral: true 
    });
  } catch (error) {
    await interaction.reply({ 
      content: '❌ Failed to create private channel. Please check bot permissions.', 
      ephemeral: true 
    });
  }
}

async function handleUseCommand(interaction) {
  const targetUser = interaction.options.getUser('user');
  const currentRevivals = userRevivals.get(targetUser.id) || 0;
  
  if (currentRevivals <= 0) {
    await interaction.reply({ 
      content: `❌ ${targetUser.displayName} has no revivals to use!`, 
      ephemeral: true 
    });
    return;
  }
  
  updateUserStat(targetUser.id, 'revivals', currentRevivals - 1);
  
  await interaction.reply({ 
    content: `✅ Used 1 revival for ${targetUser.displayName}. Remaining: ${currentRevivals - 1}` 
  });
}

async function handleLinkCommand(interaction) {
  const username = interaction.options.getString('username');
  const userId = interaction.user.id;
  
  await interaction.deferReply();
  
  const mcData = await getMinecraftData(username);
  
  if (!mcData) {
    await interaction.editReply({
      content: `❌ Could not find Minecraft player "${username}". Please check the spelling and try again.`
    });
    return;
  }
  
  minecraftAccounts.set(userId, mcData);
  
  const embed = new EmbedBuilder()
    .setTitle('✅ Account Linked Successfully!')
    .setDescription(`Your Discord account has been linked to **${mcData.username}**`)
    .setThumbnail(mcData.skinUrl)
    .addFields(
      { name: 'UUID', value: mcData.uuid, inline: false },
      { name: 'Rank', value: mcData.rank, inline: true },
      { name: 'Network Level', value: mcData.networkLevel.toString(), inline: true },
      { name: 'Karma', value: mcData.karma.toLocaleString(), inline: true }
    )
    .setColor(0x00ff00)
    .setTimestamp();
  
  if (mcData.firstLogin) {
    embed.addFields({ name: 'First Login', value: mcData.firstLogin, inline: true });
  }
  if (mcData.lastLogin) {
    embed.addFields({ name: 'Last Login', value: mcData.lastLogin, inline: true });
  }
  
  await interaction.editReply({ embeds: [embed] });
}

async function handleStatsManagement(interaction) {
  const subcommand = interaction.options.getSubcommand();
  const targetUser = interaction.options.getUser('user');
  const number = interaction.options.getInteger('number');
  
  const statType = {
    'revivals': 'revivals',
    'pe': 'pe',
    'wins': 'wins',
    'rg': 'gifts'
  }[interaction.commandName];
  
  const statName = {
    'revivals': 'revivals',
    'pe': 'private events',
    'wins': 'wins',
    'gifts': 'RGC gifts'
  }[statType];
  
  const currentValue = getUserStats(targetUser.id)[statType] || 0;
  let newValue;
  
  if (subcommand === 'add') {
    newValue = currentValue + number;
  } else if (subcommand === 'clear') {
    newValue = Math.max(0, currentValue - number);
  }
  
  updateUserStat(targetUser.id, statType, newValue);
  
  await interaction.reply({
    content: `✅ ${subcommand === 'add' ? 'Added' : 'Removed'} ${number} ${statName} ${subcommand === 'add' ? 'to' : 'from'} ${targetUser.displayName}. New total: ${newValue}`
  });
}

async function handleResetStats(interaction) {
  resetAllStats();
  await interaction.reply({ content: '✅ All user statistics have been reset!' });
}

async function handleResetUser(interaction) {
  const targetUser = interaction.options.getUser('user');
  resetUserStats(targetUser.id);
  await interaction.reply({ content: `✅ Statistics for ${targetUser.displayName} have been reset!` });
}

async function handleStatusCommand(interaction) {
  const targetUser = interaction.options.getUser('user');
  const revivals = userRevivals.get(targetUser.id) || 0;
  
  const embed = new EmbedBuilder()
    .setTitle(`${targetUser.displayName}'s Revival Status`)
    .setDescription(`**Revivals:** ${revivals}`)
    .setThumbnail(targetUser.displayAvatarURL())
    .setColor(revivals > 0 ? 0x00ff00 : 0xff0000)
    .setTimestamp();
  
  await interaction.reply({ embeds: [embed] });
}

async function handleInfoCommand(interaction) {
  const targetUser = interaction.options.getUser('user');
  const stats = getUserStats(targetUser.id);
  const mcData = minecraftAccounts.get(targetUser.id);
  
  // Calculate total score and player rank
  const totalScore = stats.revivals + stats.pe + stats.wins + stats.gifts;
  let playerRank = '🥉 Newcomer';
  if (stats.wins >= 5) playerRank = '🌟 Champion';
  else if (stats.wins >= 3) playerRank = '🥇 Veteran';
  else if (stats.wins >= 1) playerRank = '🥈 Rising Star';

  // Check if we can use the generated background as attachment
  const backgroundPath = path.join(__dirname, '..', 'attached_assets', 'generated_images', 'Minecraft_fantasy_background_7d0746a8.png');
  let backgroundAttachment = null;
  
  if (fs.existsSync(backgroundPath)) {
    backgroundAttachment = new AttachmentBuilder(backgroundPath, { name: 'background.png' });
  }

  // Create text-based info with stats in background
  let infoText = `🏰 **${targetUser.displayName}'s RGC Profile**\n`;
  infoText += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
  
  // RGC Statistics Section
  infoText += `📊 **RGC Statistics**\n`;
  infoText += `🔄 **Revivals:** \`${stats.revivals}\`\n`;
  infoText += `🎪 **Private Events:** \`${stats.pe}\`\n`;
  infoText += `🏆 **Competition Wins:** \`${stats.wins}\`\n`;
  infoText += `🎁 **RGC Gifts:** \`${stats.gifts}\`\n`;
  infoText += `📈 **Total Score:** \`${totalScore}\`\n`;
  infoText += `🎯 **Player Rank:** ${playerRank}\n\n`;
  
  // Minecraft Account Section
  if (mcData) {
    const getRankDisplay = (rank) => {
      const rankPrefixes = {
        'ADMIN': '🔴 [ADMIN]',
        'GAME_MASTER': '🟢 [GM]',
        'MVP++': '🟡 [MVP++]',
        'MVP+': '🔵 [MVP+]',
        'MVP': '🔵 [MVP]',
        'VIP+': '🟢 [VIP+]',
        'VIP': '🟢 [VIP]',
        'Non': '⚪ [NON]'
      };
      return rankPrefixes[rank] || '⚪ [NON]';
    };

    infoText += `🎮 **Minecraft Account**\n`;
    infoText += `⚔️ **Username:** **${mcData.username}**\n`;
    infoText += `👑 **Hypixel Rank:** ${getRankDisplay(mcData.rank)}\n`;
    infoText += `⭐ **Network Level:** \`${mcData.networkLevel}\`\n`;
    
    if (mcData.karma) {
      infoText += `💎 **Karma:** \`${mcData.karma.toLocaleString()}\`\n`;
    }
    if (mcData.firstLogin) {
      infoText += `📅 **First Login:** ${mcData.firstLogin}\n`;
    }
    if (mcData.lastLogin) {
      infoText += `🕐 **Last Login:** ${mcData.lastLogin}\n`;
    }
  } else {
    infoText += `🎮 **Minecraft Account**\n`;
    infoText += `❌ **Not linked**\n`;
    infoText += `Use \`/link <username>\` to connect your account!\n`;
  }
  
  infoText += `\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  infoText += `🎮 *RGC Player Database • Fantasy Minecraft Theme*`;

  // Send with background image if available
  if (backgroundAttachment) {
    await interaction.reply({ 
      content: infoText,
      files: [backgroundAttachment]
    });
  } else {
    await interaction.reply({ content: infoText });
  }
}

async function handleMcInfoCommand(interaction) {
  const targetUser = interaction.options.getUser('user') || interaction.user;
  const mcData = minecraftAccounts.get(targetUser.id);
  
  if (!mcData) {
    await interaction.reply({
      content: `❌ ${targetUser.id === interaction.user.id ? 'You haven\'t' : `${targetUser.displayName} hasn't`} linked a Minecraft account yet! Use \`/link\` to link an account.`,
      ephemeral: true
    });
    return;
  }
  
  const embed = new EmbedBuilder()
    .setTitle(`${targetUser.displayName}'s Minecraft Account`)
    .setThumbnail(mcData.skinUrl)
    .addFields(
      { name: 'Username', value: mcData.username, inline: true },
      { name: 'UUID', value: mcData.uuid, inline: false },
      { name: 'Rank', value: mcData.rank, inline: true },
      { name: 'Network Level', value: mcData.networkLevel.toString(), inline: true },
      { name: 'Karma', value: mcData.karma.toLocaleString(), inline: true }
    )
    .setColor(0x00aa00)
    .setTimestamp();
  
  if (mcData.firstLogin) {
    embed.addFields({ name: 'First Login', value: mcData.firstLogin, inline: true });
  }
  if (mcData.lastLogin) {
    embed.addFields({ name: 'Last Login', value: mcData.lastLogin, inline: true });
  }
  
  await interaction.reply({ embeds: [embed] });
}

async function handleLeaderboard(interaction) {
  // Get top 5 users by wins
  const winsSorted = [...userWins.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  
  // Get top 5 users by RGC gifts
  const giftsSorted = [...userGifts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  
  const embed = new EmbedBuilder()
    .setTitle('🏆 Leaderboard')
    .setColor(0xffd700)
    .setTimestamp();
  
  // Wins leaderboard
  let winsText = '';
  for (let i = 0; i < winsSorted.length; i++) {
    const [userId, wins] = winsSorted[i];
    const user = await interaction.client.users.fetch(userId).catch(() => null);
    const displayName = user ? user.displayName : 'Unknown User';
    const medal = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'][i];
    winsText += `${medal} ${displayName}: ${wins}\n`;
  }
  
  // RGC gifts leaderboard
  let giftsText = '';
  for (let i = 0; i < giftsSorted.length; i++) {
    const [userId, gifts] = giftsSorted[i];
    const user = await interaction.client.users.fetch(userId).catch(() => null);
    const displayName = user ? user.displayName : 'Unknown User';
    const medal = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'][i];
    giftsText += `${medal} ${displayName}: ${gifts}\n`;
  }
  
  embed.addFields(
    { name: '🎮 Top Wins', value: winsText || 'No data available', inline: true },
    { name: '🎁 Top RGC Gifts', value: giftsText || 'No data available', inline: true }
  );
  
  await interaction.reply({ embeds: [embed] });
}

async function handleHelpCommand(interaction) {
  const embed = new EmbedBuilder()
    .setTitle('🤖 Bot Commands Help')
    .setDescription('Here are all available commands:')
    .addFields(
      { name: '👤 User Commands', value: '`/link` - Link Minecraft account\n`/relink` - Relink Minecraft account\n`/status` - Check user revivals\n`/info` - Check user stats\n`/mcinfo` - Detailed Minecraft info', inline: false },
      { name: '📊 Information', value: '`/leaderboard` - View top players\n`/rgcinfo` - Learn about RGC\n`/joiningc` - How to join RGC\n`/help` - Show this help', inline: false },
      { name: '⚙️ Admin Commands', value: '`/private` - Create private channel\n`/use` - Use revival for user\n`/revivals` - Manage revivals\n`/pe` - Manage private events\n`/wins` - Manage wins\n`/rg` - Manage RGC gifts\n`/stats` - Interactive stats editor\n`/resetstats` - Reset all stats\n`/resetuser` - Reset user stats\n`/autorespond` - Manage auto-responses', inline: false }
    )
    .setColor(0x0099ff)
    .setTimestamp();
  
  await interaction.reply({ embeds: [embed] });
}

async function handleRgcInfoCommand(interaction) {
  const embed = new EmbedBuilder()
    .setTitle('🎮 What is RGC?')
    .setDescription('**RGC (Random Gaming Community)** is a vibrant gaming community focused on creating memorable experiences for players.')
    .addFields(
      { name: '🎯 Our Focus', value: 'We specialize in Minecraft events, competitions, and community building activities.', inline: false },
      { name: '🎁 RGC Gifts', value: 'Special rewards given to active community members for participation and achievements.', inline: false },
      { name: '🏆 Events', value: 'Regular private events, competitions, and community gatherings.', inline: false },
      { name: '💫 Revivals', value: 'Special tokens that can be used for various community perks and benefits.', inline: false }
    )
    .setColor(0x9b59b6)
    .setTimestamp();
  
  await interaction.reply({ embeds: [embed] });
}

async function handleJoiningCommand(interaction) {
  const embed = new EmbedBuilder()
    .setTitle('🚪 How to Join RGC')
    .setDescription('Welcome to RGC! Here\'s how you can get started:')
    .addFields(
      { name: '1️⃣ Link Your Account', value: 'Use `/link <username>` to link your Minecraft account', inline: false },
      { name: '2️⃣ Introduce Yourself', value: 'Say hello in the general chat and tell us about yourself!', inline: false },
      { name: '3️⃣ Join Events', value: 'Participate in our regular events and competitions', inline: false },
      { name: '4️⃣ Stay Active', value: 'Engage with the community to earn revivals and RGC gifts', inline: false },
      { name: '5️⃣ Have Fun!', value: 'Most importantly, enjoy your time with our amazing community!', inline: false }
    )
    .setColor(0x2ecc71)
    .setTimestamp();
  
  await interaction.reply({ embeds: [embed] });
}

async function handleInteractiveStats(interaction) {
  const targetUser = interaction.options.getUser('user');
  const stats = getUserStats(targetUser.id);
  
  const embed = new EmbedBuilder()
    .setTitle(`Editing Stats for ${targetUser.displayName}`)
    .addFields(
      { name: 'Revivals', value: stats.revivals.toString(), inline: true },
      { name: 'Private Events', value: stats.pe.toString(), inline: true },
      { name: 'Wins', value: stats.wins.toString(), inline: true },
      { name: 'RGC Gifts', value: stats.gifts.toString(), inline: true }
    )
    .setColor(0xff9500);
  
  const row1 = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId(`stats_revivals_add_${targetUser.id}`)
        .setLabel('➕ Revivals')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId(`stats_revivals_sub_${targetUser.id}`)
        .setLabel('➖ Revivals')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId(`stats_pe_add_${targetUser.id}`)
        .setLabel('➕ PE')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId(`stats_pe_sub_${targetUser.id}`)
        .setLabel('➖ PE')
        .setStyle(ButtonStyle.Danger)
    );
  
  const row2 = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId(`stats_wins_add_${targetUser.id}`)
        .setLabel('➕ Wins')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId(`stats_wins_sub_${targetUser.id}`)
        .setLabel('➖ Wins')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId(`stats_gifts_add_${targetUser.id}`)
        .setLabel('➕ RGC')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId(`stats_gifts_sub_${targetUser.id}`)
        .setLabel('➖ RGC')
        .setStyle(ButtonStyle.Danger)
    );
  
  await interaction.reply({ 
    embeds: [embed], 
    components: [row1, row2],
    ephemeral: true 
  });
}

async function handleAutoRespondCommand(interaction) {
  const subcommand = interaction.options.getSubcommand();
  
  switch (subcommand) {
    case 'add':
      const trigger = interaction.options.getString('trigger');
      const response = interaction.options.getString('response');
      const guildId = interaction.guild.id;
      
      // Validate regex pattern if it's a regex
      if (trigger.startsWith('/') && trigger.endsWith('/')) {
        try {
          const regexPattern = trigger.slice(1, -1);
          new RegExp(regexPattern, 'i'); // Test if it's valid regex
        } catch (error) {
          await interaction.reply({ 
            content: `❌ Invalid regex pattern: "${trigger}"\nError: ${error.message}`,
            ephemeral: true 
          });
          return;
        }
      }
      
      if (!autoResponses.has(guildId)) {
        autoResponses.set(guildId, new Map());
      }
      
      autoResponses.get(guildId).set(trigger, response);
      
      const triggerType = trigger.startsWith('/') && trigger.endsWith('/') ? 'regex pattern' : 'text trigger';
      await interaction.reply({
        content: `✅ Auto-response added!\n**Type:** ${triggerType}\n**Trigger:** \`${trigger}\`\n**Response:** ${response}`,
        ephemeral: true
      });
      break;
    
    case 'remove':
      const triggerToRemove = interaction.options.getString('trigger');
      const guildResponses = autoResponses.get(interaction.guild.id);
      
      if (!guildResponses || !guildResponses.has(triggerToRemove)) {
        await interaction.reply({
          content: `❌ Auto-response not found for trigger: \`${triggerToRemove}\``,
          ephemeral: true
        });
        return;
      }
      
      guildResponses.delete(triggerToRemove);
      
      await interaction.reply({
        content: `✅ Auto-response for \`${triggerToRemove}\` removed!`,
        ephemeral: true
      });
      break;
    
    case 'list':
      const guildAutoResponses = autoResponses.get(interaction.guild.id);
      
      if (!guildAutoResponses || guildAutoResponses.size === 0) {
        await interaction.reply({
          content: '📝 No auto-responses configured for this server.',
          ephemeral: true
        });
        return;
      }
      
      let list = '📝 **Auto-Responses for this server:**\n\n';
      guildAutoResponses.forEach((response, trigger) => {
        const triggerType = trigger.startsWith('/') && trigger.endsWith('/') ? '🔄 Regex' : '📝 Text';
        list += `${triggerType} **Trigger:** \`${trigger}\`\n**Response:** ${response.substring(0, 100)}${response.length > 100 ? '...' : ''}\n\n`;
      });
      
      await interaction.reply({ content: list, ephemeral: true });
      break;
  }
}

async function handleButtonInteraction(interaction) {
  const [action, statType, operation, userId] = interaction.customId.split('_');
  
  if (action !== 'stats') return;
  
  const stats = getUserStats(userId);
  const currentValue = stats[statType] || 0;
  let newValue;
  
  if (operation === 'add') {
    newValue = currentValue + 1;
  } else if (operation === 'sub') {
    newValue = Math.max(0, currentValue - 1);
  }
  
  updateUserStat(userId, statType, newValue);
  
  const targetUser = await interaction.client.users.fetch(userId);
  const updatedStats = getUserStats(userId);
  
  const embed = new EmbedBuilder()
    .setTitle(`Editing Stats for ${targetUser.displayName}`)
    .addFields(
      { name: 'Revivals', value: updatedStats.revivals.toString(), inline: true },
      { name: 'Private Events', value: updatedStats.pe.toString(), inline: true },
      { name: 'Wins', value: updatedStats.wins.toString(), inline: true },
      { name: 'RGC Gifts', value: updatedStats.gifts.toString(), inline: true }
    )
    .setColor(0xff9500);
  
  await interaction.update({ embeds: [embed] });
}

module.exports = { handleCommand };
