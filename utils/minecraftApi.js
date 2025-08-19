// Minecraft API utilities for fetching player data
async function getMinecraftData(username) {
  try {
    console.log(`Attempting to fetch data for username: ${username}`);
    
    // Get UUID from username - try multiple APIs
    let uuidData = null;
    let uuid = null;
    
    // Try Mojang API first
    try {
      const uuidResponse = await fetch(`https://api.mojang.com/users/profiles/minecraft/${username}`);
      if (uuidResponse.ok) {
        uuidData = await uuidResponse.json();
        uuid = uuidData.id;
        console.log(`Found UUID via Mojang API: ${uuid}`);
      }
    } catch (error) {
      console.log('Mojang API failed, trying alternative...');
    }
    
    // If Mojang API fails, try alternative API
    if (!uuid) {
      try {
        const altResponse = await fetch(`https://api.minetools.eu/uuid/${username}`);
        if (altResponse.ok) {
          const altData = await altResponse.json();
          if (altData.id) {
            uuid = altData.id.replace(/-/g, ''); // Remove dashes
            uuidData = { name: altData.name || username, id: uuid };
            console.log(`Found UUID via alternative API: ${uuid}`);
          }
        }
      } catch (error) {
        console.log('Alternative API also failed');
      }
    }
    
    if (!uuid || !uuidData) {
      console.log(`No UUID found for username: ${username}`);
      return null;
    }

    // Always return basic data even if Hypixel API fails
    const basicData = {
      uuid: uuid,
      username: uuidData.name || username,
      skinUrl: `https://mc-heads.net/avatar/${uuid}/64`,
      rank: 'Non',
      networkLevel: 0,
      karma: 0,
      firstLogin: null,
      lastLogin: null
    };

    // Try to fetch Hypixel data if API key is available
    const hypixelApiKey = process.env.HYPIXEL_API_KEY;
    if (hypixelApiKey) {
      try {
        const hypixelResponse = await fetch(`https://api.hypixel.net/player?uuid=${uuid}&key=${hypixelApiKey}`);
        
        if (hypixelResponse.ok) {
          const hypixelData = await hypixelResponse.json();
          
          if (hypixelData.success && hypixelData.player) {
            const player = hypixelData.player;
            const networkLevel = Math.floor((Math.sqrt((player.networkExp || 0) + 15312.5) - 12.5) / 35);
            const karma = player.karma || 0;

            // Determine rank
            let rank = 'Non';
            if (player.rank === 'ADMIN' || player.rank === 'GAME_MASTER') {
              rank = player.rank;
            } else if (player.monthlyPackageRank === 'SUPERSTAR') {
              rank = 'MVP++';
            } else if (player.newPackageRank === 'MVP_PLUS') {
              rank = 'MVP+';
            } else if (player.newPackageRank === 'MVP') {
              rank = 'MVP';
            } else if (player.newPackageRank === 'VIP_PLUS') {
              rank = 'VIP+';
            } else if (player.newPackageRank === 'VIP') {
              rank = 'VIP';
            }

            // Get formatted dates
            const firstLogin = player.firstLogin ? new Date(player.firstLogin).toLocaleDateString() : null;
            const lastLogin = player.lastLogin ? new Date(player.lastLogin).toLocaleDateString() : null;

            return {
              ...basicData,
              rank: rank,
              networkLevel: networkLevel,
              karma: karma,
              firstLogin: firstLogin,
              lastLogin: lastLogin
            };
          }
        }
      } catch (error) {
        console.log('Hypixel API failed, returning basic data:', error.message);
      }
    } else {
      console.log('No Hypixel API key found, returning basic Minecraft data');
    }

    return basicData;
  } catch (error) {
    console.error('Error fetching Minecraft data:', error);
    return null;
  }
}

module.exports = { getMinecraftData };
