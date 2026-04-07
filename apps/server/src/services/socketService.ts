import { Server, Socket } from 'socket.io';

let ioInstance: Server | null = null;

export const handleSocketConnection = (io: Server): void => {
  ioInstance = io;

  io.on('connection', (socket: Socket) => {
    socket.on('join-user-room', (userId: string) => {
      if (typeof userId === 'string' && userId.trim()) {
        socket.join(`user:${userId}`);
      }
    });

    socket.on('leaderboard-update', (data) => {
      io.emit('leaderboard-refresh', data);
    });

    socket.on('game-progress', (data) => {
      const userId = typeof data?.userId === 'string' ? data.userId : null;
      if (userId) {
        io.to(`user:${userId}`).emit('game-progress-update', data);
        return;
      }

      io.emit('game-progress-update', data);
    });
  });
};

export const broadcastLeaderboardRefresh = (data: unknown): void => {
  ioInstance?.emit('leaderboard-refresh', data);
};

export const broadcastGameProgressUpdate = (data: unknown): void => {
  const userId = typeof (data as { userId?: unknown })?.userId === 'string'
    ? (data as { userId: string }).userId
    : null;

  if (userId && ioInstance) {
    ioInstance.to(`user:${userId}`).emit('game-progress-update', data);
    return;
  }

  ioInstance?.emit('game-progress-update', data);
};
