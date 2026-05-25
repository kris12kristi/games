/**
 * Geometric Snake - Core Game Engine
 */

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('headerCorrect');
const highScoreElement = document.getElementById('headerHighScore');
const startOverlay = document.getElementById('startOverlay');
const gameOverOverlay = document.getElementById('gameOverOverlay');
const finalScoreDisplay = document.getElementById('finalScoreDisplay');
const motivationalOverlay = document.getElementById('motivationalOverlay');
const motivationalPhrase = document.getElementById('motivationalPhrase');
const continueBtn = document.getElementById('continueBtn');

// Game Constants
// Game Configuration per Level
const LEVELS = {
    easy: { gridSize: 40, initialSpeed: 200, speedIncrement: 5 },
    medium: { gridSize: 30, initialSpeed: 160, speedIncrement: 2 },
    hard: { gridSize: 20, initialSpeed: 120, speedIncrement: 1 }
};

// Default constants (will be overridden by level selection)
let GRID_SIZE = LEVELS.easy.gridSize;
let INITIAL_SPEED = LEVELS.easy.initialSpeed;
let SPEED_INCREMENT = LEVELS.easy.speedIncrement;
const MIN_SPEED = 60;

// Game State
let snake = [];
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let score = 0;
let highScore = localStorage.getItem('geometricSnake-highScore') || 0;
let gameLoop = null;
let speed = INITIAL_SPEED;
let isPaused = false;
let lives = 6;
let targetShape = null;
let foods = []; // Array of food objects

// Geometric Shapes
const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'star'];
const COLORS = ['#aa3705ff', '#036912ff', '#0a0282ff', '#8d0456ff', '#e6e308ff'];
const ERROR_PHRASES = [
    'Ой! Не та фігура!',
    'Будь уважнішим!',
    'Спробуй ще раз!',
    'Ой-ой, помилка!',
    'Це була не та фігура.'
];
const MOTIVATIONAL_PHRASES = [
    'Ти зможеш!',
    'Спробуй ще раз!',
    'Майже вийшло!',
    'Все вийде!',
    'Не здавайся!',
    'Ти молодець, продовжуй!',
    'Гарна спроба!'
];

function init() {
    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    highScoreElement.textContent = `🏆 ${highScore}`;

    // Event Listeners
    document.getElementById('startBtn').addEventListener('click', startGame);
    document.getElementById('newGameBtn').addEventListener('click', startGame);
    document.getElementById('headerMobileNewGameBtn').addEventListener('click', startGame);
    document.getElementById('restartBtn').addEventListener('click', startGame);
    document.getElementById('menuBtn').addEventListener('click', () => SharedLogic.showModal('settingsModal'));
    document.getElementById('applySettingsBtn').addEventListener('click', applySettings);
    document.getElementById('cancelSettingsBtn').addEventListener('click', () => SharedLogic.hideModal('settingsModal'));
    document.getElementById('fullscreenBtn').addEventListener('click', SharedLogic.toggleFullscreen);
    continueBtn.addEventListener('click', resumeGame);

    // Keyboard Controls
    window.addEventListener('keydown', handleKeyDown);

    // Mobile Controls
    document.getElementById('btnUp').addEventListener('click', () => setDirection(0, -1));
    document.getElementById('btnDown').addEventListener('click', () => setDirection(0, 1));
    document.getElementById('btnLeft').addEventListener('click', () => setDirection(-1, 0));
    document.getElementById('btnRight').addEventListener('click', () => setDirection(1, 0));
}

function updateCanvasSize() {
    const container = canvas.parentElement;
    const padding = 60; // Increased padding for cleaner look
    const maxHeight = window.innerHeight * 0.6;
    const size = Math.min(container.clientWidth - padding, 600, maxHeight);

    // Ensure size is a multiple of GRID_SIZE
    const cols = Math.floor(size / GRID_SIZE);
    canvas.width = cols * GRID_SIZE;
    canvas.height = canvas.width;
}

function applySettings() {
    const difficulty = document.querySelector('input[name="difficulty"]:checked').value;
    const config = LEVELS[difficulty];

    GRID_SIZE = config.gridSize;
    INITIAL_SPEED = config.initialSpeed;
    SPEED_INCREMENT = config.speedIncrement;

    SharedLogic.hideModal('settingsModal');
    updateCanvasSize();
    startGame();
}

function startGame() {
    snake = [
        { x: 5 * GRID_SIZE, y: 10 * GRID_SIZE },
        { x: 4 * GRID_SIZE, y: 10 * GRID_SIZE },
        { x: 3 * GRID_SIZE, y: 10 * GRID_SIZE }
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    lives = 6;
    speed = INITIAL_SPEED;

    updateScoreUI();
    updateLivesUI();
    spawnFoods();

    startOverlay.classList.remove('show');
    gameOverOverlay.classList.remove('show');

    if (gameLoop) clearTimeout(gameLoop);
    runGameLoop();
}

function updateLivesUI() {
    const container = document.getElementById('livesContainer');
    container.innerHTML = '';
    for (let i = 0; i < 6; i++) { // Max 6 hearts display
        const heart = document.createElement('img');
        heart.src = '../shared/assets/heart.png';
        heart.className = 'heart-icon' + (i >= lives ? ' lost' : '');
        container.appendChild(heart);
    }
}

function runGameLoop() {
    if (isPaused) return;

    gameLoop = setTimeout(() => {
        update();
        draw();
        runGameLoop();
    }, speed);
}

function update() {
    direction = nextDirection;

    const head = {
        x: snake[0].x + direction.x * GRID_SIZE,
        y: snake[0].y + direction.y * GRID_SIZE
    };

    // Wall Wrapping Logic
    if (head.x < 0) head.x = canvas.width - GRID_SIZE;
    if (head.x >= canvas.width) head.x = 0;
    if (head.y < 0) head.y = canvas.height - GRID_SIZE;
    if (head.y >= canvas.height) head.y = 0;

    // Self Collision
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        lives--;
        updateLivesUI();
        if ('vibrate' in navigator) navigator.vibrate([100, 50, 100]);
        if (lives <= 0) return endGame();

        resetSnakePosition();
        showMotivationalPause();
        return;
    }

    snake.unshift(head);

    // Multiple Food Collision
    const foodIndex = foods.findIndex(f => f.x === head.x && f.y === head.y);
    if (foodIndex !== -1) {
        const eaten = foods[foodIndex];
        if (eaten.shape === targetShape.shape && eaten.color === targetShape.color) {
            // Correct Shape!
            score += 10;
            speed = Math.max(MIN_SPEED, INITIAL_SPEED - Math.floor(score / 50) * SPEED_INCREMENT);
            updateScoreUI();
            spawnFoods();
            if ('vibrate' in navigator) navigator.vibrate(20);
            // Snake grows, so we don't pop
        } else {
            // Wrong Shape!
            lives--;
            updateLivesUI();

            // Show error phrase
            const instructionDiv = document.querySelector('.game-instructions');
            if (instructionDiv) {
                const originalText = instructionDiv.textContent;
                const errorPhrase = ERROR_PHRASES[SharedLogic.randomInt(0, ERROR_PHRASES.length - 1)];

                instructionDiv.textContent = errorPhrase;
                instructionDiv.style.color = '#FF4D6D';

                setTimeout(() => {
                    instructionDiv.textContent = originalText;
                    instructionDiv.style.color = '#4A4A8C';
                }, 2000);
            }

            if (lives <= 0) return endGame();

            foods.splice(foodIndex, 1); // Remove the wrong one
            snake.pop(); // Don't grow on wrong shape
            if ('vibrate' in navigator) navigator.vibrate([100, 50, 100]);

            showMotivationalPause();
            return;
        }
    } else {
        snake.pop();
    }
}

function resetSnakePosition() {
    // Reset to center or starting pos
    snake = [
        { x: 5 * GRID_SIZE, y: 10 * GRID_SIZE },
        { x: 4 * GRID_SIZE, y: 10 * GRID_SIZE },
        { x: 3 * GRID_SIZE, y: 10 * GRID_SIZE }
    ];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Grid (Subtle)
    ctx.strokeStyle = 'rgba(74, 74, 140, 0.1)'; // Darker, themed grid lines
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }

    // Draw Foods
    foods.forEach(f => {
        drawShape(f.x + GRID_SIZE / 2, f.y + GRID_SIZE / 2, GRID_SIZE / 2 - 2, f.shape, f.color);
    });

    // Draw Snake
    snake.forEach((segment, index) => {
        const isHead = index === 0;
        const color = isHead ? '#4A4A8C' : '#6B6BAE'; // Themed dark blue
        const alpha = isHead ? 1 : 1 - (index / snake.length) * 0.7;

        ctx.fillStyle = color;
        ctx.globalAlpha = alpha;

        // Subtle shadow
        ctx.shadowBlur = isHead ? 10 : 4;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';

        const borderRadius = isHead ? 10 : 6;
        const padding = isHead ? 4 : 3;
        const size = GRID_SIZE - padding * 2;

        // Draw segment as rounded rectangle
        drawRoundedRect(
            segment.x + padding,
            segment.y + padding,
            size,
            size,
            borderRadius
        );

        if (isHead) {
            // Eyes
            ctx.fillStyle = '#FFFFFF';
            ctx.globalAlpha = 1;
            ctx.shadowBlur = 0;
            const eyeSize = 8;
            const pupilSize = 3;

            let eyeX1, eyeY1, eyeX2, eyeY2;

            if (direction.x !== 0) {
                eyeX1 = eyeX2 = segment.x + (direction.x > 0 ? 18 : 4);
                eyeY1 = segment.y + 5;
                eyeY2 = segment.y + 17;
            } else {
                eyeY1 = eyeY2 = segment.y + (direction.y > 0 ? 18 : 4);
                eyeX1 = segment.x + 5;
                eyeX2 = segment.x + 17;
            }

            // Draw Whites
            ctx.beginPath();
            ctx.arc(eyeX1 + eyeSize / 2, eyeY1 + eyeSize / 2, eyeSize / 2, 0, Math.PI * 2);
            ctx.arc(eyeX2 + eyeSize / 2, eyeY2 + eyeSize / 2, eyeSize / 2, 0, Math.PI * 2);
            ctx.fill();

            // Draw Pupils
            ctx.fillStyle = '#1a1a3a';
            ctx.beginPath();
            ctx.arc(eyeX1 + eyeSize / 2 + direction.x * 1, eyeY1 + eyeSize / 2 + direction.y * 1, pupilSize / 2, 0, Math.PI * 2);
            ctx.arc(eyeX2 + eyeSize / 2 + direction.x * 1, eyeY2 + eyeSize / 2 + direction.y * 1, pupilSize / 2, 0, Math.PI * 2);
            ctx.fill();
        }
    });

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
}

// Helper for rounded rectangles
function drawRoundedRect(x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
    ctx.fill();
}

function drawShape(x, y, radius, type, color) {
    ctx.fillStyle = color;
    // ctx.shadowBlur = 10;
    // ctx.shadowColor = color;
    ctx.beginPath();

    switch (type) {
        case 'circle':
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            break;
        case 'square':
            ctx.rect(x - radius, y - radius, radius * 2, radius * 2);
            break;
        case 'triangle':
            ctx.moveTo(x, y - radius);
            ctx.lineTo(x + radius, y + radius);
            ctx.lineTo(x - radius, y + radius);
            break;
        case 'diamond':
            ctx.moveTo(x, y - radius);
            ctx.lineTo(x + radius, y);
            ctx.lineTo(x, y + radius);
            ctx.lineTo(x - radius, y);
            break;
        case 'star':
            for (let i = 0; i < 5; i++) {
                ctx.lineTo(Math.cos((18 + i * 72) / 180 * Math.PI) * radius + x,
                    -Math.sin((18 + i * 72) / 180 * Math.PI) * radius + y);
                ctx.lineTo(Math.cos((54 + i * 72) / 180 * Math.PI) * (radius / 2) + x,
                    -Math.sin((54 + i * 72) / 180 * Math.PI) * (radius / 2) + y);
            }
            break;
    }

    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
}

function spawnFoods() {
    const maxX = (canvas.width / GRID_SIZE) - 1;
    const maxY = (canvas.height / GRID_SIZE) - 1;

    foods = [];
    const count = 2; // Generate 2 shapes

    for (let i = 0; i < count; i++) {
        let foodPos;
        do {
            foodPos = {
                x: SharedLogic.randomInt(0, maxX) * GRID_SIZE,
                y: SharedLogic.randomInt(0, maxY) * GRID_SIZE
            };
        } while (
            snake.some(segment => segment.x === foodPos.x && segment.y === foodPos.y) ||
            foods.some(f => f.x === foodPos.x && f.y === foodPos.y)
        );

        foods.push({
            ...foodPos,
            shape: SHAPES[SharedLogic.randomInt(0, SHAPES.length - 1)],
            color: COLORS[SharedLogic.randomInt(0, COLORS.length - 1)]
        });
    }

    // Select target from the spawned foods
    targetShape = foods[SharedLogic.randomInt(0, foods.length - 1)];
    updateTargetIndicator();
}

function updateTargetIndicator() {
    const tCanvas = document.getElementById('targetCanvas');
    const tCtx = tCanvas.getContext('2d');
    tCtx.clearRect(0, 0, tCanvas.width, tCanvas.height);

    // Draw the target shape in the bubble
    // Temporary use of global drawShape if accessible, or replicate
    const x = tCanvas.width / 2;
    const y = tCanvas.height / 2;
    const radius = 40; // Increased radius for bigger display

    tCtx.fillStyle = targetShape.color;
    // Replicate drawShape logic for target indicator
    tCtx.beginPath();
    switch (targetShape.shape) {
        case 'circle': tCtx.arc(x, y, radius, 0, Math.PI * 2); break;
        case 'square': tCtx.rect(x - radius, y - radius, radius * 2, radius * 2); break;
        case 'triangle':
            tCtx.moveTo(x, y - radius);
            tCtx.lineTo(x + radius, y + radius);
            tCtx.lineTo(x - radius, y + radius);
            break;
        case 'diamond':
            tCtx.moveTo(x, y - radius);
            tCtx.lineTo(x + radius, y);
            tCtx.lineTo(x, y + radius);
            tCtx.lineTo(x - radius, y);
            break;
        case 'star':
            for (let i = 0; i < 5; i++) {
                tCtx.lineTo(Math.cos((18 + i * 72) / 180 * Math.PI) * radius + x,
                    -Math.sin((18 + i * 72) / 180 * Math.PI) * radius + y);
                tCtx.lineTo(Math.cos((54 + i * 72) / 180 * Math.PI) * (radius / 2) + x,
                    -Math.sin((54 + i * 72) / 180 * Math.PI) * (radius / 2) + y);
            }
            break;
    }
    tCtx.closePath();
    tCtx.fill();
}

function handleKeyDown(e) {
    switch (e.key) {
        case 'ArrowUp': setDirection(0, -1); break;
        case 'ArrowDown': setDirection(0, 1); break;
        case 'ArrowLeft': setDirection(-1, 0); break;
        case 'ArrowRight': setDirection(1, 0); break;
    }
}

// Swipe Controls
let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
}, { passive: true });

canvas.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;

    const dx = touchEndX - touchStartX;
    const dy = touchEndY - touchStartY;

    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (Math.max(absDx, absDy) > 30) { // Threshold
        if (absDx > absDy) {
            setDirection(dx > 0 ? 1 : -1, 0);
        } else {
            setDirection(0, dy > 0 ? 1 : -1);
        }
    }
}, { passive: true });

function setDirection(x, y) {
    // Prevent 180 degree turns
    if (x === -direction.x || y === -direction.y) return;
    nextDirection = { x, y };
}

function updateScoreUI() {
    scoreElement.textContent = `✓ ${score}`;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('geometricSnake-highScore', highScore);
        highScoreElement.textContent = `🏆 ${highScore}`;
    }
}

function endGame() {
    if (gameLoop) clearTimeout(gameLoop);
    finalScoreDisplay.textContent = `Ваш рахунок: ${score}`;
    gameOverOverlay.classList.add('show');
    motivationalOverlay.classList.remove('show'); // Hide motivational if active
}

function showMotivationalPause() {
    if (gameLoop) clearTimeout(gameLoop);
    isPaused = true;
    const phrase = MOTIVATIONAL_PHRASES[SharedLogic.randomInt(0, MOTIVATIONAL_PHRASES.length - 1)];
    motivationalPhrase.textContent = phrase;
    motivationalOverlay.classList.add('show');

    // Automatically resume after 2 seconds
    setTimeout(resumeGame, 2000);
}

function resumeGame() {
    isPaused = false;
    motivationalOverlay.classList.remove('show');
    runGameLoop();
}

document.addEventListener('DOMContentLoaded', init);
