/**
 * Tooth Game Logic - Refined
 */

const VOWELS = ['А', 'Е', 'Є', 'И', 'І', 'Ї', 'О', 'У', 'Ю', 'Я'];

document.addEventListener('DOMContentLoaded', () => {
    // Game State
    const state = {
        categories: {
            insects: ['БДЖОЛА', 'ОСА', 'МУХА', 'КОМАР', 'МЕТЕЛИК', 'ЖУК', 'ХРУЩ', 'МУРАХА', 'БАБКА', 'ЦВІРКУН'],
            birds: ['ОРЕЛ', 'СОВА', 'ГУСКА', 'КАЧКА', 'КУРКА', 'ПІВЕНЬ', 'ЛЕЛЕКА', 'ШПАК', 'СИНИЦЯ', 'ДЯТЕЛ'],
            animals: ['ВОВК', 'ЛИСИЦЯ', 'ВЕДМІДЬ', 'ЗАЄЦЬ', 'ОЛЕНЬ', 'ЇЖАК', 'КАБАН', 'БІЛКА', 'РИСЬ', 'ЛОСЬ'],
            care: ['ЩІТКА', 'ПАСТА', 'ЛІКАР', 'ЯБЛУКО', 'ВОДА', 'ЗУБИК', 'ЧИСТО', 'УСМІШКА', 'ЗДОРОВ\'Я', 'ПОЛОСКАТИ'],
            sea: ['АКУЛА', 'ДЕЛЬФІН', 'КИТ', 'ВОСЬМИНІГ', 'МЕДУЗА', 'КАМБАЛА', 'КРАБ', 'МОРСЬКИЙ КОНИК', 'СКАТ', 'КАЛЬМАР', 'ТУНЕЦЬ', 'ТЮЛЕНЬ']
        },
        currentCategory: 'insects',
        words: [],
        currentWord: '',
        wordDisplay: [],
        gaps: [],
        score: { correct: 0, incorrect: 0, wordsCompleted: 0 },
        timer: 0,
        timerInterval: null,
        isGameActive: false,
        difficulty: 'easy', // 'easy' or 'hard'
        playerName: ''
    };

    // DOM Elements
    const elements = {
        wordContainer: document.getElementById('wordContainer'),
        choiceContainer: document.getElementById('choiceContainer'),
        headerCorrect: document.getElementById('headerCorrect'),
        headerIncorrect: document.getElementById('headerIncorrect'),
        timerValue: document.getElementById('timerValue'),
        startOverlay: document.getElementById('startOverlay'),
        startBtn: document.getElementById('startBtn'),
        resultsModal: document.getElementById('resultsModal'),
        resultsNewGameBtn: document.getElementById('resultsNewGameBtn'),
        finalWords: document.getElementById('finalWords'),
        finalTime: document.getElementById('finalTime'),
        errorMessage: document.getElementById('errorMessage'),
        newGameBtn: document.getElementById('newGameBtn'),
        fullscreenBtn: document.getElementById('fullscreenBtn'),
        settingsBtn: document.getElementById('menuBtn'),
        settingsModal: document.getElementById('settingsModal'),
        applySettingsBtn: document.getElementById('applySettingsBtn'),
        cancelSettingsBtn: document.getElementById('cancelSettingsBtn'),
        wordTextDisplay: document.getElementById('wordTextDisplay'),
        gameArea: document.getElementById('gameArea'),
        catImg: document.getElementById('catImg'),
        dogImg: document.getElementById('dogImg'),
        playerNameInput: document.getElementById('playerNameInput'),
        certModal: document.getElementById('certModal'),
        certCanvas: document.getElementById('certCanvas'),
        resultsCertBtn: document.getElementById('resultsCertBtn'),
        downloadCertBtn: document.getElementById('downloadCertBtn'),
        closeCertBtn: document.getElementById('closeCertBtn')
    };

    // Initialize Game
    function init() {
        elements.startBtn.addEventListener('click', startGame);
        elements.resultsNewGameBtn.addEventListener('click', startGame);
        elements.newGameBtn.addEventListener('click', () => location.reload());

        // Mobile new game button
        const mobileNewGameBtn = document.getElementById('headerMobileNewGameBtn');
        if (mobileNewGameBtn) {
            mobileNewGameBtn.addEventListener('click', () => location.reload());
        }

        elements.fullscreenBtn.addEventListener('click', () => SharedLogic.toggleFullscreen());

        // Settings listeners
        elements.settingsBtn.addEventListener('click', () => elements.settingsModal.classList.add('show'));
        elements.cancelSettingsBtn.addEventListener('click', () => elements.settingsModal.classList.remove('show'));
        elements.applySettingsBtn.addEventListener('click', applySettings);

        // Results settings button
        const resultsSettingsBtn = document.getElementById('resultsSettingsBtn');
        if (resultsSettingsBtn) {
            resultsSettingsBtn.addEventListener('click', () => {
                elements.resultsModal.classList.remove('show');
                elements.settingsModal.classList.add('show');
            });
        }

        // Certificate listeners
        elements.resultsCertBtn.addEventListener('click', () => showCertificate());
        elements.closeCertBtn.addEventListener('click', () => elements.certModal.classList.remove('show'));
        elements.downloadCertBtn.addEventListener('click', downloadCertificate);
    }

    function applySettings() {
        const selectedDifficulty = document.querySelector('input[name="difficulty"]:checked').value;
        state.difficulty = selectedDifficulty;

        // Sync start overlay difficulty radio
        const startDiffRadio = document.querySelector(`input[name="wordDifficulty"][value="${selectedDifficulty}"]`);
        if (startDiffRadio) startDiffRadio.checked = true;

        const selectedCategory = document.querySelector('input[name="difficultyCategory"]:checked').value;
        state.currentCategory = selectedCategory;

        // Sync start overlay radio buttons
        const startRadio = document.querySelector(`input[name="wordCategory"][value="${selectedCategory}"]`);
        if (startRadio) startRadio.checked = true;

        elements.settingsModal.classList.remove('show');
        startGame(); // Restart with new settings
    }

    function startGame() {
        state.playerName = elements.playerNameInput.value.trim() || 'Гравець';
        const selectedCategory = document.querySelector('input[name="wordCategory"]:checked').value;
        state.currentCategory = selectedCategory;
        state.words = [...state.categories[selectedCategory]];
        SharedLogic.shuffleArray(state.words);

        const selectedDifficulty = document.querySelector('input[name="wordDifficulty"]:checked').value;
        state.difficulty = selectedDifficulty;

        // Sync settings modal difficulty radio
        const settingsRadio = document.querySelector(`input[name="difficulty"][value="${selectedDifficulty}"]`);
        if (settingsRadio) settingsRadio.checked = true;

        elements.startOverlay.style.display = 'none';
        elements.resultsModal.classList.remove('show');
        state.isGameActive = true;
        updateThematicMascots();
        state.score.correct = 0;
        state.score.incorrect = 0;
        state.score.wordsCompleted = 0;
        state.timer = 0;
        updateScore();
        startTimer();
        loadNextWord();
    }

    function startTimer() {
        if (state.timerInterval) clearInterval(state.timerInterval);
        state.timerInterval = setInterval(() => {
            state.timer++;
            elements.timerValue.textContent = SharedLogic.formatTime(state.timer);
        }, 1000);
    }

    function loadNextWord() {
        if (state.words.length === 0) {
            // Refill if empty, though endGame usually triggers first
            state.words = [...state.categories[state.currentCategory]];
            SharedLogic.shuffleArray(state.words);
        }

        const word = state.words.pop();
        state.currentWord = word;

        const gapIndices = [];
        if (state.difficulty === 'easy') {
            // Simple: only vowels
            const vowelIndices = [];
            word.split('').forEach((char, idx) => {
                if (VOWELS.includes(char) && char !== ' ') vowelIndices.push(idx);
            });

            // If no vowels (unlikely but safe), fall back to any letters
            const pool = vowelIndices.length > 0 ? vowelIndices : Array.from({ length: word.length }, (_, i) => i);
            const count = Math.min(2, pool.length);

            while (gapIndices.length < count) {
                const randomPoolIdx = Math.floor(Math.random() * pool.length);
                const actualIdx = pool[randomPoolIdx];
                if (!gapIndices.includes(actualIdx)) gapIndices.push(actualIdx);
            }
        } else {
            // Hard: any letters
            const letterIndices = [];
            word.split('').forEach((char, idx) => {
                if (char !== ' ') letterIndices.push(idx);
            });

            const gapCount = Math.min(3, Math.floor(letterIndices.length / 2) + 1);
            while (gapIndices.length < gapCount) {
                const randomIdx = Math.floor(Math.random() * letterIndices.length);
                const actualIdx = letterIndices[randomIdx];
                if (!gapIndices.includes(actualIdx)) gapIndices.push(actualIdx);
            }
        }

        state.wordDisplay = word.split('').map((char, index) => ({
            char,
            revealed: !gapIndices.includes(index),
            isGap: gapIndices.includes(index)
        }));

        state.gaps = gapIndices.map(idx => ({ char: word[idx], originalIndex: idx }));
        SharedLogic.shuffleArray(state.gaps);

        renderGame();
        elements.wordTextDisplay.classList.remove('show');
    }

    function updateWordTextDisplay() {
        const text = state.wordDisplay.map(item => item.char).join(' ');
        elements.wordTextDisplay.textContent = text;
        elements.wordTextDisplay.classList.add('show');
    }

    function updateThematicMascots() {
        // Remove all theme classes first
        elements.gameArea.classList.remove('theme-birds', 'theme-water-animals', 'theme-wild-animals', 'theme-general', 'birds-theme');

        let theme = 'general';
        if (state.currentCategory === 'birds') theme = 'birds';
        else if (state.currentCategory === 'sea') theme = 'water-animals';
        else if (state.currentCategory === 'animals') theme = 'wild-animals';
        else if (state.currentCategory === 'care') theme = 'care';

        // Apply new theme class
        elements.gameArea.classList.add(`theme-${theme}`);

        // Update mascot images
        if (theme === 'birds') {
            elements.catImg.src = 'assets/birds/cat_birds.png';
            elements.dogImg.src = 'assets/birds/dog_birds.png';
        } else if (theme === 'water-animals') {
            elements.catImg.src = 'assets/water-animals/cat.png';
            elements.dogImg.src = 'assets/water-animals/dog.png';
        } else if (theme === 'wild-animals') {
            elements.catImg.src = 'assets/wild-animals/cat_animals.png';
            elements.dogImg.src = 'assets/wild-animals/dog_animals.png';
        } else if (theme === 'care') {
            elements.catImg.src = 'assets/tooth/cat.png';
            elements.dogImg.src = 'assets/tooth/dog.png';
        } else {
            elements.catImg.src = 'assets/cat-general.png';
            elements.dogImg.src = 'assets/dog-general.png';
        }
    }

    function renderGame() {
        // Render choice letters (Middle)
        elements.choiceContainer.innerHTML = '';
        state.gaps.forEach((gapInfo, i) => {
            const tooth = document.createElement('div');
            tooth.className = 'tooth-item animate-pop';
            tooth.draggable = true;
            tooth.innerHTML = `<span class="letter">${gapInfo.char}</span>`;

            // Interaction: Click
            tooth.addEventListener('click', () => handleChoice(gapInfo.char, tooth));

            // Interaction: Drag (Desktop)
            tooth.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', JSON.stringify({ char: gapInfo.char, sourceId: i }));
                e.dataTransfer.effectAllowed = 'move';
                tooth.classList.add('dragging');
                tooth.dataset.draggedElement = 'true';
            });
            tooth.addEventListener('dragend', (e) => {
                tooth.classList.remove('dragging');
            });

            // Interaction: Touch (Mobile)
            let isDragging = false;
            let startX, startY;
            let startTime;

            tooth.addEventListener('touchstart', (e) => {
                if (!state.isGameActive) return;
                const touch = e.touches[0];
                startX = touch.clientX;
                startY = touch.clientY;
                startTime = Date.now();
                isDragging = false;
            }, { passive: true });

            tooth.addEventListener('touchmove', (e) => {
                if (!state.isGameActive) return;
                const touch = e.touches[0];
                const dx = touch.clientX - startX;
                const dy = touch.clientY - startY;

                // Threshold to start dragging
                if (!isDragging && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
                    isDragging = true;
                    tooth.classList.add('dragging');
                    tooth.style.position = 'fixed';
                    tooth.style.zIndex = '10000';
                    tooth.style.pointerEvents = 'none';
                }

                if (isDragging) {
                    e.preventDefault();
                    // Positioning: clientX/Y are viewport relative, fixed is viewport relative.
                    // We want to center the tooth under the finger.
                    tooth.style.left = (touch.clientX - 50) + 'px';
                    tooth.style.top = (touch.clientY - 60) + 'px';
                }
            }, { passive: false });

            tooth.addEventListener('touchend', (e) => {
                if (!state.isGameActive) return;

                if (!isDragging) {
                    // It was a tap
                    const duration = Date.now() - startTime;
                    if (duration < 300) {
                        handleChoice(gapInfo.char, tooth);
                    }
                    return;
                }

                isDragging = false;
                tooth.classList.remove('dragging');
                tooth.style.pointerEvents = '';

                const touch = e.changedTouches[0];

                // Hide temporarily to find target
                tooth.style.visibility = 'hidden';
                let dropTarget = document.elementFromPoint(touch.clientX, touch.clientY);
                tooth.style.visibility = '';

                if (dropTarget) {
                    const targetSlot = dropTarget.closest('.tooth-item.empty');
                    if (targetSlot) {
                        const targetIndex = parseInt(targetSlot.dataset.index);
                        handleDrop(gapInfo.char, targetIndex);
                    }
                }

                // Reset styles
                tooth.style.position = '';
                tooth.style.zIndex = '';
                tooth.style.left = '';
                tooth.style.top = '';
            });

            elements.choiceContainer.appendChild(tooth);
        });

        // Render target word (Bottom)
        elements.wordContainer.innerHTML = '';
        state.wordDisplay.forEach((item, index) => {
            if (item.char === ' ') {
                const spacer = document.createElement('div');
                spacer.className = 'word-spacer';
                spacer.style.width = '30px';
                elements.wordContainer.appendChild(spacer);
                return;
            }

            const tooth = document.createElement('div');
            tooth.className = 'tooth-item animate-pop';
            if (item.isGap && !item.revealed) {
                tooth.classList.add('empty');
                tooth.dataset.expected = item.char;
                tooth.dataset.index = index;

                // Drag & Drop listeners
                tooth.addEventListener('dragover', (e) => e.preventDefault());
                tooth.addEventListener('drop', (e) => {
                    e.preventDefault();
                    const data = JSON.parse(e.dataTransfer.getData('text/plain'));
                    handleDrop(data.char, index);
                });
            } else {
                tooth.innerHTML = `<span class="letter">${item.char}</span>`;
            }
            elements.wordContainer.appendChild(tooth);
        });
    }

    function handleChoice(char, element) {
        if (!state.isGameActive) return;

        // Find the FIRST empty slot that expects this specific character
        const emptySlotIndex = state.wordDisplay.findIndex(item => item.isGap && !item.revealed && item.char === char);

        if (emptySlotIndex !== -1) {
            processCorrectChoice(char, emptySlotIndex, element);
        } else {
            processIncorrectChoice(element);
        }
    }

    function handleDrop(char, targetIndex) {
        if (!state.isGameActive) return;

        const targetSlot = state.wordDisplay[targetIndex];
        if (targetSlot && targetSlot.isGap && !targetSlot.revealed && targetSlot.char === char) {
            // Find the dragged tooth element in choices
            const choices = elements.choiceContainer.querySelectorAll('.tooth-item');
            let sourceElement = null;
            for (let tooth of choices) {
                if (tooth.textContent.trim() === char && !tooth.dataset.used) {
                    sourceElement = tooth;
                    sourceElement.dataset.used = 'true';
                    break;
                }
            }
            processCorrectChoice(char, targetIndex, sourceElement);
        } else {
            showError();
            state.score.incorrect++;
            updateScore();
        }
    }

    function processCorrectChoice(char, index, sourceElement) {
        state.wordDisplay[index].revealed = true;
        state.score.correct++;
        updateScore();

        // Remove the source element from choices
        if (sourceElement) {
            sourceElement.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            sourceElement.style.opacity = '0';
            sourceElement.style.transform = 'scale(0.5)';
            setTimeout(() => {
                if (sourceElement.parentNode) {
                    sourceElement.remove();
                }
            }, 300);
        }

        const slotElement = elements.wordContainer.querySelector(`.tooth-item.empty[data-index="${index}"]`);
        if (slotElement) {
            slotElement.classList.remove('empty');
            slotElement.innerHTML = `<span class="letter">${char}</span>`;
            slotElement.classList.add('success-tooth');
            setTimeout(() => slotElement.classList.remove('success-tooth'), 2000);
        }

        // Check if word is complete
        if (state.wordDisplay.every(item => item.revealed)) {
            updateWordTextDisplay();
            state.score.wordsCompleted++;
            setTimeout(() => {
                if (state.score.wordsCompleted >= 10) { // Win condition: 10 words
                    endGame();
                } else {
                    loadNextWord();
                }
            }, 800);
        }
    }

    function processIncorrectChoice(element) {
        state.score.incorrect++;
        updateScore();
        showError();
        if (element) {
            element.classList.add('animate-shake');
            setTimeout(() => element.classList.remove('animate-shake'), 400);
        }
    }

    function updateScore() {
        elements.headerCorrect.textContent = `✓ ${state.score.correct}`;
        elements.headerIncorrect.textContent = `✗ ${state.score.incorrect}`;
    }

    function showError() {
        elements.errorMessage.classList.add('show');
        setTimeout(() => elements.errorMessage.classList.remove('show'), 1000);
    }

    function endGame() {
        state.isGameActive = false;
        clearInterval(state.timerInterval);
        elements.finalWords.textContent = state.score.wordsCompleted;
        elements.finalTime.textContent = SharedLogic.formatTime(state.timer);
        elements.resultsModal.classList.add('show');
    }

    function showCertificate() {
        const canvas = elements.certCanvas;
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.src = 'assets/certificate-general.png';

        img.onload = () => {
            // Set canvas size to image size
            canvas.width = img.width;
            canvas.height = img.height;

            // Draw image
            ctx.drawImage(img, 0, 0);

            // Configure text
            const name = state.playerName || 'Гравець';
            ctx.fillStyle = '#4A4A8C';
            // Use a bold font, fallback to sans-serif
            ctx.font = 'bold 80px "Comfortaa", "Arial", sans-serif';
            ctx.textAlign = 'center';

            // Position name - approximating center. Adjust as needed for specific image
            // Typically centered horizontally, and somewhere in the middle vertically
            const x = canvas.width / 2;
            const y = canvas.height / 2 + 60; // Offset down slightly to fit template lines

            ctx.fillText(name, x, y);

            elements.certModal.classList.add('show');
        };
    }

    function downloadCertificate() {
        const canvas = elements.certCanvas;
        const link = document.createElement('a');
        link.download = `Сертифікат_${state.playerName}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    }

    init();
});
