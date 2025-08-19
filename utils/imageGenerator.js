// Canvas functionality disabled - using enhanced embeds instead
// const { createCanvas, loadImage, registerFont } = require('canvas');
const fs = require('fs');
const path = require('path');

// Function to create a custom info card with background
async function createInfoCard(user, stats, mcData) {
  try {
    // Canvas dimensions
    const width = 800;
    const height = 600;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Load background image
    const backgroundPath = path.join(__dirname, '..', 'attached_assets', 'generated_images', 'Minecraft_fantasy_background_7d0746a8.png');
    let background;
    
    try {
      background = await loadImage(backgroundPath);
    } catch (error) {
      console.log('Background image not found, using gradient background');
      // Create gradient background as fallback
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#2C1810');
      gradient.addColorStop(0.5, '#4A2C2A');
      gradient.addColorStop(1, '#1A1A2E');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }

    if (background) {
      // Draw background image
      ctx.drawImage(background, 0, 0, width, height);
      
      // Add dark overlay for text readability
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.fillRect(0, 0, width, height);
    }

    // Draw main container
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.roundRect(40, 40, width - 80, height - 80, 20);
    ctx.fill();

    // Draw border
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 3;
    ctx.roundRect(40, 40, width - 80, height - 80, 20);
    ctx.stroke();

    // Set text properties
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';

    // Title
    ctx.font = 'bold 36px Arial';
    ctx.fillStyle = '#FFD700';
    ctx.fillText(`${user.displayName}'s Profile`, 80, 120);

    // Minecraft info section
    if (mcData) {
      ctx.font = 'bold 24px Arial';
      ctx.fillStyle = '#00FFFF';
      ctx.fillText('Minecraft Account', 80, 180);
      
      ctx.font = '20px Arial';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(`Username: ${mcData.username}`, 80, 210);
      ctx.fillText(`Rank: ${mcData.rank}`, 80, 240);
      ctx.fillText(`Network Level: ${mcData.networkLevel}`, 80, 270);
      ctx.fillText(`Karma: ${mcData.karma?.toLocaleString() || 'N/A'}`, 80, 300);

      // Try to load and draw Minecraft skin
      try {
        const skin = await loadImage(mcData.skinUrl);
        ctx.drawImage(skin, width - 150, 160, 80, 80);
      } catch (error) {
        console.log('Could not load Minecraft skin');
      }
    } else {
      ctx.font = '20px Arial';
      ctx.fillStyle = '#FF6B6B';
      ctx.fillText('No Minecraft account linked', 80, 180);
      ctx.fillText('Use /link <username> to connect your account', 80, 210);
    }

    // Stats section
    ctx.font = 'bold 24px Arial';
    ctx.fillStyle = '#00FF7F';
    ctx.fillText('RGC Statistics', 80, 360);

    ctx.font = '20px Arial';
    ctx.fillStyle = '#FFFFFF';
    
    // Stats in two columns
    const leftColumn = 80;
    const rightColumn = 400;
    
    ctx.fillText(`🔄 Revivals: ${stats.revivals}`, leftColumn, 400);
    ctx.fillText(`🎪 Private Events: ${stats.pe}`, leftColumn, 430);
    ctx.fillText(`🏆 Wins: ${stats.wins}`, rightColumn, 400);
    ctx.fillText(`🎁 RGC Gifts: ${stats.gifts}`, rightColumn, 430);

    // Total score
    const totalScore = stats.revivals + stats.pe + stats.wins + stats.gifts;
    ctx.font = 'bold 22px Arial';
    ctx.fillStyle = '#FFD700';
    ctx.fillText(`📈 Total Score: ${totalScore}`, leftColumn, 480);

    // Rank badge
    let rankText = 'Newcomer';
    let rankColor = '#CD7F32';
    if (stats.wins >= 5) {
      rankText = 'Champion';
      rankColor = '#FFD700';
    } else if (stats.wins >= 3) {
      rankText = 'Veteran';
      rankColor = '#C0C0C0';
    } else if (stats.wins >= 1) {
      rankText = 'Rising Star';
      rankColor = '#FFA500';
    }

    ctx.fillStyle = rankColor;
    ctx.fillText(`🎯 Rank: ${rankText}`, rightColumn, 480);

    // Save the image
    const buffer = canvas.toBuffer('image/png');
    const fileName = `profile_${user.id}_${Date.now()}.png`;
    const filePath = path.join(__dirname, '..', 'temp', fileName);
    
    // Ensure temp directory exists
    const tempDir = path.join(__dirname, '..', 'temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    fs.writeFileSync(filePath, buffer);
    return filePath;

  } catch (error) {
    console.error('Error creating info card:', error);
    return null;
  }
}

// Helper function to draw rounded rectangles
CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
  if (w < 2 * r) r = w / 2;
  if (h < 2 * r) r = h / 2;
  this.beginPath();
  this.moveTo(x + r, y);
  this.arcTo(x + w, y, x + w, y + h, r);
  this.arcTo(x + w, y + h, x, y + h, r);
  this.arcTo(x, y + h, x, y, r);
  this.arcTo(x, y, x + w, y, r);
  this.closePath();
  return this;
};

module.exports = { createInfoCard };