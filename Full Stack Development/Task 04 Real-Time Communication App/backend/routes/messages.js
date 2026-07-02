const express = require('express');
const db = require('../database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.get('/rooms/:roomId', async (req, res) => {
  try {
    const roomId = Number(req.params.roomId);
    if (!roomId) {
      return res.status(400).json({ message: 'Invalid room ID' });
    }

    const messages = await db.allAsync(
      `SELECT
         m.id,
         m.room_id AS roomId,
         m.content,
         m.created_at AS createdAt,
         u.id AS userId,
         u.name,
         u.username,
         u.avatar
       FROM messages m
       JOIN users u ON u.id = m.user_id
       WHERE m.room_id = ?
       ORDER BY m.created_at ASC`,
      [roomId]
    );

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: 'Unable to fetch room messages', error: err.message });
  }
});

router.get('/direct/:userId', async (req, res) => {
  try {
    const otherUserId = Number(req.params.userId);
    if (!otherUserId) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    await db.runAsync(
      'UPDATE direct_messages SET is_read = 1 WHERE sender_id = ? AND recipient_id = ?',
      [otherUserId, req.user.id]
    );

    const messages = await db.allAsync(
      `SELECT
         dm.id,
         dm.sender_id AS senderId,
         dm.recipient_id AS recipientId,
         dm.content,
         dm.is_read AS isRead,
         dm.created_at AS createdAt,
         u.id AS userId,
         u.name,
         u.username,
         u.avatar
       FROM direct_messages dm
       JOIN users u ON u.id = dm.sender_id
       WHERE (dm.sender_id = ? AND dm.recipient_id = ?)
          OR (dm.sender_id = ? AND dm.recipient_id = ?)
       ORDER BY dm.created_at ASC`,
      [req.user.id, otherUserId, otherUserId, req.user.id]
    );

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: 'Unable to fetch direct messages', error: err.message });
  }
});

module.exports = router;
