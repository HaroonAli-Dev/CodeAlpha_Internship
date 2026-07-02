const express = require('express');
const router = express.Router();
const db = require('../database');
const { authMiddleware } = require('./auth');

// Get User Profile
router.get('/:username', (req, res) => {
    const username = req.params.username;
    
    const userQuery = `
        SELECT id, username, bio, avatar,
        (SELECT COUNT(*) FROM followers WHERE following_id = users.id) as followers_count,
        (SELECT COUNT(*) FROM followers WHERE follower_id = users.id) as following_count
        FROM users WHERE username = ?
    `;

    db.get(userQuery, [username], (err, user) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (!user) return res.status(404).json({ error: 'User not found' });

        // Get user's posts
        const postsQuery = `
            SELECT p.id, p.content, p.created_at,
            (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as likes_count,
            (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count
            FROM posts p WHERE p.user_id = ? ORDER BY p.created_at DESC
        `;
        db.all(postsQuery, [user.id], (err, posts) => {
            if (err) return res.status(500).json({ error: 'Database error fetching posts' });
            res.json({ ...user, posts });
        });
    });
});

// Follow / Unfollow User
router.post('/:id/follow', authMiddleware, (req, res) => {
    const followingId = req.params.id; // User to follow
    const followerId = req.user.id; // Current user

    if (followingId == followerId) return res.status(400).json({ error: 'Cannot follow yourself' });

    db.get('SELECT * FROM followers WHERE follower_id = ? AND following_id = ?', [followerId, followingId], (err, row) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        
        if (row) {
            // Unfollow
            db.run('DELETE FROM followers WHERE follower_id = ? AND following_id = ?', [followerId, followingId], (err) => {
                if (err) return res.status(500).json({ error: 'Failed to unfollow user' });
                res.json({ message: 'User unfollowed', isFollowing: false });
            });
        } else {
            // Follow
            db.run('INSERT INTO followers (follower_id, following_id) VALUES (?, ?)', [followerId, followingId], (err) => {
                if (err) return res.status(500).json({ error: 'Failed to follow user' });
                res.json({ message: 'User followed', isFollowing: true });
            });
        }
    });
});

// Check if current user is following a target user
router.get('/:id/is-following', authMiddleware, (req, res) => {
    const followingId = req.params.id;
    const followerId = req.user.id;
    
    db.get('SELECT * FROM followers WHERE follower_id = ? AND following_id = ?', [followerId, followingId], (err, row) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json({ isFollowing: !!row });
    });
});

module.exports = router;
