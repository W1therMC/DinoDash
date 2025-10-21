
// Game variables
let gameStarted = false;
let score = 0;
let highScore = 0;
let gameSpeed = 5;
let isGameOver = false;
let playerName = '';
let currentRoom = null;
let socket = io(); // Connect to Socket.IO server
let players = {};
let roomPlayers = [];
let achievements = [
    { score: 1000, name: "Baby Steps", description: "Score 1000 points", earned: false },
    { score: 5000, name: "Dino Master", description: "Score 5000 points", earned: false },
    { name: "Winner", description: "Win a multiplayer game", earned: false, isEvent: true }
];
let gameState = {
    obstacles: [],
    clouds: [],
    windSpeed: 0,
    fogDensity: 0,
    specialObstacles: []
};
// DOM elements
const authSection = document.getElementById('auth-section');
const lobbySection = document.getElementById('lobby-section');
const gameSection = document.getElementById('game-section');
const gameCanvas = document.getElementById('game-canvas');
const ctx = gameCanvas.getContext('2d');
const scoreDisplay = document.getElementById('score-display');
const playersDisplay = document.getElementById('players-display');
const gameOverScreen = document.getElementById('game-over');
const finalScoreDisplay = document.getElementById('final-score');
const roomsList = document.getElementById('rooms-list');
const leaderboard = document.getElementById('leaderboard');

// Game objects
let dino = {
    x: 50,
    y: gameCanvas.height - 60,
    width: 60,
    height: 60,
    jumping: false,
    jumpHeight: 0
};

let obstacles = [];
let clouds = [];
// Initialize game
function initGame() {
    // Setup Socket.IO listeners
    socket.on('connect', () => {
        console.log('Connected to server with ID:', socket.id);
    });

    socket.on('update-players', (updatedPlayers) => {
        players = updatedPlayers;
        updatePlayersDisplay();
    });

    socket.on('update-room', (roomData) => {
        roomPlayers = roomData.players;
        updatePlayersDisplay();
    });

    socket.on('game-state', (state) => {
        gameState = state;
    });

    socket.on('player-scored', (data) => {
        if (data.playerId === socket.id) {
            score = data.score;
            updateScore();
        }
    });

    socket.on('game-over', () => {
        gameOver();
    });

    // Setup event listeners
    setupEventListeners();
// Set canvas size
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
}

function resizeCanvas() {
    gameCanvas.width = gameCanvas.offsetWidth;
    gameCanvas.height = 300;
    dino.y = gameCanvas.height - dino.height;
}

function setupEventListeners() {
    // Auth forms
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('guest-btn').addEventListener('click', playAsGuest);
    
    // Lobby forms
    document.getElementById('create-room-form').addEventListener('submit', createRoom);
    
    // Game controls
    document.addEventListener('keydown', handleKeyPress);
    gameCanvas.addEventListener('touchstart', handleTouch);
    document.getElementById('play-again-btn').addEventListener('click', resetGame);
}
// Auth functions
function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    
    socket.emit('login', { username, password }, (response) => {
        if (response.success) {
            playerName = username;
            showMenu();
        } else {
            showAuthError(response.message);
        }
    });
}

function handleRegister(e) {
    e.preventDefault();
    const username = document.getElementById('register-username').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    
    if (password !== confirmPassword) {
        showAuthError("Passwords don't match");
        return;
    }
    
    socket.emit('register', { username, password }, (response) => {
        if (response.success) {
            playerName = username;
            showMenu();
        } else {
            showAuthError(response.message);
        }
    });
}

function showAuthError(message) {
    const errorEl = document.getElementById('auth-error');
    errorEl.textContent = message;
    errorEl.style.display = 'block';
}

function showMenu() {
    authSection.style.display = 'none';
    menuSection.style.display = 'block';
    setTimeout(() => {
        menuSection.style.opacity = '1';
    }, 10);
    
    // Setup menu event listeners
    document.getElementById('singleplayer-btn').addEventListener('click', startSinglePlayer);
    document.getElementById('multiplayer-btn').addEventListener('click', showMultiplayerMenu);
    document.getElementById('profile-btn').addEventListener('click', showProfile);
}

function showMultiplayerMenu() {
    menuSection.style.display = 'none';
    multiplayerMenu.style.display = 'block';
    
    document.getElementById('random-match-btn').addEventListener('click', joinRandomMatch);
    document.getElementById('friends-match-btn').addEventListener('click', showFriendsLobby);
    document.getElementById('back-btn').addEventListener('click', () => {
        multiplayerMenu.style.display = 'none';
        menuSection.style.display = 'block';
    });
}

function showFriendsLobby() {
    multiplayerMenu.style.display = 'none';
    friendsLobby.style.display = 'block';
    
    document.getElementById('create-room-btn').addEventListener('click', showCreateRoom);
    document.getElementById('join-room-btn').addEventListener('click', showJoinRoom);
    document.getElementById('multiplayer-back-btn').addEventListener('click', () => {
        friendsLobby.style.display = 'none';
        multiplayerMenu.style.display = 'block';
    });
}

function showCreateRoom() {
    friendsLobby.style.display = 'none';
    createRoomSection.style.display = 'block';
    
    document.getElementById('private-room').addEventListener('change', (e) => {
        document.getElementById('room-password-container').style.display = 
            e.target.checked ? 'block' : 'none';
    });
}

function showJoinRoom() {
    friendsLobby.style.display = 'none';
    joinRoomSection.style.display = 'block';
}

function joinRandomMatch() {
    socket.emit('join-random-match', {}, (room) => {
        if (room) {
            currentRoom = room;
            startGame();
        } else {
            alert('No available matches found. Please try again later.');
        }
    });
}

function startSinglePlayer() {
    currentRoom = null;
    startGame();
// Get rooms and leaderboard from server
    socket.emit('get-rooms', (rooms) => {
        updateRoomsList(rooms);
    });
    
    socket.emit('get-leaderboard', (scores) => {
        updateLeaderboard(scores);
    });
}

// Room functions
function createRoom(e) {
    e.preventDefault();
    const roomName = document.getElementById('room-name').value;
    const maxPlayers = document.getElementById('max-players').value;
    const isPrivate = document.getElementById('private-room').checked;
    
    socket.emit('create-room', {
        name: roomName,
        maxPlayers: parseInt(maxPlayers),
        isPrivate
    }, (room) => {
        currentRoom = room;
        startGame();
    });
}
function joinRoom(roomName) {
    socket.emit('join-room', roomName, (room) => {
        currentRoom = room;
        startGame();
    });
}

function updateRoomsList(rooms) {
    roomsList.innerHTML = '';
    
    rooms.forEach(room => {
        const roomElement = document.createElement('div');
        roomElement.className = 'bg-gray-50 p-3 rounded-lg flex justify-between items-center';
        roomElement.innerHTML = `
            <div>
                <h4 class="font-medium">${room.name}</h4>
                <p class="text-sm text-gray-600">${room.players}/${room.maxPlayers} players</p>
            </div>
            <button class="bg-green-600 text-white px-3 py-1 rounded text-sm" 
                onclick="joinRoom('${room.name}')">
                Join
            </button>
        `;
        roomsList.appendChild(roomElement);
    });
}

function updateLeaderboard(scores) {
    leaderboard.innerHTML = `
        <div class="grid grid-cols-2 gap-2 font-semibold mb-2 border-b pb-2">
            <div>Player</div>
            <div>Score</div>
        </div>
        ${scores.map(player => `
            <div class="grid grid-cols-2 gap-2">
                <div>${player.name}</div>
                <div>${player.score}</div>
            </div>
        `).join('')}
    `;
}

// Game functions
function startGame() {
    lobbySection.classList.add('hidden');
    gameSection.classList.remove('hidden');
    
    gameStarted = true;
    score = 0;
    isGameOver = false;
    gameSpeed = 5;
    obstacles = [];
    clouds = [];
    
    // Start game loop
    requestAnimationFrame(gameLoop);
    
    // Start generating obstacles
    setInterval(() => {
        if (!isGameOver) {
            generateObstacle();
        }
    }, 2000);
    
    // Start generating clouds
    setInterval(() => {
        if (!isGameOver) {
            generateCloud();
        }
    }, 3000);
}

function gameLoop() {
    if (isGameOver) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
    
    // Draw ground
    ctx.fillStyle = '#333';
    ctx.fillRect(0, gameCanvas.height - 10, gameCanvas.width, 10);
    // Apply wind effect
    dino.x = Math.max(0, Math.min(dino.x + gameState.windSpeed, gameCanvas.width - dino.width));
    
    // Apply fog effect
    if(gameState.fogDensity > 0) {
        ctx.fillStyle = `rgba(255,255,255,${gameState.fogDensity})`;
        ctx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);
    }
    
    // Draw dino
    ctx.fillStyle = '#555';
    ctx.fillRect(dino.x, dino.y - (dino.jumping ? dino.jumpHeight : 0), dino.width, dino.height);
    
    // Draw player panel
    const playersPanel = document.querySelector('players-panel');
    if(playersPanel) {
        playersPanel.updatePlayers(players, socket.id);
    }
// Update and draw obstacles
    obstacles.forEach((obstacle, index) => {
        obstacle.x -= gameSpeed;
        ctx.fillStyle = '#f00';
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        
        // Check collision
        if (checkCollision(dino, obstacle)) {
            gameOver();
        }
        
        // Remove if off screen
        if (obstacle.x + obstacle.width < 0) {
            obstacles.splice(index, 1);
            score++;
            updateScore();
        }
    });
    
    // Update and draw clouds
    clouds.forEach((cloud, index) => {
        cloud.x -= gameSpeed / 2;
        ctx.fillStyle = '#ccc';
        ctx.fillRect(cloud.x, cloud.y, cloud.width, cloud.height);
        
        // Remove if off screen
        if (cloud.x + cloud.width < 0) {
            clouds.splice(index, 1);
        }
    });
    
    // Handle jumping
    if (dino.jumping) {
        dino.jumpHeight += 5;
        if (dino.jumpHeight >= 100) {
            dino.jumping = false;
        }
    } else if (dino.jumpHeight > 0) {
        dino.jumpHeight -= 5;
    }
    
    // Increase game speed over time
    if (score % 10 === 0 && score > 0) {
        gameSpeed = 5 + Math.floor(score / 10);
    }
    
    requestAnimationFrame(gameLoop);
}
function generateObstacle() {
    const types = [
        { type: 'cactus', width: 20, height: 20 + Math.random() * 40 }, 
        { type: 'hidden', width: 15, height: 15, visibleDistance: 100 },
        { type: 'spiky', width: 30, height: 20 },
        { type: 'gap', width: 40, height: 10, requiresSlide: true },
        { type: 'ramp', width: 60, height: 30, boosts: Math.random() > 0.5 }
    ];
    
    const selectedType = types[Math.floor(Math.random() * types.length)];
    const obstacle = {
        x: gameCanvas.width,
        y: gameCanvas.height - selectedType.height,
        ...selectedType,
        jumpCount: 0
    };
    
    obstacles.push(obstacle);
    
    // Add wind/fog effects randomly
    if(Math.random() > 0.95) {
        gameState.windSpeed = Math.random() > 0.5 ? 2 : -2;
        setTimeout(() => gameState.windSpeed = 0, 5000);
    }
    if(Math.random() > 0.97) {
        gameState.fogDensity = 0.7;
        setTimeout(() => gameState.fogDensity = 0, 3000);
    }
}
function generateCloud() {
    const cloud = {
        x: gameCanvas.width,
        y: 30 + Math.random() * 100,
        width: 40 + Math.random() * 40,
        height: 10 + Math.random() * 10
    };
    clouds.push(cloud);
}

function checkCollision(dino, obstacle) {
    return (
        dino.x < obstacle.x + obstacle.width &&
        dino.x + dino.width > obstacle.x &&
        dino.y < obstacle.y + obstacle.height &&
        dino.y + dino.height > obstacle.y
    );
}

function handleKeyPress(e) {
    if ((e.code === 'Space' || e.key === 'ArrowUp') && !dino.jumping) {
        dino.jumping = true;
    }
}

function handleTouch() {
    if (!dino.jumping) {
        dino.jumping = true;
    }
}
function updateScore() {
    scoreDisplay.textContent = `Score: ${score}`;
    socket.emit('update-score', score);
    
    // Check for new achievements
    achievements.forEach(ach => {
        if (score >= ach.score && !ach.earned) {
            ach.earned = true;
            showAchievement(ach);
        }
    });
}

function showAchievement(achievement) {
    const achievementToast = document.createElement('div');
    achievementToast.className = 'fixed bottom-4 right-4 bg-purple-600 text-white p-4 rounded-lg shadow-lg transform transition-all duration-300 opacity-0 translate-y-4';
    achievementToast.innerHTML = `
        <div class="flex items-center gap-3">
            <i data-feather="award" class="text-yellow-300"></i>
            <div>
                <div class="font-bold">${achievement.name}</div>
                <div class="text-sm">${achievement.description}</div>
            </div>
        </div>
    `;
    document.body.appendChild(achievementToast);
    setTimeout(() => {
        achievementToast.classList.remove('opacity-0', 'translate-y-4');
        setTimeout(() => {
            achievementToast.classList.add('opacity-0', 'translate-y-4');
            setTimeout(() => achievementToast.remove(), 300);
        }, 3000);
    }, 10);
    feather.replace();
}
function gameOver() {
    isGameOver = true;
    gameOverScreen.classList.remove('hidden');
    finalScoreDisplay.textContent = `Your Score: ${score}`;
    
    if (score > highScore) {
        highScore = score;
        socket.emit('new-highscore', score);
    }

    // Check if player is the last one remaining in the room
    const isWinner = currentRoom && roomPlayers.length === 1 && roomPlayers[0] === socket.id;
    socket.emit('player-game-over', isWinner);
}
function resetGame() {
    gameOverScreen.classList.add('hidden');
    startGame();
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initGame);