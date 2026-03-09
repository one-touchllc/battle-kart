# 🏎️ Kart Battle - MOKBA Game

A full-featured Multiplayer Online Kart Battle Arena game built with Node.js, React, Socket.io, and Three.js.

## Features
- 🎮 Real-time multiplayer 3D kart battles
- 👥 Friend system with UID-based search and friend requests  
- 🏗️ Custom lobbies with arena/duration/weapon selection
- 🎨 Full kart customization (character, hat, topper, wheel, celebration, color)
- 🎰 Token pull machine to unlock characters
- 🪙 Coins per kill (10x kills), Level up rewards
- 📱 Mobile-friendly with on-screen controls
- 🌍 6 unique arenas with different atmospheres
- 🏆 Real-time leaderboard & end-of-round results

## Quick Start

### 1. Install Dependencies
```bash
# Server
cd server && npm install

# Client  
cd ../client && npm install
```

### 2. Start Development
```bash
# Terminal 1: Start Server
cd server && node index.js

# Terminal 2: Start Client
cd client && npm start
```

The game will open at http://localhost:3000

## Tech Stack
- **Backend**: Node.js + Express + Socket.io
- **Frontend**: React 18 + Three.js (@react-three/fiber)
- **State**: Zustand
- **Animations**: CSS animations + React Three Fiber

## Game Controls
- **WASD / Arrow Keys**: Move kart
- **SPACE**: Fire weapon
- **Shift**: Speed boost
- **Mobile**: On-screen D-pad + fire button

## Project Structure
```
kart-battle/
├── server/          # Node.js + Socket.io backend
│   └── index.js     # Main server with game logic
└── client/          # React frontend
    └── src/
        ├── App.js
        ├── store.js          # Zustand state management
        ├── socket.js         # Socket.io client
        ├── styles.css        # Global styles
        └── components/
            ├── LoginScreen.jsx
            ├── MainMenu.jsx      # Main menu with arena selector
            ├── CustomizeScreen.jsx
            ├── LobbyScreen.jsx
            ├── GameScreen.jsx    # Full 3D game with HUD
            ├── TokenMachine.jsx  # Claw machine for characters
            ├── FriendsPanel.jsx
            ├── KartModel.jsx     # 3D kart model
            └── Notification.jsx
```

## Deployment
For production, set `REACT_APP_SOCKET_URL` env variable to your server URL.
