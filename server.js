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

// Game state
const rooms = {};
const leaderboard = [];
const players = {};

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);
    // Handle login
    socket.on('login', ({ username, password }, callback) => {
        // In a real app, validate credentials against database
        // This is a simplified version
        if (users[username] && users[username].password === password) {
            players[socket.id] = { 
                username, 
                score: 0, 
                room: null,
                achievements: users[username].achievements || []
            };
            callback({ success: true });
            updatePlayers();
        } else {
            callback({ success: false, message: "Invalid username or password" });
        }
    });

    // Handle registration
    socket.on('register', ({ username, password }, callback) => {
        if (users[username]) {
            callback({ success: false, message: "Username already exists" });
        } else {
            users[username] = {
                password,
                achievements: []
            };
            callback({ success: true });
        }
    });

    // Handle random match joining
    socket.on('join-random-match', (data, callback) => {
        // Find a random match that hasn't started yet
        const availableRoom = Object.values(rooms).find(room => 
            !room.hasStarted && 
            room.players.length < room.maxPlayers &&
            !room.isPrivate
        );
        
        if (availableRoom) {
            availableRoom.players.push(socket.id);
            players[socket.id].room = availableRoom.name;
            callback(availableRoom);
            updateRoom(availableRoom.name);
        } else {
            callback(null);
        }
    });
    // Handle room creation
    socket.on('create-room', ({ name, maxPlayers, isPrivate, password, weatherOptions }, callback) => {
        const room = {
            name,
            maxPlayers,
            isPrivate,
            password,
            hasStarted: false,
            players: [socket.id],
            gameState: {
                obstacles: [],
                clouds: [],
                weatherOptions
            }
        };
rooms[name] = room;
        players[socket.id].room = name;
        callback(room);
        updateRooms();
    });
    // Handle joining room
    socket.on('join-room', ({ roomName, password }, callback) => {
        const room = rooms[roomName];
        if (!room) {
            callback({ success: false, message: "Room not found" });
            return;
        }
        
        if (room.hasStarted) {
            callback({ success: false, message: "Game has already started" });
            return;
        }
        
        if (room.players.length >= room.maxPlayers) {
            callback({ success: false, message: "Room is full" });
            return;
        }
        
        if (room.isPrivate && room.password !== password) {
            callback({ success: false, message: "Incorrect password" });
            return;
        }
        
        room.players.push(socket.id);
        players[socket.id].room = roomName;
        callback({ success: true, room });
        updateRoom(roomName);
    });
// Handle score updates
    socket.on('update-score', (score) => {
        if (players[socket.id]) {
            players[socket.id].score = score;
            
            // Check for achievements if not guest
            if (!players[socket.id].isGuest) {
                const achievements = [
                    { score: 1000, name: "Baby Steps", description: "Score 1000 points" },
                    { score: 5000, name: "Dino Master", description: "Score 5000 points" }
];

                achievements.forEach(ach => {
                    if (score >= ach.score && 
                        !players[socket.id].achievements.some(a => a.name === ach.name)) {
                        players[socket.id].achievements.push(ach);
                        socket.emit('new-achievement', ach);
                    }
                });
            }

            socket.broadcast.emit('player-scored', {
                playerId: socket.id,
                score
            });
        }
    });
// Handle game over
    socket.on('player-game-over', (isWinner) => {
        if (players[socket.id]) {
            const player = players[socket.id];
            leaderboard.push({
                username: player.username,
                score: player.score
            });
            // Sort and keep top 10
            leaderboard.sort((a, b) => b.score - a.score);
            if (leaderboard.length > 10) leaderboard.pop();
            updateLeaderboard();

            // Check for first win achievement
            if (isWinner && !player.achievements.some(a => a.name === "Vroom vroom time")) {
                const achievement = { 
                    name: "Vroom vroom time", 
                    description: "Defeated all players in an online match",
                    isEvent: true
                };
                player.achievements.push(achievement);
                socket.emit('new-achievement', achievement);
            }
        }
    });
// Handle disconnection
    socket.on('disconnect', () => {
        const player = players[socket.id];
        if (player) {
            // Remove from room if in one
            if (player.room) {
                const room = rooms[player.room];
                if (room) {
                    room.players = room.players.filter(id => id !== socket.id);
                    if (room.players.length === 0) {
                        delete rooms[player.room];
                    } else {
                        updateRoom(player.room);
                    }
                }
            }
            delete players[socket.id];
            updatePlayers();
        }
    });

    // Helper functions
    function updatePlayers() {
        io.emit('update-players', players);
    }

    function updateRooms() {
        io.emit('update-rooms', Object.values(rooms));
    }

    function updateRoom(roomName) {
        io.to(roomName).emit('update-room', rooms[roomName]);
    }

    function updateLeaderboard() {
        io.emit('update-leaderboard', leaderboard);
    }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});