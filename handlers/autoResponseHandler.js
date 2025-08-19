const { autoResponses } = require('../utils/dataManager');
const { EmbedBuilder } = require('discord.js');

async function handleAutoResponse(message) {
  const guildId = message.guild?.id;
  if (!guildId) return;
  
  const guildResponses = autoResponses.get(guildId);
  if (!guildResponses || guildResponses.size === 0) return;
  
  const messageContent = message.content;
  
  // Check if any trigger matches the message content
  for (const [trigger, response] of guildResponses) {
    let matched = false;
    
    try {
      // Check if trigger is a regex pattern (starts and ends with /)
      if (trigger.startsWith('/') && trigger.endsWith('/')) {
        const regexPattern = trigger.slice(1, -1); // Remove the / delimiters
        const regex = new RegExp(regexPattern, 'i'); // Case-insensitive flag
        matched = regex.test(messageContent);
      } else {
        // Fallback to simple case-insensitive substring matching
        matched = messageContent.toLowerCase().includes(trigger.toLowerCase());
      }
      
      if (matched) {
        // Check if response should be an embed (starts with "embed:")
        if (response.startsWith('embed:')) {
          const embedContent = response.substring(6).trim();
          const embed = new EmbedBuilder()
            .setDescription(embedContent)
            .setColor(0x5865F2)
            .setTimestamp();
          
          await message.reply({ embeds: [embed] });
        } else {
          await message.reply(response);
        }
        break; // Only respond to the first matching trigger
      }
    } catch (error) {
      console.error('Error processing auto-response trigger:', trigger, error);
      // If regex is invalid, try simple string matching as fallback
      if (messageContent.toLowerCase().includes(trigger.toLowerCase())) {
        try {
          await message.reply(response);
          break;
        } catch (replyError) {
          console.error('Error sending auto-response:', replyError);
        }
      }
    }
  }
}

module.exports = { handleAutoResponse };
