const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static(path.join(__dirname)));

// Store room information
const rooms = new Map();

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Handle joining a room
    socket.on('join-room', (roomId) => {
        socket.join(roomId);
        socket.roomId = roomId;
        
        // Get current room info
        if (!rooms.has(roomId)) {
            rooms.set(roomId, {
                users: new Set(),
                createdAt: new Date()
            });
        }
        
        const room = rooms.get(roomId);
        room.users.add(socket.id);
        
        console.log(`User ${socket.id} joined room ${roomId}`);
        
        // Notify other users in the room
        socket.to(roomId).emit('user-joined', {
            userId: socket.id,
            roomId: roomId
        });
        
        // Send current room users to the new user
        socket.emit('room-users', Array.from(room.users));
    });

    // Handle WebRTC offer
    socket.on('offer', (data) => {
        console.log('Offer received from:', socket.id);
        socket.to(data.roomId).emit('offer', {
            offer: data.offer,
            from: socket.id
        });
    });

    // Handle WebRTC answer
    socket.on('answer', (data) => {
        console.log('Answer received from:', socket.id);
        socket.to(data.roomId).emit('answer', {
            answer: data.answer,
            from: socket.id
        });
    });

    // Handle ICE candidates
    socket.on('ice-candidate', (data) => {
        console.log('ICE candidate received from:', socket.id);
        socket.to(data.roomId).emit('ice-candidate', {
            candidate: data.candidate,
            from: socket.id
        });
    });

    // Handle leaving a room
    socket.on('leave-room', (roomId) => {
        if (socket.roomId) {
            const room = rooms.get(socket.roomId);
            if (room) {
                room.users.delete(socket.id);
                
                // Clean up empty rooms
                if (room.users.size === 0) {
                    rooms.delete(socket.roomId);
                    console.log(`Room ${socket.roomId} deleted (empty)`);
                }
            }
            
            socket.to(socket.roomId).emit('user-left', {
                userId: socket.id,
                roomId: socket.roomId
            });
            
            socket.leave(socket.roomId);
            console.log(`User ${socket.id} left room ${socket.roomId}`);
            socket.roomId = null;
        }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        
        if (socket.roomId) {
            const room = rooms.get(socket.roomId);
            if (room) {
                room.users.delete(socket.id);
                
                // Clean up empty rooms
                if (room.users.size === 0) {
                    rooms.delete(socket.roomId);
                    console.log(`Room ${socket.roomId} deleted (empty)`);
                } else {
                    // Notify remaining users
                    socket.to(socket.roomId).emit('user-left', {
                        userId: socket.id,
                        roomId: socket.roomId
                    });
                }
            }
        }
    });
});

// API endpoint to get room statistics
app.get('/api/rooms', (req, res) => {
    const roomStats = Array.from(rooms.entries()).map(([roomId, room]) => ({
        roomId,
        userCount: room.users.size,
        createdAt: room.createdAt
    }));
    
    res.json({
        totalRooms: rooms.size,
        rooms: roomStats
    });
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

server.listen(PORT, () => {
    console.log(`WebRTC Signaling Server running on port ${PORT}`);
    console.log(`Open http://localhost:${PORT} to start a video call`);
});
