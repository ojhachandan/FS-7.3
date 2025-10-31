// chat-backend/server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const PORT = 5000;

// 1. Setup CORS for HTTP requests (optional, but good practice)
app.use(cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
}));

const server = http.createServer(app);

// 2. Setup Socket.io Server
const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"]
    }
});

// A simple in-memory store for messages (to hold messages between connections)
const messageHistory = [];

io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Send the history to the newly connected user
    socket.emit('history', messageHistory);

    // Event: User sends a new message
    socket.on('sendMessage', (data) => {
        // data structure: { user: 'Alice', message: 'Hi Bob' }
        const timestamp = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
        const fullMessage = {
            id: socket.id,
            user: data.user,
            message: data.message,
            time: timestamp
        };

        // Store the message
        messageHistory.push(fullMessage);
        
        // Broadcast the new message to ALL connected clients
        io.emit('receiveMessage', fullMessage);
    });

    // Event: User disconnects
    socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`);
    });
});

server.listen(PORT, () => {
    console.log(`✅ Backend listening on http://localhost:${PORT}`);
});