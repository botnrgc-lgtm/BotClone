# Overview

This is a Discord bot built with Discord.js v14 that provides gaming-related functionality for what appears to be a Minecraft community. The bot manages user statistics (revivals, private events, wins, RGC gifts), handles Minecraft account linking, creates private channels, and supports auto-responses to messages. It's designed to help Discord server administrators track player achievements and manage community interactions.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Bot Framework
- Built on Discord.js v14 with slash command support
- Uses Discord Gateway intents for guilds, guild messages, and message content
- Implements both command interactions and button interactions
- Global command registration across all guilds where the bot is present

## Data Storage
- File-based JSON storage system (`userdata.json`) for persistence
- In-memory Map structures for runtime performance:
  - `userRevivals`: Tracks revival counts per user
  - `userPE`: Tracks private event counts per user  
  - `userWins`: Tracks win counts per user
  - `userGifts`: Tracks RGC gift counts per user
  - `minecraftAccounts`: Links Discord users to Minecraft accounts
  - `autoResponses`: Guild-specific auto-response triggers and messages
- Initial stats seeded from configuration file with predefined user data
- Automatic data saving after each modification operation

## Command System
- Slash command architecture with permission-based access control
- Administrator-only commands for user management and private channel creation
- Public commands for account linking and revival usage
- Subcommand support for complex operations (revivals add/clear, stats management)
- Button interaction support for enhanced user experience
- **Enhanced /info Command**: Text-based display without embeds, shows stats with Minecraft fantasy background image
- Player ranking system based on wins (Newcomer → Rising Star → Veteran → Champion)
- Total score calculation and visual stat formatting

## Minecraft Integration
- Multi-API approach for username-to-UUID resolution (Mojang API primary, Minetools fallback)
- Hypixel API integration for player statistics and rank information
- Skin URL generation using mc-heads.net service
- Fallback mechanisms ensure basic functionality even when external APIs are unavailable

## Channel Management
- Dynamic private channel creation with user-specific permissions
- Automatic channel cleanup and permission management
- Support for different channel types and permission overrides

## Auto-Response System
- Guild-specific trigger-response pairs stored in memory and persisted to file
- **Regex Pattern Support**: Triggers can be regex patterns (wrapped in `/pattern/`) for advanced matching
- **Text Matching**: Simple case-insensitive substring matching for basic triggers
- Pattern validation ensures regex triggers are syntactically correct before saving
- Single response per message to prevent spam
- Admin-only management commands: `/autorespond add`, `/autorespond remove`, `/autorespond list`
- Each Discord server maintains its own separate set of auto-responses
- Enhanced list display shows trigger type (Text vs Regex) for better management

## Error Handling
- Comprehensive try-catch blocks around all async operations
- Graceful degradation when external services are unavailable
- User-friendly error messages with ephemeral responses
- Console logging for debugging and monitoring

# External Dependencies

## Discord API
- **Purpose**: Core bot functionality, slash commands, message handling
- **Integration**: Discord.js v14 library with REST API and Gateway WebSocket connection
- **Authentication**: Discord bot token via environment variables

## Minecraft APIs
- **Mojang API**: Primary source for username-to-UUID conversion
- **Minetools API**: Fallback service for UUID resolution when Mojang API is unavailable
- **mc-heads.net**: Avatar/skin image generation service
- **Hypixel API**: Player statistics and rank information (optional enhancement)

## Environment Configuration
- **dotenv**: Environment variable management for sensitive configuration
- **Required Variables**: DISCORD_TOKEN for bot authentication

## File System
- **Node.js fs module**: JSON file-based persistence for user data and bot state
- **Data Location**: Local `userdata.json` file for all persistent storage