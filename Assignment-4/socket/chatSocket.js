const jwt = require('jsonwebtoken');
const appEvents = require('../events/appEvents');
const { extractToken } = require('../utils/tokenExtractor');

const DEFAULT_ROOM = 'general';

function normalizeRoom(room) {
  if (typeof room !== 'string') return DEFAULT_ROOM;
  return room.trim() || DEFAULT_ROOM;
}

function getSocketDisplayName(socket, fallbackName) {
  if (socket.user?.username) {
    return socket.user.username;
  }
  if (typeof fallbackName === 'string' && fallbackName.trim()) {
    return fallbackName.trim();
  }
  return socket.data.username || socket.id;
}

function joinChatRoom(socket, requestedRoom, requestedUsername) {
  const room = normalizeRoom(requestedRoom);

  if (!socket.user && typeof requestedUsername === 'string' && requestedUsername.trim()) {
    socket.data.username = requestedUsername.trim();
  }

  if (socket.data.currentRoom === room && socket.rooms.has(room)) {
    return room;
  }

  if (socket.data.currentRoom && socket.data.currentRoom !== room) {
    socket.leave(socket.data.currentRoom);
  }

  socket.join(room);
  socket.data.currentRoom = room;
  console.log(`${socket.id} joined room ${room}`);

  socket.emit('roomJoined', { room, socketId: socket.id });
  return room;
}

function setupChatSocket(io) {
  io.use((socket, next) => {
    const token = extractToken(socket.handshake);
    if (!token) {
      socket.user = null;
      return next();
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = {
        id: decoded.id,
        username: decoded.username,
        email: decoded.email,
        role: decoded.role,
      };
      return next();
    } catch {
      return next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    const initialRoom = normalizeRoom(socket.handshake.query?.room);
    joinChatRoom(socket, initialRoom, socket.handshake.query?.username);

    socket.on('joinRoom', (payload) => {
      if (typeof payload === 'string') {
        joinChatRoom(socket, payload);
        return;
      }
      joinChatRoom(socket, payload?.room, payload?.username);
    });

    socket.on('chatMessage', (payload) => {
      const isString = typeof payload === 'string';
      const rawText = isString ? payload : payload?.message ?? payload?.text ?? '';
      const text = String(rawText).trim();
      if (!text) return;

      const room = normalizeRoom(
        (!isString && payload?.room) || socket.data.currentRoom || DEFAULT_ROOM
      );

      if (socket.data.currentRoom !== room || !socket.rooms.has(room)) {
        joinChatRoom(socket, room, !isString ? payload?.username : undefined);
      }

      const username = getSocketDisplayName(socket, !isString ? payload?.username : undefined);
      console.log(`[${room}] ${username}: ${text}`);

      appEvents.emit('chat:message', { room, username });

      io.to(room).emit('chatMessage', {
        room,
        username,
        message: text,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
}

module.exports = setupChatSocket;
