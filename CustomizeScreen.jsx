import React, { useEffect } from 'react';
import { useGameStore } from './store';
import socket from './socket';
import LoginScreen from './components/LoginScreen';
import MainMenu from './components/MainMenu';
import CustomizeScreen from './components/CustomizeScreen';
import LobbyScreen from './components/LobbyScreen';
import GameScreen from './components/GameScreen';
import TokenMachine from './components/TokenMachine';
import Notification from './components/Notification';

export default function App() {
  const { currentScreen, setScreen, setUser, setLobby, setGame, setTimer, setRoundOver, 
          updateUserStats, showNotification, setPendingRequests, setFriends } = useGameStore();

  useEffect(() => {
    socket.connect();

    socket.on('auth:success', ({ user }) => {
      setUser(user);
      localStorage.setItem('kb_uid', user.uid);
      setScreen('mainMenu');
    });

    socket.on('lobby:created', ({ lobby }) => {
      setLobby(lobby);
      setScreen('lobby');
    });

    socket.on('lobby:joined', ({ lobby }) => {
      setLobby(lobby);
      setScreen('lobby');
    });

    socket.on('lobby:updated', ({ lobby }) => {
      setLobby(lobby);
    });

    socket.on('lobby:returned', ({ lobby }) => {
      setLobby(lobby);
      setScreen('lobby');
    });

    socket.on('lobby:error', ({ message }) => {
      showNotification(message, 'error');
    });

    socket.on('game:started', ({ game }) => {
      setGame(game);
      setRoundOver(null);
      setScreen('game');
    });

    socket.on('game:timer', ({ remaining }) => {
      setTimer(remaining);
    });

    socket.on('game:roundOver', ({ results }) => {
      setRoundOver(results);
    });

    socket.on('player:levelUp', ({ level, rewards }) => {
      showNotification(`🎉 Level Up! Now Level ${level}! +${rewards.coins} coins`, 'success', 5000);
    });

    socket.on('player:statsUpdate', (stats) => {
      updateUserStats(stats);
    });

    socket.on('friend:incomingRequest', ({ from, username }) => {
      showNotification(`👥 Friend request from ${username}!`, 'info', 5000);
    });

    socket.on('friend:accepted', ({ username }) => {
      showNotification(`✅ ${username} accepted your friend request!`, 'success');
    });

    socket.on('friend:list', ({ friends, pendingRequests }) => {
      setFriends(friends);
      setPendingRequests(pendingRequests);
    });

    socket.on('friend:requestSent', () => {
      showNotification('Friend request sent!', 'success');
    });

    socket.on('friend:notFound', () => {
      showNotification('Player not found!', 'error');
    });

    socket.on('connect', () => {
      const savedUID = localStorage.getItem('kb_uid');
      const savedUsername = localStorage.getItem('kb_username');
      socket.emit('auth:login', { uid: savedUID, username: savedUsername });
    });

    socket.on('disconnect', () => {
      showNotification('Connection lost. Reconnecting...', 'error');
    });

    return () => {
      socket.off('auth:success');
      socket.off('lobby:created');
      socket.off('lobby:joined');
      socket.off('lobby:updated');
      socket.off('lobby:returned');
      socket.off('lobby:error');
      socket.off('game:started');
      socket.off('game:timer');
      socket.off('game:roundOver');
      socket.off('player:levelUp');
      socket.off('player:statsUpdate');
      socket.off('friend:incomingRequest');
      socket.off('friend:accepted');
      socket.off('friend:list');
      socket.off('friend:requestSent');
      socket.off('connect');
      socket.off('disconnect');
    };
  }, []);

  const screens = {
    login: <LoginScreen />,
    mainMenu: <MainMenu />,
    customize: <CustomizeScreen />,
    lobby: <LobbyScreen />,
    game: <GameScreen />,
    tokenMachine: <TokenMachine />,
  };

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative' }}>
      {screens[currentScreen] || <LoginScreen />}
      <Notification />
    </div>
  );
}
