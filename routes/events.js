const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all events
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM events');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Register for an event
router.post('/register', async (req, res) => {
    const { event_id, name, email } = req.body;
    try {
        await db.query('INSERT INTO registrations (event_id, name, email) VALUES (?,?,?)', [event_id, name, email]);
        res.json({ message: 'Registered successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all registrations (Admin)
router.get('/registrations', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT r.id, r.name, r.email, r.registered_at, e.name AS event_name
            FROM registrations r
            JOIN events e ON r.event_id = e.event_id
            ORDER BY r.registered_at DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
