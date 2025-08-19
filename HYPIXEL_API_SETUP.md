# Hypixel API Setup Guide

## Where to Add Your Hypixel API Key

### Method 1: Replit Secrets (Recommended)
1. In your Replit project, click the **"Secrets"** tab in the left sidebar
2. Click **"+ New Secret"**
3. Add these secrets:
   - **Name:** `HYPIXEL_API_KEY`
   - **Value:** Your Hypixel API key from https://developer.hypixel.net/

### Method 2: Environment File
1. Create a `.env` file in your project root (or copy from `.env.example`)
2. Add this line:
   ```
   HYPIXEL_API_KEY=your_api_key_here
   ```

## How to Get a Hypixel API Key

1. Visit https://developer.hypixel.net/
2. Log in with your Minecraft account
3. Click **"Create API Key"**
4. Copy the generated key
5. Add it to your Replit Secrets as shown above

## Optional: Guild-Specific Commands
You can also add your Discord server ID for faster command registration:
- **Name:** `GUILD_ID`
- **Value:** Your Discord server ID (right-click server name → Copy Server ID)

## What the Hypixel API Enables
- Enhanced Minecraft player information
- Hypixel rank display (MVP++, MVP+, VIP+, etc.)
- Network level and karma statistics
- Player login history
- Game statistics (if implemented in future updates)

The bot will work without the API key, but Minecraft account features will be limited.