/**
 * Лопни правильну кульку: Бровко і Мурчик
 * Удвох: кожен гравець має свій приклад і чотири кульки.
 * Один: за другого героя грає комп’ютер.
 * Раунд виграє той, хто першим лопне PAWS правильних кульок.
 */

const PLAYERS = ['brovko', 'murchyk'];
const NAMES = { brovko: 'Бровко', murchyk: 'Мурчик' };

// Для кожної складності: secs — приблизний час дитини на один приклад,
// time — тривалість раунду (звичайний темп)
const LEVELS = {
    easy10: { secs: 4, time: 30 },
    easy20: { secs: 6, time: 45 },
    easy100: { secs: 12, time: 60 },
    easy1000: { secs: 20, time: 90 },
    multTable: { secs: 5, time: 30 },
    multDivTable: { secs: 6, time: 45 },
    all100: { secs: 12, time: 75 },
    all1000: { secs: 30, time: 120 }
};
const PACE = { fast: 0.7, normal: 1, calm: 1.5, none: 0 };
// Комп'ютер лопає кульку раз на secs * коефіцієнт
const OPPONENTS = { weak: 2, normal: 1.4, strong: 1 };
const PAWS = 3;
const COLORS = ['blue', 'green', 'orange', 'purple', 'yellow'];
const WRONG_PAUSE = 1200;
const CORRECT_PAUSE = 700;
const ROUND_PAUSE = 2200;
const STORAGE = 'balloon_pop_';

const settings = {
    mode: 'duo', hero: 'brovko', opponent: 'normal',
    difficulty: 'easy10', rounds: 5, pace: 'normal', sound: true
};

const state = {
    round: 1,
    results: [],          // переможець кожного зіграного раунду або 'draw'
    timeLeft: 0,
    playing: false,
    paused: true,
    started: false,
    finished: false,
    timers: [],
    players: {}
};

const $ = (selector, root = document) => root.querySelector(selector);

const level = () => LEVELS[settings.difficulty];
const cpuId = () => settings.mode === 'solo' ? PLAYERS.find(id => id !== settings.hero) : null;
const roundSeconds = (difficulty, pace) => Math.round(LEVELS[difficulty].time * PACE[pace] / 5) * 5;

/* ---------- Приклади ---------- */

function generateProblem(difficulty) {
    const rand = SharedLogic.randomInt;
    const pick = list => list[rand(0, list.length - 1)];

    const limit = { easy10: 10, easy20: 20, easy100: 100, easy1000: 1000, all100: 100, all1000: 1000 }[difficulty];
    let ops = ['+', '−'];
    if (difficulty === 'multTable') ops = ['×'];
    if (difficulty === 'multDivTable') ops = ['×', '÷'];
    if (difficulty === 'all100' || difficulty === 'all1000') ops = ['+', '−', '×', '÷'];

    const op = pick(ops);
    let a, b, answer;

    if (op === '+') {
        answer = rand(2, limit);
        a = rand(1, answer - 1);
        b = answer - a;
    } else if (op === '−') {
        a = rand(2, limit);
        b = rand(1, a);
        answer = a - b;
    } else {
        // Таблиця множення; у режимі "до 1000" один множник двоцифровий
        const x = rand(2, difficulty === 'all1000' ? 9 : 10);
        const y = difficulty === 'all1000' ? rand(11, 99) : rand(2, 10);
        if (op === '×') {
            [a, b] = Math.random() < 0.5 ? [x, y] : [y, x];
            answer = x * y;
        } else {
            a = x * y;
            b = x;
            answer = y;
        }
    }

    return { text: `${a} ${op} ${b} =`, answer, a, b, limit: limit || 100 };
}

/* ---------- Звуки та конфеті ---------- */

let audioCtx = null;

function tone(freqs, type = 'triangle', gap = 0.08, length = 0.22) {
    if (!settings.sound) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audioCtx = audioCtx || new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    freqs.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const start = audioCtx.currentTime + i * gap;
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.18, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + length);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + length);
    });
}

const sounds = {
    correct: () => tone([523, 784]),
    pop: () => tone([900, 300], 'square', 0.03, 0.08),
    wrong: () => tone([180, 130], 'sawtooth', 0.1),
    round: () => tone([523, 659, 784, 1047], 'triangle', 0.1, 0.35)
};

let confettiFrame = null;

function stopConfetti() {
    cancelAnimationFrame(confettiFrame);
    const canvas = $('#confettiCanvas');
    canvas.width = canvas.height = 0;
}

function startConfetti() {
    stopConfetti();
    const canvas = $('#confettiCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#FF6B6B', '#FFD93D', '#6BCB77', '#4D96FF', '#FF85B3'];
    const pieces = Array.from({ length: 140 }, () => ({
        x: Math.random() * canvas.width,
        y: -Math.random() * canvas.height,
        size: 6 + Math.random() * 8,
        speed: 2 + Math.random() * 3,
        color: colors[Math.floor(Math.random() * colors.length)]
    }));
    const end = performance.now() + 5000;

    (function draw(now) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pieces.forEach(p => {
            p.y += p.speed;
            if (p.y > canvas.height) p.y = -p.size;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x + Math.sin(p.y / 30) * 8, p.y, p.size, p.size * 0.6);
        });
        if (now < end) confettiFrame = requestAnimationFrame(draw);
        else stopConfetti();
    })(performance.now());
}

// Правильна відповідь і три схожі неправильні, усі в межах рівня
function makeChoices({ answer, a, b, limit }) {
    const near = [1, -1, 2, -2, 10, -10].map(d => answer + d).concat(a, b, Math.abs(a - b))
        .filter(n => n >= 0 && n <= limit && n !== answer);
    const choices = new Set([answer]);
    SharedLogic.shuffleArray(near);
    for (const n of near) {
        if (choices.size < 4) choices.add(n);
    }
    while (choices.size < 4) choices.add(SharedLogic.randomInt(0, Math.min(limit, answer + 10)));
    const list = [...choices];
    SharedLogic.shuffleArray(list);
    return list;
}

/* ---------- Перебіг гри ---------- */

function later(fn, ms) {
    state.timers.push(setTimeout(fn, ms));
}

function newQuestion(id) {
    const player = state.players[id];
    let problem = generateProblem(settings.difficulty);
    // Не повторювати попередній приклад
    for (let i = 0; i < 5 && player.problem && problem.text === player.problem.text; i++) {
        problem = generateProblem(settings.difficulty);
    }
    player.problem = problem;
    player.locked = id === cpuId();
    player.questionEl.textContent = problem.text;
    player.questionEl.classList.toggle('long', problem.text.length > 9);

    const colors = [...COLORS];
    SharedLogic.shuffleArray(colors);
    const choices = makeChoices(problem);
    player.balloons.forEach((balloon, i) => {
        balloon.className = 'balloon';
        balloon.dataset.value = choices[i];
        $('img', balloon).src = `assets/balloon_${colors[i]}.png`;
        const label = $('span', balloon);
        label.textContent = choices[i];
        label.classList.toggle('wide', choices[i] > 99);
    });

    if (id === cpuId()) resetCpu();
}

function renderPaws(id) {
    const player = state.players[id];
    player.paws.forEach((paw, i) => paw.classList.toggle('on', i < player.score));
}

function renderDots() {
    const dots = $('#dots');
    dots.innerHTML = '';
    for (let i = 0; i < settings.rounds; i++) {
        const dot = document.createElement('i');
        dot.className = state.results[i] || (i === state.round - 1 ? 'current' : '');
        dots.appendChild(dot);
    }
}

function renderTimer() {
    const timed = settings.pace !== 'none';
    const total = roundSeconds(settings.difficulty, settings.pace);
    const left = timed ? state.timeLeft / total * 360 : 360;
    const time = timed ? SharedLogic.formatTime(state.timeLeft).padStart(5, '0') : '∞';

    document.querySelectorAll('.clock i').forEach(el =>
        el.style.background = `conic-gradient(var(--wedge) ${left}deg, transparent 0)`);
    document.querySelectorAll('.clock-time').forEach(el => {
        el.textContent = time;
        el.classList.toggle('low-time', timed && state.timeLeft <= 5);
    });
}

function setInstruction(text) {
    $('#instruction').textContent = text;
}

function startRound() {
    state.timeLeft = roundSeconds(settings.difficulty, settings.pace);
    state.playing = true;

    $('#banner').hidden = true;
    $('#roundLabel').textContent = `Раунд ${state.round} з ${settings.rounds}`;
    setInstruction('Натисни на кульку з правильною відповіддю!');
    renderDots();
    renderTimer();
    PLAYERS.forEach(id => {
        state.players[id].score = 0;
        renderPaws(id);
        newQuestion(id);
    });
}

function tick() {
    if (!state.playing || state.paused || settings.pace === 'none') return;
    state.timeLeft--;
    renderTimer();
    if (state.timeLeft <= 0) endRound();
}

function endRound() {
    state.playing = false;
    const { brovko, murchyk } = state.players;
    const winner = brovko.score > murchyk.score ? 'brovko' : murchyk.score > brovko.score ? 'murchyk' : null;
    if (winner) state.players[winner].wins++;
    state.results.push(winner || 'draw');
    renderDots();
    sounds.round();

    const banner = $('#banner');
    banner.textContent = winner ? `Раунд виграв ${NAMES[winner]}! 🎉` : 'Нічия! 🤝';
    banner.hidden = false;

    later(nextRound, ROUND_PAUSE);
}

function nextRound() {
    // Поки відкриті налаштування, чекаємо
    if (state.paused) return later(nextRound, 300);
    if (state.round >= settings.rounds) return endGame();
    state.round++;
    startRound();
}

function endGame() {
    state.finished = true;
    const { brovko, murchyk } = state.players;
    const winner = brovko.wins > murchyk.wins ? 'brovko' : murchyk.wins > brovko.wins ? 'murchyk' : null;

    const cpu = cpuId();
    let title = winner ? `Переміг ${NAMES[winner]}! 🏆` : 'Дружна нічия! 🤝';
    if (cpu && winner) title = winner === cpu ? `Переміг ${NAMES[cpu]}. Спробуй ще! 💪` : 'Твоя перемога! 🏆';
    $('#resultsTitle').textContent = title;
    $('#nameBrovko').textContent = NAMES.brovko + (cpu === 'brovko' ? ' 🤖' : '');
    $('#nameMurchyk').textContent = NAMES.murchyk + (cpu === 'murchyk' ? ' 🤖' : '');
    const img = $('#winnerImg');
    img.hidden = !winner;
    if (winner) img.src = `assets/${winner}.png`;

    $('#winsBrovko').textContent = brovko.wins;
    $('#winsMurchyk').textContent = murchyk.wins;
    $('#correctBrovko').textContent = brovko.correct;
    $('#correctMurchyk').textContent = murchyk.correct;
    $('#wrongBrovko').textContent = cpu === 'brovko' ? '—' : brovko.wrong;
    $('#wrongMurchyk').textContent = cpu === 'murchyk' ? '—' : murchyk.wrong;

    SharedLogic.showModal('resultsModal');
    if (!cpu || winner !== cpu) startConfetti();
}

function newGame() {
    state.timers.forEach(clearTimeout);
    state.timers = [];
    stopConfetti();
    PLAYERS.forEach(id => Object.assign(state.players[id], { wins: 0, correct: 0, wrong: 0 }));
    state.round = 1;
    state.results = [];
    state.paused = false;
    state.started = true;
    state.finished = false;

    SharedLogic.hideModal('settingsModal');
    SharedLogic.hideModal('resultsModal');
    PLAYERS.forEach(id => $(`.player-${id}`).classList.toggle('cpu', id === cpuId()));
    startRound();
}

/* ---------- Відповіді ---------- */

function pressBalloon(id, balloon) {
    const player = state.players[id];
    if (!state.playing || state.paused || player.locked) return;
    player.locked = true;
    const round = state.round;
    const sameRound = () => state.playing && state.round === round;

    if (Number(balloon.dataset.value) === player.problem.answer) {
        popBalloon(id, balloon, sameRound);
    } else {
        player.wrong++;
        balloon.classList.add('wrong');
        sounds.wrong();
        // Після помилки новий приклад, щоб не вгадувати перебором
        later(() => sameRound() && newQuestion(id), WRONG_PAUSE);
    }
}

function popBalloon(id, balloon, sameRound) {
    const player = state.players[id];
    player.correct++;
    player.score++;
    balloon.classList.add('popped');
    sounds.pop();
    sounds.correct();
    renderPaws(id);
    setInstruction(`${id === cpuId() ? 'Не відставай!' : GameEngine.getRandomPhrase(true)} ${NAMES[id]} лопає кульку!`);

    if (player.score >= PAWS) endRound();
    else later(() => sameRound() && newQuestion(id), CORRECT_PAUSE);
}

/* ---------- Комп'ютерний суперник ---------- */

function resetCpu() {
    const player = state.players[cpuId()];
    player.elapsed = 0;
    // Трохи випадковості, щоб комп'ютер не грав рівно за годинником
    player.delay = level().secs * OPPONENTS[settings.opponent] * (0.8 + Math.random() * 0.4);
    player.barEl.style.width = '0';
}

function cpuTick() {
    const id = cpuId();
    if (!id || !state.playing || state.paused) return;
    const player = state.players[id];
    if (player.elapsed >= player.delay) return;   // чекаємо на новий приклад

    player.elapsed += 0.1;
    player.barEl.style.width = `${Math.min(100, player.elapsed / player.delay * 100)}%`;

    if (player.elapsed >= player.delay) {
        const round = state.round;
        const right = player.balloons.find(b => Number(b.dataset.value) === player.problem.answer);
        popBalloon(id, right, () => state.playing && state.round === round);
    }
}

function buildPlayer(id) {
    const root = $(`.player-${id}`);
    const paw = id === 'brovko' ? 'paw_blue' : 'paw_red';
    root.innerHTML = `
        <div class="panel-bg"></div>
        <div class="avatar"><img src="assets/${id}.png" alt=""></div>
        <div class="player-name">${NAMES[id]}</div>
        <div class="paws">${`<img src="assets/${paw}.png" alt="">`.repeat(PAWS)}</div>
        <div class="question"></div>
        <div class="clock"><i></i></div>
        <div class="clock-time"></div>
        <div class="progress"><i></i></div>
        <div class="balloons"></div>`;

    const balloons = Array.from({ length: 4 }, () => {
        const btn = document.createElement('button');
        btn.className = 'balloon';
        btn.innerHTML = '<img alt=""><span></span><img class="burst" src="assets/balloon_pop.png" alt="">';
        // pointerdown, щоб двоє гравців могли натискати одночасно
        btn.addEventListener('pointerdown', e => {
            e.preventDefault();
            pressBalloon(id, btn);
        });
        // Enter / пробіл з клавіатури
        btn.addEventListener('click', e => { if (e.detail === 0) pressBalloon(id, btn); });
        $('.balloons', root).appendChild(btn);
        return btn;
    });

    state.players[id] = {
        wins: 0, correct: 0, wrong: 0, score: 0, locked: true, problem: null,
        elapsed: 0, delay: 0, balloons,
        paws: [...root.querySelectorAll('.paws img')],
        questionEl: $('.question', root),
        barEl: $('.progress i', root)
    };
}

/* ---------- Налаштування та екран ---------- */

const SAVED = ['mode', 'hero', 'opponent', 'difficulty', 'rounds', 'pace'];

const formValue = name => $(`input[name="${name}"]:checked`).value;

function loadSettings() {
    SAVED.forEach(name => {
        const value = localStorage.getItem(STORAGE + name);
        // Беремо лише значення, які є серед варіантів форми
        if (value && $(`input[name="${name}"][value="${value}"]`)) {
            settings[name] = name === 'rounds' ? Number(value) : value;
        }
    });
    settings.sound = localStorage.getItem(STORAGE + 'sound') !== 'off';
}

function syncSettingsForm() {
    SAVED.forEach(name => $(`input[name="${name}"][value="${settings[name]}"]`).checked = true);
    updateSettingsForm();
}

// Показує поля соло-режиму та пояснює, скільки триватиме гра
function updateSettingsForm() {
    const solo = formValue('mode') === 'solo';
    document.querySelectorAll('[data-solo]').forEach(el => el.hidden = !solo);

    const difficulty = formValue('difficulty');
    const pace = formValue('pace');
    let hint = `Щоб виграти раунд, першим лопни ${PAWS} правильні кульки.`;
    if (pace !== 'none') {
        const seconds = roundSeconds(difficulty, pace);
        const minutes = Math.ceil(seconds * Number(formValue('rounds')) / 60);
        hint += ` Раунд — ${seconds} с, уся гра — до ${minutes} хв.`;
    }
    $('#paceHint').textContent = hint;
}

function applySettings() {
    SAVED.forEach(name => {
        const value = formValue(name);
        settings[name] = name === 'rounds' ? Number(value) : value;
        localStorage.setItem(STORAGE + name, value);
    });
    newGame();
}

function openSettings() {
    state.paused = true;
    syncSettingsForm();
    $('#cancelSettingsBtn').hidden = !state.started;
    $('#applySettingsBtn').textContent = state.started ? 'Застосувати' : 'Грати';
    SharedLogic.hideModal('resultsModal');
    SharedLogic.showModal('settingsModal');
}

function closeSettings() {
    SharedLogic.hideModal('settingsModal');
    // Якщо гру вже завершено, повертаємо екран результатів
    if (state.finished) SharedLogic.showModal('resultsModal');
    state.paused = false;
}

function renderSoundButton() {
    $('#soundBtn').classList.toggle('muted', !settings.sound);
}

// Масштабує сцену під екран
function fitStage() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const portrait = vw < vh;
    const scale = Math.min(vw / (portrait ? 900 : 1600), vh / (portrait ? 1600 : 900));
    const stage = $('#stage');
    stage.classList.toggle('portrait', portrait);
    stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}

function init() {
    PLAYERS.forEach(buildPlayer);
    loadSettings();
    syncSettingsForm();
    renderSoundButton();
    fitStage();
    window.addEventListener('resize', fitStage);

    $('#settingsModal').addEventListener('change', updateSettingsForm);
    $('#menuBtn').addEventListener('click', openSettings);
    $('#resultsSettingsBtn').addEventListener('click', openSettings);
    $('#cancelSettingsBtn').addEventListener('click', closeSettings);
    $('#applySettingsBtn').addEventListener('click', applySettings);
    $('#newGameBtn').addEventListener('click', () => state.started ? newGame() : openSettings());
    $('#resultsNewGameBtn').addEventListener('click', newGame);
    $('#fullscreenBtn').addEventListener('click', () => SharedLogic.toggleFullscreen());
    $('#soundBtn').addEventListener('click', () => {
        settings.sound = !settings.sound;
        localStorage.setItem(STORAGE + 'sound', settings.sound ? 'on' : 'off');
        renderSoundButton();
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'f' || e.key === 'F') SharedLogic.toggleFullscreen();
    });

    renderDots();
    renderTimer();
    setInterval(tick, 1000);
    setInterval(cpuTick, 100);
}

document.addEventListener('DOMContentLoaded', init);
