const express = require('express');
const db = require('../database');
const authMiddleware = require('../middleware/auth');
const { getOnlineUserIds } = require('../presence');

const router = express.Router();
router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const onlineSet = new Set(getOnlineUserIds());
    const users = await db.allAsync(
      `SELECT
         id,
         name,
         username,
         avatar,
         bio,
         created_at AS createdAt
       FROM users
       WHERE id != ?
       ORDER BY name ASC`,
      [req.user.id]
    );

    res.json(users.map((user) => ({ ...user, online: onlineSet.has(user.id) })));
  } catch (err) {
    res.status(500).json({ message: 'Unable to list users', error: err.message });
  }
});

module.exports = router;
