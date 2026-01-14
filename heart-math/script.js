/**
 * Heart Math Logic
 */

let gameActive = false;
let score = 0;
let incorrectScore = 0;
let heartsCollected = 0;
let keysCollected = 0;
const maxHearts = 3;
const maxKeys = 6;

let timeLeft = 0;
let totalTimePlayed = 0;
let timerInterval = null;
let maxNumber = 10;
let timerSeconds = 60;
let isUnlimitedTime = true;

let currentTarget = 0;
let currentLeft = 0;
let currentRight = 0;

let factPool = [];

const positivePhrases = [];
const errorPhrases = ["Спробуй ще!", "Упс!", "Майже!", "Будь уважним!"];

function init() {
    // Buttons
    document.getElementById('newGameBtn').addEventListener('click', startGame);
    document.getElementById('headerMobileNewGameBtn').addEventListener('click', startGame);
    document.getElementById('resultsNewGameBtn').addEventListener('click', startGame);
    document.getElementById('resultsSettingsBtn').addEventListener('click', () => SharedLogic.showModal('settingsModal'));
    document.getElementById('menuBtn').addEventListener('click', () => SharedLogic.showModal('settingsModal'));
    document.getElementById('cancelSettingsBtn').addEventListener('click', () => SharedLogic.hideModal('settingsModal'));
    document.getElementById('fullscreenBtn').addEventListener('click', () => SharedLogic.toggleFullscreen());

    document.getElementById('closeFactBtn').addEventListener('click', continueFromFact);

    document.getElementById('startBtn').addEventListener('click', () => {
        document.getElementById('startOverlay').style.display = 'none';
        startGame();
    });

    document.getElementById('applySettingsBtn').addEventListener('click', applySettings);

    // Initial state
    newQuestion();
}

function applySettings() {
    const rangeRadio = document.querySelector('input[name="range"]:checked');
    if (rangeRadio.value === 'custom') {
        maxNumber = parseInt(document.getElementById('customRangeInput').value) || 15;
    } else {
        maxNumber = parseInt(rangeRadio.value);
    }

    const timerVal = document.querySelector('input[name="timer"]:checked').value;
    if (timerVal === 'unlimited') {
        isUnlimitedTime = true;
        timerSeconds = 0;
    } else {
        isUnlimitedTime = false;
        timerSeconds = parseInt(timerVal);
    }

    SharedLogic.hideModal('settingsModal');
    startGame();
}

function startGame() {
    gameActive = true;
    score = 0;
    incorrectScore = 0;
    heartsCollected = 0;
    keysCollected = 0;
    totalTimePlayed = 0;

    updateScoreUI();
    updateProgressionUI();
    resetChest();

    if (timerInterval) clearInterval(timerInterval);

    if (isUnlimitedTime) {
        document.getElementById('timer').style.display = 'none';
    } else {
        document.getElementById('timer').style.display = 'flex';
        timeLeft = timerSeconds;
        document.getElementById('timerValue').textContent = SharedLogic.formatTime(timeLeft);

        timerInterval = setInterval(() => {
            timeLeft--;
            totalTimePlayed++;
            document.getElementById('timerValue').textContent = SharedLogic.formatTime(timeLeft);
            if (timeLeft <= 0) endGame();
        }, 1000);
    }

    SharedLogic.hideModal('resultsModal');
    SharedLogic.hideModal('factModal');
    SharedLogic.hideModal('settingsModal');
    refillFactPool();
    newQuestion();
}

function refillFactPool() {
    factPool = [];
    for (let i = 1; i <= maxKeys; i++) {
        factPool.push(i);
    }
    SharedLogic.shuffleArray(factPool);
}

function newQuestion() {
    // Reset visual assembly and reward
    const assemblyArea = document.querySelector('.heart-assembly-area');
    const placeholder = document.getElementById('rightPlaceholder');
    const rightValueSpan = document.getElementById('rightValue');
    const finalHeart = document.getElementById('finalHeart');
    const equationDisplay = document.getElementById('equationDisplay');

    assemblyArea.classList.remove('reward-mode');
    placeholder.classList.remove('assembled');
    rightValueSpan.style.display = 'none';
    finalHeart.classList.remove('show');
    equationDisplay.classList.remove('show');

    currentTarget = SharedLogic.randomInt(2, maxNumber);
    currentLeft = SharedLogic.randomInt(0, currentTarget);
    currentRight = currentTarget - currentLeft;

    document.getElementById('targetValue').textContent = currentTarget;
    document.getElementById('leftValue').textContent = currentLeft;

    generateChoices();
}

function generateChoices() {
    const container = document.getElementById('choicesContainer');
    container.innerHTML = '';

    const choices = [currentRight];
    let attempts = 0;
    const maxPossibleChoices = maxNumber + 1;
    const targetCount = Math.min(4, maxPossibleChoices);

    while (choices.length < targetCount && attempts < 100) {
        attempts++;
        let foil = SharedLogic.randomInt(0, maxNumber);
        if (!choices.includes(foil)) {
            choices.push(foil);
        }
    }

    SharedLogic.shuffleArray(choices);

    choices.forEach(val => {
        const choice = document.createElement('div');
        choice.className = 'choice-heart';
        choice.dataset.value = val;
        choice.innerHTML = `
            <span class="choice-value">${val}</span>
            <img src="assets/rigth-part-hearth.png" alt="Right Heart" draggable="false">
        `;

        setupDraggable(choice);
        container.appendChild(choice);
    });
}

function setupDraggable(elem) {
    let startX, startY;
    let currentX = 0, currentY = 0;
    let targetX = 0, targetY = 0;
    let isDragging = false;
    let rafId = null;

    const placeholder = document.getElementById('rightPlaceholder');

    function updatePosition() {
        if (!isDragging) return;
        currentX = targetX;
        currentY = targetY;
        elem.style.transform = `translate(${currentX}px, ${currentY}px) scale(1.1)`;
        rafId = requestAnimationFrame(updatePosition);
    }

    elem.onpointerdown = (e) => {
        if (!gameActive) return;

        elem.setPointerCapture(e.pointerId);
        elem.classList.add('dragging');
        isDragging = true;

        startX = e.clientX;
        startY = e.clientY;
        targetX = 0;
        targetY = 0;

        rafId = requestAnimationFrame(updatePosition);

        elem.onpointermove = (e) => {
            targetX = e.clientX - startX;
            targetY = e.clientY - startY;

            const rect = placeholder.getBoundingClientRect();
            if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
                placeholder.classList.add('drag-over');
            } else {
                placeholder.classList.remove('drag-over');
            }
        };

        elem.onpointerup = (e) => {
            isDragging = false;
            cancelAnimationFrame(rafId);

            elem.onpointermove = null;
            elem.onpointerup = null;
            elem.classList.remove('dragging');
            elem.style.transform = '';

            placeholder.classList.remove('drag-over'); // Ensure drag-over is removed on drop

            checkDrop(elem, e.clientX, e.clientY);
        };
    };
}

function checkDrop(elem, x, y) {
    const placeholder = document.getElementById('rightPlaceholder');
    const rect = placeholder.getBoundingClientRect();

    if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
        handleChoice(parseInt(elem.dataset.value));
    }
}

function handleChoice(val) {
    if (val === currentRight) {
        score++;
        heartsCollected++;

        // Show assembly and reward
        const assemblyArea = document.querySelector('.heart-assembly-area');
        const placeholder = document.getElementById('rightPlaceholder');
        const rightValueSpan = document.getElementById('rightValue');
        const finalHeart = document.getElementById('finalHeart');

        placeholder.classList.add('assembled');
        rightValueSpan.textContent = val;
        rightValueSpan.style.display = 'block';

        showFeedback(true);
        updateProgressionUI();
        triggerHugAnimation();

        // Prevent interaction during delay
        gameActive = false;

        // Visual reward sequence
        setTimeout(() => {
            assemblyArea.classList.add('reward-mode');
            finalHeart.classList.add('show');
            const equationDisplay = document.getElementById('equationDisplay');
            equationDisplay.textContent = `${currentLeft} + ${currentRight}`;
            equationDisplay.classList.add('show');
        }, 300);

        // Tiered logic: 3 hearts -> Show Fact Popup -> Give Key
        if (heartsCollected >= maxHearts) {
            setTimeout(() => {
                if (factPool.length === 0) refillFactPool();
                const factIndex = factPool.pop();
                document.getElementById('factImage').src = `assets/fact${factIndex}.png`;
                SharedLogic.showModal('factModal');
            }, 1500);
        } else {
            setTimeout(() => {
                gameActive = true;
                newQuestion();
            }, 2300);
        }
    } else {
        incorrectScore++;
        showFeedback(false);
    }
    updateScoreUI();
}

function continueFromFact() {
    heartsCollected = 0;
    keysCollected++;
    updateProgressionUI();
    SharedLogic.hideModal('factModal');

    // Check if chest should open after getting the key
    if (keysCollected >= maxKeys) {
        setTimeout(openChest, 500);
    } else {
        setTimeout(() => {
            gameActive = true;
            newQuestion();
        }, 300);
    }
}

function triggerHugAnimation() {
    const charImg = document.getElementById('characterImg');
    if (!charImg) return;

    const originalSrc = charImg.src;
    charImg.src = 'assets/BrovkoAndMurchyk_Hugs.png';

    setTimeout(() => {
        charImg.src = originalSrc;
    }, 2000);
}

function showFeedback(isCorrect) {
    if (isCorrect) return; // Don't show feedback for correct answers

    const overlay = document.getElementById('errorMessage');
    overlay.textContent = errorPhrases[SharedLogic.randomInt(0, errorPhrases.length - 1)];
    overlay.style.backgroundColor = 'rgba(244, 67, 54, 0.9)';

    overlay.classList.add('show');
    setTimeout(() => overlay.classList.remove('show'), 1000);
}

function updateScoreUI() {
    document.getElementById('headerCorrect').textContent = `✓ ${score}`;
    document.getElementById('headerIncorrect').textContent = `✗ ${incorrectScore}`;
}

function updateProgressionUI() {
    // Update hearts
    const hearts = document.querySelectorAll('.progress-heart');
    hearts.forEach((heart, index) => {
        if (index < heartsCollected) {
            heart.classList.add('active');
        } else {
            heart.classList.remove('active');
        }
    });

    // Update keys
    const keys = document.querySelectorAll('.progress-key');
    keys.forEach((key, index) => {
        if (index < keysCollected) {
            key.classList.add('active');
        } else {
            key.classList.remove('active');
        }
    });
}

function openChest() {
    const chestClosed = document.getElementById('chestClosed');
    const chestOpened = document.getElementById('chestOpened');
    const chestContainer = document.getElementById('chestContainer');
    const keyImage = document.getElementById('keyImage');

    chestClosed.style.display = 'none';
    chestOpened.style.display = 'block';
    keyImage.style.display = 'block';

    // Trigger animation
    setTimeout(() => {
        chestContainer.classList.add('key-reveal');
    }, 50);

    // After a delay, show game end
    setTimeout(endGame, 3000);
}

function resetChest() {
    const chestClosed = document.getElementById('chestClosed');
    const chestOpened = document.getElementById('chestOpened');
    const chestContainer = document.getElementById('chestContainer');
    const keyImage = document.getElementById('keyImage');

    chestClosed.style.display = 'block';
    chestOpened.style.display = 'none';
    keyImage.style.display = 'none';
    chestContainer.classList.remove('key-reveal');
}

function endGame() {
    gameActive = false;
    if (timerInterval) clearInterval(timerInterval);

    SharedLogic.showModal('resultsModal');
}

document.addEventListener('DOMContentLoaded', init);
