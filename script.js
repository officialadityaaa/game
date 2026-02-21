// Game State & Configuration
const STATES = {
    START: 0,
    PLAYING: 1,
    LEVEL_TRANSITION: 2,
    GAMEOVER: 3,
    VICTORY: 4
};
let currentState = STATES.START;

// Level configurations
const levels = [
    { bg: 'bg.png', enemy: 'dragon.png', speed: 8, target: 10, theme: "The Golf Course" },
    { bg: 'spooky_halloween_scene_2207.jpg', enemy: 'Villain.png', speed: 10, target: 25, theme: "Spooky Night" },
    { bg: 'cyberpunk_city_bg_1771663676921.png', enemy: 'dragon.png', speed: 12, target: 45, theme: "Neon City" },
    { bg: 'desert_ruins_bg_1771663707939.png', enemy: 'Villain.png', speed: 14, target: 70, theme: "Desert Ruins" },
    { bg: 'volcanic_cave_bg_1771663781071.png', enemy: 'dragon.png', speed: 18, target: 100, theme: "Lava Cave" },
    { bg: 'neon_arena_bg_1771663731159.png', enemy: 'Villain.png', speed: 22, target: 150, theme: "Cosmic Arena" },
    { bg: 'boss_realm_bg_1771663748177.png', enemy: 'Villain.png', speed: 26, target: 200, theme: "Boss Realm" },
];

let currentLevelIdx = 0;
let score = 0;
let lastObstaclePassed = false;

// Entities
const player = {
    el: document.getElementById('dino'),
    x: 100,
    y: 0,
    speed: 15, // Horizontal speed
    vy: 0, // Vertical velocity
    gravity: 1.2,
    jumpPower: -26, // Increased from -22 for a higher jump
    isJumping: false,
    width: 0,
    height: 0,
    groundY: 0
};

const obstacle = {
    el: document.getElementById('obstacle'),
    x: window.innerWidth,
    y: 0,
    width: 0,
    height: 0
};

// Controls mapping
const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    ArrowUp: false,
    Space: false
};

// UI Elements
const ui = {
    score: document.getElementById('scoreDisplay'),
    level: document.getElementById('levelDisplay'),
    target: document.getElementById('targetDisplay'),
    container: document.getElementById('gameContainer'),
    startScreen: document.getElementById('startScreen'),
    levelCompleteScreen: document.getElementById('levelCompleteScreen'),
    gameOverScreen: document.getElementById('gameOverScreen'),
    victoryScreen: document.getElementById('victoryScreen'),
    levelTitle: document.getElementById('levelTitle'),
    finalScore: document.getElementById('finalScoreDisplay')
};

// Audio setup
const bgMusic = new Audio('Mummy_Papa_Anthem.mp3');
bgMusic.loop = true;
const gameOverSound = new Audio('gameover.mp3');

// Resize Handling
function calculateDimensions() {
    player.width = player.el.offsetWidth;
    player.height = player.el.offsetHeight;
    obstacle.width = obstacle.el.offsetWidth;
    obstacle.height = obstacle.el.offsetHeight;
    player.groundY = window.innerHeight * 0.05; // 5% from bottom
}

window.addEventListener('resize', calculateDimensions);

// Input Handling
window.addEventListener('keydown', (e) => {
    if (keys.hasOwnProperty(e.code)) keys[e.code] = true;
    if ((e.code === 'Space' || e.code === 'ArrowUp') && !player.isJumping && currentState === STATES.PLAYING) {
        player.vy = player.jumpPower;
        player.isJumping = true;
    }
});
window.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.code)) keys[e.code] = false;
});

// Mobile Controls
const bindBtn = (id, key) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('touchstart', (e) => { e.preventDefault(); keys[key] = true; if (key === 'ArrowUp' && !player.isJumping && currentState === STATES.PLAYING) { player.vy = player.jumpPower; player.isJumping = true; } });
    btn.addEventListener('touchend', (e) => { e.preventDefault(); keys[key] = false; });
    btn.addEventListener('mousedown', (e) => { keys[key] = true; if (key === 'ArrowUp' && !player.isJumping && currentState === STATES.PLAYING) { player.vy = player.jumpPower; player.isJumping = true; } });
    btn.addEventListener('mouseup', (e) => { keys[key] = false; });
    btn.addEventListener('mouseleave', (e) => { keys[key] = false; });
};
bindBtn('upButton', 'ArrowUp');
bindBtn('leftButton', 'ArrowLeft');
bindBtn('rightButton', 'ArrowRight');


// Initialize level
function loadLevel(idx) {
    const config = levels[idx];
    ui.container.style.backgroundImage = `url('${config.bg}')`;
    obstacle.el.style.backgroundImage = `url('${config.enemy}')`;
    ui.level.innerHTML = `Level: ${idx + 1}`;
    ui.target.innerHTML = `Target: ${config.target}`;

    // Reset positions
    player.x = window.innerWidth * 0.1;
    player.y = 0;
    obstacle.x = window.innerWidth + 200;
    lastObstaclePassed = false;
}

// Start game
function startGame() {
    score = 0;
    currentLevelIdx = 0;
    ui.score.innerHTML = `Score: 0`;
    loadLevel(currentLevelIdx);
    currentState = STATES.PLAYING;
    ui.startScreen.classList.add('hidden');
    ui.gameOverScreen.classList.add('hidden');
    ui.victoryScreen.classList.add('hidden');

    bgMusic.play().catch(e => console.log("Audio play blocked", e));
    gameOverSound.pause();
    gameOverSound.currentTime = 0;
    requestAnimationFrame(gameLoop);
}

function nextLevel() {
    currentLevelIdx++;
    if (currentLevelIdx >= levels.length) {
        triggerVictory();
        return;
    }
    loadLevel(currentLevelIdx);
    currentState = STATES.PLAYING;
    ui.levelCompleteScreen.classList.add('hidden');
    requestAnimationFrame(gameLoop);
}

function triggerGameOver() {
    currentState = STATES.GAMEOVER;
    ui.gameOverScreen.classList.remove('hidden');
    ui.finalScore.innerHTML = `Level Reached: ${currentLevelIdx + 1} | Score: ${score}`;
    bgMusic.pause();
    gameOverSound.play().catch(e => console.log("Audio play blocked", e));
}

function triggerVictory() {
    currentState = STATES.VICTORY;
    ui.victoryScreen.classList.remove('hidden');
    bgMusic.pause();
}

// Main Game Loop
function gameLoop() {
    if (currentState !== STATES.PLAYING) return;

    const config = levels[currentLevelIdx];

    // Player Horizontal Movement
    if (keys.ArrowLeft) player.x -= player.speed;
    if (keys.ArrowRight) player.x += player.speed;

    // Bounds
    if (player.x < 0) player.x = 0;
    if (player.x > window.innerWidth - player.width) player.x = window.innerWidth - player.width;

    // Player Vertical Movement / Gravity
    player.vy += player.gravity;
    player.y += player.vy;

    // Floor collision
    if (player.y > 0) { // 0 is ground level in our transformed coordinate system
        player.y = 0;
        player.vy = 0;
        player.isJumping = false;
    }

    // Apply player transforms (Bottom-left origin)
    player.el.style.left = `${player.x}px`;
    player.el.style.bottom = `calc(${player.groundY}px + ${-player.y}px)`; // -y because jump is negative vy

    // Obstacle Movement
    obstacle.x -= config.speed;
    if (obstacle.x < -obstacle.width) {
        obstacle.x = window.innerWidth + Math.random() * 500; // Randomize respawn slightly
        lastObstaclePassed = false;
    }

    obstacle.el.style.left = `${obstacle.x}px`;
    obstacle.el.style.bottom = `${player.groundY}px`; // same ground level

    // Score update
    if (obstacle.x < player.x && !lastObstaclePassed) {
        score++;
        ui.score.innerHTML = `Score: ${score}`;
        lastObstaclePassed = true;

        // Check Level Progression
        if (score >= config.target) {
            currentState = STATES.LEVEL_TRANSITION;
            ui.levelTitle.innerHTML = `Level ${currentLevelIdx + 1} Complete!`;
            ui.levelCompleteScreen.classList.remove('hidden');
            return; // Exit loop, wait for Next Level button
        }
    }

    // Collision Detection
    // The player's image has a lot of transparent space, so we shrink the hitbox significantly
    // and center it.
    const pRect = {
        left: player.x + player.width * 0.3,
        right: player.x + player.width * 0.7,
        top: window.innerHeight - player.groundY + player.y - player.height * 0.8,
        bottom: window.innerHeight - player.groundY + player.y - player.height * 0.1
    };

    // The obstacle also has transparency, so we shrink its hitbox
    const oRect = {
        left: obstacle.x + obstacle.width * 0.2,
        right: obstacle.x + obstacle.width * 0.8,
        top: window.innerHeight - player.groundY - obstacle.height * 0.8,
        bottom: window.innerHeight - player.groundY
    };

    if (pRect.left < oRect.right &&
        pRect.right > oRect.left &&
        pRect.top < oRect.bottom &&
        pRect.bottom > oRect.top) {
        triggerGameOver();
        return;
    }

    requestAnimationFrame(gameLoop);
}

// Button Listeners
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('restartBtn').addEventListener('click', startGame);
document.getElementById('nextLevelBtn').addEventListener('click', nextLevel);
document.getElementById('playAgainBtn').addEventListener('click', startGame);

// Init
calculateDimensions();
loadLevel(0);
