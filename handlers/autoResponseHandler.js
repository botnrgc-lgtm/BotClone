const { autoResponses } = require('../utils/dataManager');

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
        await message.reply(response);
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
