/**
 * Математичний пазл з Бровком та Мурчиком
 * Скрипт керування ігровим процесом, генерацією пазлів та анімаціями
 */

// Конфігурація та стан гри
const GameState = {
    mathDifficulty: 'easy', // 'easy', 'medium', 'hard'
    gridSize: 24,          // 12 (4x3), 24 (6x4), 40 (8x5)
    bgImage: 'BrovkoAndMurchyk', // 'BrovkoAndMurchyk', 'BrovkoAndMurchyk_Hugs'
    useSound: true,
    activeTarget: null,    // Активна цифра (ціль) для пошуку
    targets: [],           // Список цілей
    pieces: [],            // Масив частинок пазла { r, c, expr, val, solved, edges }
    solvedCount: 0,        // Кількість відгаданих пазлів
    isCompleted: false     // Чи завершена гра
};

// Співвідношення колонок та рядків для сітки
const GridConfigs = {
    12: { cols: 4, rows: 3, targetsCount: 4, piecesPerTarget: 3 },
    24: { cols: 6, rows: 4, targetsCount: 6, piecesPerTarget: 4 },
    40: { cols: 8, rows: 5, targetsCount: 8, piecesPerTarget: 5 }
};

// Звуковий синтезатор (Web Audio API)
const SoundPlayer = {
    ctx: null,

    init: function () {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    },

    playPop: function () {
        if (!GameState.useSound) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.08);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.08);
    },

    playSuccess: function () {
        if (!GameState.useSound) return;
        this.init();
        const now = this.ctx.currentTime;

        // Мажорний акорд швидким перебором
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const start = now + (idx * 0.06);

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);

            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(0.15, start + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.01, start + 0.25);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(start);
            osc.stop(start + 0.25);
        });
    },

    playError: function () {
        if (!GameState.useSound) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // Спадаючий гудок помилки
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.linearRampToValueAtTime(90, now + 0.25);

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

        // Фільтр для згладжування звуку
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(300, now);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.25);
    },

    playFanfare: function () {
        if (!GameState.useSound) return;
        this.init();
        const now = this.ctx.currentTime;

        const chords = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99]; // C4, E4, G4, C5, E5, G5
        chords.forEach((freq) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            osc.frequency.linearRampToValueAtTime(freq + 4, now + 0.25);
            osc.frequency.linearRampToValueAtTime(freq - 4, now + 0.5);
            osc.frequency.linearRampToValueAtTime(freq, now + 0.85);

            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(0.12, now + 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 1.6);
        });
    }
};

// Ефект Конфетті (Canvas Particles)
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

    start: function () {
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

        if (this.particles.length < 180) {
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

// Завантаження налаштувань з локального сховища
function loadSettings() {
    const savedDifficulty = localStorage.getItem('math_puzzle_difficulty');
    if (savedDifficulty) GameState.mathDifficulty = savedDifficulty;

    const savedGridSize = localStorage.getItem('math_puzzle_grid_size');
    if (savedGridSize) GameState.gridSize = parseInt(savedGridSize, 10);

    const savedSound = localStorage.getItem('math_puzzle_sound');
    if (savedSound) GameState.useSound = (savedSound === 'on');

    // Оновлюємо радіокнопки у DOM
    document.querySelectorAll(`input[name="mathDifficulty"][value="${GameState.mathDifficulty}"]`).forEach(el => el.checked = true);
    document.querySelectorAll(`input[name="gridSize"][value="${GameState.gridSize}"]`).forEach(el => el.checked = true);
    document.querySelectorAll(`input[name="soundToggle"][value="${GameState.useSound ? 'on' : 'off'}"]`).forEach(el => el.checked = true);
}

// Збереження налаштувань
function saveSettings() {
    const diffRadio = document.querySelector('input[name="mathDifficulty"]:checked');
    if (diffRadio) {
        GameState.mathDifficulty = diffRadio.value;
        localStorage.setItem('math_puzzle_difficulty', GameState.mathDifficulty);
    }

    const gridRadio = document.querySelector('input[name="gridSize"]:checked');
    if (gridRadio) {
        GameState.gridSize = parseInt(gridRadio.value, 10);
        localStorage.setItem('math_puzzle_grid_size', GameState.gridSize);
    }

    const soundRadio = document.querySelector('input[name="soundToggle"]:checked');
    if (soundRadio) {
        GameState.useSound = (soundRadio.value === 'on');
        localStorage.setItem('math_puzzle_sound', soundRadio.value);
    }
}

// Генерація математичного виразу для цільового числа
function generateExpressionFor(target, difficulty, usedExpressions) {
    let attempts = 0;
    while (attempts < 200) {
        let op = 'plus';
        let a, b, exprText;

        if (difficulty === 'easy') {
            // Додавання або віднімання в межах 10
            op = Math.random() < 0.5 ? 'plus' : 'minus';
            if (op === 'plus') {
                a = Math.floor(Math.random() * (target + 1));
                b = target - a;
                exprText = `${a}+${b}`;
            } else {
                // Віднімання, результат target, числа до 10
                a = Math.floor(Math.random() * (11 - target)) + target;
                b = a - target;
                exprText = `${a}-${b}`;
            }
        } else if (difficulty === 'medium') {
            // Додавання або віднімання в межах 20
            op = Math.random() < 0.5 ? 'plus' : 'minus';
            if (op === 'plus') {
                a = Math.floor(Math.random() * (target + 1));
                b = target - a;
                exprText = `${a}+${b}`;
            } else {
                // Віднімання, результат target, числа до 20
                a = Math.floor(Math.random() * (21 - target)) + target;
                b = a - target;
                exprText = `${a}-${b}`;
            }
        } else {
            // Складний рівень: додавання, віднімання, множення, ділення в межах 50
            const operations = ['plus', 'minus', 'mul', 'div'];
            // Обираємо операцію випадково
            const chosenOp = operations[Math.floor(Math.random() * operations.length)];

            if (chosenOp === 'plus') {
                a = Math.floor(Math.random() * (target + 1));
                b = target - a;
                exprText = `${a}+${b}`;
            } else if (chosenOp === 'minus') {
                a = Math.floor(Math.random() * (51 - target)) + target;
                b = a - target;
                exprText = `${a}-${b}`;
            } else if (chosenOp === 'mul') {
                // Шукаємо множники. Якщо target 0
                if (target === 0) {
                    a = Math.floor(Math.random() * 10);
                    exprText = `${a}×0`;
                } else {
                    // Знаходимо дільники
                    const divisors = [];
                    for (let d = 1; d <= 10; d++) {
                        if (target % d === 0 && (target / d) <= 10) {
                            divisors.push(d);
                        }
                    }
                    if (divisors.length > 0) {
                        a = divisors[Math.floor(Math.random() * divisors.length)];
                        b = target / a;
                        exprText = `${a}×${b}`;
                    } else {
                        // Якщо немає зручних множників, робимо додавання
                        a = Math.floor(Math.random() * (target + 1));
                        b = target - a;
                        exprText = `${a}+${b}`;
                    }
                }
            } else { // div (ділення)
                // a / b = target => a = target * b. Обираємо дільник b з [2..5]
                b = Math.floor(Math.random() * 4) + 2;
                a = target * b;
                if (a <= 100) {
                    exprText = `${a}÷${b}`;
                } else {
                    // Якщо завелике число, робимо віднімання
                    a = Math.floor(Math.random() * (51 - target)) + target;
                    b = a - target;
                    exprText = `${a}-${b}`;
                }
            }
        }

        if (!usedExpressions.has(exprText)) {
            usedExpressions.add(exprText);
            return exprText;
        }
        attempts++;
    }

    // Фолбек
    return `${target}+0`;
}

// Генерація ігрового поля
function initGameBoard() {
    Confetti.stop();
    GameState.solvedCount = 0;
    GameState.isCompleted = false;

    const config = GridConfigs[GameState.gridSize];
    const totalPieces = GameState.gridSize;

    // Встановлюємо змінні CSS колонок та рядків для сітки
    const boardFrame = document.getElementById('puzzleBoardFrame');
    boardFrame.style.setProperty('--cols', config.cols);
    boardFrame.style.setProperty('--rows', config.rows);

    // Обираємо випадковий малюнок для цієї партії з наявного переліку
    const puzzleImages = ['Picture1', 'Picture2'];
    GameState.bgImage = puzzleImages[Math.floor(Math.random() * puzzleImages.length)];

    // Встановлюємо малюнок під пазлом
    const bgImageElement = document.getElementById('puzzleBackgroundImage');
    const imagePath = `assets/${GameState.bgImage}.png`;
    bgImageElement.style.backgroundImage = `url('${imagePath}')`;

    // 1. Генеруємо унікальні цільові числа (результати)
    const availableTargets = [];
    if (GameState.mathDifficulty === 'easy') {
        // Унікальні цілі від 0 до 10 (наприклад: 0, 2, 4, 6, 8, 10 або випадкові)
        for (let i = 0; i <= 10; i++) availableTargets.push(i);
    } else if (GameState.mathDifficulty === 'medium') {
        for (let i = 0; i <= 20; i++) availableTargets.push(i);
    } else {
        for (let i = 0; i <= 40; i++) availableTargets.push(i);
    }

    // Перемішуємо та відбираємо потрібну кількість цілей
    const shuffled = SharedLogic.shuffleArray([...availableTargets]);
    GameState.targets = shuffled.slice(0, config.targetsCount).sort((a, b) => b - a); // сортуємо за спаданням

    // 2. Створюємо список виразів
    const usedExpressions = new Set();
    const expressionsList = [];

    GameState.targets.forEach(target => {
        for (let p = 0; p < config.piecesPerTarget; p++) {
            const exprText = generateExpressionFor(target, GameState.mathDifficulty, usedExpressions);
            expressionsList.push({
                expression: exprText,
                value: target
            });
        }
    });

    // Перемішуємо вирази, щоб вони розподілилися по пазлу випадково
    const shuffledExpressions = SharedLogic.shuffleArray(expressionsList);

    // 3. Генеруємо форму сітки пазлів (стиковка країв)
    const rows = config.rows;
    const cols = config.cols;
    const gridEdges = [];

    for (let r = 0; r < rows; r++) {
        gridEdges[r] = [];
        for (let c = 0; c < cols; c++) {
            const top = (r === 0) ? 'flat' : (gridEdges[r - 1][c].bottom === 'tab' ? 'blank' : 'tab');
            const left = (c === 0) ? 'flat' : (gridEdges[r][c - 1].right === 'tab' ? 'blank' : 'tab');
            const bottom = (r === rows - 1) ? 'flat' : (Math.random() < 0.5 ? 'tab' : 'blank');
            const right = (c === cols - 1) ? 'flat' : (Math.random() < 0.5 ? 'tab' : 'blank');
            gridEdges[r][c] = { top, right, bottom, left };
        }
    }

    // 4. Створюємо об'єкти шматочків пазла
    GameState.pieces = [];
    let exprIdx = 0;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const item = shuffledExpressions[exprIdx++];
            GameState.pieces.push({
                id: `cell_${r}_${c}`,
                row: r,
                col: c,
                expression: item.expression,
                value: item.value,
                solved: false,
                edges: gridEdges[r][c]
            });
        }
    }

    // Встановлюємо першу ціль активною за замовчуванням
    GameState.activeTarget = GameState.targets[0];

    // Рендеримо елементи інтерфейсу
    renderTargets();
    renderPuzzleGrid();
    updateProgressDisplay();
}

// Рендеринг кнопок вибору цілей вгорі
function renderTargets() {
    const container = document.getElementById('targetsContainer');
    container.innerHTML = '';

    GameState.targets.forEach(target => {
        const btn = document.createElement('div');
        btn.className = 'target-btn';
        if (target === GameState.activeTarget) {
            btn.classList.add('active');
        }

        // Перевіряємо, чи всі пазли для цього числа вже відгадано
        const config = GridConfigs[GameState.gridSize];
        const solvedForThisTarget = GameState.pieces.filter(p => p.value === target && p.solved).length;
        if (solvedForThisTarget === config.piecesPerTarget) {
            btn.classList.add('solved');
        }

        btn.textContent = target;
        btn.addEventListener('click', () => {
            if (GameState.activeTarget !== target) {
                GameState.activeTarget = target;
                SoundPlayer.playPop();

                // Оновлюємо активний клас у кнопках
                document.querySelectorAll('.target-btn').forEach(b => {
                    b.classList.remove('active');
                    if (parseInt(b.textContent, 10) === target) {
                        b.classList.add('active');
                    }
                });
            }
        });

        container.appendChild(btn);
    });
}

// Допоміжна функція малювання кривої краю пазла в SVG
function drawEdgePath(A, B, type) {
    if (type === 'flat') {
        return `L ${B.x},${B.y}`;
    }
    const Vx = B.x - A.x;
    const Vy = B.y - A.y;
    const L = Math.sqrt(Vx * Vx + Vy * Vy);
    const Tx = Vx / L;
    const Ty = Vy / L;
    const Nx = Ty;
    const Ny = -Tx;
    const s = (type === 'tab') ? 1 : -1;

    // Розрахунок точки зміщення
    function p(u, v) {
        const x = A.x + u * Vx + v * L * s * Nx;
        const y = A.y + u * Vy + v * L * s * Ny;
        return `${x.toFixed(2)} ${y.toFixed(2)}`;
    }

    // Класичний пазловий виріз за кривими Безьє
    return `L ${p(0.40, 0)} ` +
        `C ${p(0.42, 0.05)}, ${p(0.34, 0.10)}, ${p(0.35, 0.15)} ` +
        `C ${p(0.36, 0.22)}, ${p(0.44, 0.20)}, ${p(0.50, 0.20)} ` +
        `C ${p(0.56, 0.20)}, ${p(0.64, 0.22)}, ${p(0.65, 0.15)} ` +
        `C ${p(0.66, 0.10)}, ${p(0.58, 0.05)}, ${p(0.60, 0)} ` +
        `L ${B.x.toFixed(2)} ${B.y.toFixed(2)}`;
}

// Генерація рядка шляху `d` для шматочка пазла
function generatePiecePath(edges) {
    // Внутрішній прямокутник від (17.5, 17.5) до (117.5, 117.5) - розмір 100х100
    const A_top = { x: 17.5, y: 17.5 };
    const B_top = { x: 117.5, y: 17.5 };

    const A_right = { x: 117.5, y: 17.5 };
    const B_right = { x: 117.5, y: 117.5 };

    const A_bottom = { x: 117.5, y: 117.5 };
    const B_bottom = { x: 17.5, y: 117.5 };

    const A_left = { x: 17.5, y: 117.5 };
    const B_left = { x: 17.5, y: 17.5 };

    let d = `M ${A_top.x} ${A_top.y} `;
    d += drawEdgePath(A_top, B_top, edges.top) + ' ';
    d += drawEdgePath(A_right, B_right, edges.right) + ' ';
    d += drawEdgePath(A_bottom, B_bottom, edges.bottom) + ' ';
    d += drawEdgePath(A_left, B_left, edges.left);
    return d;
}

// Рендеринг сітки пазлів
function renderPuzzleGrid() {
    const grid = document.getElementById('puzzleGrid');
    grid.innerHTML = '';

    GameState.pieces.forEach(piece => {
        const cell = document.createElement('div');
        cell.className = 'puzzle-cell';
        cell.id = piece.id;

        // Генеруємо SVG
        const pathData = generatePiecePath(piece.edges);

        cell.innerHTML = `
            <svg viewBox="0 0 135 135">
                <path d="${pathData}"></path>
                <!-- Текст виразу центрований у комірці (координати центру cell 100х100 в viewBox 135x135 - це 67.5, 67.5) -->
                <text x="67.5" y="67.5" dominant-baseline="middle" text-anchor="middle">${piece.expression}</text>
            </svg>
        `;

        cell.addEventListener('click', () => onPieceClicked(piece));
        grid.appendChild(cell);
    });
}

// Обробка кліку на шматочок пазла
function onPieceClicked(piece) {
    if (piece.solved || GameState.isCompleted) return;

    const cellElement = document.getElementById(piece.id);

    // Перевіряємо відповідність
    if (piece.value === GameState.activeTarget) {
        // Успіх! Пазл відкрито
        piece.solved = true;
        GameState.solvedCount++;
        SoundPlayer.playSuccess();

        // Візуально скриваємо пазл
        cellElement.classList.add('solved');

        // Оновлюємо інтерфейс
        updateProgressDisplay();
        checkTargetStatus(piece.value);

        // Перевірка завершення всієї гри
        if (GameState.solvedCount === GameState.gridSize) {
            GameState.isCompleted = true;
            setTimeout(triggerVictory, 700);
        }
    } else {
        // Помилка! Пазл трясеться
        SoundPlayer.playError();
        cellElement.classList.add('shake');

        // Знімаємо клас після закінчення анімації тряски
        setTimeout(() => {
            cellElement.classList.remove('shake');
        }, 500);
    }
}

// Оновлення лічильника відгаданих пазлів
function updateProgressDisplay() {
    const val = document.getElementById('progressValue');
    val.textContent = `${GameState.solvedCount} / ${GameState.gridSize}`;
}

// Перевірка чи закриті всі деталі для конкретної цифри
function checkTargetStatus(targetValue) {
    const config = GridConfigs[GameState.gridSize];
    const solvedForThisTarget = GameState.pieces.filter(p => p.value === targetValue && p.solved).length;

    if (solvedForThisTarget === config.piecesPerTarget) {
        // Знаходимо кнопку цілі і відмічаємо її як solved
        document.querySelectorAll('.target-btn').forEach(btn => {
            if (parseInt(btn.textContent, 10) === targetValue) {
                btn.classList.add('solved');
            }
        });

        // Автоматично перемикаємося на наступну незакриту ціль (для зручності дитини)
        const unsolvedTargets = GameState.targets.filter(t => {
            const solvedCount = GameState.pieces.filter(p => p.value === t && p.solved).length;
            return solvedCount < config.piecesPerTarget;
        });

        if (unsolvedTargets.length > 0 && GameState.activeTarget === targetValue) {
            setTimeout(() => {
                // Перемикаємо на першу ліпшу незакриту ціль
                const nextTarget = unsolvedTargets[0];
                GameState.activeTarget = nextTarget;
                SoundPlayer.playPop();

                document.querySelectorAll('.target-btn').forEach(b => {
                    b.classList.remove('active');
                    if (parseInt(b.textContent, 10) === nextTarget) {
                        b.classList.add('active');
                    }
                });
            }, 600);
        }
    }
}

// Запуск перемоги
function triggerVictory() {
    SoundPlayer.playFanfare();

    // Встановлюємо картинку для модалки перемоги
    const victoryImg = document.getElementById('victoryImg');
    victoryImg.src = `assets/${GameState.bgImage}.png`;

    const victoryModal = document.getElementById('victoryModal');
    victoryModal.classList.add('show');

    Confetti.start();
}

// Нова гра
function startNewGame() {
    document.getElementById('victoryModal').classList.remove('show');
    document.getElementById('settingsModal').classList.remove('show');
    initGameBoard();
}

// Ініціалізація подій
document.addEventListener('DOMContentLoaded', () => {
    // Завантажуємо збережені налаштування
    loadSettings();

    // Перший запуск гри
    initGameBoard();

    // Кнопки меню та повного екрану
    const menuBtn = document.getElementById('menuBtn');
    const fullscreenBtn = document.getElementById('fullscreenBtn');
    const newGameBtn = document.getElementById('newGameBtn');
    const headerMobileNewGameBtn = document.getElementById('headerMobileNewGameBtn');

    // Кнопки модалок
    const startBtn = document.getElementById('startBtn');
    const instructionModal = document.getElementById('instructionModal');
    const settingsModal = document.getElementById('settingsModal');
    const applySettingsBtn = document.getElementById('applySettingsBtn');
    const cancelSettingsBtn = document.getElementById('cancelSettingsBtn');
    const victoryNewGameBtn = document.getElementById('victoryNewGameBtn');

    // Початок гри (закриття інструкцій)
    if (startBtn && instructionModal) {
        startBtn.addEventListener('click', () => {
            SoundPlayer.playPop();
            instructionModal.classList.remove('show');
        });
    }

    // Меню налаштувань
    menuBtn.addEventListener('click', () => {
        SoundPlayer.playPop();
        settingsModal.classList.add('show');
    });

    cancelSettingsBtn.addEventListener('click', () => {
        SoundPlayer.playPop();
        settingsModal.classList.remove('show');
        loadSettings(); // Скидаємо до попередньо збережених
    });

    applySettingsBtn.addEventListener('click', () => {
        SoundPlayer.playSuccess();
        saveSettings();
        settingsModal.classList.remove('show');
        initGameBoard();
    });

    // Закриття налаштувань по кліку поза вікном
    settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            settingsModal.classList.remove('show');
            loadSettings();
        }
    });

    // Нова гра
    const handleNewGame = () => {
        SoundPlayer.playPop();
        if (confirm("Розпочати нову гру та скинути поточний прогрес?")) {
            startNewGame();
        }
    };

    newGameBtn.addEventListener('click', handleNewGame);
    headerMobileNewGameBtn.addEventListener('click', handleNewGame);
    victoryNewGameBtn.addEventListener('click', startNewGame);

    // Повноекранний режим
    fullscreenBtn.addEventListener('click', () => {
        SoundPlayer.playPop();
        if (window.SharedLogic && typeof window.SharedLogic.toggleFullscreen === 'function') {
            window.SharedLogic.toggleFullscreen();
        } else {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(err => console.error(err));
            } else {
                document.exitFullscreen();
            }
        }
    });
});
