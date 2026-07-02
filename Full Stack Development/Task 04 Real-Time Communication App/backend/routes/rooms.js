const express = require('express');
const db = require('../database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const rooms = await db.allAsync(
      `SELECT
        r.id,
        r.name,
        r.description,
        r.owner_id AS ownerId,
        r.created_at AS createdAt,
        (SELECT COUNT(*) FROM room_members m WHERE m.room_id = r.id) AS memberCount,
        EXISTS(SELECT 1 FROM room_members m WHERE m.room_id = r.id AND m.user_id = ?) AS isJoined
      FROM rooms r
      ORDER BY r.name ASC`,
      [req.user.id]
    );

    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: 'Unable to fetch rooms', error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || name.trim().length < 3) {
      return res.status(400).json({ message: 'Room name must be at least 3 characters long' });
    }

    const normalizedName = name.trim().toLowerCase();
    const existing = await db.getAsync('SELECT id FROM rooms WHERE LOWER(name) = ?', [normalizedName]);
    if (existing) {
      return res.status(409).json({ message: 'Room already exists' });
    }

    const result = await db.runAsync(
      'INSERT INTO rooms (name, description, owner_id) VALUES (?, ?, ?)',
      [normalizedName, description || '', req.user.id]
    );

    await db.runAsync('INSERT OR IGNORE INTO room_members (room_id, user_id) VALUES (?, ?)', [result.lastID, req.user.id]);

    const room = await db.getAsync('SELECT id, name, description, owner_id AS ownerId, created_at AS createdAt FROM rooms WHERE id = ?', [result.lastID]);
    res.status(201).json(room);
  } catch (err) {
    res.status(500).json({ message: 'Unable to create room', error: err.message });
  }
});

router.post('/:roomId/join', async (req, res) => {
  try {
    const roomId = Number(req.params.roomId);
    if (!roomId) {
      return res.status(400).json({ message: 'Invalid room ID' });
    }

    const room = await db.getAsync('SELECT id FROM rooms WHERE id = ?', [roomId]);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    await db.runAsync('INSERT OR IGNORE INTO room_members (room_id, user_id) VALUES (?, ?)', [roomId, req.user.id]);
    res.json({ message: 'Joined room successfully', roomId });
  } catch (err) {
    res.status(500).json({ message: 'Unable to join room', error: err.message });
  }
});

module.exports = router;
