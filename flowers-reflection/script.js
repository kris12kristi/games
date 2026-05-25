/**
 * Рефлексія навчального року - Гра «Квіточки» в стилі Бровка та Мурчика
 * Скрипт керування ігровою логікою, звуками та конфетті
 */

// Базовий список запитань для рефлексії (30 штук)
const REFLECTIONS = [
    "Який день цього навчального року був для тебе найвеселішим?",
    "Чого нового ти навчився / навчилася цього року, чим пишаєшся?",
    "Хто став твоїм найкращим другом або приємним відкриттям цього року?",
    "Яка книжка чи розповідь, прочитана в класі, тобі запам'яталася найбільше?",
    "Яку добру справу ти зробив / зробила для однокласників чи вчителя?",
    "Який предмет (урок) став твоїм найулюбленішим і чому?",
    "Яка шкільна екскурсія чи свято тобі найбільше сподобалися?",
    "Що було для тебе найскладнішим цього року, і як ти з цим впорався / впоралася?",
    "Якби ти міг / могла змінити одну подію цього року, що б це було?",
    "За що ти хочеш подякувати своєму вчителю / своїй вчительці?",
    "Яку найцікавішу гру ти грав / грала з друзями на перерві?",
    "Яке твоє найбільше досягнення у спорті, творчості чи навчанні цього року?",
    "Опиши цей навчальний рік трьома веселими словами!",
    "Яку пораду ти дав би собі на початку цього навчального року?",
    "Що тебе найбільше здивувало або вразило за цей рік?",
    "Яку нову суперздібність або навичку ти хотів би / хотіла б отримати в наступному році?",
    "Яка спільна робота з однокласниками тобі запам'яталася найбільше?",
    "Хто з однокласників найбільше допомагав тобі або підтримував цього року?",
    "Яка пісня, гра чи руханка була твоєю улюбленою на уроках?",
    "Яку цікаву таємницю чи науковий факт ти дізнався / дізналася цього року?",
    "Як ти змінився / змінилася з вересня: став вищим, сміливішим, розумнішим?",
    "Яка творча робота (малюнок, виріб) була твоєю найкращою цього року?",
    "Які плани в тебе на літні канікули: куди мрієш поїхати або що зробити?",
    "Що тобі подобалося робити в класі найбільше в дощові дні?",
    "Яка подія в школі змусила тебе сміятися найсильніше?",
    "Чим наш клас відрізняється від інших, яка наша особливість?",
    "Що ти робитимеш у перший день літніх канікул?",
    "Яка найскладніша задача чи тему ти зміг / змогла зрозуміти цього року?",
    "Якби ти малював / малювала картину про цей рік, які кольори ти б обрав / обрала?",
    "Що ти побажаєш своїм однокласникам на літні канікули?"
];

// Ігровий стан
const GameState = {
    flowerCount: 30,
    useSound: true,
    shuffle: true,
    questions: [],
    visited: new Set(),
    activeFlowerIndex: null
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
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.1);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.1);
    },

    playSuccess: function () {
        if (!GameState.useSound) return;
        this.init();
        const now = this.ctx.currentTime;
        
        // Граємо мажорний тризвук швидким перебором (арпеджіо)
        const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const start = now + (idx * 0.08);

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);

            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(0.2, start + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.01, start + 0.3);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(start);
            osc.stop(start + 0.3);
        });
    },

    playFanfare: function () {
        if (!GameState.useSound) return;
        this.init();
        const now = this.ctx.currentTime;

        // Святковий акорд (фанфари)
        const chords = [261.63, 329.63, 392.00, 523.25, 659.25]; // C4, E4, G4, C5, E5
        chords.forEach((freq) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            // Додамо трохи вібрато
            osc.frequency.linearRampToValueAtTime(freq + 5, now + 0.2);
            osc.frequency.linearRampToValueAtTime(freq - 5, now + 0.4);
            osc.frequency.linearRampToValueAtTime(freq, now + 0.6);

            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(0.15, now + 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 1.5);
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
        
        // Створюємо стартові часточки
        for (let i = 0; i < 150; i++) {
            this.particles.push(this.createParticle());
            this.particles[i].y = Math.random() * this.canvas.height; // розподілимо по екрану спочатку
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

        // Додаємо нові часточки по ходу
        if (this.particles.length < 180) {
            this.particles.push(this.createParticle());
        }

        this.particles.forEach((p, idx) => {
            p.y += p.speedY;
            p.x += p.speedX + Math.sin(p.y / 30) * 0.5; // розгойдування в сторони
            p.rotation += p.rotationSpeed;

            this.ctx.save();
            this.ctx.translate(p.x, p.y);
            this.ctx.rotate((p.rotation * Math.PI) / 180);
            this.ctx.fillStyle = p.color;
            
            // Малюємо квадратик конфетті
            this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            this.ctx.restore();

            // Видаляємо часточки, які вилетіли за екран
            if (p.y > this.canvas.height) {
                this.particles[idx] = this.createParticle();
            }
        });

        requestAnimationFrame(() => this.loop());
    }
};

// Перемішування масиву (Фішер-Єйтс)
function shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Завантаження збережених налаштувань
function loadSettings() {
    const savedCount = localStorage.getItem('flowers_count');
    if (savedCount) GameState.flowerCount = parseInt(savedCount, 10);

    const savedSound = localStorage.getItem('flowers_sound');
    if (savedSound) GameState.useSound = (savedSound === 'on');

    const savedShuffle = localStorage.getItem('flowers_shuffle');
    if (savedShuffle) GameState.shuffle = (savedShuffle === 'yes');

    // Відображаємо збережені налаштування у формі
    document.querySelectorAll(`input[name="flowerCount"][value="${GameState.flowerCount}"]`).forEach(el => el.checked = true);
    document.querySelectorAll(`input[name="soundToggle"][value="${GameState.useSound ? 'on' : 'off'}"]`).forEach(el => el.checked = true);
    document.querySelectorAll(`input[name="shuffleToggle"][value="${GameState.shuffle ? 'yes' : 'no'}"]`).forEach(el => el.checked = true);
}

// Збереження налаштувань
function saveSettings() {
    const countRadio = document.querySelector('input[name="flowerCount"]:checked');
    if (countRadio) {
        GameState.flowerCount = parseInt(countRadio.value, 10);
        localStorage.setItem('flowers_count', GameState.flowerCount);
    }

    const soundRadio = document.querySelector('input[name="soundToggle"]:checked');
    if (soundRadio) {
        GameState.useSound = (soundRadio.value === 'on');
        localStorage.setItem('flowers_sound', soundRadio.value);
    }

    const shuffleRadio = document.querySelector('input[name="shuffleToggle"]:checked');
    if (shuffleRadio) {
        GameState.shuffle = (shuffleRadio.value === 'yes');
        localStorage.setItem('flowers_shuffle', shuffleRadio.value);
    }
}

// Генерація квіточок у сітку
function generateFlowers() {
    const grid = document.getElementById('flowersGrid');
    grid.innerHTML = '';
    
    // Підготовка списку запитань
    let pool = [...REFLECTIONS];
    if (GameState.shuffle) {
        pool = shuffleArray(pool);
    }
    
    // Беремо потрібну кількість запитань
    GameState.questions = pool.slice(0, GameState.flowerCount);
    GameState.visited.clear();
    GameState.activeFlowerIndex = null;

    // Зміна кількості колонок сітки відповідно до кількості квітів
    grid.className = 'flowers-grid';
    if (GameState.flowerCount === 12) {
        grid.style.gridTemplateColumns = 'repeat(4, 1fr)';
    } else if (GameState.flowerCount === 18) {
        grid.style.gridTemplateColumns = 'repeat(6, 1fr)';
    } else if (GameState.flowerCount === 24) {
        grid.style.gridTemplateColumns = 'repeat(6, 1fr)';
    } else { // 30
        grid.style.gridTemplateColumns = 'repeat(6, 1fr)';
    }

    // Рендеримо квіти
    for (let i = 0; i < GameState.flowerCount; i++) {
        const flower = document.createElement('div');
        flower.className = 'flower-item float-anim';
        flower.setAttribute('data-index', i);
        
        // Розподіляємо фазу анімації випадковим чином для природного ефекту погойдування
        const delay = (Math.random() * -4).toFixed(2);
        flower.style.animationDelay = `${delay}s`;

        flower.innerHTML = `
            <div class="flower-img-wrapper">
                <img src="assets/flower.png" alt="Квіточка" class="flower-img">
            </div>
            <span class="flower-number">${i + 1}</span>
        `;

        flower.addEventListener('click', () => onFlowerClicked(i));
        grid.appendChild(flower);
    }

    updateProgress();
    Confetti.stop();
}

// Оновлення лічильника
function updateProgress() {
    const display = document.getElementById('progressValue');
    display.textContent = `${GameState.visited.size} / ${GameState.flowerCount}`;
}

// Обробка кліку по квіточці
function onFlowerClicked(index) {
    if (GameState.visited.has(index)) return;

    // Звук натискання
    SoundPlayer.playPop();

    // Запускаємо мікро-анімацію збільшення
    const flower = document.querySelector(`.flower-item[data-index="${index}"]`);
    if (flower) {
        flower.style.transform = 'scale(1.25) rotate(10deg)';
    }

    GameState.activeFlowerIndex = index;

    // Відкриваємо модалку з невеликою затримкою для кращої візуальної реакції
    setTimeout(() => {
        const modal = document.getElementById('questionModal');
        const numBadge = document.getElementById('modalQuestionNumber');
        const qText = document.getElementById('modalQuestionText');

        numBadge.textContent = index + 1;
        qText.textContent = GameState.questions[index];

        modal.classList.add('show');

        // Скидаємо трансформ після показу модалки
        if (flower) {
            flower.style.transform = '';
        }
    }, 150);
}

// Обробка закриття модалки запитання
function onQuestionModalClose() {
    const modal = document.getElementById('questionModal');
    modal.classList.remove('show');

    const idx = GameState.activeFlowerIndex;
    if (idx !== null && !GameState.visited.has(idx)) {
        // Звук успіху
        SoundPlayer.playSuccess();

        // Позначаємо як відвідану
        GameState.visited.add(idx);
        updateProgress();

        // Вимикаємо квіточку в DOM
        const flower = document.querySelector(`.flower-item[data-index="${idx}"]`);
        if (flower) {
            flower.classList.add('disabled');
        }

        GameState.activeFlowerIndex = null;

        // Перевіряємо завершення гри
        if (GameState.visited.size === GameState.flowerCount) {
            setTimeout(() => {
                triggerVictory();
            }, 600);
        }
    }
}

// Запуск перемоги
function triggerVictory() {
    SoundPlayer.playFanfare();
    
    // Показуємо модалку перемоги
    const victoryModal = document.getElementById('victoryModal');
    if (victoryModal) {
        victoryModal.classList.add('show');
    }

    // Запускаємо конфетті
    Confetti.start();
}

// Нова гра (Повний ресет)
function startNewGame() {
    // Закриваємо модалки
    document.getElementById('victoryModal').classList.remove('show');
    document.getElementById('questionModal').classList.remove('show');
    document.getElementById('settingsModal').classList.remove('show');
    
    Confetti.stop();
    generateFlowers();
}

// Ініціалізація сторінки та подій
document.addEventListener('DOMContentLoaded', () => {
    // Налаштування з пам'яті
    loadSettings();

    // Генерація квіточок
    generateFlowers();

    // Елементи керування
    const menuBtn = document.getElementById('menuBtn');
    const newGameBtn = document.getElementById('newGameBtn');
    const headerMobileNewGameBtn = document.getElementById('headerMobileNewGameBtn');
    const fullscreenBtn = document.getElementById('fullscreenBtn');
    
    const settingsModal = document.getElementById('settingsModal');
    const applySettingsBtn = document.getElementById('applySettingsBtn');
    const cancelSettingsBtn = document.getElementById('cancelSettingsBtn');
    
    const continueQuestionBtn = document.getElementById('continueQuestionBtn');
    const victoryNewGameBtn = document.getElementById('victoryNewGameBtn');

    // Кнопка меню налаштувань
    menuBtn.addEventListener('click', () => {
        SoundPlayer.playPop();
        settingsModal.classList.add('show');
    });

    // Скасування налаштувань
    cancelSettingsBtn.addEventListener('click', () => {
        SoundPlayer.playPop();
        settingsModal.classList.remove('show');
        // Повертаємо радіокнопки до поточного стану
        loadSettings();
    });

    // Застосування налаштувань
    applySettingsBtn.addEventListener('click', () => {
        SoundPlayer.playSuccess();
        saveSettings();
        settingsModal.classList.remove('show');
        generateFlowers();
    });

    // Кнопки нової гри
    const handleNewGame = () => {
        SoundPlayer.playPop();
        if (confirm("Розпочати нову гру та скинути весь прогрес?")) {
            startNewGame();
        }
    };
    newGameBtn.addEventListener('click', handleNewGame);
    headerMobileNewGameBtn.addEventListener('click', handleNewGame);
    victoryNewGameBtn.addEventListener('click', startNewGame);

    // Закриття запитання
    continueQuestionBtn.addEventListener('click', onQuestionModalClose);

    // Повноекранний режим (Shared logic)
    fullscreenBtn.addEventListener('click', () => {
        SoundPlayer.playPop();
        if (window.SharedLogic && typeof window.SharedLogic.toggleFullscreen === 'function') {
            window.SharedLogic.toggleFullscreen();
        } else {
            // Фолбек повноекранного режиму
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(err => console.error(err));
            } else {
                document.exitFullscreen();
            }
        }
    });

    // При кліку по затіненню модального вікна налаштувань закриваємо його
    settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            settingsModal.classList.remove('show');
            loadSettings();
        }
    });
});
