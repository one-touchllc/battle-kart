<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Kart Battle</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.2.0/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.2.0/umd/react-dom.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/babel-standalone/7.23.5/babel.min.js"></script>
<link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@400;600;700&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box;}
:root{
  --blue:#1a6aff;--blue2:#0044cc;--blue3:#003399;
  --dark:#0a0e1a;--dark2:#111827;--dark3:#1f2937;
  --gold:#ffcc00;--green:#22dd66;--red:#ff3344;
  --text:#e8f0ff;--text2:#99aabb;
}
body{background:var(--dark);color:var(--text);font-family:'Rajdhani',sans-serif;overflow:hidden;width:100vw;height:100vh;}
.screen{width:100vw;height:100vh;display:flex;flex-direction:column;position:absolute;top:0;left:0;}
.hidden{display:none!important;}
canvas{display:block;}
/* Buttons */
.btn{padding:10px 20px;border:none;border-radius:8px;cursor:pointer;font-family:'Rajdhani',sans-serif;font-weight:700;font-size:15px;transition:all 0.2s;letter-spacing:1px;}
.btn-primary{background:linear-gradient(135deg,#1a6aff,#0044cc);color:#fff;box-shadow:0 4px 15px rgba(26,106,255,0.4);}
.btn-primary:hover{transform:translateY(-2px);box-shadow:0 6px 20px rgba(26,106,255,0.6);}
.btn-gold{background:linear-gradient(135deg,#ffcc00,#ff9900);color:#111;}
.btn-gold:hover{transform:translateY(-2px);box-shadow:0 4px 15px rgba(255,204,0,0.5);}
.btn-red{background:linear-gradient(135deg,#ff3344,#cc1122);color:#fff;}
.btn-green{background:linear-gradient(135deg,#22dd66,#119944);color:#111;}
.btn-gray{background:rgba(255,255,255,0.1);color:var(--text);border:1px solid rgba(255,255,255,0.2);}
.btn-gray:hover{background:rgba(255,255,255,0.2);}
.btn-sm{padding:6px 14px;font-size:13px;}
.btn-lg{padding:14px 32px;font-size:18px;}
/* Inputs */
input,select,textarea{background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.2);color:var(--text);padding:10px 14px;border-radius:8px;font-family:'Rajdhani',sans-serif;font-size:15px;width:100%;}
input:focus,select:focus{outline:none;border-color:var(--blue);box-shadow:0 0 0 2px rgba(26,106,255,0.3);}
select option{background:#1f2937;}
/* Cards */
.card{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:16px;backdrop-filter:blur(10px);}
/* Scrollbar */
::-webkit-scrollbar{width:6px;height:6px;}
::-webkit-scrollbar-track{background:rgba(0,0,0,0.3);}
::-webkit-scrollbar-thumb{background:rgba(26,106,255,0.5);border-radius:3px;}
/* Animations */
@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.6}}
@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes slideIn{from{transform:translateY(-20px);opacity:0}to{transform:translateY(0);opacity:1}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes bounce{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
@keyframes floatUp{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}
@keyframes glowPulse{0%,100%{box-shadow:0 0 20px rgba(26,106,255,0.4)}50%{box-shadow:0 0 40px rgba(26,106,255,0.8)}}
</style>
</head>
<body>
<div id="root"></div>
<script type="text/babel">
const { useState, useEffect, useRef, useCallback, createContext, useContext } = React;

// ==================== CONSTANTS ====================
const SERVER_URL = 'http://localhost:3001';
const ARENAS = [
  { id: 'desert', name: 'Desert Dunes', color: '#c8a060', fogColor: '#ffddaa', skyColor: '#ff8833', groundColor: '#8b6914' },
  { id: 'volcano', name: 'Volcano Peak', color: '#ff4422', fogColor: '#ff6644', skyColor: '#cc2200', groundColor: '#441111' },
  { id: 'ice', name: 'Frozen Tundra', color: '#88ccff', fogColor: '#cceeff', skyColor: '#4499cc', groundColor: '#99ccee' },
  { id: 'city', name: 'Neon City', color: '#aa44ff', fogColor: '#220044', skyColor: '#110022', groundColor: '#222233' },
  { id: 'jungle', name: 'Jungle Rush', color: '#44aa44', fogColor: '#224422', skyColor: '#1a3a1a', groundColor: '#2d5a1b' },
];
const WEAPONS = [
  { id: 'rocket', name: 'Rocket', icon: '🚀', color: '#ff4444', damage: 3 },
  { id: 'bomb', name: 'Bomb', icon: '💣', color: '#ff8800', damage: 5 },
  { id: 'shield', name: 'Shield', icon: '🛡️', color: '#4488ff', damage: 0 },
  { id: 'boost', name: 'Speed Boost', icon: '⚡', color: '#ffdd00', damage: 0 },
  { id: 'lightning', name: 'Lightning', icon: '⚡', color: '#ccaaff', damage: 2 },
  { id: 'freeze', name: 'Freeze Ray', icon: '❄️', color: '#88eeff', damage: 1 },
];
const CHARACTERS = [
  { id: 0, name: 'Speedy Mouse', color: '#cccccc', emoji: '🐭' },
  { id: 1, name: 'Brave Cat', color: '#ff8844', emoji: '🐱' },
  { id: 2, name: 'Power Bear', color: '#8b4513', emoji: '🐻' },
  { id: 3, name: 'Swift Fox', color: '#ff6600', emoji: '🦊' },
  { id: 4, name: 'Robo Bot', color: '#aaaaaa', emoji: '🤖' },
  { id: 5, name: 'Fierce Lion', color: '#ffaa00', emoji: '🦁' },
  { id: 6, name: 'Ninja Panda', color: '#222222', emoji: '🐼' },
  { id: 7, name: 'Rocket Dog', color: '#885522', emoji: '🐕' },
  { id: 8, name: 'Ice Penguin', color: '#aaddff', emoji: '🐧' },
  { id: 9, name: 'Fire Dragon', color: '#ff2200', emoji: '🐲' },
];
const HATS = [
  { id: 0, name: 'None', icon: '⬜' },
  { id: 1, name: 'Top Hat', icon: '🎩' },
  { id: 2, name: 'Crown', icon: '👑' },
  { id: 3, name: 'Helmet', icon: '⛑️' },
  { id: 4, name: 'Cap', icon: '🧢' },
  { id: 5, name: 'Cowboy', icon: '🤠' },
  { id: 6, name: 'Wizard', icon: '🧙' },
  { id: 7, name: 'Santa', icon: '🎅' },
  { id: 8, name: 'Viking', icon: '⚔️' },
  { id: 9, name: 'Ninja', icon: '🥷' },
];
const TOPPERS = [
  { id: 0, name: 'None', icon: '⬜' },
  { id: 1, name: 'Flame', icon: '🔥' },
  { id: 2, name: 'Lightning', icon: '⚡' },
  { id: 3, name: 'Star', icon: '⭐' },
  { id: 4, name: 'Rainbow', icon: '🌈' },
  { id: 5, name: 'Skull', icon: '💀' },
  { id: 6, name: 'Wings', icon: '🪽' },
  { id: 7, name: 'Halo', icon: '😇' },
  { id: 8, name: 'Horns', icon: '😈' },
  { id: 9, name: 'Antenna', icon: '📡' },
];
const WHEELS = [
  { id: 0, name: 'Standard', color: '#333333', icon: '⚙️' },
  { id: 1, name: 'Gold', color: '#ffcc00', icon: '🟡' },
  { id: 2, name: 'Chrome', color: '#cccccc', icon: '⚪' },
  { id: 3, name: 'Flame', color: '#ff4400', icon: '🔴' },
  { id: 4, name: 'Ice', color: '#88ddff', icon: '🔵' },
  { id: 5, name: 'Toxic', color: '#aaff00', icon: '🟢' },
  { id: 6, name: 'Galaxy', color: '#aa00ff', icon: '🟣' },
  { id: 7, name: 'Neon', color: '#ff00ff', icon: '💜' },
  { id: 8, name: 'Rugged', color: '#554433', icon: '🟤' },
  { id: 9, name: 'Hologram', color: '#00ffff', icon: '🩵' },
];
const CELEBRATIONS = [
  { id: 0, name: 'Wave', icon: '👋' },
  { id: 1, name: 'Dance', icon: '💃' },
  { id: 2, name: 'Spin', icon: '🌀' },
  { id: 3, name: 'Jump', icon: '🦘' },
  { id: 4, name: 'Confetti', icon: '🎉' },
  { id: 5, name: 'Fireworks', icon: '🎆' },
  { id: 6, name: 'Smoke', icon: '💨' },
  { id: 7, name: 'Lightning', icon: '⚡' },
  { id: 8, name: 'Rainbow', icon: '🌈' },
  { id: 9, name: 'Explosion', icon: '💥' },
];
const KART_COLORS = [
  '#4488ff','#ff4444','#44dd66','#ffcc00','#ff44cc','#44ccff','#ff8800','#aa44ff','#ffffff','#333333'
];

// ==================== SOCKET MOCK (for offline demo) ====================
// Since network is disabled, we simulate socket.io with a mock
class MockSocket {
  constructor() {
    this.listeners = {};
    this.uid = null;
    this.currentLobby = null;
    this.users = {};
    this.lobbies = {};
    this.activeSessions = {};
    this.connected = true;
  }
  on(event, fn) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(fn);
  }
  off(event, fn) {
    if (this.listeners[event]) this.listeners[event] = this.listeners[event].filter(f => f !== fn);
  }
  emit(event, ...args) {
    const cb = typeof args[args.length-1] === 'function' ? args.pop() : null;
    this._handle(event, args[0], cb);
  }
  _trigger(event, data) {
    (this.listeners[event] || []).forEach(fn => fn(data));
  }
  _generateUID() {
    return 'KB' + Math.random().toString(36).substr(2, 8).toUpperCase();
  }
  _handle(event, data, callback) {
    switch(event) {
      case 'register': {
        const uid = this._generateUID();
        const user = {
          uid, username: data.username, level: 1, xp: 0, coins: 500,
          tokens: { common: 3, uncommon: 1, rare: 1, epic: 1 },
          friends: [], friendRequests: [],
          loadout: data.loadout || { character: 0, hat: 0, topper: 0, wheel: 0, color: '#4488ff', celebration: 0 },
          collection: { characters: [0,1,2], hats: [0,1,2], toppers: [0,1], wheels: [0,1], celebrations: [0,1] },
          kills: 0, wins: 0,
        };
        this.users[uid] = user;
        this.uid = uid;
        callback && callback({ success: true, user });
        break;
      }
      case 'login': {
        if (this.users[data.uid]) {
          this.uid = data.uid;
          callback && callback({ success: true, user: this.users[data.uid] });
        } else {
          callback && callback({ success: false, error: 'User not found' });
        }
        break;
      }
      case 'updateLoadout': {
        if (this.uid && this.users[this.uid]) this.users[this.uid].loadout = data.loadout;
        break;
      }
      case 'sendFriendRequest': {
        if (!this.users[data.targetUID]) return callback && callback({ success: false, error: 'User not found' });
        this.users[data.targetUID].friendRequests = this.users[data.targetUID].friendRequests || [];
        this.users[data.targetUID].friendRequests.push(this.uid);
        callback && callback({ success: true });
        break;
      }
      case 'acceptFriendRequest': {
        const u = this.users[this.uid];
        const f = this.users[data.fromUID];
        if (!u || !f) return callback && callback({ success: false });
        if (!u.friends.includes(data.fromUID)) u.friends.push(data.fromUID);
        if (!f.friends.includes(this.uid)) f.friends.push(this.uid);
        u.friendRequests = u.friendRequests.filter(r => r !== data.fromUID);
        callback && callback({ success: true });
        break;
      }
      case 'rejectFriendRequest': {
        const u = this.users[this.uid];
        if (u) u.friendRequests = u.friendRequests.filter(r => r !== data.fromUID);
        break;
      }
      case 'getFriends': {
        const u = this.users[this.uid];
        if (!u) return callback && callback([]);
        const friends = (u.friends || []).map(fuid => ({
          uid: fuid, username: this.users[fuid]?.username || 'Unknown', online: Math.random() > 0.5,
        }));
        callback && callback(friends);
        break;
      }
      case 'createLobby': {
        const lobbyId = Math.random().toString(36).substr(2, 6).toUpperCase();
        const u = this.users[this.uid];
        const lobby = {
          id: lobbyId, host: this.uid,
          arenaId: data.arenaId || 'desert',
          roundDuration: data.roundDuration || 180,
          weapons: data.weapons || WEAPONS.map(w=>w.id),
          maxPlayers: data.maxPlayers || 8,
          players: [{ uid: this.uid, username: u.username, loadout: u.loadout, ready: false }],
          state: 'waiting', scores: {},
        };
        this.lobbies[lobbyId] = lobby;
        this.currentLobby = lobbyId;
        callback && callback({ success: true, lobby });
        break;
      }
      case 'joinLobby': {
        const lobby = this.lobbies[data.lobbyId];
        if (!lobby) return callback && callback({ success: false, error: 'Lobby not found' });
        if (lobby.state !== 'waiting') return callback && callback({ success: false, error: 'Game already started' });
        const u = this.users[this.uid];
        const existing = lobby.players.find(p => p.uid === this.uid);
        if (!existing) lobby.players.push({ uid: this.uid, username: u.username, loadout: u.loadout, ready: false });
        lobby.scores[this.uid] = 0;
        this.currentLobby = data.lobbyId;
        callback && callback({ success: true, lobby });
        break;
      }
      case 'leaveLobby': {
        if (this.currentLobby && this.lobbies[this.currentLobby]) {
          this.lobbies[this.currentLobby].players = this.lobbies[this.currentLobby].players.filter(p => p.uid !== this.uid);
        }
        this.currentLobby = null;
        break;
      }
      case 'setReady': {
        const lobby = this.lobbies[this.currentLobby];
        if (!lobby) return;
        const player = lobby.players.find(p => p.uid === this.uid);
        if (player) player.ready = data.ready;
        this._trigger('lobbyUpdate', lobby);
        if (data.ready && lobby.players.every(p => p.ready) && lobby.players.length >= 1) {
          setTimeout(() => this._startGame(this.currentLobby), 1000);
        }
        break;
      }
      case 'playerMove': break;
      case 'playerShoot': break;
      case 'playerHit': {
        const lobby = this.lobbies[this.currentLobby];
        if (!lobby) return;
        if (lobby.scores[this.uid] === undefined) lobby.scores[this.uid] = 0;
        lobby.scores[this.uid]++;
        this._trigger('scoreUpdate', lobby.scores);
        this._trigger('hitEvent', { shooterUID: this.uid, targetUID: data.targetUID, weapon: data.weapon });
        break;
      }
      case 'pullToken': {
        const u = this.users[this.uid];
        if (!u) return callback && callback({ success: false });
        if ((u.tokens[data.tokenType] || 0) <= 0) return callback && callback({ success: false, error: 'No tokens' });
        u.tokens[data.tokenType]--;
        const pools = ['characters','hats','wheels','toppers','celebrations'];
        const pool = pools[Math.floor(Math.random() * pools.length)];
        const itemIndex = Math.floor(Math.random() * 10);
        if (!u.collection[pool]) u.collection[pool] = [];
        if (!u.collection[pool].includes(itemIndex)) u.collection[pool].push(itemIndex);
        callback && callback({ success: true, reward: { pool, itemIndex }, user: u });
        break;
      }
      case 'getUser': {
        callback && callback(this.users[this.uid]);
        break;
      }
      case 'quickPlay': {
        const u = this.users[this.uid];
        const lobbyId = Math.random().toString(36).substr(2, 6).toUpperCase();
        const lobby = {
          id: lobbyId, host: this.uid, arenaId: data.arenaId || 'desert',
          roundDuration: 180, weapons: WEAPONS.map(w=>w.id), maxPlayers: 8,
          players: [{ uid: this.uid, username: u.username, loadout: u.loadout, ready: false }],
          state: 'waiting', scores: { [this.uid]: 0 },
        };
        this.lobbies[lobbyId] = lobby;
        this.currentLobby = lobbyId;
        callback && callback({ success: true, lobby });
        break;
      }
    }
  }
  _startGame(lobbyId) {
    const lobby = this.lobbies[lobbyId];
    if (!lobby) return;
    lobby.state = 'playing';
    lobby.startTime = Date.now();
    lobby.players.forEach(p => lobby.scores[p.uid] = 0);
    this._trigger('gameStart', {
      arenaId: lobby.arenaId, roundDuration: lobby.roundDuration,
      weapons: lobby.weapons, players: lobby.players,
    });
    setTimeout(() => this._endGame(lobbyId), lobby.roundDuration * 1000);
  }
  _endGame(lobbyId) {
    const lobby = this.lobbies[lobbyId];
    if (!lobby || lobby.state !== 'playing') return;
    lobby.state = 'finished';
    const sortedScores = Object.entries(lobby.scores)
      .sort(([,a],[,b]) => b-a)
      .map(([uid, score]) => ({ uid, username: this.users[uid]?.username || 'Unknown', score }));
    lobby.players.forEach(p => {
      const u = this.users[p.uid];
      if (!u) return;
      const kills = lobby.scores[p.uid] || 0;
      u.coins += kills * 10;
      u.kills += kills;
      u.xp += kills * 20 + 50;
      while (u.xp >= u.level * 100) {
        u.xp -= u.level * 100;
        u.level++;
        const reward = { coins: u.level * 50, tokens: Math.floor(u.level / 5) };
        u.coins += reward.coins;
        u.tokens.common += reward.tokens;
        if (p.uid === this.uid) this._trigger('levelUp', { level: u.level, reward, user: u });
      }
    });
    if (sortedScores[0] && this.users[sortedScores[0].uid]) {
      this.users[sortedScores[0].uid].coins += 100;
      this.users[sortedScores[0].uid].wins++;
    }
    this._trigger('gameEnd', { scores: sortedScores });
    setTimeout(() => {
      if (this.lobbies[lobbyId]) {
        lobby.state = 'waiting';
        lobby.players.forEach(p => p.ready = false);
        this._trigger('lobbyUpdate', lobby);
      }
    }, 5000);
  }
}

// ==================== 3D KART RENDERER ====================
function KartModel3D({ loadout, size = 200, animate = false }) {
  const canvasRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const kartRef = useRef(null);
  const frameRef = useRef(null);

  const charData = CHARACTERS[loadout?.character || 0];
  const wheelData = WHEELS[loadout?.wheel || 0];
  const color = loadout?.color || '#4488ff';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(size, size);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(3, 3, 4);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(5, 8, 5);
    dirLight.castShadow = true;
    scene.add(dirLight);
    const backLight = new THREE.DirectionalLight(0x4488ff, 0.4);
    backLight.position.set(-3, 2, -3);
    scene.add(backLight);

    // Build kart
    const kartGroup = new THREE.Group();

    // Kart body - main chassis
    const bodyGeo = new THREE.BoxGeometry(1.8, 0.5, 2.8);
    const bodyMat = new THREE.MeshPhongMaterial({ color: new THREE.Color(color), shininess: 80 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.4;
    body.castShadow = true;
    kartGroup.add(body);

    // Kart nose/front
    const noseGeo = new THREE.BoxGeometry(1.4, 0.3, 0.8);
    const nose = new THREE.Mesh(noseGeo, bodyMat);
    nose.position.set(0, 0.5, 1.6);
    kartGroup.add(nose);

    // Kart back
    const backGeo = new THREE.BoxGeometry(1.8, 0.6, 0.4);
    const back = new THREE.Mesh(backGeo, new THREE.MeshPhongMaterial({ color: 0x222222 }));
    back.position.set(0, 0.4, -1.5);
    kartGroup.add(back);

    // Exhaust pipes
    for (let s of [-0.6, 0.6]) {
      const pipeGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.6, 8);
      const pipeMat = new THREE.MeshPhongMaterial({ color: 0x888888, shininess: 120 });
      const pipe = new THREE.Mesh(pipeGeo, pipeMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(s, 0.35, -1.7);
      kartGroup.add(pipe);
    }

    // Seat
    const seatGeo = new THREE.BoxGeometry(0.9, 0.35, 0.9);
    const seatMat = new THREE.MeshPhongMaterial({ color: 0x111111 });
    const seat = new THREE.Mesh(seatGeo, seatMat);
    seat.position.set(0, 0.82, -0.2);
    kartGroup.add(seat);

    // Seat back
    const seatBackGeo = new THREE.BoxGeometry(0.9, 0.8, 0.2);
    const seatBack = new THREE.Mesh(seatBackGeo, seatMat);
    seatBack.position.set(0, 1.1, -0.65);
    kartGroup.add(seatBack);

    // Steering wheel
    const swGeo = new THREE.TorusGeometry(0.2, 0.04, 8, 24);
    const swMat = new THREE.MeshPhongMaterial({ color: 0x333333 });
    const sw = new THREE.Mesh(swGeo, swMat);
    sw.rotation.x = Math.PI / 4;
    sw.position.set(0, 1.1, 0.6);
    kartGroup.add(sw);

    // Wheels
    const wColor = new THREE.Color(wheelData.color || '#333333');
    const tireColor = new THREE.Color(0x111111);
    [[1.1, 0, 0.9], [-1.1, 0, 0.9], [1.1, 0, -0.9], [-1.1, 0, -0.9]].forEach(([x, y, z]) => {
      const wheelGroup = new THREE.Group();
      const tireGeo = new THREE.TorusGeometry(0.35, 0.18, 10, 20);
      const tire = new THREE.Mesh(tireGeo, new THREE.MeshPhongMaterial({ color: tireColor }));
      tire.rotation.y = Math.PI / 2;
      wheelGroup.add(tire);
      const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.08, 8);
      const rim = new THREE.Mesh(rimGeo, new THREE.MeshPhongMaterial({ color: wColor, shininess: 100 }));
      rim.rotation.z = Math.PI / 2;
      wheelGroup.add(rim);
      wheelGroup.position.set(x, y, z);
      kartGroup.add(wheelGroup);
    });

    // Character (simplified head + body)
    const charColor = new THREE.Color(charData.color || '#cccccc');
    const headGeo = new THREE.SphereGeometry(0.32, 12, 12);
    const headMat = new THREE.MeshPhongMaterial({ color: charColor });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.set(0, 1.52, 0.1);
    head.castShadow = true;
    kartGroup.add(head);

    // Eyes
    for (let s of [-0.12, 0.12]) {
      const eyeGeo = new THREE.SphereGeometry(0.06, 8, 8);
      const eye = new THREE.Mesh(eyeGeo, new THREE.MeshPhongMaterial({ color: 0xffffff }));
      eye.position.set(s, 1.56, 0.38);
      kartGroup.add(eye);
      const pupilGeo = new THREE.SphereGeometry(0.04, 8, 8);
      const pupil = new THREE.Mesh(pupilGeo, new THREE.MeshPhongMaterial({ color: 0x111111 }));
      pupil.position.set(s, 1.56, 0.43);
      kartGroup.add(pupil);
    }

    // Character body
    const cbGeo = new THREE.BoxGeometry(0.55, 0.55, 0.45);
    const cb = new THREE.Mesh(cbGeo, headMat);
    cb.position.set(0, 1.05, 0.05);
    kartGroup.add(cb);

    // Hat
    const hatIdx = loadout?.hat || 0;
    if (hatIdx > 0) {
      const hatColors = [0,0x1a1a1a,0xffdd00,0xdd2222,0x3366ff,0x8b4513,0x4422aa,0xcc2222,0x8888ff,0x111111];
      const hatGeo = new THREE.CylinderGeometry(0.2, 0.35, 0.45, 10);
      const hatMat = new THREE.MeshPhongMaterial({ color: hatColors[hatIdx] || 0x333333 });
      const hat = new THREE.Mesh(hatGeo, hatMat);
      hat.position.set(0, 1.92, 0.1);
      kartGroup.add(hat);
      if ([1,5].includes(hatIdx)) {
        const brimGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.06, 12);
        const brim = new THREE.Mesh(brimGeo, hatMat);
        brim.position.set(0, 1.72, 0.1);
        kartGroup.add(brim);
      }
    }

    // Topper effects
    const topperIdx = loadout?.topper || 0;
    if (topperIdx > 0) {
      const topperColors = [0,0xff4400,0xffdd00,0xffff00,0xff44ff,0xaaaaaa,0xffffff,0xffeecc,0xff2244,0x888888];
      const topperGeo = new THREE.ConeGeometry(0.1, 0.4, 6);
      const topperMat = new THREE.MeshPhongMaterial({ color: topperColors[topperIdx] || 0xffffff, emissive: topperColors[topperIdx] || 0xffffff, emissiveIntensity: 0.3 });
      const topper = new THREE.Mesh(topperGeo, topperMat);
      topper.position.set(0, 2.25, 0.1);
      kartGroup.add(topper);
    }

    // Wing / spoiler
    const wingGeo = new THREE.BoxGeometry(2.0, 0.1, 0.4);
    const wing = new THREE.Mesh(wingGeo, new THREE.MeshPhongMaterial({ color: new THREE.Color(color) }));
    wing.position.set(0, 0.9, -1.3);
    kartGroup.add(wing);
    for (let s of [-0.85, 0.85]) {
      const wpostGeo = new THREE.BoxGeometry(0.08, 0.5, 0.08);
      const wpost = new THREE.Mesh(wpostGeo, new THREE.MeshPhongMaterial({ color: 0x888888 }));
      wpost.position.set(s, 0.68, -1.3);
      kartGroup.add(wpost);
    }

    scene.add(kartGroup);
    kartRef.current = kartGroup;

    // Ground reflection
    const groundGeo = new THREE.PlaneGeometry(10, 10);
    const groundMat = new THREE.MeshPhongMaterial({ color: 0x0a0e1a, transparent: true, opacity: 0.3 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.2;
    ground.receiveShadow = true;
    scene.add(ground);

    let rot = 0;
    function animLoop() {
      frameRef.current = requestAnimationFrame(animLoop);
      if (animate && kartRef.current) {
        rot += 0.01;
        kartRef.current.rotation.y = rot;
        kartRef.current.position.y = Math.sin(rot * 2) * 0.05;
      }
      renderer.render(scene, camera);
    }
    animLoop();

    return () => {
      cancelAnimationFrame(frameRef.current);
      renderer.dispose();
    };
  }, [loadout?.character, loadout?.hat, loadout?.topper, loadout?.wheel, loadout?.color, size, animate]);

  return <canvas ref={canvasRef} style={{ width: size, height: size, borderRadius: 12 }} />;
}

// ==================== GAME 3D ENGINE ====================
function GameEngine({ arena, players, myUID, onHit, onMove, onEnd, timeLeft }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    playerPos: { x: 0, y: 0, z: 0 },
    playerRot: 0,
    speed: 0,
    health: 100,
    weapon: null,
    weaponCooldown: 0,
    keys: {},
    bullets: [],
    otherPlayers: {},
    particles: [],
  });
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const frameRef = useRef(null);
  const myMeshRef = useRef(null);
  const otherMeshesRef = useRef({});
  const bulletMeshesRef = useRef([]);
  const particleMeshesRef = useRef([]);

  const arenaData = ARENAS.find(a => a.id === arena) || ARENAS[0];
  const myPlayer = players.find(p => p.uid === myUID);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const W = canvas.clientWidth || 800;
    const H = canvas.clientHeight || 600;
    canvas.width = W; canvas.height = H;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(W, H);
    renderer.shadowMap.enabled = true;
    renderer.fog = new THREE.FogExp2(arenaData.fogColor, 0.03);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(arenaData.skyColor);
    scene.fog = renderer.fog;
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(70, W / H, 0.1, 500);
    camera.position.set(0, 8, -12);
    camera.lookAt(0, 0, 0);

    // Lights
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const sun = new THREE.DirectionalLight(0xffffff, 1.5);
    sun.position.set(20, 40, 20);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    scene.add(sun);

    // Ground
    const groundGeo = new THREE.PlaneGeometry(200, 200, 20, 20);
    const groundMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(arenaData.groundColor) });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Grid lines
    const gridHelper = new THREE.GridHelper(200, 40, 0x333333, 0x222222);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);

    // Track / Road
    const trackMat = new THREE.MeshLambertMaterial({ color: 0x333333 });
    const trackGeo = new THREE.RingGeometry(15, 25, 64);
    const track = new THREE.Mesh(trackGeo, trackMat);
    track.rotation.x = -Math.PI / 2;
    track.position.y = 0.02;
    scene.add(track);

    // Decorations based on arena
    const decoColors = { desert: 0xddaa44, volcano: 0x883300, ice: 0xaaddff, city: 0x444488, jungle: 0x115511 };
    const decoColor = decoColors[arena] || 0x444444;
    for (let i = 0; i < 30; i++) {
      const angle = (i / 30) * Math.PI * 2;
      const r = 30 + Math.random() * 20;
      let obj;
      if (arena === 'city') {
        const bGeo = new THREE.BoxGeometry(2+Math.random()*3, 5+Math.random()*15, 2+Math.random()*3);
        obj = new THREE.Mesh(bGeo, new THREE.MeshLambertMaterial({ color: decoColor, emissive: 0x001133 }));
      } else if (arena === 'jungle') {
        const tGeo = new THREE.ConeGeometry(1.5, 6+Math.random()*4, 6);
        obj = new THREE.Mesh(tGeo, new THREE.MeshLambertMaterial({ color: 0x224422 }));
      } else if (arena === 'ice') {
        const iGeo = new THREE.ConeGeometry(1+Math.random(), 4+Math.random()*4, 4);
        obj = new THREE.Mesh(iGeo, new THREE.MeshLambertMaterial({ color: 0xaaeeff }));
      } else {
        const rGeo = new THREE.BoxGeometry(2+Math.random()*2, 2+Math.random()*3, 2+Math.random()*2);
        obj = new THREE.Mesh(rGeo, new THREE.MeshLambertMaterial({ color: decoColor }));
      }
      obj.position.set(Math.cos(angle) * r, obj.geometry.parameters.height/2 || 1, Math.sin(angle) * r);
      obj.castShadow = true;
      scene.add(obj);
    }

    // Weapon pickups
    const pickupPositions = [];
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      pickupPositions.push({ x: Math.cos(angle) * 20, z: Math.sin(angle) * 20 });
      const pGeo = new THREE.OctahedronGeometry(0.4);
      const pMat = new THREE.MeshPhongMaterial({ color: 0xffdd00, emissive: 0xffaa00, emissiveIntensity: 0.5 });
      const pickup = new THREE.Mesh(pGeo, pMat);
      pickup.position.set(Math.cos(angle) * 20, 0.8, Math.sin(angle) * 20);
      pickup.userData = { type: 'pickup', weapon: WEAPONS[i % WEAPONS.length] };
      scene.add(pickup);
    }

    // Build player kart meshes
    function createKartMesh(loadout, isMe) {
      const group = new THREE.Group();
      const bodyColor = new THREE.Color(loadout?.color || '#4488ff');
      const bodyGeo = new THREE.BoxGeometry(1.4, 0.4, 2.2);
      const bodyMat = new THREE.MeshPhongMaterial({ color: bodyColor, shininess: 80 });
      group.add(new THREE.Mesh(bodyGeo, bodyMat));
      // Wheels
      const wColor = new THREE.Color(WHEELS[loadout?.wheel || 0].color || '#333333');
      [[0.85, 0, 0.7],[-0.85, 0, 0.7],[0.85, 0, -0.7],[-0.85, 0, -0.7]].forEach(([x,y,z]) => {
        const wg = new THREE.TorusGeometry(0.28, 0.12, 8, 16);
        const w = new THREE.Mesh(wg, new THREE.MeshPhongMaterial({ color: 0x111111 }));
        w.rotation.y = Math.PI / 2;
        w.position.set(x, y-0.1, z);
        group.add(w);
      });
      // Head
      const charColor = new THREE.Color(CHARACTERS[loadout?.character || 0].color || '#cccccc');
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), new THREE.MeshPhongMaterial({ color: charColor }));
      head.position.set(0, 0.65, 0.1);
      group.add(head);
      // Username label above kart
      group.position.y = 0.3;
      return group;
    }

    // My kart
    const myKart = createKartMesh(myPlayer?.loadout, true);
    myKart.position.set(stateRef.current.playerPos.x, 0.3, stateRef.current.playerPos.z);
    scene.add(myKart);
    myMeshRef.current = myKart;

    // Other players
    players.filter(p => p.uid !== myUID).forEach(p => {
      const kart = createKartMesh(p.loadout, false);
      const startAngle = Math.random() * Math.PI * 2;
      kart.position.set(Math.cos(startAngle) * 10, 0.3, Math.sin(startAngle) * 10);
      scene.add(kart);
      otherMeshesRef.current[p.uid] = kart;
      stateRef.current.otherPlayers[p.uid] = {
        x: kart.position.x, z: kart.position.z, rot: 0,
        vx: (Math.random()-0.5)*0.1, vz: (Math.random()-0.5)*0.1,
      };
    });

    // Controls
    const keys = stateRef.current.keys;
    const onKeyDown = e => { keys[e.code] = true; };
    const onKeyUp = e => { keys[e.code] = false; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Simple AI movement
    function updateAI() {
      Object.entries(stateRef.current.otherPlayers).forEach(([uid, op]) => {
        op.x += op.vx;
        op.z += op.vz;
        if (Math.abs(op.x) > 22 || Math.abs(op.z) > 22) {
          op.vx = (0 - op.x) * 0.02 + (Math.random()-0.5)*0.05;
          op.vz = (0 - op.z) * 0.02 + (Math.random()-0.5)*0.05;
        }
        op.vx += (Math.random()-0.5)*0.03;
        op.vz += (Math.random()-0.5)*0.03;
        const spd = Math.sqrt(op.vx*op.vx+op.vz*op.vz);
        if (spd > 0.12) { op.vx *= 0.12/spd; op.vz *= 0.12/spd; }
        const mesh = otherMeshesRef.current[uid];
        if (mesh) {
          mesh.position.x = op.x;
          mesh.position.z = op.z;
          if (spd > 0.001) mesh.rotation.y = Math.atan2(op.vx, op.vz);
        }
      });
    }

    let lastTime = 0;
    function gameLoop(time) {
      frameRef.current = requestAnimationFrame(gameLoop);
      const dt = (time - lastTime) / 1000;
      lastTime = time;

      // Player movement
      const state = stateRef.current;
      const turnSpeed = 2.5;
      const maxSpeed = 8;
      const accel = 12;
      const decel = 8;

      if (keys['ArrowUp'] || keys['KeyW']) state.speed = Math.min(maxSpeed, state.speed + accel * dt);
      else if (keys['ArrowDown'] || keys['KeyS']) state.speed = Math.max(-maxSpeed/2, state.speed - accel * dt);
      else state.speed *= (1 - decel * dt);

      if (Math.abs(state.speed) > 0.1) {
        if (keys['ArrowLeft'] || keys['KeyA']) state.playerRot += turnSpeed * dt * Math.sign(state.speed);
        if (keys['ArrowRight'] || keys['KeyD']) state.playerRot -= turnSpeed * dt * Math.sign(state.speed);
      }

      state.playerPos.x += Math.sin(state.playerRot) * state.speed * dt;
      state.playerPos.z += Math.cos(state.playerRot) * state.speed * dt;

      // Boundary
      state.playerPos.x = Math.max(-24, Math.min(24, state.playerPos.x));
      state.playerPos.z = Math.max(-24, Math.min(24, state.playerPos.z));

      if (myMeshRef.current) {
        myMeshRef.current.position.x = state.playerPos.x;
        myMeshRef.current.position.z = state.playerPos.z;
        myMeshRef.current.rotation.y = state.playerRot;
      }

      // Shoot
      if ((keys['Space'] || keys['KeyX']) && state.weaponCooldown <= 0 && state.weapon) {
        state.weaponCooldown = 1.5;
        const bulletGeo = new THREE.SphereGeometry(0.2, 6, 6);
        const weaponData = WEAPONS.find(w => w.id === state.weapon?.id) || WEAPONS[0];
        const bulletMat = new THREE.MeshPhongMaterial({ color: new THREE.Color(weaponData.color || '#ff4444'), emissive: new THREE.Color(weaponData.color || '#ff4444'), emissiveIntensity: 0.5 });
        const bullet = new THREE.Mesh(bulletGeo, bulletMat);
        bullet.position.set(state.playerPos.x, 0.8, state.playerPos.z);
        bullet.userData = { vx: Math.sin(state.playerRot)*12, vz: Math.cos(state.playerRot)*12, life: 2 };
        scene.add(bullet);
        state.bullets.push(bullet);
      }
      if (state.weaponCooldown > 0) state.weaponCooldown -= dt;

      // Weapon pickup check
      scene.children.forEach(obj => {
        if (obj.userData.type === 'pickup') {
          obj.rotation.y += dt * 2;
          obj.position.y = 0.8 + Math.sin(time/500) * 0.2;
          const dx = obj.position.x - state.playerPos.x;
          const dz = obj.position.z - state.playerPos.z;
          if (Math.sqrt(dx*dx+dz*dz) < 1.5) {
            state.weapon = obj.userData.weapon;
            obj.position.y = -5; // Hide pickup
            setTimeout(() => { obj.position.y = 0.8; }, 5000);
          }
        }
      });

      // Bullets
      state.bullets = state.bullets.filter(b => {
        b.userData.life -= dt;
        b.position.x += b.userData.vx * dt;
        b.position.z += b.userData.vz * dt;
        // Check hit on other players
        Object.entries(stateRef.current.otherPlayers).forEach(([uid, op]) => {
          const dx = b.position.x - op.x, dz = b.position.z - op.z;
          if (Math.sqrt(dx*dx+dz*dz) < 1.2) {
            b.userData.life = 0;
            onHit && onHit(uid, state.weapon?.id || 'rocket');
            // Spawn hit particles
            for (let i = 0; i < 8; i++) {
              const pGeo = new THREE.SphereGeometry(0.1, 4, 4);
              const pMat = new THREE.MeshBasicMaterial({ color: 0xff4444 });
              const p = new THREE.Mesh(pGeo, pMat);
              p.position.set(op.x, 1, op.z);
              p.userData = { vx:(Math.random()-0.5)*5, vy:Math.random()*5, vz:(Math.random()-0.5)*5, life:0.8 };
              scene.add(p);
              state.particles.push(p);
            }
          }
        });
        if (b.userData.life <= 0) { scene.remove(b); return false; }
        return true;
      });

      // Particles
      state.particles = state.particles.filter(p => {
        p.userData.life -= dt;
        p.position.x += p.userData.vx * dt;
        p.position.y += p.userData.vy * dt;
        p.position.z += p.userData.vz * dt;
        p.userData.vy -= 9.8 * dt;
        p.material.opacity = p.userData.life;
        if (p.userData.life <= 0) { scene.remove(p); return false; }
        return true;
      });

      // Update AI
      updateAI();

      // Camera follow
      const targetCamX = state.playerPos.x - Math.sin(state.playerRot) * 10;
      const targetCamZ = state.playerPos.z - Math.cos(state.playerRot) * 10;
      camera.position.x += (targetCamX - camera.position.x) * 0.08;
      camera.position.z += (targetCamZ - camera.position.z) * 0.08;
      camera.position.y = 8;
      camera.lookAt(state.playerPos.x, 0, state.playerPos.z);

      // Emit position
      onMove && onMove({ x: state.playerPos.x, z: state.playerPos.z, rot: state.playerRot });

      renderer.render(scene, camera);
    }
    gameLoop(0);

    const resizeObserver = new ResizeObserver(() => {
      const W2 = canvas.clientWidth, H2 = canvas.clientHeight;
      renderer.setSize(W2, H2);
      camera.aspect = W2 / H2;
      camera.updateProjectionMatrix();
    });
    resizeObserver.observe(canvas);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      resizeObserver.disconnect();
      renderer.dispose();
    };
  }, [arena, myUID]);

  const state = stateRef.current;

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
      {/* HUD */}
      <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {/* Health */}
        <div style={{ background: 'rgba(0,0,0,0.6)', borderRadius: 8, padding: '8px 14px', border: '1px solid rgba(255,255,255,0.2)' }}>
          <div style={{ fontSize: 11, color: '#99aabb', marginBottom: 4 }}>HEALTH</div>
          <div style={{ width: 120, height: 10, background: 'rgba(255,255,255,0.1)', borderRadius: 5 }}>
            <div style={{ width: '100%', height: '100%', background: 'linear-gradient(90deg,#ff3344,#ff6600)', borderRadius: 5, transition: 'width 0.3s' }} />
          </div>
        </div>
        {/* Weapon */}
        <div style={{ background: 'rgba(0,0,0,0.6)', borderRadius: 8, padding: '8px 14px', border: '1px solid rgba(255,255,255,0.2)' }}>
          <div style={{ fontSize: 11, color: '#99aabb' }}>WEAPON</div>
          <div style={{ fontSize: 20, marginTop: 2 }}>
            {stateRef.current?.weapon ? (WEAPONS.find(w=>w.id===stateRef.current.weapon?.id)?.icon || '❓') : '⬜'}
          </div>
          <div style={{ fontSize: 11, color: '#ccc' }}>{stateRef.current?.weapon?.name || 'None'}</div>
        </div>
      </div>
      {/* Time */}
      <div style={{ position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.7)', borderRadius: 12, padding: '8px 20px', border: '1px solid rgba(255,255,255,0.2)', textAlign: 'center' }}>
        <div style={{ fontSize: 28, fontWeight: 900, fontFamily: 'Orbitron', color: timeLeft < 30 ? '#ff3344' : '#fff', animation: timeLeft < 30 ? 'pulse 1s infinite' : 'none' }}>
          {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
        </div>
        <div style={{ fontSize: 11, color: '#99aabb' }}>{arenaData.name.toUpperCase()}</div>
      </div>
      {/* Controls hint */}
      <div style={{ position: 'absolute', bottom: 16, left: 16, background: 'rgba(0,0,0,0.5)', borderRadius: 8, padding: '6px 12px', fontSize: 12, color: '#99aabb' }}>
        WASD/Arrows: Move | Space/X: Shoot | Grab pickups for weapons
      </div>
    </div>
  );
}

// ==================== MAIN APP ====================
const SocketCtx = createContext(null);
const UserCtx = createContext(null);

function App() {
  const [socket] = useState(() => new MockSocket());
  const [user, setUser] = useState(null);
  const [screen, setScreen] = useState('auth'); // auth, main, customize, game, lobby, tokenMachine
  const [gameState, setGameState] = useState(null);
  const [lobbyData, setLobbyData] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [levelUpData, setLevelUpData] = useState(null);
  const [roundOverVisible, setRoundOverVisible] = useState(false);
  const [gameResults, setGameResults] = useState(null);

  const addNotif = (msg, type = 'info') => {
    const id = Date.now();
    setNotifications(n => [...n, { id, msg, type }]);
    setTimeout(() => setNotifications(n => n.filter(x => x.id !== id)), 3000);
  };

  useEffect(() => {
    socket.on('lobbyUpdate', (lobby) => {
      setLobbyData(lobby);
    });
    socket.on('gameStart', (data) => {
      setGameState({ ...data, startTime: Date.now() });
      setScreen('game');
    });
    socket.on('gameEnd', ({ scores }) => {
      setGameResults(scores);
      setRoundOverVisible(true);
      setTimeout(() => {
        setRoundOverVisible(false);
        setScreen('results');
      }, 1500);
      socket.emit('getUser', (u) => { if (u) setUser(u); });
    });
    socket.on('levelUp', ({ level, reward, user: u }) => {
      setLevelUpData({ level, reward });
      if (u) setUser(u);
      addNotif(`🎉 Level Up! Now Level ${level}! +${reward.coins} coins`, 'success');
      setTimeout(() => setLevelUpData(null), 4000);
    });
    socket.on('scoreUpdate', (scores) => {
      setGameState(g => g ? { ...g, scores } : g);
    });
    socket.on('friendRequest', ({ from, username }) => {
      addNotif(`Friend request from ${username} (${from})`, 'info');
      socket.emit('getUser', (u) => { if (u) setUser(u); });
    });
  }, []);

  const refreshUser = () => socket.emit('getUser', (u) => { if (u) setUser(u); });

  return (
    <SocketCtx.Provider value={socket}>
      <UserCtx.Provider value={{ user, setUser, refreshUser }}>
        <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative', background: '#0a0e1a' }}>
          {screen === 'auth' && <AuthScreen onLogin={(u) => { setUser(u); setScreen('main'); }} />}
          {screen === 'main' && <MainMenu onNavigate={setScreen} onLobbyJoined={(l) => { setLobbyData(l); setScreen('lobby'); }} />}
          {screen === 'customize' && <CustomizeScreen onBack={() => setScreen('main')} />}
          {screen === 'lobby' && <LobbyScreen lobby={lobbyData} onBack={() => { socket.emit('leaveLobby'); setScreen('main'); }} />}
          {screen === 'game' && gameState && (
            <GameScreen
              gameState={gameState}
              onEnd={() => setScreen('main')}
              roundOverVisible={roundOverVisible}
            />
          )}
          {screen === 'results' && <ResultsScreen results={gameResults} onBack={() => { setScreen('main'); setGameResults(null); }} />}
          {screen === 'tokenMachine' && <TokenMachineScreen onBack={() => setScreen('main')} addNotif={addNotif} />}

          {/* Notifications */}
          <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {notifications.map(n => (
              <div key={n.id} style={{ background: n.type==='success'?'rgba(34,221,102,0.9)':n.type==='error'?'rgba(255,51,68,0.9)':'rgba(26,106,255,0.9)', color: '#fff', padding: '10px 16px', borderRadius: 10, animation: 'slideIn 0.3s', fontSize: 14, fontWeight: 600, maxWidth: 300, boxShadow: '0 4px 15px rgba(0,0,0,0.3)' }}>
                {n.msg}
              </div>
            ))}
          </div>

          {/* Level Up Banner */}
          {levelUpData && (
            <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', zIndex: 9999, animation: 'floatUp 0.5s', textAlign: 'center', pointerEvents: 'none' }}>
              <div style={{ background: 'linear-gradient(135deg,#ffcc00,#ff9900)', padding: '24px 48px', borderRadius: 20, boxShadow: '0 8px 40px rgba(255,204,0,0.6)' }}>
                <div style={{ fontSize: 48, fontFamily: 'Orbitron', fontWeight: 900, color: '#111' }}>LEVEL UP!</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: '#111' }}>Level {levelUpData.level}</div>
                <div style={{ fontSize: 18, color: '#333', marginTop: 8 }}>+{levelUpData.reward.coins} coins 🪙</div>
              </div>
            </div>
          )}
        </div>
      </UserCtx.Provider>
    </SocketCtx.Provider>
  );
}

// ==================== AUTH SCREEN ====================
function AuthScreen({ onLogin }) {
  const socket = useContext(SocketCtx);
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [uid, setUid] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = () => {
    if (!username.trim()) return setError('Enter a username');
    setLoading(true);
    socket.emit('register', { username: username.trim() }, (res) => {
      setLoading(false);
      if (res.success) {
        localStorage.setItem('kbUID', res.user.uid);
        onLogin(res.user);
      } else setError(res.error);
    });
  };

  const handleLogin = () => {
    if (!uid.trim()) return setError('Enter your UID');
    setLoading(true);
    socket.emit('login', { uid: uid.trim() }, (res) => {
      setLoading(false);
      if (res.success) onLogin(res.user);
      else setError(res.error || 'User not found');
    });
  };

  useEffect(() => {
    const saved = localStorage.getItem('kbUID');
    if (saved) { setUid(saved); setMode('login'); }
  }, []);

  return (
    <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', position:'relative', overflow:'hidden' }}>
      {/* Background */}
      <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at 50% 30%, #001a4d 0%, #0a0e1a 70%)', zIndex:0 }} />
      <div style={{ position:'absolute', inset:0, backgroundImage:'radial-gradient(circle, rgba(26,106,255,0.15) 1px, transparent 1px)', backgroundSize:'40px 40px', zIndex:0 }} />

      {/* Title */}
      <div style={{ position:'absolute', top:'5%', left:'50%', transform:'translateX(-50%)', textAlign:'center', zIndex:1 }}>
        <div style={{ fontFamily:'Orbitron', fontSize:'clamp(36px,6vw,72px)', fontWeight:900, color:'#fff', textShadow:'0 0 40px rgba(26,106,255,0.8)', letterSpacing:4, lineHeight:1.1 }}>
          KART<br/><span style={{ color:'#1a6aff' }}>BATTLE</span>
        </div>
        <div style={{ fontSize:16, color:'#99aabb', marginTop:8, letterSpacing:3 }}>MULTIPLAYER KART BATTLE ARENA</div>
      </div>

      {/* Auth Card */}
      <div className="card" style={{ width:380, zIndex:2, padding:32, border:'1px solid rgba(26,106,255,0.4)', boxShadow:'0 20px 60px rgba(0,0,0,0.5)' }}>
        <div style={{ display:'flex', marginBottom:24, gap:8 }}>
          {['login','register'].map(m => (
            <button key={m} className={`btn ${mode===m?'btn-primary':'btn-gray'}`} style={{ flex:1, textTransform:'uppercase' }} onClick={() => { setMode(m); setError(''); }}>
              {m === 'login' ? 'Login' : 'New Player'}
            </button>
          ))}
        </div>
        {mode === 'register' ? (
          <>
            <div style={{ marginBottom:16 }}>
              <label style={{ fontSize:13, color:'#99aabb', marginBottom:6, display:'block' }}>USERNAME</label>
              <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Enter your username" onKeyDown={e => e.key==='Enter' && handleRegister()} />
            </div>
          </>
        ) : (
          <div style={{ marginBottom:16 }}>
            <label style={{ fontSize:13, color:'#99aabb', marginBottom:6, display:'block' }}>YOUR UID</label>
            <input value={uid} onChange={e => setUid(e.target.value)} placeholder="e.g. KBXYZ12345" onKeyDown={e => e.key==='Enter' && handleLogin()} />
            <div style={{ fontSize:12, color:'#99aabb', marginTop:6 }}>New here? Switch to "New Player"</div>
          </div>
        )}
        {error && <div style={{ color:'#ff3344', fontSize:14, marginBottom:12 }}>{error}</div>}
        <button className="btn btn-primary btn-lg" style={{ width:'100%' }} onClick={mode==='register' ? handleRegister : handleLogin} disabled={loading}>
          {loading ? '...' : mode === 'register' ? '🚀 Create Account' : '▶ Enter Battle'}
        </button>
      </div>

      {/* Decorative karts */}
      <div style={{ position:'absolute', bottom:'5%', left:'50%', transform:'translateX(-50%)', opacity:0.4, zIndex:1 }}>
        <KartModel3D loadout={{ character:0, hat:1, color:'#1a6aff', wheel:1 }} size={150} animate={true} />
      </div>
      <div style={{ position:'absolute', bottom:'10%', right:'5%', opacity:0.3, zIndex:1 }}>
        <KartModel3D loadout={{ character:1, hat:2, color:'#ff4444', wheel:2 }} size={100} animate={true} />
      </div>
      <div style={{ position:'absolute', bottom:'10%', left:'5%', opacity:0.3, zIndex:1 }}>
        <KartModel3D loadout={{ character:3, hat:3, color:'#44dd66', wheel:3 }} size={100} animate={true} />
      </div>
    </div>
  );
}

// ==================== MAIN MENU ====================
function MainMenu({ onNavigate, onLobbyJoined }) {
  const socket = useContext(SocketCtx);
  const { user, setUser } = useContext(UserCtx);
  const [showArenaSelect, setShowArenaSelect] = useState(false);
  const [showFriends, setShowFriends] = useState(false);
  const [showFriendAdd, setShowFriendAdd] = useState(false);
  const [friendUID, setFriendUID] = useState('');
  const [friends, setFriends] = useState([]);
  const [activeTab, setActiveTab] = useState('friends');

  useEffect(() => {
    socket.emit('getFriends', setFriends);
    socket.emit('getUser', (u) => { if (u) setUser(u); });
  }, []);

  const handlePlay = (arenaId) => {
    socket.emit('quickPlay', { arenaId }, (res) => {
      if (res.success) onLobbyJoined(res.lobby);
    });
    setShowArenaSelect(false);
  };

  const handleSendFriendReq = () => {
    if (!friendUID.trim()) return;
    socket.emit('sendFriendRequest', { targetUID: friendUID.trim() }, (res) => {
      if (res.success) { setFriendUID(''); alert('Friend request sent!'); }
      else alert(res.error || 'Failed');
    });
  };

  const acceptReq = (fromUID) => {
    socket.emit('acceptFriendRequest', { fromUID }, (res) => {
      if (res.success) {
        socket.emit('getFriends', setFriends);
        socket.emit('getUser', (u) => { if (u) setUser(u); });
      }
    });
  };

  const xpPct = user ? Math.min(100, (user.xp / (user.level * 100)) * 100) : 0;

  return (
    <div style={{ width:'100%', height:'100%', position:'relative', overflow:'hidden', display:'flex', flexDirection:'column' }}>
      {/* Background */}
      <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at 50% 0%, #001a4d 0%, #0a0e1a 60%)', zIndex:0 }} />
      <div style={{ position:'absolute', inset:0, backgroundImage:'radial-gradient(circle, rgba(26,106,255,0.1) 1px, transparent 1px)', backgroundSize:'50px 50px', zIndex:0 }} />

      {/* Header */}
      <div style={{ position:'relative', zIndex:2, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 20px', background:'rgba(0,0,0,0.4)', backdropFilter:'blur(10px)', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>
        {/* User Info */}
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:44, height:44, borderRadius:'50%', background:`linear-gradient(135deg,${user?.loadout?.color || '#4488ff'},#001a4d)`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, border:'2px solid rgba(255,255,255,0.2)' }}>
            {CHARACTERS[user?.loadout?.character || 0]?.emoji}
          </div>
          <div>
            <div style={{ fontWeight:700, fontSize:16 }}>{user?.username}</div>
            <div style={{ fontSize:12, color:'#99aabb' }}>UID: {user?.uid}</div>
            <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:2 }}>
              <div style={{ fontSize:12, color:'#ffcc00' }}>Lv.{user?.level}</div>
              <div style={{ width:80, height:6, background:'rgba(255,255,255,0.15)', borderRadius:3 }}>
                <div style={{ width:`${xpPct}%`, height:'100%', background:'linear-gradient(90deg,#1a6aff,#44ccff)', borderRadius:3, transition:'width 0.5s' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Currency */}
        <div style={{ display:'flex', gap:16, alignItems:'center' }}>
          <div style={{ display:'flex', alignItems:'center', gap:6, background:'rgba(0,0,0,0.3)', padding:'6px 12px', borderRadius:8, border:'1px solid rgba(255,255,255,0.1)' }}>
            <span style={{ fontSize:18 }}>🪙</span>
            <span style={{ fontFamily:'Orbitron', fontWeight:700, color:'#ffcc00' }}>{user?.coins?.toLocaleString() || 0}</span>
          </div>
        </div>

        {/* Right buttons */}
        <div style={{ display:'flex', gap:8 }}>
          <button className="btn btn-gray btn-sm" onClick={() => setShowFriends(!showFriends)}>👥 Friends</button>
          <button className="btn btn-gray btn-sm" onClick={() => onNavigate('customize')}>🎨 Customize</button>
          <button className="btn btn-gray btn-sm" onClick={() => onNavigate('tokenMachine')}>🎰 Tokens</button>
          <div style={{ fontSize:12, color:'#99aabb', padding:'6px 10px', background:'rgba(0,0,0,0.3)', borderRadius:6, display:'flex', alignItems:'center' }}>
            <span>One Touch</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', position:'relative', zIndex:2 }}>
        {/* Left Panel - News */}
        <div style={{ position:'absolute', left:20, top:20, width:220, display:'flex', flexDirection:'column', gap:10 }}>
          <div style={{ display:'flex', gap:6, marginBottom:4 }}>
            {['friends','news'].map(t => (
              <button key={t} className={`btn btn-sm ${activeTab===t?'btn-primary':'btn-gray'}`} onClick={() => setActiveTab(t)} style={{ flex:1, textTransform:'uppercase', fontSize:12 }}>
                {t}
              </button>
            ))}
          </div>
          {activeTab === 'news' && [
            { icon:'🏆', title:'Season 1 Launched!', sub:'New rewards available' },
            { icon:'🗺️', title:'New Arena: Neon City', sub:'Explore the urban track' },
            { icon:'🔧', title:'v1.0.0 - Launch', sub:'Kart Battle is live!' },
            { icon:'⚡', title:'Weekend Event', sub:'2x coins this weekend' },
          ].map((item, i) => (
            <div key={i} className="card" style={{ padding:'10px 14px', cursor:'pointer', transition:'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,0.1)'} onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,0.05)'}>
              <div style={{ display:'flex', gap:10, alignItems:'flex-start' }}>
                <span style={{ fontSize:20 }}>{item.icon}</span>
                <div>
                  <div style={{ fontSize:13, fontWeight:700 }}>{item.title}</div>
                  <div style={{ fontSize:11, color:'#99aabb' }}>{item.sub}</div>
                </div>
              </div>
            </div>
          ))}
          {activeTab === 'friends' && (
            <div>
              <button className="btn btn-sm btn-primary" style={{ width:'100%', marginBottom:8 }} onClick={() => setShowFriendAdd(!showFriendAdd)}>
                + Add Friend by UID
              </button>
              {showFriendAdd && (
                <div style={{ marginBottom:8, display:'flex', gap:6 }}>
                  <input value={friendUID} onChange={e => setFriendUID(e.target.value)} placeholder="Enter UID" style={{ flex:1, padding:'6px 10px', fontSize:13 }} />
                  <button className="btn btn-sm btn-green" onClick={handleSendFriendReq}>Send</button>
                </div>
              )}
              {(user?.friendRequests || []).map(reqUID => (
                <div key={reqUID} className="card" style={{ padding:'8px 12px', marginBottom:6 }}>
                  <div style={{ fontSize:13, marginBottom:6 }}>Request from {reqUID}</div>
                  <div style={{ display:'flex', gap:6 }}>
                    <button className="btn btn-sm btn-green" style={{ flex:1 }} onClick={() => acceptReq(reqUID)}>✓</button>
                    <button className="btn btn-sm btn-red" style={{ flex:1 }} onClick={() => socket.emit('rejectFriendRequest', { fromUID: reqUID })}>✗</button>
                  </div>
                </div>
              ))}
              {friends.map(f => (
                <div key={f.uid} className="card" style={{ padding:'8px 12px', marginBottom:6 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <div style={{ width:8, height:8, borderRadius:'50%', background:f.online?'#22dd66':'#666' }} />
                    <div>
                      <div style={{ fontSize:13, fontWeight:700 }}>{f.username}</div>
                      <div style={{ fontSize:11, color:'#99aabb' }}>{f.uid}</div>
                    </div>
                  </div>
                </div>
              ))}
              {friends.length === 0 && !user?.friendRequests?.length && (
                <div style={{ fontSize:13, color:'#99aabb', textAlign:'center', padding:16 }}>No friends yet.<br/>Share your UID!</div>
              )}
            </div>
          )}
        </div>

        {/* Center - Kart + Play */}
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:24 }}>
          {/* Title */}
          <div style={{ textAlign:'center' }}>
            <div style={{ fontFamily:'Orbitron', fontSize:'clamp(32px,5vw,56px)', fontWeight:900, color:'#fff', textShadow:'0 0 40px rgba(26,106,255,0.6)', letterSpacing:2 }}>
              KART <span style={{ color:'#1a6aff' }}>BATTLE</span>
            </div>
          </div>

          {/* 3D Kart Preview */}
          <div style={{ position:'relative' }}>
            <KartModel3D loadout={user?.loadout} size={220} animate={true} />
          </div>

          {/* Play Buttons */}
          <div style={{ display:'flex', alignItems:'center', gap:0 }}>
            <button className="btn btn-gold btn-lg" style={{ borderRadius:'12px 0 0 12px', minWidth:160, fontSize:20, letterSpacing:2 }} onClick={() => handlePlay(null)}>
              ▶ PLAY
            </button>
            <div style={{ position:'relative' }}>
              <button className="btn btn-gold" style={{ borderRadius:'0 12px 12px 0', padding:'14px 16px', borderLeft:'2px solid rgba(0,0,0,0.3)', fontSize:18 }} onClick={() => setShowArenaSelect(!showArenaSelect)}>
                ▲
              </button>
              {showArenaSelect && (
                <div style={{ position:'absolute', bottom:'100%', right:0, width:200, background:'#1f2937', border:'1px solid rgba(255,255,255,0.2)', borderRadius:10, overflow:'hidden', marginBottom:4, zIndex:100, boxShadow:'0 8px 30px rgba(0,0,0,0.5)' }}>
                  {ARENAS.map(a => (
                    <button key={a.id} onClick={() => handlePlay(a.id)} style={{ width:'100%', padding:'12px 16px', background:'transparent', border:'none', color:'#e8f0ff', cursor:'pointer', textAlign:'left', fontFamily:'Rajdhani', fontWeight:600, fontSize:15, display:'flex', alignItems:'center', gap:10, transition:'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background='rgba(26,106,255,0.3)'} onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                      <span style={{ width:12, height:12, borderRadius:'50%', background:a.color, display:'inline-block', flexShrink:0 }} />
                      {a.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Create / Join */}
          <div style={{ display:'flex', gap:12 }}>
            <button className="btn btn-primary" style={{ minWidth:120 }} onClick={() => onNavigate('createLobby') || handleCreateLobby()}>Create</button>
            <button className="btn btn-gray" style={{ minWidth:120 }} onClick={() => handleJoinLobby()}>Join</button>
          </div>
        </div>

        {/* Right Panel - Stats */}
        <div style={{ position:'absolute', right:20, top:20, width:200 }}>
          <div className="card" style={{ marginBottom:12 }}>
            <div style={{ fontSize:13, color:'#99aabb', marginBottom:8, fontWeight:700, letterSpacing:1 }}>YOUR STATS</div>
            {[
              { label:'Kills', value:user?.kills || 0, icon:'💀' },
              { label:'Wins', value:user?.wins || 0, icon:'🏆' },
              { label:'Level', value:user?.level || 1, icon:'⭐' },
              { label:'Coins', value:(user?.coins || 0).toLocaleString(), icon:'🪙' },
            ].map(s => (
              <div key={s.label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'6px 0', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ fontSize:13, color:'#99aabb' }}>{s.icon} {s.label}</span>
                <span style={{ fontSize:14, fontWeight:700, color:'#e8f0ff' }}>{s.value}</span>
              </div>
            ))}
          </div>
          {/* Tokens */}
          <div className="card">
            <div style={{ fontSize:13, color:'#99aabb', marginBottom:8, fontWeight:700, letterSpacing:1 }}>TOKENS</div>
            {['common','uncommon','rare','epic'].map(t => (
              <div key={t} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'4px 0' }}>
                <span style={{ fontSize:12, color:{common:'#aaaaaa',uncommon:'#44dd66',rare:'#4488ff',epic:'#aa44ff'}[t], textTransform:'capitalize' }}>{t}</span>
                <span style={{ fontSize:14, fontWeight:700 }}>{user?.tokens?.[t] || 0}</span>
              </div>
            ))}
            <button className="btn btn-primary btn-sm" style={{ width:'100%', marginTop:8 }} onClick={() => onNavigate('tokenMachine')}>
              🎰 Use Tokens
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  function handleCreateLobby() {
    const arenaId = prompt('Arena? (desert/volcano/ice/city/jungle)') || 'desert';
    const dur = parseInt(prompt('Round duration in seconds?') || '180');
    socket.emit('createLobby', { arenaId, roundDuration: isNaN(dur)?180:dur }, (res) => {
      if (res.success) onLobbyJoined(res.lobby);
    });
  }

  function handleJoinLobby() {
    const id = prompt('Enter Lobby ID:');
    if (!id) return;
    socket.emit('joinLobby', { lobbyId: id.toUpperCase() }, (res) => {
      if (res.success) onLobbyJoined(res.lobby);
      else alert(res.error || 'Failed to join lobby');
    });
  }
}

// ==================== LOBBY SCREEN ====================
function LobbyScreen({ lobby, onBack }) {
  const socket = useContext(SocketCtx);
  const { user } = useContext(UserCtx);
  const [currentLobby, setCurrentLobby] = useState(lobby);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    socket.on('lobbyUpdate', setCurrentLobby);
    return () => socket.off('lobbyUpdate', setCurrentLobby);
  }, []);

  const arenaData = ARENAS.find(a => a.id === currentLobby?.arenaId) || ARENAS[0];

  const toggleReady = () => {
    const newReady = !ready;
    setReady(newReady);
    socket.emit('setReady', { ready: newReady });
  };

  if (!currentLobby) return null;

  return (
    <div style={{ width:'100%', height:'100%', display:'flex', flexDirection:'column', position:'relative', overflow:'hidden', background:'radial-gradient(ellipse at 50% 0%, #001a4d 0%, #0a0e1a 70%)' }}>
      <div style={{ position:'absolute', inset:0, backgroundImage:'radial-gradient(circle, rgba(26,106,255,0.1) 1px, transparent 1px)', backgroundSize:'40px 40px' }} />
      <div style={{ position:'relative', zIndex:2, padding:'16px 24px', display:'flex', alignItems:'center', gap:16, background:'rgba(0,0,0,0.4)', backdropFilter:'blur(10px)', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>
        <button className="btn btn-gray btn-sm" onClick={onBack}>← Back</button>
        <div style={{ fontFamily:'Orbitron', fontSize:24, fontWeight:700 }}>LOBBY</div>
        <div style={{ background:'rgba(26,106,255,0.2)', padding:'4px 12px', borderRadius:6, border:'1px solid rgba(26,106,255,0.5)', fontSize:18, fontFamily:'Orbitron', fontWeight:700, letterSpacing:2 }}>{currentLobby.id}</div>
        <div style={{ fontSize:14, color:'#99aabb' }}>Share this ID with friends</div>
      </div>
      <div style={{ flex:1, display:'flex', gap:24, padding:24, position:'relative', zIndex:2, overflow:'auto' }}>
        {/* Arena Info */}
        <div style={{ flex:1 }}>
          <div className="card" style={{ marginBottom:16, padding:20, borderColor:`${arenaData.color}44` }}>
            <div style={{ fontSize:14, color:'#99aabb', marginBottom:8 }}>ARENA</div>
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              <div style={{ width:16, height:16, borderRadius:'50%', background:arenaData.color, boxShadow:`0 0 10px ${arenaData.color}` }} />
              <div style={{ fontFamily:'Orbitron', fontSize:22, fontWeight:700 }}>{arenaData.name}</div>
            </div>
          </div>
          <div className="card" style={{ marginBottom:16, padding:20 }}>
            <div style={{ fontSize:14, color:'#99aabb', marginBottom:8 }}>SETTINGS</div>
            <div style={{ display:'flex', gap:20 }}>
              <div>
                <div style={{ fontSize:12, color:'#99aabb' }}>Duration</div>
                <div style={{ fontWeight:700 }}>{currentLobby.roundDuration}s</div>
              </div>
              <div>
                <div style={{ fontSize:12, color:'#99aabb' }}>Max Players</div>
                <div style={{ fontWeight:700 }}>{currentLobby.maxPlayers}</div>
              </div>
              <div>
                <div style={{ fontSize:12, color:'#99aabb' }}>Host</div>
                <div style={{ fontWeight:700 }}>{currentLobby.players.find(p=>p.uid===currentLobby.host)?.username || '?'}</div>
              </div>
            </div>
          </div>
          <div style={{ textAlign:'center' }}>
            <button className={`btn btn-lg ${ready?'btn-green':'btn-primary'}`} style={{ minWidth:200 }} onClick={toggleReady}>
              {ready ? '✓ READY!' : 'SET READY'}
            </button>
            <div style={{ fontSize:13, color:'#99aabb', marginTop:8 }}>
              {currentLobby.players.filter(p=>p.ready).length}/{currentLobby.players.length} players ready
            </div>
          </div>
        </div>
        {/* Players */}
        <div style={{ width:280 }}>
          <div className="card" style={{ padding:20 }}>
            <div style={{ fontSize:14, color:'#99aabb', marginBottom:12 }}>PLAYERS ({currentLobby.players.length}/{currentLobby.maxPlayers})</div>
            {currentLobby.players.map(p => (
              <div key={p.uid} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 0', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ width:36, height:36, borderRadius:'50%', background:`linear-gradient(135deg,${p.loadout?.color || '#4488ff'},#001a4d)`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>
                  {CHARACTERS[p.loadout?.character || 0]?.emoji}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, fontSize:14 }}>{p.username} {p.uid===user?.uid?'(You)':''}</div>
                  <div style={{ fontSize:11, color:'#99aabb' }}>{p.uid}</div>
                </div>
                <div style={{ width:10, height:10, borderRadius:'50%', background:p.ready?'#22dd66':'#666', boxShadow:p.ready?'0 0 8px #22dd66':'none' }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== CUSTOMIZE SCREEN ====================
function CustomizeScreen({ onBack }) {
  const socket = useContext(SocketCtx);
  const { user, setUser } = useContext(UserCtx);
  const [loadout, setLoadout] = useState(user?.loadout || { character:0, hat:0, topper:0, wheel:0, color:'#4488ff', celebration:0 });
  const [activeSection, setActiveSection] = useState('Characters');

  const sections = [
    { name:'Characters', key:'character', items:CHARACTERS, unlocked:user?.collection?.characters || [0] },
    { name:'Hats', key:'hat', items:HATS, unlocked:user?.collection?.hats || [0] },
    { name:'Toppers', key:'topper', items:TOPPERS, unlocked:user?.collection?.toppers || [0] },
    { name:'Wheels', key:'wheel', items:WHEELS, unlocked:user?.collection?.wheels || [0] },
    { name:'Celebrations', key:'celebration', items:CELEBRATIONS, unlocked:user?.collection?.celebrations || [0] },
    { name:'Color', key:'color', items:KART_COLORS.map((c,i)=>({ id:i, name:c, color:c })), unlocked:KART_COLORS.map((_,i)=>i) },
  ];

  const saveLoadout = () => {
    socket.emit('updateLoadout', { loadout });
    setUser(u => ({ ...u, loadout }));
    onBack();
  };

  const currentSection = sections.find(s => s.name === activeSection);

  return (
    <div style={{ width:'100%', height:'100%', display:'flex', flexDirection:'column', background:'radial-gradient(ellipse at 50% 0%, #001a4d 0%, #0a0e1a 70%)', overflow:'hidden' }}>
      <div style={{ position:'absolute', inset:0, backgroundImage:'radial-gradient(circle, rgba(26,106,255,0.1) 1px, transparent 1px)', backgroundSize:'40px 40px', zIndex:0 }} />
      {/* Header */}
      <div style={{ position:'relative', zIndex:2, padding:'16px 24px', display:'flex', alignItems:'center', gap:16, background:'rgba(0,0,0,0.4)', backdropFilter:'blur(10px)', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>
        <button className="btn btn-gray btn-sm" onClick={onBack}>← Back</button>
        <div style={{ fontFamily:'Orbitron', fontSize:28, fontWeight:900 }}>CUSTOMIZE</div>
        <div style={{ flex:1 }} />
        <button className="btn btn-gold" onClick={saveLoadout}>💾 Save</button>
      </div>
      <div style={{ flex:1, display:'flex', gap:24, padding:24, position:'relative', zIndex:2, overflow:'hidden' }}>
        {/* Left - Categories & Items */}
        <div style={{ width:380, display:'flex', flexDirection:'column', gap:16 }}>
          {/* Tab Numbers */}
          <div style={{ display:'flex', gap:8 }}>
            {['1','2','3'].map(n => (
              <button key={n} style={{ width:40, height:36, borderRadius:8, background:n==='1'?'rgba(26,106,255,0.4)':'rgba(255,255,255,0.1)', border:`1px solid ${n==='1'?'rgba(26,106,255,0.8)':'rgba(255,255,255,0.2)'}`, color:'#fff', fontWeight:700, cursor:'pointer' }}>{n}</button>
            ))}
          </div>
          {/* Category Grid */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            {sections.map(s => (
              <button key={s.name} onClick={() => setActiveSection(s.name)} style={{ padding:'14px 10px', borderRadius:10, background:activeSection===s.name?'rgba(26,106,255,0.4)':'rgba(255,255,255,0.07)', border:`1px solid ${activeSection===s.name?'rgba(26,106,255,0.8)':'rgba(255,255,255,0.15)'}`, color:'#fff', cursor:'pointer', fontFamily:'Rajdhani', fontWeight:700, fontSize:14, transition:'all 0.2s', display:'flex', flexDirection:'column', alignItems:'center', gap:6 }}>
                <span style={{ fontSize:24 }}>{s.name==='Characters'?'🐱':s.name==='Hats'?'🎩':s.name==='Toppers'?'⭐':s.name==='Wheels'?'⚙️':s.name==='Celebrations'?'🎉':'🎨'}</span>
                {s.name}
              </button>
            ))}
          </div>
          {/* Items Grid */}
          <div style={{ flex:1, overflow:'auto' }}>
            <div style={{ fontSize:14, color:'#99aabb', marginBottom:10, fontWeight:700 }}>{activeSection.toUpperCase()}</div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(5, 1fr)', gap:6 }}>
              {currentSection?.items.map(item => {
                const unlocked = currentSection.unlocked.includes(item.id);
                const selected = activeSection === 'Color' ? loadout.color === item.color : loadout[currentSection?.key] === item.id;
                return (
                  <button key={item.id} onClick={() => {
                    if (!unlocked) return;
                    setLoadout(l => ({ ...l, [currentSection.key]: activeSection === 'Color' ? item.color : item.id }));
                  }} style={{ aspectRatio:'1', borderRadius:8, background:selected?'rgba(26,106,255,0.5)':unlocked?'rgba(255,255,255,0.08)':'rgba(0,0,0,0.3)', border:`2px solid ${selected?'#4488ff':unlocked?'rgba(255,255,255,0.2)':'rgba(255,255,255,0.05)'}`, color:unlocked?'#fff':'#444', cursor:unlocked?'pointer':'default', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:2, transition:'all 0.2s', position:'relative', overflow:'hidden' }}>
                    {activeSection === 'Color' ? (
                      <div style={{ width:'70%', height:'70%', borderRadius:'50%', background:item.color, boxShadow:selected?`0 0 10px ${item.color}`:'none' }} />
                    ) : (
                      <>
                        <span style={{ fontSize:20 }}>{item.icon || item.emoji || '?'}</span>
                        <span style={{ fontSize:9, color:'#99aabb', textAlign:'center', lineHeight:1.2 }}>{item.name}</span>
                      </>
                    )}
                    {!unlocked && <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', background:'rgba(0,0,0,0.6)', fontSize:16 }}>🔒</div>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right - 3D Preview */}
        <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:20 }}>
          <div style={{ background:'rgba(0,0,0,0.4)', borderRadius:20, padding:20, border:'1px solid rgba(255,255,255,0.1)' }}>
            <KartModel3D loadout={loadout} size={Math.min(300, window.innerWidth * 0.25)} animate={true} />
          </div>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:20, fontWeight:700 }}>{user?.username}</div>
            <div style={{ fontSize:14, color:'#99aabb', marginTop:4 }}>
              {CHARACTERS[loadout.character]?.name} • {HATS[loadout.hat]?.name} hat • {WHEELS[loadout.wheel]?.name} wheels
            </div>
          </div>
          <button className="btn btn-gold btn-lg" onClick={saveLoadout} style={{ minWidth:200 }}>
            💾 Save Loadout
          </button>
        </div>
      </div>
    </div>
  );
}

// ==================== GAME SCREEN ====================
function GameScreen({ gameState, onEnd, roundOverVisible }) {
  const socket = useContext(SocketCtx);
  const { user } = useContext(UserCtx);
  const [timeLeft, setTimeLeft] = useState(gameState.roundDuration || 180);
  const [scores, setScores] = useState(gameState.scores || {});
  const [hitFeed, setHitFeed] = useState([]);

  useEffect(() => {
    socket.on('scoreUpdate', setScores);
    socket.on('hitEvent', ({ shooterUID, targetUID, weapon }) => {
      const shooter = gameState.players.find(p => p.uid === shooterUID);
      const target = gameState.players.find(p => p.uid === targetUID);
      if (shooter && target) {
        const msg = `${shooter.username} hit ${target.username}!`;
        setHitFeed(f => [{ id: Date.now(), msg }, ...f].slice(0, 5));
      }
    });

    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timer); return 0; }
        return t - 1;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
      socket.off('scoreUpdate', setScores);
    };
  }, []);

  const sortedScores = Object.entries(scores).sort(([,a],[,b]) => b-a)
    .map(([uid, score]) => ({ uid, score, username: gameState.players.find(p=>p.uid===uid)?.username || uid }));

  return (
    <div style={{ width:'100%', height:'100%', position:'relative', overflow:'hidden' }}>
      <GameEngine
        arena={gameState.arenaId}
        players={gameState.players}
        myUID={user?.uid}
        timeLeft={timeLeft}
        onHit={(targetUID, weapon) => {
          socket.emit('playerHit', { targetUID, weapon });
        }}
        onMove={(data) => socket.emit('playerMove', data)}
        onEnd={onEnd}
      />

      {/* Scoreboard */}
      <div style={{ position:'absolute', top:16, right:16, width:180, background:'rgba(0,0,0,0.7)', borderRadius:10, padding:12, border:'1px solid rgba(255,255,255,0.15)', backdropFilter:'blur(10px)' }}>
        <div style={{ fontSize:12, color:'#99aabb', marginBottom:8, fontFamily:'Orbitron', letterSpacing:1 }}>SCORES</div>
        {sortedScores.slice(0,8).map((s, i) => (
          <div key={s.uid} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'4px 0', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:6 }}>
              <span style={{ fontSize:12, color:i===0?'#ffcc00':i===1?'#aaaaaa':i===2?'#cc8800':'#99aabb' }}>{i+1}.</span>
              <span style={{ fontSize:12, color:s.uid===user?.uid?'#4488ff':'#e8f0ff', fontWeight:s.uid===user?.uid?700:400, maxWidth:90, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{s.username}</span>
            </div>
            <span style={{ fontSize:14, fontWeight:700, color:'#ffcc00' }}>{s.score}</span>
          </div>
        ))}
      </div>

      {/* Hit Feed */}
      <div style={{ position:'absolute', bottom:60, left:16, display:'flex', flexDirection:'column-reverse', gap:4 }}>
        {hitFeed.map(f => (
          <div key={f.id} style={{ background:'rgba(0,0,0,0.6)', padding:'4px 10px', borderRadius:6, fontSize:12, color:'#ff9944', animation:'fadeIn 0.3s' }}>
            {f.msg}
          </div>
        ))}
      </div>

      {/* Round Over */}
      {roundOverVisible && (
        <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', background:'rgba(0,0,0,0.5)', zIndex:100 }}>
          <div style={{ fontFamily:'Orbitron', fontSize:'clamp(36px,6vw,80px)', fontWeight:900, color:'#fff', textShadow:'0 0 60px rgba(255,255,255,0.8)', animation:'pulse 0.5s', letterSpacing:4 }}>
            ROUND OVER
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== RESULTS SCREEN ====================
function ResultsScreen({ results, onBack }) {
  const { user } = useContext(UserCtx);
  if (!results) return null;
  const myResult = results.find(r => r.uid === user?.uid);
  const won = results[0]?.uid === user?.uid;

  return (
    <div style={{ width:'100%', height:'100%', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'radial-gradient(ellipse at 50% 0%, #001a4d 0%, #0a0e1a 70%)', position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', inset:0, backgroundImage:'radial-gradient(circle, rgba(26,106,255,0.1) 1px, transparent 1px)', backgroundSize:'40px 40px', zIndex:0 }} />
      <div style={{ position:'relative', zIndex:2, textAlign:'center', width:'100%', maxWidth:500, padding:24 }}>
        <div style={{ fontFamily:'Orbitron', fontSize:48, fontWeight:900, color:won?'#ffcc00':'#e8f0ff', textShadow:`0 0 40px ${won?'rgba(255,204,0,0.6)':'rgba(255,255,255,0.4)'}`, marginBottom:8, animation:'floatUp 0.5s' }}>
          {won ? '🏆 VICTORY!' : 'ROUND OVER'}
        </div>
        {myResult && (
          <div style={{ fontSize:18, color:'#99aabb', marginBottom:24 }}>
            You got <span style={{ color:'#ffcc00', fontWeight:700 }}>{myResult.score} kills</span> (+{myResult.score * 10} coins)
          </div>
        )}
        <div className="card" style={{ padding:20, marginBottom:24 }}>
          <div style={{ fontSize:14, color:'#99aabb', marginBottom:12, fontFamily:'Orbitron', letterSpacing:1 }}>FINAL STANDINGS</div>
          {results.map((r, i) => (
            <div key={r.uid} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 0', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ width:32, height:32, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'Orbitron', fontWeight:900, fontSize:14, background:i===0?'linear-gradient(135deg,#ffcc00,#ff9900)':i===1?'linear-gradient(135deg,#cccccc,#888888)':i===2?'linear-gradient(135deg,#cc8800,#884400)':'rgba(255,255,255,0.1)', color:i<3?'#111':'#fff' }}>
                {i+1}
              </div>
              <div style={{ flex:1, textAlign:'left' }}>
                <div style={{ fontWeight:700, color:r.uid===user?.uid?'#4488ff':'#e8f0ff' }}>{r.username}</div>
              </div>
              <div style={{ fontFamily:'Orbitron', fontWeight:700, color:'#ffcc00' }}>{r.score} kills</div>
            </div>
          ))}
        </div>
        <button className="btn btn-gold btn-lg" onClick={onBack} style={{ minWidth:200 }}>
          Back to Menu
        </button>
      </div>
    </div>
  );
}

// ==================== TOKEN MACHINE SCREEN ====================
function TokenMachineScreen({ onBack, addNotif }) {
  const socket = useContext(SocketCtx);
  const { user, setUser } = useContext(UserCtx);
  const [selectedToken, setSelectedToken] = useState('common');
  const [pulling, setPulling] = useState(false);
  const [lastReward, setLastReward] = useState(null);
  const [machineAnim, setMachineAnim] = useState(false);
  const canvasRef = useRef(null);

  const tokenColors = { common:'#aaaaaa', uncommon:'#44dd66', rare:'#4488ff', epic:'#aa44ff' };
  const tokenCount = user?.tokens?.[selectedToken] || 0;
  const collection = {
    characters: { label:'Characters', total:10, owned:(user?.collection?.characters||[]).length },
    hats: { label:'Hats', total:10, owned:(user?.collection?.hats||[]).length },
    wheels: { label:'Wheels', total:10, owned:(user?.collection?.wheels||[]).length },
    toppers: { label:'Toppers', total:10, owned:(user?.collection?.toppers||[]).length },
    celebrations: { label:'Celebrations', total:10, owned:(user?.collection?.celebrations||[]).length },
  };

  const pullToken = () => {
    if (pulling || tokenCount <= 0) return;
    setPulling(true);
    setMachineAnim(true);
    setTimeout(() => setMachineAnim(false), 800);
    socket.emit('pullToken', { tokenType: selectedToken }, (res) => {
      setPulling(false);
      if (res.success) {
        setLastReward(res.reward);
        setUser(res.user);
        const poolLabel = res.reward.pool.charAt(0).toUpperCase() + res.reward.pool.slice(1);
        addNotif(`🎉 Got item #${res.reward.itemIndex} from ${poolLabel}!`, 'success');
      } else {
        addNotif(res.error || 'Pull failed', 'error');
      }
    });
  };

  // Animated machine canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let frame = 0;
    let animFrame;

    function drawMachine() {
      animFrame = requestAnimationFrame(drawMachine);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frame++;

      // Balls in machine
      const numBalls = 12;
      for (let i = 0; i < numBalls; i++) {
        const t = (frame * 0.02 + i * 0.8) % (Math.PI * 2);
        const bx = 200 + Math.sin(t + i) * (30 + (i%3)*15);
        const by = 220 + Math.cos(t * 1.3 + i * 0.5) * (20 + (i%4)*10);
        const colors = ['#ff4444','#ffcc00','#44dd66','#4488ff','#ff44cc','#44ccff','#ff8800','#aa44ff'];
        ctx.beginPath();
        ctx.arc(bx, by, 14 + (i%3)*3, 0, Math.PI*2);
        const g = ctx.createRadialGradient(bx-3, by-3, 1, bx, by, 18);
        g.addColorStop(0, '#ffffff88');
        g.addColorStop(1, colors[i%colors.length]);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Machine frame
      ctx.strokeStyle = '#4488ff';
      ctx.lineWidth = 3;
      ctx.roundRect(100, 100, 200, 200, 8);
      ctx.stroke();

      // Claw
      const clawY = machineAnim ? 160 : 130;
      ctx.strokeStyle = '#cccccc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(200, 100);
      ctx.lineTo(200, clawY);
      ctx.stroke();
      // Claw arms
      for (let s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(200, clawY);
        ctx.lineTo(200 + s * 20, clawY + 20);
        ctx.stroke();
      }
    }
    drawMachine();
    return () => cancelAnimationFrame(animFrame);
  }, [machineAnim]);

  return (
    <div style={{ width:'100%', height:'100%', display:'flex', flexDirection:'column', background:'#0a0e1a', overflow:'hidden', position:'relative' }}>
      <div style={{ position:'absolute', inset:0, background:'radial-gradient(ellipse at 50% 50%, #001133 0%, #0a0e1a 80%)' }} />
      <div style={{ position:'relative', zIndex:2, padding:'16px 24px', display:'flex', alignItems:'center', gap:16, background:'rgba(0,0,0,0.5)', backdropFilter:'blur(10px)', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>
        <button className="btn btn-gray btn-sm" onClick={onBack}>← Back</button>
        <div style={{ fontFamily:'Orbitron', fontSize:24, fontWeight:700 }}>TOKEN MACHINE</div>
        <div style={{ flex:1 }} />
        <div style={{ display:'flex', gap:12, alignItems:'center' }}>
          <div style={{ display:'flex', alignItems:'center', gap:6, background:'rgba(0,0,0,0.3)', padding:'6px 12px', borderRadius:8, border:'1px solid rgba(255,255,255,0.1)' }}>
            <span style={{ fontSize:16 }}>🪙</span>
            <span style={{ fontFamily:'Orbitron', color:'#ffcc00', fontWeight:700 }}>{user?.coins || 0}</span>
          </div>
        </div>
      </div>
      <div style={{ flex:1, display:'flex', gap:24, padding:24, position:'relative', zIndex:2, overflow:'auto' }}>
        {/* Left - Collection */}
        <div style={{ width:220 }}>
          <div className="card" style={{ padding:16 }}>
            <div style={{ fontSize:13, color:'#99aabb', marginBottom:12, fontFamily:'Orbitron', letterSpacing:1 }}>COLLECTION</div>
            {Object.entries(collection).map(([key, val]) => (
              <div key={key} style={{ padding:'8px 0', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                  <span style={{ fontSize:13, color:'#99aabb' }}>{val.label}</span>
                  <span style={{ fontSize:13, fontWeight:700 }}>{val.owned}/{val.total}</span>
                </div>
                <div style={{ height:4, background:'rgba(255,255,255,0.1)', borderRadius:2 }}>
                  <div style={{ width:`${(val.owned/val.total)*100}%`, height:'100%', background:'linear-gradient(90deg,#1a6aff,#44ccff)', borderRadius:2 }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Center - Machine */}
        <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:20 }}>
          {/* Machine Display */}
          <div style={{ background:'rgba(10,20,60,0.9)', border:'3px solid #4488ff', borderRadius:16, padding:20, boxShadow:'0 0 40px rgba(26,106,255,0.3)', position:'relative', overflow:'hidden' }}>
            <div style={{ background:'#112244', borderRadius:8, padding:'8px 20px', marginBottom:12, textAlign:'center', border:'2px solid #4488ff' }}>
              <div style={{ fontFamily:'monospace', fontSize:18, color:'#44ff88', letterSpacing:3, fontWeight:700 }}>
                {selectedToken.toUpperCase()} OR BETTER
              </div>
            </div>
            <canvas ref={canvasRef} width={400} height={320} style={{ display:'block', borderRadius:8, border:'2px solid rgba(26,106,255,0.3)' }} />
          </div>

          {/* Last Reward */}
          {lastReward && (
            <div style={{ background:'rgba(26,106,255,0.2)', border:'1px solid rgba(26,106,255,0.5)', borderRadius:10, padding:'12px 24px', textAlign:'center', animation:'floatUp 0.5s' }}>
              <div style={{ fontSize:14, color:'#99aabb' }}>Last Pull</div>
              <div style={{ fontSize:20, fontWeight:700, color:'#44ccff' }}>
                {lastReward.pool.charAt(0).toUpperCase() + lastReward.pool.slice(1)} #{lastReward.itemIndex}
              </div>
            </div>
          )}

          {/* Pull Button */}
          <button className={`btn btn-lg ${tokenCount>0?'btn-primary':'btn-gray'}`} onClick={pullToken} disabled={pulling || tokenCount <= 0} style={{ minWidth:200, animation:pulling?'pulse 0.5s infinite':'none', fontSize:18 }}>
            {pulling ? '🎰 Pulling...' : tokenCount > 0 ? `🎰 Pull (${tokenCount} left)` : '❌ No Tokens'}
          </button>
        </div>

        {/* Right - Token Select */}
        <div style={{ width:220 }}>
          <div className="card" style={{ padding:16 }}>
            <div style={{ fontSize:13, color:'#99aabb', marginBottom:12, fontFamily:'Orbitron', letterSpacing:1 }}>SELECT TOKEN</div>
            {['common','uncommon','rare','epic'].map(t => (
              <button key={t} onClick={() => setSelectedToken(t)} style={{ width:'100%', padding:'14px 16px', borderRadius:10, background:selectedToken===t?`rgba(${t==='common'?'170,170,170':t==='uncommon'?'34,221,102':t==='rare'?'68,136,255':'170,68,255'},0.25)`:'rgba(255,255,255,0.07)', border:`2px solid ${selectedToken===t?tokenColors[t]:'rgba(255,255,255,0.1)'}`, color:'#fff', cursor:'pointer', fontFamily:'Rajdhani', fontWeight:700, fontSize:15, textAlign:'left', marginBottom:8, display:'flex', justifyContent:'space-between', alignItems:'center', transition:'all 0.2s' }}>
                <span style={{ textTransform:'capitalize', color:tokenColors[t] }}>{t}</span>
                <span style={{ background:'rgba(0,0,0,0.3)', padding:'2px 10px', borderRadius:20, fontFamily:'Orbitron', fontSize:14 }}>{user?.tokens?.[t] || 0}</span>
              </button>
            ))}
            <div style={{ fontSize:12, color:'#99aabb', marginTop:12, lineHeight:1.6 }}>
              Earn tokens by leveling up. Higher tier tokens give better items!
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== RENDER ====================
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
</script>
</body>
</html>
