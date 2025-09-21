const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const db = require('./db');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Routes
const eventsRoutes = require('./routes/events');
app.use('/events', eventsRoutes);

// Real-time updates
io.on('connection', (socket) => {
    console.log('New client connected');

    const interval = setInterval(async () => {
        try {
            const [events] = await db.query('SELECT * FROM events');
            const [registrations] = await db.query('SELECT COUNT(*) AS total FROM registrations');

            socket.emit('eventsUpdate', events);
            socket.emit('registrationCount', registrations[0].total);
        } catch (err) {
            console.error(err);
        }
    }, 3000);

    socket.on('disconnect', () => {
        clearInterval(interval);
        console.log('Client disconnected');
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
