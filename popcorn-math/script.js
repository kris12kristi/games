/**
 * Popcorn Math Logic
 */

let gameArea, popcornBox, targetDisplay, boxFill;
let targetValue = 10;
let score = 0;
let progressCount = 0; // Tracks catches for the current target
let incorrectScore = 0;
let timerSeconds = 60;
let totalTimePlayed = 0;
let timerInterval = null;
let popcorns = [];
let gameActive = false;
let maxNumber = 10;
let lastSpawnTime = 0;
let spawnInterval = 1500; // Increased base ms between spawns
let timeLeft = 0; // Current game time remaining
let lives = 5;
const MAX_LIVES = 5;
let speedMultiplier = 1; // Default speed multiplier
let useAddition = true;
let useSubtraction = false;
let isFixedTarget = false;

let isPaused = false;
const errorPhrases = [
    "Упс!",
    "Будь обережним!",
    "Старайся!",
    "У тебе все вийде!"
];

const positivePhrases = [
    "Молодець!",
    "Так тримати!",
    "Вперед!",
    "Супер!",
    "Клас!"
];

const targetColors = [
    "#4A4A8C", // Original
    "#E81E63", // Pink
    "#2196F3", // Blue
    "#4CAF50", // Green
    "#FF9800", // Orange
    "#9C27B0"  // Purple
];
let currentColorIndex = 0;

// Movement
let boxX = 0;
let targetX = 0;
let keysPressed = {};

function init() {
    gameArea = document.getElementById('gameArea');
    popcornBox = document.getElementById('popcornBox');
    targetDisplay = document.getElementById('targetNumber');
    boxFill = document.getElementById('boxFill');

    // Shared setup
    document.getElementById('newGameBtn').addEventListener('click', startGame);
    document.getElementById('headerMobileNewGameBtn').addEventListener('click', startGame);
    document.getElementById('resultsNewGameBtn').addEventListener('click', startGame);
    document.getElementById('resultsSettingsBtn').addEventListener('click', () => SharedLogic.showModal('settingsModal'));
    document.getElementById('menuBtn').addEventListener('click', () => {
        isPaused = true;
        SharedLogic.showModal('settingsModal');
    });
    document.getElementById('cancelSettingsBtn').addEventListener('click', () => {
        isPaused = false;
        SharedLogic.hideModal('settingsModal');
    });
    document.getElementById('fullscreenBtn').addEventListener('click', () => SharedLogic.toggleFullscreen());

    document.getElementById('applySettingsBtn').addEventListener('click', () => {
        const rangeRadio = document.querySelector('input[name="range"]:checked');
        if (rangeRadio.value === 'custom') {
            maxNumber = parseInt(document.getElementById('customRangeInput').value) || 15;
            isFixedTarget = true;
        } else {
            maxNumber = parseInt(rangeRadio.value);
            isFixedTarget = false;
        }
        timerSeconds = parseInt(document.querySelector('input[name="timer"]:checked').value);
        speedMultiplier = parseFloat(document.querySelector('input[name="gameSpeed"]:checked').value);

        const enabledOps = Array.from(document.querySelectorAll('input[name="opType"]:checked')).map(cb => cb.value);
        if (enabledOps.length === 0) {
            alert("Оберіть хоча б один тип прикладів!");
            return;
        }
        useAddition = enabledOps.includes('add');
        useSubtraction = enabledOps.includes('sub');

        // Adjust spawn frequency based on speed to keep spacing consistent
        spawnInterval = 1500 / speedMultiplier;

        SharedLogic.hideModal('settingsModal');
        isPaused = false;
        startGame();
    });

    // Speed-Timer Sync: If Slow is chosen, set timer to 2 min
    document.querySelectorAll('input[name="gameSpeed"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === "0.4") {
                const timer2Min = document.querySelector('input[name="timer"][value="120"]');
                if (timer2Min) timer2Min.checked = true;
            }
        });
    });

    document.querySelectorAll('input[name="range"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.id === 'rangeCustomRadio') {
                document.getElementById('customRangeInput').focus();
            }
        });
    });

    // Custom Range: Select radio when input is focused or interacted with
    ['focus', 'click', 'input'].forEach(evt => {
        document.getElementById('customRangeInput').addEventListener(evt, () => {
            document.getElementById('rangeCustomRadio').checked = true;
        });
    });

    document.getElementById('startBtn').addEventListener('click', () => {
        const overlay = document.getElementById('startOverlay');
        overlay.style.opacity = '0';
        setTimeout(() => {
            overlay.style.display = 'none';
            startGame();
        }, 500);
    });

    // Input Handling
    window.addEventListener('mousemove', (e) => {
        if (!gameActive) return;
        updateBoxPosition(e.clientX);
    });

    window.addEventListener('touchmove', (e) => {
        if (!gameActive) return;
        updateBoxPosition(e.touches[0].clientX);
    }, { passive: false });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            keysPressed[e.key] = true;
        }
    });

    window.addEventListener('keyup', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            keysPressed[e.key] = false;
        }
    });

    // Initial position
    targetX = gameArea.clientWidth / 2;
    boxX = targetX;
    popcornBox.style.transform = `translate3d(${boxX - 60}px, 0, 0)`;

    requestAnimationFrame(gameLoop);
}

// Update UI on resize to switch between mobile/desktop lives view
window.addEventListener('resize', () => {
    if (lives !== undefined) updateLivesUI();
});

function updateBoxPosition(clientX) {
    const rect = gameArea.getBoundingClientRect();
    let x = clientX - rect.left;
    targetX = Math.max(60, Math.min(rect.width - 60, x));
}

function moveBoxRelatively(delta) {
    targetX = Math.max(60, Math.min(gameArea.clientWidth - 60, targetX + delta));
}

function startGame() {
    gameActive = true;
    score = 0;
    incorrectScore = 0;
    lives = MAX_LIVES;
    boxFill.style.height = '0%';
    keysPressed = {}; // Reset keys
    updateScoreUI();
    updateLivesUI();
    popcorns.forEach(p => p.element.remove());
    popcorns = [];
    newTarget();

    // Timer
    clearInterval(timerInterval);
    timeLeft = timerSeconds;
    totalTimePlayed = 0;
    document.getElementById('timerValue').textContent = SharedLogic.formatTime(timeLeft);
    timerInterval = setInterval(() => {
        if (!isPaused) {
            timeLeft--;
            totalTimePlayed++;
            document.getElementById('timerValue').textContent = SharedLogic.formatTime(timeLeft);
            if (timeLeft <= 0) endGame();
        }
    }, 1000);

    SharedLogic.hideModal('resultsModal');
}

function newTarget(isMilestone = false) {
    let nextTarget;

    if (isFixedTarget) {
        nextTarget = maxNumber; // Fixed target is always the custom number
    } else {
        // Lower the minimum target if maxNumber is small
        const minTt = Math.min(maxNumber, 5);
        do {
            nextTarget = SharedLogic.randomInt(minTt, maxNumber);
        } while (nextTarget === targetValue && maxNumber > minTt);
    }

    targetValue = nextTarget;
    targetDisplay.textContent = targetValue;

    // Change Color
    currentColorIndex = (currentColorIndex + 1) % targetColors.length;
    targetDisplay.style.color = targetColors[currentColorIndex];

    // Burst animation
    targetDisplay.classList.remove('burst');
    void targetDisplay.offsetWidth; // trigger reflow
    targetDisplay.classList.add('burst');

    if (isMilestone) {
        showPositiveFeedback();
        timeLeft += 60; // Add 1 minute bonus
        showTimerBonusEffects();
    }

    progressCount = 0;
    updateProgressUI();
    createParticles();
}

function updateLivesUI(shakeIndex = -1) {
    const container = document.getElementById('livesContainer');
    container.innerHTML = '';

    if (window.innerWidth <= 768) {
        // Mobile: One heart + number
        const heart = document.createElement('img');
        heart.src = 'assets/heart.png';
        heart.className = 'heart-icon';
        if (lives <= 0) heart.classList.add('lost');
        if (shakeIndex !== -1) heart.classList.add('shake');

        const count = document.createElement('span');
        count.className = 'lives-count';
        count.textContent = lives;

        container.appendChild(count);
        container.appendChild(heart);
    } else {
        // Desktop: All hearts
        for (let i = 0; i < MAX_LIVES; i++) {
            const heart = document.createElement('img');
            heart.src = 'assets/heart.png';
            heart.className = 'heart-icon';
            if (i >= lives) heart.classList.add('lost');
            if (i === shakeIndex) heart.classList.add('shake');
            container.appendChild(heart);
        }
    }
}

function showPositiveFeedback() {
    const phraseElem = document.createElement('div');
    phraseElem.className = 'motivational-phrase';
    phraseElem.textContent = positivePhrases[Math.floor(Math.random() * positivePhrases.length)];
    popcornBox.appendChild(phraseElem);

    setTimeout(() => phraseElem.remove(), 1600);
}

function showTimerBonusEffects() {
    const timerElem = document.getElementById('timerValue');
    const timerContainer = document.querySelector('.timer');

    // 1. Update text
    timerElem.textContent = SharedLogic.formatTime(timeLeft);

    // 2. Pulse effect on digits
    timerElem.classList.add('timer-bonus-effect');

    // 3. Create +1 min label outside
    const bonusLabel = document.createElement('div');
    bonusLabel.className = 'time-bonus-label';
    bonusLabel.textContent = '+1 хв';
    timerContainer.appendChild(bonusLabel);

    // Clean up
    setTimeout(() => {
        timerElem.classList.remove('timer-bonus-effect');
    }, 2000);

    setTimeout(() => {
        bonusLabel.remove();
    }, 2000);
}

function createParticles() {
    const rect = targetDisplay.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (let i = 0; i < 15; i++) {
        const p = document.createElement('div');
        p.className = 'particle';

        // Random direction
        const angle = Math.random() * Math.PI * 2;
        const dist = 50 + Math.random() * 100;
        const tx = Math.cos(angle) * dist;
        const ty = Math.sin(angle) * dist;

        p.style.setProperty('--tx', `${tx}px`);
        p.style.setProperty('--ty', `${ty}px`);
        p.style.left = centerX + 'px';
        p.style.top = centerY + 'px';
        p.style.position = 'fixed'; // Over everything
        p.style.animation = `particleFly ${0.5 + Math.random() * 0.5}s ease-out forwards`;

        document.body.appendChild(p);
        setTimeout(() => p.remove(), 1000);
    }
}

function updateProgressUI() {
    const marks = document.querySelectorAll('.scale-mark');
    marks.forEach((mark, index) => {
        if (index < progressCount) {
            mark.classList.add('active');
        } else {
            mark.classList.remove('active');
        }
    });
}

function spawnPopcorn() {
    const now = Date.now();
    if (now - lastSpawnTime < spawnInterval) return;
    lastSpawnTime = now;

    const isCorrect = Math.random() > 0.7;
    let expr, val;

    // Choose operation based on targetValue and enabled settings
    // Subtraction is possible if targetValue > 0 and useSubtraction is true
    let op = 'add';
    if (useAddition && useSubtraction) {
        op = Math.random() > 0.5 ? 'add' : 'sub';
    } else if (useSubtraction) {
        op = 'sub';
    }

    if (isCorrect) {
        val = targetValue;
        if (op === 'add') {
            const part = SharedLogic.randomInt(1, val - 1);
            expr = `${part} + ${val - part}`;
        } else {
            // Subtraction: try to keep the first term not too far above maxNumber
            const extra = SharedLogic.randomInt(1, Math.max(5, Math.floor(maxNumber / 2)));
            expr = `${val + extra} - ${extra}`;
        }
    } else {
        do {
            val = SharedLogic.randomInt(2, maxNumber + 5);
        } while (val === targetValue);

        if (op === 'add') {
            const part = SharedLogic.randomInt(1, val - 1);
            expr = `${part} + ${val - part}`;
        } else {
            const extra = SharedLogic.randomInt(1, Math.max(5, Math.floor(maxNumber / 2)));
            expr = `${val + extra} - ${extra}`;
        }
    }

    const element = document.createElement('div');
    element.className = 'popcorn-item';
    element.textContent = expr;

    // Widen range on mobile (10% to 90%), keep 30%-70% on desktop
    const margin = window.innerWidth <= 768 ? 0.1 : 0.3;
    const minX = gameArea.clientWidth * margin;
    const maxX = gameArea.clientWidth * (1 - margin);
    const x = SharedLogic.randomInt(minX, maxX - 80);

    element.style.left = x + 'px';
    element.style.transform = 'translate3d(0, -80px, 0)';
    gameArea.appendChild(element);

    popcorns.push({
        element,
        x,
        y: -80,
        val,
        speed: (1.2 + Math.random() * 0.2) * speedMultiplier // More uniform speed to prevent overtaking
    });
}

function gameLoop() {
    // Smooth movement logic (LERP)
    if (gameActive && !isPaused) {
        // Handle keyboard input in the loop for smoothness
        const kbSpeed = 10;
        if (keysPressed['ArrowLeft']) moveBoxRelatively(-kbSpeed);
        if (keysPressed['ArrowRight']) moveBoxRelatively(kbSpeed);

        const ease = 0.25;
        boxX += (targetX - boxX) * ease;
        popcornBox.style.transform = `translate3d(${boxX - 60}px, 0, 0)`;
    }

    if (gameActive && !isPaused) {
        if (Math.random() < 0.015) spawnPopcorn();

        // Cache box position once per frame to avoid layout thrashing
        const boxRect = popcornBox.getBoundingClientRect();

        for (let i = popcorns.length - 1; i >= 0; i--) {
            const p = popcorns[i];
            p.y += p.speed;
            p.element.style.transform = `translate3d(0, ${p.y}px, 0)`; // Also use transform for items

            // Collision Check
            const pRect = p.element.getBoundingClientRect();

            if (pRect.bottom >= boxRect.top + 20 &&
                pRect.left < boxRect.right &&
                pRect.right > boxRect.left &&
                pRect.top < boxRect.bottom) {

                handleCatch(p);
                popcorns.splice(i, 1);
            } else if (p.y > gameArea.clientHeight) {
                p.element.remove();
                popcorns.splice(i, 1);
            }
        }
    }
    requestAnimationFrame(gameLoop);
}

function handleCatch(p) {
    if (p.val === targetValue) {
        p.element.classList.add('caught-correct');
        setTimeout(() => p.element.remove(), 400);
        score++;
        progressCount++;
        boxFill.style.height = Math.min(80, (score * 5)) + '%';
        popcornBox.classList.remove('catch');
        void popcornBox.offsetWidth; // trigger reflow
        popcornBox.classList.add('catch');

        updateProgressUI();

        if (progressCount >= 5) {
            setTimeout(() => newTarget(true), 300); // Small delay to see the last mark fill
        }
    } else {
        p.element.remove();
        incorrectScore++;
        lives--;
        popcornBox.classList.remove('miss');
        void popcornBox.offsetWidth; // trigger reflow
        popcornBox.classList.add('miss');

        updateLivesUI(lives); // Shake the heart that was just lost
        showErrorFeedback();

        if (lives <= 0) {
            setTimeout(endGame, 500);
        }
    }
    updateScoreUI();
}

function showErrorFeedback() {
    if (isPaused) return;

    isPaused = true;
    const msgElem = document.getElementById('errorMessage');
    const randomPhrase = errorPhrases[Math.floor(Math.random() * errorPhrases.length)];
    msgElem.textContent = randomPhrase;
    msgElem.classList.add('show');

    setTimeout(() => {
        msgElem.classList.remove('show');
        isPaused = false;
    }, 1500);
}

function updateScoreUI() {
    document.getElementById('headerCorrect').textContent = `✓ ${score}`;
    document.getElementById('headerIncorrect').textContent = `✗ ${incorrectScore}`;
}

function endGame() {
    gameActive = false;
    clearInterval(timerInterval);
    document.getElementById('correctCount').textContent = score;
    document.getElementById('incorrectCount').textContent = incorrectScore;
    document.getElementById('finalTime').textContent = SharedLogic.formatTime(totalTimePlayed);
    SharedLogic.showModal('resultsModal');
}

window.addEventListener('load', init);
