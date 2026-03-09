const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

const users = {};
const lobbies = {};
const activeSessions = {};

const ARENAS = [
  { id: 'desert', name: 'Desert Dunes', color: '#c8a060' },
  { id: 'volcano', name: 'Volcano Peak', color: '#ff4422' },
  { id: 'ice', name: 'Frozen Tundra', color: '#88ccff' },
  { id: 'city', name: 'Neon City', color: '#aa44ff' },
  { id: 'jungle', name: 'Jungle Rush', color: '#44aa44' },
];

const WEAPONS = ['Rocket', 'Bomb', 'Shield', 'Speed Boost', 'Lightning', 'Freeze Ray'];

function generateUID() {
  return 'KB' + Math.random().toString(36).substr(2, 8).toUpperCase();
}

io.on('connection', (socket) => {
  socket.on('register', ({ username, loadout }, callback) => {
    const uid = generateUID();
    const user = {
      uid, username, level: 1, xp: 0, coins: 500,
      tokens: { common: 3, uncommon: 0, rare: 0, epic: 0 },
      friends: [], friendRequests: [],
      loadout: loadout || { character: 0, hat: 0, topper: 0, wheel: 0, color: '#4488ff', celebration: 0 },
      collection: { characters: [0,1], hats: [0,1], toppers: [0], wheels: [0], celebrations: [0] },
      kills: 0, wins: 0,
    };
    users[uid] = user;
    activeSessions[socket.id] = uid;
    socket.uid = uid;
    callback({ success: true, user });
  });

  socket.on('login', ({ uid }, callback) => {
    if (users[uid]) {
      activeSessions[socket.id] = uid;
      socket.uid = uid;
      callback({ success: true, user: users[uid] });
    } else {
      callback({ success: false, error: 'User not found' });
    }
  });

  socket.on('updateLoadout', ({ loadout }) => {
    const uid = activeSessions[socket.id];
    if (uid && users[uid]) users[uid].loadout = loadout;
  });

  socket.on('sendFriendRequest', ({ targetUID }, callback) => {
    const senderUID = activeSessions[socket.id];
    if (!senderUID || !users[targetUID]) return callback({ success: false, error: 'User not found' });
    if (users[targetUID].friendRequests.includes(senderUID)) return callback({ success: false, error: 'Already sent' });
    users[targetUID].friendRequests.push(senderUID);
    const targetSocket = Object.keys(activeSessions).find(s => activeSessions[s] === targetUID);
    if (targetSocket) io.to(targetSocket).emit('friendRequest', { from: senderUID, username: users[senderUID].username });
    callback({ success: true });
  });

  socket.on('acceptFriendRequest', ({ fromUID }, callback) => {
    const uid = activeSessions[socket.id];
    if (!uid || !users[fromUID]) return callback({ success: false });
    if (!users[uid].friends.includes(fromUID)) users[uid].friends.push(fromUID);
    if (!users[fromUID].friends.includes(uid)) users[fromUID].friends.push(uid);
    users[uid].friendRequests = users[uid].friendRequests.filter(r => r !== fromUID);
    callback({ success: true });
  });

  socket.on('rejectFriendRequest', ({ fromUID }) => {
    const uid = activeSessions[socket.id];
    if (uid) users[uid].friendRequests = users[uid].friendRequests.filter(r => r !== fromUID);
  });

  socket.on('getFriends', (callback) => {
    const uid = activeSessions[socket.id];
    if (!uid) return callback([]);
    const friends = users[uid].friends.map(fuid => ({
      uid: fuid, username: users[fuid]?.username || 'Unknown',
      online: Object.values(activeSessions).includes(fuid),
    }));
    callback(friends);
  });

  socket.on('createLobby', ({ arenaId, roundDuration, weapons, maxPlayers }, callback) => {
    const uid = activeSessions[socket.id];
    if (!uid) return callback({ success: false });
    const lobbyId = Math.random().toString(36).substr(2, 6).toUpperCase();
    const lobby = {
      id: lobbyId, host: uid,
      arenaId: arenaId || 'desert',
      roundDuration: roundDuration || 180,
      weapons: weapons || WEAPONS,
      maxPlayers: maxPlayers || 8,
      players: [{ uid, username: users[uid].username, loadout: users[uid].loadout, ready: false }],
      state: 'waiting', scores: {},
    };
    lobbies[lobbyId] = lobby;
    socket.join(lobbyId);
    socket.currentLobby = lobbyId;
    callback({ success: true, lobby });
  });

  socket.on('joinLobby', ({ lobbyId }, callback) => {
    const uid = activeSessions[socket.id];
    const lobby = lobbies[lobbyId];
    if (!uid || !lobby) return callback({ success: false, error: 'Lobby not found' });
    if (lobby.players.length >= lobby.maxPlayers) return callback({ success: false, error: 'Lobby full' });
    if (lobby.state !== 'waiting') return callback({ success: false, error: 'Game already started' });
    lobby.players.push({ uid, username: users[uid].username, loadout: users[uid].loadout, ready: false });
    lobby.scores[uid] = 0;
    socket.join(lobbyId);
    socket.currentLobby = lobbyId;
    io.to(lobbyId).emit('lobbyUpdate', lobby);
    callback({ success: true, lobby });
  });

  socket.on('leaveLobby', () => {
    const uid = activeSessions[socket.id];
    const lobbyId = socket.currentLobby;
    if (!lobbyId || !lobbies[lobbyId]) return;
    lobbies[lobbyId].players = lobbies[lobbyId].players.filter(p => p.uid !== uid);
    socket.leave(lobbyId);
    socket.currentLobby = null;
    if (lobbies[lobbyId].players.length === 0) delete lobbies[lobbyId];
    else io.to(lobbyId).emit('lobbyUpdate', lobbies[lobbyId]);
  });

  socket.on('setReady', ({ ready }) => {
    const uid = activeSessions[socket.id];
    const lobbyId = socket.currentLobby;
    if (!lobbyId || !lobbies[lobbyId]) return;
    const player = lobbies[lobbyId].players.find(p => p.uid === uid);
    if (player) player.ready = ready;
    io.to(lobbyId).emit('lobbyUpdate', lobbies[lobbyId]);
    const allReady = lobbies[lobbyId].players.length >= 1 && lobbies[lobbyId].players.every(p => p.ready);
    if (allReady) startGame(lobbyId);
  });

  function startGame(lobbyId) {
    const lobby = lobbies[lobbyId];
    if (!lobby) return;
    lobby.state = 'playing';
    lobby.startTime = Date.now();
    lobby.players.forEach(p => lobby.scores[p.uid] = 0);
    io.to(lobbyId).emit('gameStart', {
      arenaId: lobby.arenaId, roundDuration: lobby.roundDuration,
      weapons: lobby.weapons, players: lobby.players,
    });
    setTimeout(() => endGame(lobbyId), lobby.roundDuration * 1000);
  }

  function endGame(lobbyId) {
    const lobby = lobbies[lobbyId];
    if (!lobby || lobby.state !== 'playing') return;
    lobby.state = 'finished';
    const sortedScores = Object.entries(lobby.scores)
      .sort(([,a],[,b]) => b-a)
      .map(([uid, score]) => ({ uid, username: users[uid]?.username || 'Unknown', score }));
    lobby.players.forEach(p => {
      if (!users[p.uid]) return;
      const kills = lobby.scores[p.uid] || 0;
      users[p.uid].coins += kills * 10;
      users[p.uid].kills += kills;
      users[p.uid].xp += kills * 20 + 50;
      while (users[p.uid].xp >= users[p.uid].level * 100) {
        users[p.uid].xp -= users[p.uid].level * 100;
        users[p.uid].level++;
        const reward = { coins: users[p.uid].level * 50, tokens: Math.floor(users[p.uid].level / 5) };
        users[p.uid].coins += reward.coins;
        users[p.uid].tokens.common += reward.tokens;
        const ps = Object.keys(activeSessions).find(s => activeSessions[s] === p.uid);
        if (ps) io.to(ps).emit('levelUp', { level: users[p.uid].level, reward, user: users[p.uid] });
      }
    });
    if (sortedScores[0] && users[sortedScores[0].uid]) {
      users[sortedScores[0].uid].coins += 100;
      users[sortedScores[0].uid].wins++;
    }
    io.to(lobbyId).emit('gameEnd', { scores: sortedScores });
    setTimeout(() => {
      if (lobbies[lobbyId]) {
        lobby.state = 'waiting';
        lobby.players.forEach(p => p.ready = false);
        io.to(lobbyId).emit('lobbyUpdate', lobby);
      }
    }, 5000);
  }

  socket.on('playerMove', (data) => {
    if (socket.currentLobby) socket.to(socket.currentLobby).emit('playerMoved', { ...data, uid: activeSessions[socket.id] });
  });

  socket.on('playerShoot', (data) => {
    if (socket.currentLobby) io.to(socket.currentLobby).emit('weaponFired', { ...data, uid: activeSessions[socket.id] });
  });

  socket.on('playerHit', ({ targetUID, weapon }) => {
    const uid = activeSessions[socket.id];
    const lobbyId = socket.currentLobby;
    if (!lobbyId || !lobbies[lobbyId]) return;
    if (lobbies[lobbyId].scores[uid] !== undefined) lobbies[lobbyId].scores[uid]++;
    io.to(lobbyId).emit('hitEvent', { shooterUID: uid, targetUID, weapon });
    io.to(lobbyId).emit('scoreUpdate', lobbies[lobbyId].scores);
  });

  socket.on('pullToken', ({ tokenType }, callback) => {
    const uid = activeSessions[socket.id];
    if (!uid || !users[uid]) return callback({ success: false });
    if ((users[uid].tokens[tokenType] || 0) <= 0) return callback({ success: false, error: 'No tokens' });
    users[uid].tokens[tokenType]--;
    const pools = ['characters','hats','wheels','toppers','celebrations'];
    const pool = pools[Math.floor(Math.random() * pools.length)];
    const itemIndex = Math.floor(Math.random() * 10);
    if (!users[uid].collection[pool]) users[uid].collection[pool] = [];
    if (!users[uid].collection[pool].includes(itemIndex)) users[uid].collection[pool].push(itemIndex);
    callback({ success: true, reward: { pool, itemIndex }, user: users[uid] });
  });

  socket.on('getUser', (callback) => {
    const uid = activeSessions[socket.id];
    if (uid && users[uid]) callback(users[uid]);
  });

  socket.on('quickPlay', ({ arenaId }, callback) => {
    const uid = activeSessions[socket.id];
    if (!uid) return callback({ success: false });
    let existing = Object.values(lobbies).find(l => l.state === 'waiting' && l.players.length < l.maxPlayers && (!arenaId || l.arenaId === arenaId));
    if (existing) {
      existing.players.push({ uid, username: users[uid].username, loadout: users[uid].loadout, ready: false });
      existing.scores[uid] = 0;
      socket.join(existing.id);
      socket.currentLobby = existing.id;
      io.to(existing.id).emit('lobbyUpdate', existing);
      callback({ success: true, lobby: existing });
    } else {
      const lobbyId = Math.random().toString(36).substr(2, 6).toUpperCase();
      const lobby = {
        id: lobbyId, host: uid,
        arenaId: arenaId || ARENAS[Math.floor(Math.random() * ARENAS.length)].id,
        roundDuration: 180, weapons: WEAPONS, maxPlayers: 8,
        players: [{ uid, username: users[uid].username, loadout: users[uid].loadout, ready: false }],
        state: 'waiting', scores: { [uid]: 0 },
      };
      lobbies[lobbyId] = lobby;
      socket.join(lobbyId);
      socket.currentLobby = lobbyId;
      callback({ success: true, lobby });
    }
  });

  socket.on('disconnect', () => {
    const uid = activeSessions[socket.id];
    const lobbyId = socket.currentLobby;
    if (lobbyId && lobbies[lobbyId]) {
      lobbies[lobbyId].players = lobbies[lobbyId].players.filter(p => p.uid !== uid);
      if (lobbies[lobbyId].players.length === 0) delete lobbies[lobbyId];
      else io.to(lobbyId).emit('lobbyUpdate', lobbies[lobbyId]);
    }
    delete activeSessions[socket.id];
  });
});

app.get('/health', (req, res) => res.json({ status: 'ok', users: Object.keys(users).length, lobbies: Object.keys(lobbies).length }));

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log('Kart Battle Server on port ' + PORT));
