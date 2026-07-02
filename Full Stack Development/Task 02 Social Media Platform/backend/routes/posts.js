const express = require('express');
const router = express.Router();
const db = require('../database');
const { authMiddleware } = require('./auth');

// Get Feed (all posts with user info, like count, comment count)
router.get('/', (req, res) => {
    const query = `
        SELECT 
            p.id, p.content, p.created_at, 
            u.id as user_id, u.username, u.avatar,
            (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as likes_count,
            (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count
        FROM posts p
        JOIN users u ON p.user_id = u.id
        ORDER BY p.created_at DESC
    `;
    
    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json(rows);
    });
});

// Create Post
router.post('/', authMiddleware, (req, res) => {
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: 'Content is required' });

    db.run('INSERT INTO posts (user_id, content) VALUES (?, ?)', [req.user.id, content], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to create post' });
        res.status(201).json({ id: this.lastID, content, user_id: req.user.id });
    });
});

// Like / Unlike a Post
router.post('/:id/like', authMiddleware, (req, res) => {
    const postId = req.params.id;
    const userId = req.user.id;

    db.get('SELECT * FROM likes WHERE user_id = ? AND post_id = ?', [userId, postId], (err, row) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        
        if (row) {
            // Unlike
            db.run('DELETE FROM likes WHERE user_id = ? AND post_id = ?', [userId, postId], (err) => {
                if (err) return res.status(500).json({ error: 'Failed to unlike post' });
                res.json({ message: 'Post unliked', liked: false });
            });
        } else {
            // Like
            db.run('INSERT INTO likes (user_id, post_id) VALUES (?, ?)', [userId, postId], (err) => {
                if (err) return res.status(500).json({ error: 'Failed to like post' });
                res.json({ message: 'Post liked', liked: true });
            });
        }
    });
});

// Get Comments for a Post
router.get('/:id/comments', (req, res) => {
    const postId = req.params.id;
    const query = `
        SELECT c.id, c.content, c.created_at, u.username, u.avatar
        FROM comments c
        JOIN users u ON c.user_id = u.id
        WHERE c.post_id = ?
        ORDER BY c.created_at ASC
    `;
    db.all(query, [postId], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json(rows);
    });
});

// Add a Comment
router.post('/:id/comments', authMiddleware, (req, res) => {
    const postId = req.params.id;
    const { content } = req.body;

    if (!content) return res.status(400).json({ error: 'Comment content is required' });

    db.run('INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)', [postId, req.user.id, content], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to add comment' });
        res.status(201).json({ id: this.lastID, post_id: postId, content, user_id: req.user.id });
    });
});

module.exports = router;
