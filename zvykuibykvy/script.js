/**
 * Main JavaScript Engine for "Звуки і букви" (zvykuibykvy)
 */

document.addEventListener("DOMContentLoaded", () => {
    // DOM Element References
    const taskInstruction = document.getElementById("task-instruction");
    const speakerBtn = document.getElementById("speaker-btn");
    const cardsGrid = document.getElementById("cards-grid");
    const progressDots = document.getElementById("progress-dots");
    const stepCounter = document.getElementById("step-counter");
    const checkBtn = document.getElementById("check-btn");
    const prevBtn = document.getElementById("prev-btn");
    const nextBtn = document.getElementById("next-btn");
    
    // Header Buttons (Integrated template)
    const muteBtn = document.getElementById("muteBtn");
    const newGameBtn = document.getElementById("newGameBtn");
    const levelsBtn = document.getElementById("levelsBtn");
    const alphabetBtn = document.getElementById("alphabetBtn");

    // Modal References
    const levelModal = document.getElementById("level-modal");
    const levelModalClose = document.getElementById("level-modal-close");
    const levelsGrid = document.getElementById("levels-grid");

    const alphabetModal = document.getElementById("alphabet-modal");
    const alphabetModalClose = document.getElementById("alphabet-modal-close");
    const alphabetGrid = document.getElementById("alphabet-grid");
    const detailLetter = document.getElementById("detail-letter");
    const detailSound = document.getElementById("detail-sound");
    const detailDesc = document.getElementById("detail-desc");
    const detailExample = document.getElementById("detail-example");
    const detailSpeaker = document.getElementById("detail-speaker");

    const victoryModal = document.getElementById("victory-modal");
    const victoryStars = document.getElementById("victory-stars");
    const victoryMessage = document.getElementById("victory-message");
    const victoryNextBtn = document.getElementById("victory-next-btn");
    const victoryReplayBtn = document.getElementById("victory-replay-btn");

    // Game State
    let currentLevelIdx = 0;
    let currentQuestionIdx = 0;
    let selectedIndices = new Set();
    let levelMistakes = 0;

    // Load saved progress from localStorage
    let savedProgress = JSON.parse(localStorage.getItem("zvykuibykvy_progress") || "{}");

    // Initialize Game
    function init() {
        attachEventListeners();
        loadLevel(currentLevelIdx);
    }

    // Attach Event Listeners
    function attachEventListeners() {
        // Audio & Navigation Header
        if (speakerBtn) {
            speakerBtn.addEventListener("click", () => {
                const currentQ = getCurrentQuestion();
                if (currentQ) {
                    speakerBtn.classList.add("speaking");
                    window.soundEngine.speak(currentQ.instruction, () => {
                        speakerBtn.classList.remove("speaking");
                    });
                }
            });
        }

        if (muteBtn) {
            muteBtn.addEventListener("click", () => {
                const isMuted = window.soundEngine.toggleMute();
                muteBtn.textContent = isMuted ? "🔇" : "🔊";
            });
        }

        if (newGameBtn) {
            newGameBtn.addEventListener("click", () => {
                window.soundEngine.playClick();
                currentLevelIdx = 0;
                currentQuestionIdx = 0;
                loadLevel(currentLevelIdx);
            });
        }

        if (levelsBtn) {
            levelsBtn.addEventListener("click", () => {
                window.soundEngine.playClick();
                renderLevelsModal();
                levelModal.classList.add("active");
            });
        }

        if (levelModalClose) {
            levelModalClose.addEventListener("click", () => {
                window.soundEngine.playClick();
                levelModal.classList.remove("active");
            });
        }

        if (alphabetBtn) {
            alphabetBtn.addEventListener("click", () => {
                window.soundEngine.playClick();
                renderAlphabetModal();
                alphabetModal.classList.add("active");
            });
        }

        if (alphabetModalClose) {
            alphabetModalClose.addEventListener("click", () => {
                window.soundEngine.playClick();
                alphabetModal.classList.remove("active");
            });
        }

        // Footer Actions
        if (checkBtn) {
            checkBtn.addEventListener("click", checkAnswer);
        }

        if (prevBtn) {
            prevBtn.addEventListener("click", () => {
                if (currentQuestionIdx > 0) {
                    window.soundEngine.playClick();
                    currentQuestionIdx--;
                    renderQuestion();
                }
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener("click", () => {
                const currentLvl = window.PHONETICS_DATA.levels[currentLevelIdx];
                if (currentQuestionIdx < currentLvl.questions.length - 1) {
                    window.soundEngine.playClick();
                    currentQuestionIdx++;
                    renderQuestion();
                }
            });
        }

        // Victory Modal Buttons
        if (victoryNextBtn) {
            victoryNextBtn.addEventListener("click", () => {
                window.soundEngine.playClick();
                victoryModal.classList.remove("active");
                if (currentLevelIdx < window.PHONETICS_DATA.levels.length - 1) {
                    currentLevelIdx++;
                    loadLevel(currentLevelIdx);
                } else {
                    renderLevelsModal();
                    levelModal.classList.add("active");
                }
            });
        }

        if (victoryReplayBtn) {
            victoryReplayBtn.addEventListener("click", () => {
                window.soundEngine.playClick();
                victoryModal.classList.remove("active");
                loadLevel(currentLevelIdx);
            });
        }
    }

    // Helper to get current question
    function getCurrentQuestion() {
        const level = window.PHONETICS_DATA.levels[currentLevelIdx];
        return level ? level.questions[currentQuestionIdx] : null;
    }

    // Load Level
    function loadLevel(levelIdx) {
        currentLevelIdx = levelIdx;
        currentQuestionIdx = 0;
        levelMistakes = 0;
        renderQuestion();
    }

    // Render Current Question
    function renderQuestion() {
        selectedIndices.clear();
        const level = window.PHONETICS_DATA.levels[currentLevelIdx];
        const question = level.questions[currentQuestionIdx];

        if (!question) return;

        // Set instruction
        taskInstruction.textContent = question.instruction;

        // Render Cards Grid
        cardsGrid.innerHTML = "";
        cardsGrid.className = `cards-grid grid-cols-${question.gridCols || 4}`;

        question.options.forEach((opt, idx) => {
            const tile = document.createElement("div");
            tile.className = "tile-card";

            const textEl = document.createElement("div");
            textEl.className = "tile-text";
            textEl.textContent = opt.text;
            tile.appendChild(textEl);

            if (opt.note) {
                const noteEl = document.createElement("div");
                noteEl.className = "tile-note";
                noteEl.textContent = opt.note;
                tile.appendChild(noteEl);
            }

            tile.addEventListener("click", () => onTileClick(idx, opt, tile, question));
            cardsGrid.appendChild(tile);
        });

        // Update Navigation & Dots
        renderProgress();

        // Speak Instruction
        if (speakerBtn) {
            speakerBtn.classList.add("speaking");
            window.soundEngine.speak(question.instruction, () => {
                speakerBtn.classList.remove("speaking");
            });
        }
    }

    // Tile Click Handler
    function onTileClick(idx, option, tileEl, question) {
        window.soundEngine.speakLetter(option.text);

        if (question.type === "single-select") {
            // For single-select, select only this item
            selectedIndices.clear();
            document.querySelectorAll(".tile-card").forEach(t => t.classList.remove("selected"));
            selectedIndices.add(idx);
            tileEl.classList.add("selected");
        } else {
            // Multi-select toggle
            if (selectedIndices.has(idx)) {
                selectedIndices.delete(idx);
                tileEl.classList.remove("selected");
            } else {
                selectedIndices.add(idx);
                tileEl.classList.add("selected");
            }
        }
    }

    // Check Answer
    function checkAnswer() {
        const question = getCurrentQuestion();
        if (!question) return;

        if (selectedIndices.size === 0) {
            window.soundEngine.speak("Будь ласка, обери картку!");
            return;
        }

        const tiles = cardsGrid.querySelectorAll(".tile-card");
        let isCorrectAll = true;

        // Verify options
        question.options.forEach((opt, idx) => {
            const tile = tiles[idx];
            const isSelected = selectedIndices.has(idx);

            if (opt.isCorrect && isSelected) {
                tile.classList.add("correct");
            } else if (!opt.isCorrect && isSelected) {
                tile.classList.add("wrong");
                isCorrectAll = false;
            } else if (opt.isCorrect && !isSelected) {
                isCorrectAll = false;
            }
        });

        if (isCorrectAll) {
            window.soundEngine.playCorrect();
            const praises = ["Чудово!", "Молодець!", "Правильно!", "Супер!"];
            const randomPraise = praises[Math.floor(Math.random() * praises.length)];
            window.soundEngine.speak(randomPraise);

            // Advance question or level finish
            setTimeout(() => {
                const level = window.PHONETICS_DATA.levels[currentLevelIdx];
                if (currentQuestionIdx < level.questions.length - 1) {
                    currentQuestionIdx++;
                    renderQuestion();
                } else {
                    onLevelComplete();
                }
            }, 1200);
        } else {
            levelMistakes++;
            window.soundEngine.playWrong();
            window.soundEngine.speak("Спробуй ще раз! " + (question.explanation || ""));
        }
    }

    // Level Complete Handler
    function onLevelComplete() {
        let stars = 3;
        if (levelMistakes === 1) stars = 2;
        if (levelMistakes >= 2) stars = 1;

        // Save progress
        savedProgress[currentLevelIdx] = Math.max(savedProgress[currentLevelIdx] || 0, stars);
        localStorage.setItem("zvykuibykvy_progress", JSON.stringify(savedProgress));

        // Show Victory Modal
        renderVictoryModal(stars);
    }

    // Render Progress Bar & Dots
    function renderProgress() {
        const level = window.PHONETICS_DATA.levels[currentLevelIdx];
        if (stepCounter) {
            stepCounter.textContent = `${currentQuestionIdx + 1}/${level.questions.length}`;
        }

        if (progressDots) {
            progressDots.innerHTML = "";
            level.questions.forEach((_, idx) => {
                const dot = document.createElement("div");
                dot.className = "progress-dot";
                if (idx === currentQuestionIdx) dot.classList.add("active");
                if (idx < currentQuestionIdx) dot.classList.add("completed");
                progressDots.appendChild(dot);
            });
        }

        if (prevBtn) prevBtn.style.visibility = currentQuestionIdx > 0 ? "visible" : "hidden";
        if (nextBtn) nextBtn.style.visibility = currentQuestionIdx < level.questions.length - 1 ? "visible" : "hidden";
    }

    // Render Level Selection Modal
    function renderLevelsModal() {
        if (!levelsGrid) return;
        levelsGrid.innerHTML = "";
        window.PHONETICS_DATA.levels.forEach((lvl, idx) => {
            const card = document.createElement("div");
            card.className = "level-card";

            const icon = document.createElement("div");
            icon.className = "level-icon";
            icon.textContent = lvl.icon;

            const info = document.createElement("div");
            info.className = "level-info";

            const subtitle = document.createElement("div");
            subtitle.className = "level-subtitle";
            subtitle.textContent = lvl.subtitle;

            const title = document.createElement("div");
            title.className = "level-name";
            title.textContent = lvl.title;

            info.appendChild(subtitle);
            info.appendChild(title);

            const starsCount = savedProgress[idx] || 0;
            if (starsCount > 0) {
                const starsDiv = document.createElement("div");
                starsDiv.style.color = "#ffca28";
                starsDiv.style.fontSize = "18px";
                starsDiv.textContent = "★".repeat(starsCount) + "☆".repeat(3 - starsCount);
                info.appendChild(starsDiv);
            }

            card.appendChild(icon);
            card.appendChild(info);

            card.addEventListener("click", () => {
                window.soundEngine.playClick();
                levelModal.classList.remove("active");
                loadLevel(idx);
            });

            levelsGrid.appendChild(card);
        });
    }

    // Render Alphabet Explorer Modal
    function renderAlphabetModal() {
        if (!alphabetGrid) return;
        alphabetGrid.innerHTML = "";
        const letters = window.PHONETICS_DATA.alphabet;

        letters.forEach((item, idx) => {
            const btn = document.createElement("button");
            btn.className = "alpha-btn";
            btn.textContent = item.letter;

            btn.addEventListener("click", () => {
                document.querySelectorAll(".alpha-btn").forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                showLetterDetail(item);
            });

            alphabetGrid.appendChild(btn);
        });

        if (letters.length > 0) {
            alphabetGrid.children[0].classList.add("active");
            showLetterDetail(letters[0]);
        }
    }

    function showLetterDetail(item) {
        if (detailLetter) detailLetter.textContent = item.letter;
        if (detailSound) detailSound.textContent = `Звук: ${item.sound}`;
        if (detailDesc) detailDesc.textContent = item.desc;
        if (detailExample) detailExample.textContent = `Приклад: ${item.example}`;

        window.soundEngine.speakLetter(item.letter);

        if (detailSpeaker) {
            detailSpeaker.onclick = () => {
                window.soundEngine.speak(`Буква ${item.letter}. Звук ${item.sound}. ${item.desc}. Приклад слова: ${item.example}`);
            };
        }
    }

    // Render Victory Modal
    function renderVictoryModal(stars) {
        window.soundEngine.playVictory();

        if (victoryStars) {
            victoryStars.innerHTML = "";
            for (let i = 1; i <= 3; i++) {
                const star = document.createElement("span");
                star.className = `star ${i <= stars ? "active" : ""}`;
                star.textContent = "★";
                victoryStars.appendChild(star);
                if (i <= stars) {
                    setTimeout(() => window.soundEngine.playStar(), i * 250);
                }
            }
        }

        const messages = [
            "Прекрасно! Ти справжній знавець звуків і букв!",
            "Чудовий результат! Маленькі кроки до великих знань!",
            "Гарна робота! Продовжуй у тому ж дусі!"
        ];
        const msg = messages[stars - 1] || messages[0];
        if (victoryMessage) victoryMessage.textContent = msg;

        window.soundEngine.speak(msg);
        if (victoryModal) victoryModal.classList.add("active");
    }

    // Start App
    init();
});
