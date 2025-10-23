# Roblox Condo Games Website

## Overview
A beautiful pink-themed website showcasing Roblox condo games with an interactive user verification system.

## Features
- Pink gradient design theme
- 5 game cards with images and play buttons
- Discord button in header
- Interactive username verification flow:
  - User enters Roblox username
  - Displays profile picture, username, display name, and account creation date
  - Age verification (13+ check)
  - Automatic redirect to game after 3-second countdown
  - Blank screen timeout for users under 13

## Project Structure
- `index.html` - Main website structure
- `style.css` - Pink-themed styling
- `script.js` - Interactive verification logic
- `attached_assets/` - Game images

## Configuration Needed
⚠️ **IMPORTANT**: Update the Discord link in `index.html`:
- Find `YOUR_DISCORD_LINK` on line 14
- Replace it with your actual Discord server invite link

## Technical Details
- Static HTML/CSS/JavaScript website
- Uses Roblox API for username verification
- Fallback to mock data if API is unavailable
- Responsive design for mobile and desktop
- Server runs on port 5000

## Recent Changes
- Created complete website with pink theme (October 23, 2025)
- Implemented username verification system
- Added age verification flow
- Integrated all 5 game cards with provided images
