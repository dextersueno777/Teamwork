/**
 * Socket.IO service for real-time communication with the server
 */
import { Socket } from 'socket.io-client';
import io from 'socket.io-client';

// Default API URL from environment variable or localhost
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5003';
const SOCKETS_ENABLED = process.env.REACT_APP_ENABLE_SOCKET === 'true';

// Socket instance
let socket: typeof Socket | null = null;

const ensureSocket = (): typeof Socket | null => {
  if (!SOCKETS_ENABLED) {
    return null;
  }

  if (!socket) {
    socket = io(API_URL, {
      transports: ['websocket'],
      autoConnect: true,
      reconnection: false
    });

    // Set up event listeners
    socket.on('connect', () => {
      console.log('Socket connected:', socket?.id);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    socket.on('connect_error', (error: Error) => {
      console.warn('Socket disabled after connection error:', error.message);
      socket?.disconnect();
      socket = null;
    });
  }

  return socket;
};

/**
 * Initialize socket connection
 * @returns Socket instance
 */
export const initializeSocket = (): typeof Socket => {
  return ensureSocket() as typeof Socket;
};

/**
 * Join user's personal room for targeted updates
 * @param userId User ID
 */
export const joinUserRoom = (userId: string): void => {
  ensureSocket()?.emit('join-user-room', userId);
};

/**
 * Listen for leaderboard updates
 * @param callback Function to call when leaderboard updates are received
 * @returns Function to remove the listener
 */
export const onLeaderboardUpdate = (callback: (data: any) => void): (() => void) => {
  const currentSocket = ensureSocket();
  currentSocket?.on('leaderboard-refresh', callback);

  return () => {
    currentSocket?.off('leaderboard-refresh', callback);
  };
};

/**
 * Listen for game progress updates
 * @param callback Function to call when progress updates are received
 * @returns Function to remove the listener
 */
export const onGameProgressUpdate = (callback: (data: any) => void): (() => void) => {
  const currentSocket = ensureSocket();
  currentSocket?.on('game-progress-update', callback);

  return () => {
    currentSocket?.off('game-progress-update', callback);
  };
};

/**
 * Emit a leaderboard update event
 * @param data Update data
 */
export const emitLeaderboardUpdate = (data: any): void => {
  ensureSocket()?.emit('leaderboard-update', data);
};

/**
 * Emit a game progress update event
 * @param data Update data
 */
export const emitGameProgressUpdate = (data: any): void => {
  ensureSocket()?.emit('game-progress', data);
};

/**
 * Disconnect socket
 */
export const disconnectSocket = (): void => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};