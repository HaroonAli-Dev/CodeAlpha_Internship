require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const db = require('./database');
const authRoutes = require('./routes/auth');
const roomsRoutes = require('./routes/rooms');
const messagesRoutes = require('./routes/messages');
const usersRoutes = require('./routes/users');
const presence = require('./presence');

const app = express();
const PORT = process.env.PORT || 5004;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5174';

app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/users', usersRoutes);
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: CLIENT_URL,
    methods: ['GET', 'POST'],
  },
});

const buildOnlineList = () => Array.from(presence.getOnlineUserIds());

const verifySocketToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return null;
  }
};

io.use((socket, next) => {
  const token = socket.handshake.auth?.token || socket.handshake.query?.token;
  const payload = verifySocketToken(token);
  if (!payload || !payload.id) {
    return next(new Error('Authentication error'));
  }
  socket.userId = payload.id;
  next();
});

io.on('connection', async (socket) => {
  const userId = socket.userId;
  const user = await db.getAsync('SELECT id, name, username, avatar FROM users WHERE id = ?', [userId]);

  if (!user) {
    socket.disconnect(true);
    return;
  }

  presence.addSocket(userId, socket.id);
  socket.join(`direct:${userId}`);

  const membershipRows = await db.allAsync('SELECT room_id FROM room_members WHERE user_id = ?', [userId]);
  membershipRows.forEach(({ room_id }) => socket.join(`room:${room_id}`));

  io.emit('onlineUsers', buildOnlineList());
  socket.emit('presence', { user, online: true });

  socket.on('createRoom', async (payload, ack) => {
    try {
      const name = payload?.name?.trim();
      const description = payload?.description?.trim() || '';
      if (!name || name.length < 3) {
        return ack?.({ status: 'error', message: 'Room name must be at least 3 characters' });
      }

      const normalized = name.toLowerCase();
      const existing = await db.getAsync('SELECT id FROM rooms WHERE LOWER(name) = ?', [normalized]);
      if (existing) {
        return ack?.({ status: 'error', message: 'Room already exists' });
      }

      const result = await db.runAsync('INSERT INTO rooms (name, description, owner_id) VALUES (?, ?, ?)', [normalized, description, userId]);
      await db.runAsync('INSERT OR IGNORE INTO room_members (room_id, user_id) VALUES (?, ?)', [result.lastID, userId]);

      const room = await db.getAsync('SELECT id, name, description, owner_id AS ownerId, created_at AS createdAt FROM rooms WHERE id = ?', [result.lastID]);
      io.emit('roomCreated', room);
      ack?.({ status: 'ok', room });
    } catch (error) {
      ack?.({ status: 'error', message: error.message });
    }
  });

  socket.on('joinRoom', async ({ roomId }, ack) => {
    try {
      if (!roomId) {
        return ack?.({ status: 'error', message: 'Room ID is required' });
      }
      await db.runAsync('INSERT OR IGNORE INTO room_members (room_id, user_id) VALUES (?, ?)', [roomId, userId]);
      socket.join(`room:${roomId}`);
      io.emit('roomMembershipChanged', { roomId, userId });
      ack?.({ status: 'ok', roomId });
    } catch (error) {
      ack?.({ status: 'error', message: error.message });
    }
  });

  socket.on('sendRoomMessage', async ({ roomId, content }, ack) => {
    try {
      if (!roomId || !content?.trim()) {
        return ack?.({ status: 'error', message: 'Room and message content are required' });
      }
      const result = await db.runAsync('INSERT INTO messages (room_id, user_id, content) VALUES (?, ?, ?)', [roomId, userId, content.trim()]);
      const message = {
        id: result.lastID,
        roomId,
        content: content.trim(),
        createdAt: new Date().toISOString(),
        userId: user.id,
        name: user.name,
        username: user.username,
        avatar: user.avatar,
      };
      io.to(`room:${roomId}`).emit('roomMessage', message);
      ack?.({ status: 'ok', message });
    } catch (error) {
      ack?.({ status: 'error', message: error.message });
    }
  });

  socket.on('sendDirectMessage', async ({ recipientId, content }, ack) => {
    try {
      if (!recipientId || !content?.trim()) {
        return ack?.({ status: 'error', message: 'Recipient and message content are required' });
      }
      const result = await db.runAsync(
        'INSERT INTO direct_messages (sender_id, recipient_id, content) VALUES (?, ?, ?)',
        [userId, recipientId, content.trim()]
      );
      const message = {
        id: result.lastID,
        senderId: userId,
        recipientId,
        content: content.trim(),
        isRead: 0,
        createdAt: new Date().toISOString(),
        name: user.name,
        username: user.username,
        avatar: user.avatar,
      };
      io.to(`direct:${recipientId}`).emit('directMessage', message);
      socket.emit('directMessage', message);
      ack?.({ status: 'ok', message });
    } catch (error) {
      ack?.({ status: 'error', message: error.message });
    }
  });

  socket.on('typing', ({ roomId, recipientId, isTyping }) => {
    if (roomId) {
      socket.to(`room:${roomId}`).emit('typing', {
        roomId,
        userId,
        name: user.name,
        isTyping: Boolean(isTyping),
      });
      return;
    }

    if (recipientId) {
      socket.to(`direct:${recipientId}`).emit('typing', {
        recipientId,
        senderId: userId,
        name: user.name,
        isTyping: Boolean(isTyping),
      });
    }
  });

  socket.on('disconnect', () => {
    const offlineUserId = presence.removeSocket(socket.id);
    if (offlineUserId) {
      io.emit('onlineUsers', buildOnlineList());
      io.emit('userDisconnected', { userId: offlineUserId });
    }
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Backend listening on http://localhost:${PORT}`);
});
