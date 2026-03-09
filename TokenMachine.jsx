import { create } from 'zustand';

export const useGameStore = create((set, get) => ({
  // Auth
  user: null,
  uid: null,
  
  // UI State
  currentScreen: 'login', // login, mainMenu, customize, lobby, game, tokenMachine
  notification: null,
  
  // Game
  currentLobby: null,
  currentGame: null,
  gameTimer: 180,
  roundOverResults: null,
  
  // Friends
  friends: [],
  pendingRequests: [],
  
  // Actions
  setUser: (user) => set({ user, uid: user.uid }),
  setScreen: (screen) => set({ currentScreen: screen }),
  setLobby: (lobby) => set({ currentLobby: lobby }),
  setGame: (game) => set({ currentGame: game }),
  setTimer: (t) => set({ gameTimer: t }),
  setRoundOver: (results) => set({ roundOverResults: results }),
  setFriends: (friends) => set({ friends }),
  setPendingRequests: (reqs) => set({ pendingRequests: reqs }),
  
  showNotification: (msg, type = 'info', duration = 3000) => {
    set({ notification: { msg, type } });
    setTimeout(() => set({ notification: null }), duration);
  },
  
  updateUserStats: (stats) => set(state => ({
    user: state.user ? { ...state.user, ...stats } : null
  })),
}));
