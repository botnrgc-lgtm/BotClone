const { autoResponses } = require('../utils/dataManager');

async function handleAutoResponse(message) {
  const guildId = message.guild?.id;
  if (!guildId) return;
  
  const guildResponses = autoResponses.get(guildId);
  if (!guildResponses || guildResponses.size === 0) return;
  
  const messageContent = message.content.toLowerCase();
  
  // Check if any trigger matches the message content
  for (const [trigger, response] of guildResponses) {
    if (messageContent.includes(trigger)) {
      try {
        await message.reply(response);
        break; // Only respond to the first matching trigger
      } catch (error) {
        console.error('Error sending auto-response:', error);
      }
    }
  }
}

module.exports = { handleAutoResponse };
