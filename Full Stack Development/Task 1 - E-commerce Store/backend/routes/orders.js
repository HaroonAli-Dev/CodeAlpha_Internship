const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const db = require('../database');

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_key';

// Middleware to verify token
function verifyToken(req, res, next) {
    const token = req.headers['authorization'];
    if (!token) return res.status(403).json({ error: 'No token provided' });

    jwt.verify(token.split(' ')[1], JWT_SECRET, (err, decoded) => {
        if (err) return res.status(401).json({ error: 'Failed to authenticate token' });
        req.userId = decoded.id;
        next();
    });
}

// Create an order
router.post('/', verifyToken, (req, res) => {
    const { total } = req.body;

    if (!total) {
        return res.status(400).json({ error: 'Order total is required' });
    }

    db.run('INSERT INTO orders (user_id, total) VALUES (?, ?)', [req.userId, total], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to create order' });
        res.status(201).json({ message: 'Order processed successfully', orderId: this.lastID });
    });
});

// Get user's orders
router.get('/', verifyToken, (req, res) => {
    db.all('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.userId], (err, rows) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json(rows);
    });
});

module.exports = router;
