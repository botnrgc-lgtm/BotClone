const fs = require('fs');
const path = require('path');
const { initialStats } = require('../config/initialStats');

// Global data storage Maps
const userRevivals = new Map();
const userPE = new Map();
const userWins = new Map();
const userGifts = new Map();
const minecraftAccounts = new Map();
const autoResponses = new Map(); // Guild ID -> Map(trigger -> response)

// Data file path
const DATA_FILE = path.join(__dirname, '..', 'userdata.json');

// Initialize data storage with initial stats
function initializeData() {
  // Populate Maps with initial stats
  Object.entries(initialStats).forEach(([userId, stats]) => {
    userRevivals.set(userId, stats.revivals);
    userPE.set(userId, stats.privateEvents);
    userWins.set(userId, stats.wins);
    userGifts.set(userId, stats.rgcGifts);
  });

  // Load saved data if it exists
  loadData();
  
  console.log('Data storage initialized');
}

// Load data from file
function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const savedData = fs.readFileSync(DATA_FILE, 'utf8');
      const data = JSON.parse(savedData);
      
      // Load user stats
      Object.entries(data.revivals || {}).forEach(([userId, count]) => userRevivals.set(userId, count));
      Object.entries(data.pe || {}).forEach(([userId, count]) => userPE.set(userId, count));
      Object.entries(data.wins || {}).forEach(([userId, count]) => userWins.set(userId, count));
      Object.entries(data.gifts || {}).forEach(([userId, count]) => userGifts.set(userId, count));
      
      // Load Minecraft accounts
      Object.entries(data.minecraft || {}).forEach(([userId, mcData]) => minecraftAccounts.set(userId, mcData));
      
      // Load auto-responses
      Object.entries(data.autoResponses || {}).forEach(([guildId, responses]) => {
        autoResponses.set(guildId, new Map(Object.entries(responses)));
      });
      
      console.log('Data loaded from file');
    }
  } catch (error) {
    console.error('Error loading data:', error);
  }
}

// Save data to file
function saveData() {
  try {
    const data = {
      revivals: Object.fromEntries(userRevivals),
      pe: Object.fromEntries(userPE),
      wins: Object.fromEntries(userWins),
      gifts: Object.fromEntries(userGifts),
      minecraft: Object.fromEntries(minecraftAccounts),
      autoResponses: Object.fromEntries([...autoResponses.entries()].map(([guildId, responses]) => [
        guildId, 
        Object.fromEntries(responses)
      ]))
    };
    
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    console.log('Data saved to file');
  } catch (error) {
    console.error('Error saving data:', error);
  }
}

// Update a user's stat
function updateUserStat(userId, statType, value) {
  switch (statType) {
    case 'revivals':
      userRevivals.set(userId, value);
      break;
    case 'pe':
      userPE.set(userId, value);
      break;
    case 'wins':
      userWins.set(userId, value);
      break;
    case 'gifts':
      userGifts.set(userId, value);
      break;
  }
}

// Get all stats for a user
function getUserStats(userId) {
  return {
    revivals: userRevivals.get(userId) || 0,
    pe: userPE.get(userId) || 0,
    wins: userWins.get(userId) || 0,
    gifts: userGifts.get(userId) || 0
  };
}

// Reset all user statistics
function resetAllStats() {
  userRevivals.clear();
  userPE.clear();
  userWins.clear();
  userGifts.clear();
}

// Reset statistics for a specific user
function resetUserStats(userId) {
  userRevivals.delete(userId);
  userPE.delete(userId);
  userWins.delete(userId);
  userGifts.delete(userId);
}

module.exports = {
  userRevivals,
  userPE,
  userWins,
  userGifts,
  minecraftAccounts,
  autoResponses,
  initializeData,
  loadData,
  saveData,
  updateUserStat,
  getUserStats,
  resetAllStats,
  resetUserStats
};
