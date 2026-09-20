/**
 * Футбол з Бровком та Мурчиком — Спортивна Математика
 * Скрипт керування ігровим процесом, анімаціями удару, таймером та змаганнями
 */

// Стан гри
const GameState = {
    gameMode: 'single',        // 'single' або 'vs'
    singleHero: 'Brovko',      // 'Brovko' або 'Murchyk'
    activeTurn: 'Brovko',      // 'Brovko' або 'Murchyk' (для змагального режиму)
    mathDifficulty: 'easy',    // 'easy', 'medium', 'hard'
    timerMinutes: 3,           // 3, 5, 10 або 0 (без таймера)
    useSound: true,

    goalsCount: 0,             // Загальні голи для одиночного режиму
    brovkoGoals: 0,            // Голи Бровка у змагальному режимі
    murchykGoals: 0,           // Голи Мурчика у змагальному режимі

    missesCount: 0,            // Лічильник промахів (максимум 5)
    maxMisses: 5,

    currentProblem: null,      // { expressionText, correctAnswer, choices }
    isAnimating: false         // Прапорець для блокування кліків під час анімації
};

// Зворотний таймер гри
const Timer = {
    interval: null,
    remainingSeconds: 180,

    start: function (minutes) {
        this.stop();
        const mins = parseInt(minutes, 10);
        const timerCard = document.getElementById('timerCard');

        if (isNaN(mins) || mins <= 0) {
            if (timerCard) timerCard.style.display = 'none';
            return;
        }

        if (timerCard) timerCard.style.display = 'flex';
        this.remainingSeconds = mins * 60;
        this.updateDisplay();

        this.interval = setInterval(() => {
            this.remainingSeconds--;
            this.updateDisplay();

            if (this.remainingSeconds <= 0) {
                this.stop();
                triggerTimeUp();
            }
        }, 1000);
    },

    stop: function () {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
    },

    updateDisplay: function () {
        const timerEl = document.getElementById('timerValue');
        if (!timerEl) return;
        const minutes = Math.floor(this.remainingSeconds / 60);
        const secs = this.remainingSeconds % 60;
        timerEl.textContent = `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

        if (this.remainingSeconds <= 30 && this.remainingSeconds > 0) {
            timerEl.classList.add('low-time');
        } else {
            timerEl.classList.remove('low-time');
        }
    }
};

// Звуковий синтезатор (Web Audio API)
const SoundPlayer = {
    ctx: null,

    init: function () {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    },

    playKick: function () {
        if (!GameState.useSound) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.12);
    },

    playGoal: function () {
        if (!GameState.useSound) return;
        this.init();
        const now = this.ctx.currentTime;

        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const start = now + (idx * 0.05);

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);

            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(0.2, start + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.01, start + 0.3);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(start);
            osc.stop(start + 0.3);
        });
    },

    playMiss: function () {
        if (!GameState.useSound) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.linearRampToValueAtTime(70, now + 0.3);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(350, now);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.3);
    },

    playFanfare: function () {
        if (!GameState.useSound) return;
        this.init();
        const now = this.ctx.currentTime;
        const chords = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99];
        chords.forEach((freq) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            osc.frequency.linearRampToValueAtTime(freq + 3, now + 0.3);
            osc.frequency.linearRampToValueAtTime(freq, now + 0.9);

            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(0.15, now + 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 1.4);
        });
    },

    playPop: function () {
        if (!GameState.useSound) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(700, now + 0.06);

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.06);
    }
};

// Ефект Конфетті
const Confetti = {
    canvas: null,
    ctx: null,
    particles: [],
    isActive: false,
    colors: ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#FF85B3', '#9B51E0'],

    init: function () {
        this.canvas = document.getElementById('confettiCanvas');
        this.ctx = this.canvas.getContext('2d');
        window.addEventListener('resize', () => this.resize());
        this.resize();
    },

    resize: function () {
        if (this.canvas) {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }
    },

    createParticle: function () {
        const x = Math.random() * this.canvas.width;
        const y = -20;
        const size = Math.random() * 8 + 6;
        const color = this.colors[Math.floor(Math.random() * this.colors.length)];
        const speedY = Math.random() * 3 + 2;
        const speedX = Math.random() * 2 - 1;
        const rotation = Math.random() * 360;
        const rotationSpeed = Math.random() * 4 - 2;

        return { x, y, size, color, speedY, speedX, rotation, rotationSpeed };
    },

    burst: function () {
        this.init();
        this.canvas.style.display = 'block';
        this.isActive = true;
        this.particles = [];
        for (let i = 0; i < 70; i++) {
            this.particles.push(this.createParticle());
            this.particles[i].y = Math.random() * (this.canvas.height / 2);
        }
        this.loop();
        setTimeout(() => this.stop(), 1800);
    },

    startContinuous: function () {
        this.init();
        this.canvas.style.display = 'block';
        this.isActive = true;
        this.particles = [];
        for (let i = 0; i < 150; i++) {
            this.particles.push(this.createParticle());
            this.particles[i].y = Math.random() * this.canvas.height;
        }
        this.loop();
    },

    stop: function () {
        this.isActive = false;
        if (this.canvas) {
            this.canvas.style.display = 'none';
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    },

    loop: function () {
        if (!this.isActive) return;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        if (this.particles.length < 120) {
            this.particles.push(this.createParticle());
        }

        this.particles.forEach((p, idx) => {
            p.y += p.speedY;
            p.x += p.speedX + Math.sin(p.y / 30) * 0.5;
            p.rotation += p.rotationSpeed;

            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate((p.rotation * Math.PI) / 180);
            this.ctx.fillStyle = p.color;
            this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            this.ctx.restore();

            if (p.y > this.canvas.height) {
                this.particles[idx] = this.createParticle();
            }
        });

        requestAnimationFrame(() => this.loop());
    }
};

// Генерація математичного прикладу та 3 варіантів м'ячів
function generateMathProblem(difficulty) {
    let a, b, op, exprText, answer;

    switch (difficulty) {
        case 'easy10':
        case 'easy':
            op = Math.random() < 0.5 ? '+' : '-';
            if (op === '+') {
                answer = Math.floor(Math.random() * 11); // 0..10
                a = Math.floor(Math.random() * (answer + 1));
                b = answer - a;
            } else {
                a = Math.floor(Math.random() * 11); // 0..10
                b = Math.floor(Math.random() * (a + 1));
                answer = a - b;
            }
            break;

        case 'easy20':
        case 'medium':
            op = Math.random() < 0.5 ? '+' : '-';
            if (op === '+') {
                a = Math.floor(Math.random() * 9) + 3; // 3..11
                b = Math.floor(Math.random() * 8) + 3; // 3..10
                answer = a + b;
            } else {
                a = Math.floor(Math.random() * 11) + 10; // 10..20
                b = Math.floor(Math.random() * 8) + 2;   // 2..9
                answer = a - b;
            }
            break;

        case 'easy100':
            op = Math.random() < 0.5 ? '+' : '-';
            if (op === '+') {
                a = Math.floor(Math.random() * 55) + 15; // 15..69
                b = Math.floor(Math.random() * 30) + 10; // 10..39
                answer = a + b;
            } else {
                a = Math.floor(Math.random() * 70) + 30; // 30..99
                b = Math.floor(Math.random() * 25) + 10; // 10..34
                answer = a - b;
            }
            break;

        case 'easy1000':
            op = Math.random() < 0.5 ? '+' : '-';
            if (op === '+') {
                a = Math.floor(Math.random() * 450) + 100; // 100..549
                b = Math.floor(Math.random() * 400) + 50;  // 50..449
                answer = a + b;
            } else {
                a = Math.floor(Math.random() * 700) + 250; // 250..949
                b = Math.floor(Math.random() * 200) + 50;  // 50..249
                answer = a - b;
            }
            break;

        case 'multTable':
            op = '×';
            a = Math.floor(Math.random() * 9) + 2; // 2..10
            b = Math.floor(Math.random() * 9) + 2; // 2..10
            answer = a * b;
            break;

        case 'multDivTable':
            op = Math.random() < 0.5 ? '×' : '÷';
            if (op === '×') {
                a = Math.floor(Math.random() * 9) + 2; // 2..10
                b = Math.floor(Math.random() * 9) + 2; // 2..10
                answer = a * b;
            } else {
                b = Math.floor(Math.random() * 9) + 2; // дільник 2..10
                answer = Math.floor(Math.random() * 9) + 2; // частка 2..10
                a = answer * b;
            }
            break;

        case 'all100':
        case 'hard':
        default:
            const ops100 = ['+', '-', '×', '÷'];
            op = ops100[Math.floor(Math.random() * ops100.length)];

            if (op === '+') {
                a = Math.floor(Math.random() * 45) + 15; // 15..59
                b = Math.floor(Math.random() * 35) + 10; // 10..44
                answer = a + b;
            } else if (op === '-') {
                a = Math.floor(Math.random() * 60) + 35; // 35..94
                b = Math.floor(Math.random() * 25) + 10; // 10..34
                answer = a - b;
            } else if (op === '×') {
                a = Math.floor(Math.random() * 8) + 3;  // 3..10
                b = Math.floor(Math.random() * 8) + 3;  // 3..10
                answer = a * b;
            } else { // ÷
                b = Math.floor(Math.random() * 9) + 2;  // 2..10
                answer = Math.floor(Math.random() * 9) + 2; // 2..10
                a = answer * b;
            }
            break;

        case 'all1000':
            const ops1000 = ['+', '-', '×', '÷'];
            op = ops1000[Math.floor(Math.random() * ops1000.length)];

            if (op === '+') {
                a = Math.floor(Math.random() * 400) + 150; // 150..549
                b = Math.floor(Math.random() * 350) + 100; // 100..449
                answer = a + b;
            } else if (op === '-') {
                a = Math.floor(Math.random() * 600) + 350; // 350..949
                b = Math.floor(Math.random() * 250) + 100; // 100..349
                answer = a - b;
            } else if (op === '×') {
                a = Math.floor(Math.random() * 18) + 12; // 12..29
                b = Math.floor(Math.random() * 15) + 5;  // 5..19
                answer = a * b;
            } else { // ÷
                b = Math.floor(Math.random() * 15) + 5;   // 5..19
                answer = Math.floor(Math.random() * 30) + 10; // 10..39
                a = answer * b;
            }
            break;
    }

    exprText = `${a} ${op} ${b} = ?`;

    // Генеруємо 2 хибні унікальні відповіді з урахуванням діапазону answer
    const wrongChoices = new Set();
    let maxAttempts = 0;
    while (wrongChoices.size < 2 && maxAttempts < 50) {
        maxAttempts++;
        let offset;
        if (answer <= 20) {
            offset = (Math.random() < 0.5 ? 1 : -1) * (Math.floor(Math.random() * 4) + 1);
        } else if (answer <= 100) {
            offset = (Math.random() < 0.5 ? 1 : -1) * (Math.floor(Math.random() * 8) + 1);
        } else {
            offset = (Math.random() < 0.5 ? 1 : -1) * (Math.floor(Math.random() * 30) + 2);
        }

        let wrongVal = answer + offset;
        if (wrongVal >= 0 && wrongVal !== answer) {
            wrongChoices.add(wrongVal);
        }
    }

    const choicesArray = [answer, ...Array.from(wrongChoices)];
    const shuffledChoices = SharedLogic.shuffleArray(choicesArray);

    return {
        expressionText: exprText,
        correctAnswer: answer,
        choices: shuffledChoices
    };
}

// Оновлення інтерфейсу
function updateUI() {
    if (GameState.currentProblem) {
        document.getElementById('equationText').textContent = GameState.currentProblem.expressionText;
        GameState.currentProblem.choices.forEach((val, idx) => {
            const numEl = document.getElementById(`ballNum${idx}`);
            if (numEl) {
                numEl.textContent = val;
                const len = String(val).length;
                numEl.classList.remove('small-num', 'xsmall-num');
                if (len === 3) {
                    numEl.classList.add('small-num');
                } else if (len >= 4) {
                    numEl.classList.add('xsmall-num');
                }
            }
        });
    }

    const singleCard = document.getElementById('singleScoreCard');
    const vsCard = document.getElementById('vsScoreCard');
    const turnBanner = document.getElementById('turnBanner');
    const brovkoWrapper = document.getElementById('brovkoWrapper');
    const murchykWrapper = document.getElementById('murchykWrapper');

    if (GameState.gameMode === 'single') {
        singleCard.style.display = 'flex';
        vsCard.style.display = 'none';
        turnBanner.style.display = 'none';

        document.getElementById('goalsValue').textContent = GameState.goalsCount;

        const singleAvatar = document.getElementById('singleScoreAvatar');
        if (singleAvatar) {
            singleAvatar.src = (GameState.singleHero === 'Brovko') ? 'B.png' : 'M.png';
            singleAvatar.alt = GameState.singleHero;
        }

        if (GameState.singleHero === 'Brovko') {
            brovkoWrapper.style.display = 'flex';
            murchykWrapper.style.display = 'none';
            brovkoWrapper.classList.add('active-turn');
            murchykWrapper.classList.remove('active-turn');
        } else {
            murchykWrapper.style.display = 'flex';
            brovkoWrapper.style.display = 'none';
            murchykWrapper.classList.add('active-turn');
            brovkoWrapper.classList.remove('active-turn');
        }
    } else {
        singleCard.style.display = 'none';
        vsCard.style.display = 'flex';
        turnBanner.style.display = 'block';

        brovkoWrapper.style.display = 'flex';
        murchykWrapper.style.display = 'flex';

        document.getElementById('brovkoGoals').textContent = GameState.brovkoGoals;
        document.getElementById('murchykGoals').textContent = GameState.murchykGoals;

        const turnText = document.getElementById('turnText');
        const brovkoBox = document.getElementById('brovkoScoreBox');
        const murchykBox = document.getElementById('murchykScoreBox');

        if (GameState.activeTurn === 'Brovko') {
            turnText.innerHTML = `<img src="B.png" class="turn-avatar-img" alt="Бровко"> Зараз б'є Бровко!`;
            brovkoWrapper.classList.add('active-turn');
            murchykWrapper.classList.remove('active-turn');
            brovkoBox.classList.add('active-turn');
            murchykBox.classList.remove('active-turn');
        } else {
            turnText.innerHTML = `<img src="M.png" class="turn-avatar-img" alt="Мурчик"> Зараз б'є Мурчик!`;
            murchykWrapper.classList.add('active-turn');
            brovkoWrapper.classList.remove('active-turn');
            murchykBox.classList.add('active-turn');
            brovkoBox.classList.remove('active-turn');
        }
    }

    const missBalls = document.querySelectorAll('.miss-ball');
    missBalls.forEach((ball, idx) => {
        if (idx < GameState.maxMisses - GameState.missesCount) {
            ball.classList.remove('lost');
            ball.textContent = '⚽';
        } else {
            ball.classList.add('lost');
            ball.textContent = '❌';
        }
    });
}

// Генерація наступного ходу
function nextTurn() {
    GameState.currentProblem = generateMathProblem(GameState.mathDifficulty);
    updateUI();
}

// Обробка кліку по м'ячу
function onBallClicked(ballIndex) {
    if (GameState.isAnimating || !GameState.currentProblem) return;

    GameState.isAnimating = true;
    SoundPlayer.playKick();

    const ballEl = document.getElementById(`ball${ballIndex}`);
    if (ballEl && typeof ballEl.blur === 'function') ballEl.blur();
    const chosenVal = GameState.currentProblem.choices[ballIndex];
    const isCorrect = (chosenVal === GameState.currentProblem.correctAnswer);

    // Зміщення для анімації польоту
    let dx = 0;
    if (ballIndex === 0) dx = 110;
    else if (ballIndex === 2) dx = -110;
    if (ballEl) ballEl.style.setProperty('--dx', `${dx}px`);

    const golBanner = document.getElementById('golBanner');
    const missBanner = document.getElementById('missBanner');

    if (isCorrect) {
        if (ballEl) ballEl.classList.add('animating-kick-goal');
        SoundPlayer.playGoal();
        Confetti.burst();

        if (golBanner) golBanner.classList.add('show');

        if (GameState.gameMode === 'single') {
            GameState.goalsCount++;
        } else {
            if (GameState.activeTurn === 'Brovko') {
                GameState.brovkoGoals++;
            } else {
                GameState.murchykGoals++;
            }
        }

        setTimeout(() => {
            if (ballEl) ballEl.classList.remove('animating-kick-goal');
            if (golBanner) golBanner.classList.remove('show');

            if (GameState.gameMode === 'vs') {
                GameState.activeTurn = (GameState.activeTurn === 'Brovko') ? 'Murchyk' : 'Brovko';
            }

            GameState.isAnimating = false;
            nextTurn();
        }, 1100);
    } else {
        const missAnimations = ['animating-kick-miss-left', 'animating-kick-miss-right', 'animating-kick-miss-high'];
        const chosenAnim = missAnimations[Math.floor(Math.random() * missAnimations.length)];

        if (ballEl) ballEl.classList.add(chosenAnim);
        SoundPlayer.playMiss();

        if (missBanner) missBanner.classList.add('show');

        const gameContainer = document.querySelector('.game-container');
        if (gameContainer) gameContainer.classList.add('shake-field');
        setTimeout(() => {
            if (gameContainer) gameContainer.classList.remove('shake-field');
        }, 500);

        GameState.missesCount++;

        setTimeout(() => {
            if (ballEl) ballEl.classList.remove(chosenAnim);
            if (missBanner) missBanner.classList.remove('show');

            if (GameState.missesCount >= GameState.maxMisses) {
                triggerGameOver();
            } else {
                if (GameState.gameMode === 'vs') {
                    GameState.activeTurn = (GameState.activeTurn === 'Brovko') ? 'Murchyk' : 'Brovko';
                }
                GameState.isAnimating = false;
                nextTurn();
            }
        }, 1100);
    }
}

// Генератор інформаційної картки результатів для модального вікна
function renderResultCard(cardContainerId, isTimeUp = false, isMissesOut = false) {
    const cardContainer = document.getElementById(cardContainerId);
    if (!cardContainer) return;

    if (GameState.gameMode === 'vs') {
        let winnerBadge = '';
        let winnerClassBrovko = '';
        let winnerClassMurchyk = '';

        if (GameState.brovkoGoals > GameState.murchykGoals) {
            winnerClassBrovko = 'is-winner';
            winnerBadge = '<div class="winner-crown-badge">🏆 ПЕРЕМОЖЕЦЬ: БРОВКО!</div>';
        } else if (GameState.murchykGoals > GameState.brovkoGoals) {
            winnerClassMurchyk = 'is-winner';
            winnerBadge = '<div class="winner-crown-badge">🏆 ПЕРЕМОЖЕЦЬ: МУРЧИК!</div>';
        } else {
            winnerBadge = '<div class="winner-crown-badge tie">🤝 БОЙОВА НІЧИЯ!</div>';
        }

        let reasonText = 'Змагальний матч завершено!';
        if (isTimeUp) reasonText = 'Час матчу вичерпано ⏱️';
        if (isMissesOut) reasonText = 'Використано 5 промахів ⚽❌';

        cardContainer.innerHTML = `
            ${winnerBadge}
            <div class="vs-result-players-row">
                <div class="vs-player-card ${winnerClassBrovko}">
                    <img src="B.png" alt="Бровко" class="vs-player-avatar">
                    <span class="vs-player-name">Бровко</span>
                    <span class="vs-player-score">${GameState.brovkoGoals}</span>
                </div>
                <div class="vs-vs-divider">:</div>
                <div class="vs-player-card ${winnerClassMurchyk}">
                    <img src="M.png" alt="Мурчик" class="vs-player-avatar">
                    <span class="vs-player-name">Мурчик</span>
                    <span class="vs-player-score">${GameState.murchykGoals}</span>
                </div>
            </div>
            <div class="result-reason-text">${reasonText}</div>
        `;
    } else {
        const heroName = (GameState.singleHero === 'Brovko') ? 'Бровко' : 'Мурчик';
        const heroImg = (GameState.singleHero === 'Brovko') ? 'B.png' : 'M.png';

        let reasonText = 'Матч успішно завершено!';
        if (isTimeUp) reasonText = 'Час матчу вичерпано ⏱️';
        if (isMissesOut) reasonText = 'Використано 5 промахів ❌';

        cardContainer.innerHTML = `
            <div class="single-result-box">
                <div class="single-hero-avatar-frame">
                    <img src="${heroImg}" alt="${heroName}" class="single-result-avatar">
                </div>
                <div class="single-hero-info">
                    <span class="single-hero-title">Гравець: <b>${heroName}</b></span>
                    <div class="single-goals-badge">
                        <span class="single-goals-label">ГОЛИ:</span>
                        <span class="single-goals-count">${GameState.goalsCount}</span>
                    </div>
                </div>
            </div>
            <div class="result-reason-text">${reasonText}</div>
        `;
    }
}

// Поразка (5 промахів)
function triggerGameOver() {
    SoundPlayer.playMiss();
    Timer.stop();

    const modal = document.getElementById('gameOverModal');
    const titleEl = document.getElementById('gameOverTitle');
    const msgEl = document.getElementById('gameOverMessage');

    if (titleEl) titleEl.textContent = "Гра закінчилась! ⚽❌";
    renderResultCard('gameOverResultCard', false, true);

    if (msgEl) {
        msgEl.innerHTML = `Не засмучуйтесь! Тренуйтесь і наступного разу у вас все вийде! 💪`;
    }

    if (modal) modal.classList.add('show');
    GameState.isAnimating = false;
}

// Завершення часу таймера
function triggerTimeUp() {
    SoundPlayer.playMiss();
    const modal = document.getElementById('gameOverModal');
    const titleEl = document.getElementById('gameOverTitle');
    const msgEl = document.getElementById('gameOverMessage');

    if (titleEl) titleEl.textContent = "Час вичерпано! ⏱️⚽";
    renderResultCard('gameOverResultCard', true, false);

    if (msgEl) {
        msgEl.innerHTML = `Час матчу вичерпано! Чудовий результат! ⚽🎉`;
    }

    if (modal) modal.classList.add('show');
    GameState.isAnimating = false;
}

// Запуск перемоги
function triggerVictory() {
    SoundPlayer.playFanfare();
    Confetti.startContinuous();

    const titleEl = document.getElementById('victoryTitle');
    const msgEl = document.getElementById('victoryMessage');

    if (titleEl) titleEl.textContent = "Чудова гра! 🏆⚽";
    renderResultCard('victoryResultCard', false, false);

    if (msgEl) {
        msgEl.innerHTML = `Вітаємо! Чудовий результат на футбольному полі! 🐾`;
    }

    const modal = document.getElementById('victoryModal');
    if (modal) modal.classList.add('show');
}

// Нова гра
function startNewGame() {
    Confetti.stop();
    Timer.stop();

    document.getElementById('victoryModal').classList.remove('show');
    document.getElementById('gameOverModal').classList.remove('show');
    document.getElementById('modeSelectModal').classList.remove('show');
    document.getElementById('settingsModal').classList.remove('show');

    GameState.goalsCount = 0;
    GameState.brovkoGoals = 0;
    GameState.murchykGoals = 0;
    GameState.missesCount = 0;
    GameState.activeTurn = 'Brovko';
    GameState.isAnimating = false;

    Timer.start(GameState.timerMinutes);
    nextTurn();
}

// Завантаження та збереження налаштувань
function loadSettings() {
    const savedMode = localStorage.getItem('football_game_mode');
    if (savedMode) GameState.gameMode = savedMode;

    const savedHero = localStorage.getItem('football_hero');
    if (savedHero) GameState.singleHero = savedHero;

    const savedDiff = localStorage.getItem('football_difficulty');
    if (savedDiff) GameState.mathDifficulty = savedDiff;

    const savedTimer = localStorage.getItem('football_timer_minutes');
    if (savedTimer !== null) GameState.timerMinutes = parseInt(savedTimer, 10);

    const savedSound = localStorage.getItem('football_sound');
    if (savedSound) GameState.useSound = (savedSound === 'on');

    // Синхронізація елементів в обох модальних вікнах
    document.querySelectorAll(`input[name="gameMode"][value="${GameState.gameMode}"]`).forEach(el => el.checked = true);
    document.querySelectorAll(`input[name="singleHero"][value="${GameState.singleHero}"]`).forEach(el => el.checked = true);
    document.querySelectorAll(`input[name="settingsHero"][value="${GameState.singleHero}"]`).forEach(el => el.checked = true);
    document.querySelectorAll(`input[name="mathDifficulty"][value="${GameState.mathDifficulty}"]`).forEach(el => el.checked = true);
    document.querySelectorAll(`input[name="startDifficulty"][value="${GameState.mathDifficulty}"]`).forEach(el => el.checked = true);
    document.querySelectorAll(`input[name="timerMinutes"][value="${GameState.timerMinutes}"]`).forEach(el => el.checked = true);
    document.querySelectorAll(`input[name="startTimerMinutes"][value="${GameState.timerMinutes}"]`).forEach(el => el.checked = true);
    document.querySelectorAll(`input[name="soundToggle"][value="${GameState.useSound ? 'on' : 'off'}"]`).forEach(el => el.checked = true);
}

function saveSettings() {
    const modeRadio = document.querySelector('input[name="gameMode"]:checked');
    if (modeRadio) {
        GameState.gameMode = modeRadio.value;
        localStorage.setItem('football_game_mode', GameState.gameMode);
    }

    const heroRadio = document.querySelector('input[name="singleHero"]:checked') || document.querySelector('input[name="settingsHero"]:checked');
    if (heroRadio) {
        GameState.singleHero = heroRadio.value;
        localStorage.setItem('football_hero', GameState.singleHero);
    }

    const settingsModal = document.getElementById('settingsModal');
    let diffRadio = null;
    if (settingsModal && settingsModal.classList.contains('show')) {
        diffRadio = document.querySelector('input[name="mathDifficulty"]:checked') || document.querySelector('input[name="startDifficulty"]:checked');
    } else {
        diffRadio = document.querySelector('input[name="startDifficulty"]:checked') || document.querySelector('input[name="mathDifficulty"]:checked');
    }

    if (diffRadio) {
        GameState.mathDifficulty = diffRadio.value;
        localStorage.setItem('football_difficulty', GameState.mathDifficulty);
    }

    let timerRadio = null;
    if (settingsModal && settingsModal.classList.contains('show')) {
        timerRadio = document.querySelector('input[name="timerMinutes"]:checked') || document.querySelector('input[name="startTimerMinutes"]:checked');
    } else {
        timerRadio = document.querySelector('input[name="startTimerMinutes"]:checked') || document.querySelector('input[name="timerMinutes"]:checked');
    }

    if (timerRadio) {
        GameState.timerMinutes = parseInt(timerRadio.value, 10);
        localStorage.setItem('football_timer_minutes', GameState.timerMinutes);
    }

    const soundRadio = document.querySelector('input[name="soundToggle"]:checked');
    if (soundRadio) {
        GameState.useSound = (soundRadio.value === 'on');
        localStorage.setItem('football_sound', soundRadio.value);
    }
}

// Ініціалізація після завантаження DOM
document.addEventListener('DOMContentLoaded', () => {
    loadSettings();

    // Автоматична синхронізація радіо-кнопок між модальними вікнами
    document.querySelectorAll('input[name="startDifficulty"], input[name="mathDifficulty"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const val = e.target.value;
            GameState.mathDifficulty = val;
            localStorage.setItem('football_difficulty', val);
            document.querySelectorAll(`input[name="startDifficulty"][value="${val}"], input[name="mathDifficulty"][value="${val}"]`).forEach(el => el.checked = true);
        });
    });

    document.querySelectorAll('input[name="startTimerMinutes"], input[name="timerMinutes"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const val = e.target.value;
            GameState.timerMinutes = parseInt(val, 10);
            localStorage.setItem('football_timer_minutes', val);
            document.querySelectorAll(`input[name="startTimerMinutes"][value="${val}"], input[name="timerMinutes"][value="${val}"]`).forEach(el => el.checked = true);
        });
    });

    document.querySelectorAll('input[name="singleHero"], input[name="settingsHero"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const val = e.target.value;
            GameState.singleHero = val;
            localStorage.setItem('football_hero', val);
            document.querySelectorAll(`input[name="singleHero"][value="${val}"], input[name="settingsHero"][value="${val}"]`).forEach(el => el.checked = true);
        });
    });

    const singleCard = document.getElementById('singleModeCard');
    const vsCard = document.getElementById('vsModeCard');

    if (singleCard && vsCard) {
        singleCard.addEventListener('click', () => {
            SoundPlayer.playPop();
            singleCard.classList.add('active');
            vsCard.classList.remove('active');
            GameState.gameMode = 'single';
            localStorage.setItem('football_game_mode', 'single');
            document.querySelectorAll('input[name="gameMode"][value="single"]').forEach(el => el.checked = true);
        });

        vsCard.addEventListener('click', () => {
            SoundPlayer.playPop();
            vsCard.classList.add('active');
            singleCard.classList.remove('active');
            GameState.gameMode = 'vs';
            localStorage.setItem('football_game_mode', 'vs');
            document.querySelectorAll('input[name="gameMode"][value="vs"]').forEach(el => el.checked = true);
        });
    }

    // Кнопка початку матчу
    document.getElementById('startGameBtn').addEventListener('click', () => {
        SoundPlayer.playPop();
        saveSettings();
        startNewGame();
    });

    // Прив'язка кліків по м'ячах
    for (let i = 0; i < 3; i++) {
        const ball = document.getElementById(`ball${i}`);
        if (ball) {
            ball.addEventListener('click', () => onBallClicked(i));
        }
    }

    // Меню налаштувань
    const menuBtn = document.getElementById('menuBtn');
    const settingsModal = document.getElementById('settingsModal');
    const applySettingsBtn = document.getElementById('applySettingsBtn');
    const cancelSettingsBtn = document.getElementById('cancelSettingsBtn');

    menuBtn.addEventListener('click', () => {
        SoundPlayer.playPop();
        loadSettings();
        settingsModal.classList.add('show');
    });

    cancelSettingsBtn.addEventListener('click', () => {
        SoundPlayer.playPop();
        settingsModal.classList.remove('show');
        loadSettings();
    });

    applySettingsBtn.addEventListener('click', () => {
        SoundPlayer.playPop();
        saveSettings();
        settingsModal.classList.remove('show');
        startNewGame();
    });

    // Нова гра
    document.getElementById('newGameBtn').addEventListener('click', () => {
        SoundPlayer.playPop();
        loadSettings();
        document.getElementById('modeSelectModal').classList.add('show');
    });

    document.getElementById('victoryNewGameBtn').addEventListener('click', startNewGame);
    document.getElementById('gameOverNewGameBtn').addEventListener('click', startNewGame);

    // Повний екран
    document.getElementById('fullscreenBtn').addEventListener('click', () => {
        SoundPlayer.playPop();
        if (window.SharedLogic && typeof window.SharedLogic.toggleFullscreen === 'function') {
            window.SharedLogic.toggleFullscreen();
        }
    });
});
