/**
 * Перетягування канату: Бровко vs Мурчик
 * Удвох: гравці відповідають одночасно, кожен на свій приклад.
 * Один: другий герой тягне канат сам (комп'ютер).
 * Правильна відповідь тягне канат на крок у бік гравця.
 */

const PLAYERS = ['brovko', 'murchyk'];
const NAMES = { brovko: 'Бровко', murchyk: 'Мурчик' };
const SIDE = { brovko: -1, murchyk: 1 };

// Для кожної складності: secs — приблизний час дитини на один приклад,
// steps — на скільки кроків треба випередити, time — тривалість раунду (звичайний темп)
const LEVELS = {
    easy10: { secs: 5, steps: 4, time: 30 },
    easy20: { secs: 7, steps: 4, time: 45 },
    easy100: { secs: 15, steps: 3, time: 60 },
    easy1000: { secs: 25, steps: 3, time: 120 },
    multTable: { secs: 7, steps: 4, time: 45 },
    multDivTable: { secs: 8, steps: 4, time: 45 },
    all100: { secs: 15, steps: 3, time: 75 },
    all1000: { secs: 35, steps: 2, time: 120 }
};
const PACE = { fast: 0.7, normal: 1, calm: 1.5, none: 0 };
// Комп'ютер тягне раз на secs * коефіцієнт
const OPPONENTS = { weak: 2, normal: 1.4, strong: 1 };
const ROPE_PX = 64;        // повний зсув героїв і каната
const MARKER_PX = 56;      // додатковий зсув покажчика, щоб крок було добре видно
const WRONG_PAUSE = 900;
const CORRECT_PAUSE = 350;
const ROUND_PAUSE = 2200;
const STORAGE = 'tug_of_war_';

const settings = {
    mode: 'duo', hero: 'brovko', opponent: 'normal',
    difficulty: 'easy10', rounds: 5, pace: 'normal', sound: true
};

const state = {
    round: 1,
    position: 0,          // < 0 веде Бровко, > 0 веде Мурчик
    timeLeft: 0,
    playing: false,
    paused: true,
    started: false,
    finished: false,
    timers: [],
    cpu: { elapsed: 0, delay: 0 },
    players: {}
};

let tickInterval = null;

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

    return { text: `${a} ${op} ${b} = ?`, answer };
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
    key: () => tone([520], 'sine', 0, 0.06),
    correct: () => tone([523, 784]),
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
    player.input = '';
    player.locked = false;
    if (id === cpuId()) {
        player.locked = true;
        player.questionEl.textContent = 'Думаю…';
        player.questionEl.classList.add('long');
        player.answerEl.className = 'answer thinking';
        player.answerEl.innerHTML = '<i></i>';
        return;
    }

    player.questionEl.textContent = problem.text;
    player.questionEl.classList.toggle('long', problem.text.length > 11);
    player.answerEl.textContent = '';
    player.answerEl.className = 'answer';
}

function renderScores() {
    PLAYERS.forEach(id => {
        document.querySelectorAll(`.score-${id}`).forEach(el => el.textContent = state.players[id].wins);
    });
}

function renderRope() {
    const share = state.position / level().steps;
    $('#tug').style.transform = `translateX(${share * ROPE_PX}px)`;
    $('.marker').style.transform = `translateX(${share * MARKER_PX}px)`;
}

function renderTimer() {
    const box = $('#timerBox');
    const timed = settings.pace !== 'none';
    const time = timed ? SharedLogic.formatTime(state.timeLeft).padStart(5, '0') : '∞';
    $('#timerValue').textContent = time;
    box.classList.toggle('low-time', timed && state.timeLeft <= 5);
}

function setInstruction(html) {
    $('#instruction').innerHTML = html;
}

function startRound() {
    state.position = 0;
    state.timeLeft = roundSeconds(settings.difficulty, settings.pace);
    state.playing = true;

    $('#banner').hidden = true;
    $('#roundLabel').textContent = `Раунд ${state.round} з ${settings.rounds}`;
    const cpu = cpuId();
    setInstruction(cpu
        ? `Ти — ${NAMES[settings.hero]}! Розв’язуй приклади<br>швидше, ніж тягне ${NAMES[cpu]}!`
        : 'Зараз тягнуть Бровко і Мурчик!<br>Розв’яжи приклад та допоможи перемогти!');
    resetCpu();
    renderRope();
    renderTimer();
    PLAYERS.forEach(newQuestion);
}

function tick() {
    if (!state.playing || state.paused || settings.pace === 'none') return;
    state.timeLeft--;
    renderTimer();
    if (state.timeLeft <= 0) endRound();
}

function endRound() {
    state.playing = false;
    const winner = state.position < 0 ? 'brovko' : state.position > 0 ? 'murchyk' : null;
    if (winner) state.players[winner].wins++;
    renderScores();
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
    if (winner) img.src = `assets/characters/${winner}_avatar.png`;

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
    state.paused = false;
    state.started = true;
    state.finished = false;

    SharedLogic.hideModal('settingsModal');
    SharedLogic.hideModal('resultsModal');
    PLAYERS.forEach(id => $(`.player-${id}`).classList.toggle('cpu', id === cpuId()));
    renderScores();
    startRound();
}

/* ---------- Відповіді ---------- */

function pressKey(id, key) {
    const player = state.players[id];
    if (!state.playing || state.paused || player.locked) return;

    if (key === 'clear') {
        player.input = '';
    } else if (key === 'confirm') {
        return submitAnswer(id);
    } else if (player.input.length < 4) {
        player.input = player.input === '0' ? key : player.input + key;
    }
    sounds.key();
    player.answerEl.textContent = player.input;
}

function submitAnswer(id) {
    const player = state.players[id];
    if (player.input === '') return;
    player.locked = true;
    const round = state.round;
    const sameRound = () => state.playing && state.round === round;

    if (Number(player.input) === player.problem.answer) {
        player.correct++;
        player.answerEl.classList.add('correct');
        sounds.correct();

        if (!pull(id)) later(() => sameRound() && newQuestion(id), CORRECT_PAUSE);
    } else {
        player.wrong++;
        player.answerEl.classList.add('wrong');
        sounds.wrong();

        later(() => {
            if (!sameRound()) return;
            player.input = '';
            player.locked = false;
            player.answerEl.textContent = '';
            player.answerEl.className = 'answer';
        }, WRONG_PAUSE);
    }
}

// Зсуває канат на крок; повертає true, якщо раунд виграно
function pull(id) {
    state.position += SIDE[id];
    renderRope();
    const tug = $('#tug');
    tug.classList.remove('pulling');
    void tug.offsetWidth;
    tug.classList.add('pulling');
    const phrase = id === cpuId() ? 'Не відставай!' : GameEngine.getRandomPhrase(true);
    setInstruction(`${phrase}<br>${NAMES[id]} тягне канат!`);

    const won = Math.abs(state.position) >= level().steps;
    if (won) endRound();
    return won;
}

/* ---------- Комп'ютерний суперник ---------- */

function resetCpu() {
    state.cpu.elapsed = 0;
    // Трохи випадковості, щоб комп'ютер не тягнув рівно за годинником
    state.cpu.delay = level().secs * OPPONENTS[settings.opponent] * (0.8 + Math.random() * 0.4);
}

function cpuTick() {
    const id = cpuId();
    if (!id || !state.playing || state.paused) return;
    state.cpu.elapsed += 0.1;
    const bar = $('i', state.players[id].answerEl);
    if (bar) bar.style.width = `${Math.min(100, state.cpu.elapsed / state.cpu.delay * 100)}%`;

    if (state.cpu.elapsed >= state.cpu.delay) {
        state.players[id].correct++;
        resetCpu();
        pull(id);
    }
}

function buildPlayer(id) {
    const root = $(`.player-${id}`);
    state.players[id] = {
        wins: 0, correct: 0, wrong: 0, input: '', locked: true, problem: null,
        questionEl: $('.question', root),
        answerEl: $('.answer', root)
    };

    const keypad = $('.keypad', root);
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'confirm'].forEach(key => {
        const btn = document.createElement('button');
        btn.className = 'key';
        btn.dataset.key = key;
        if (key === 'clear') {
            btn.classList.add('key-clear');
            btn.setAttribute('aria-label', 'Стерти');
        } else if (key === 'confirm') {
            btn.classList.add('key-confirm');
            btn.setAttribute('aria-label', 'Підтвердити');
        } else {
            btn.textContent = key;
        }

        // pointerdown, щоб двоє гравців могли натискати одночасно
        btn.addEventListener('pointerdown', e => {
            e.preventDefault();
            btn.classList.add('pressed');
            pressKey(id, key);
        });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(evt =>
            btn.addEventListener(evt, () => btn.classList.remove('pressed')));
        // Enter / пробіл з клавіатури
        btn.addEventListener('click', e => { if (e.detail === 0) pressKey(id, key); });

        keypad.appendChild(btn);
    });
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
    const steps = LEVELS[difficulty].steps;
    let hint = `Щоб виграти раунд, випередь на ${steps} ${steps < 5 ? 'кроки' : 'кроків'}.`;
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

// Масштабує сцену під екран і підганяє луг так, щоб стежка лишалась під героями
function fitStage() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const portrait = vw < vh;
    const width = portrait ? 900 : 1600;
    const height = portrait ? 1600 : 900;
    const scale = Math.min(vw / width, vh / height);
    const left = (vw - width * scale) / 2;
    const top = (vh - height * scale) / 2;

    const stage = $('#stage');
    stage.classList.toggle('portrait', portrait);
    stage.style.transform = `translate(-50%, -50%) scale(${scale})`;

    const PATH_AT = 0.79;                    // стежка на картинці (частка висоти)
    const pathY = top + (portrait ? 762 : 712) * scale;
    const ratio = 1672 / 941;
    const bgHeight = Math.max(pathY / PATH_AT, (vh - pathY) / (1 - PATH_AT), vw / ratio);
    const meadow = $('#meadow');
    meadow.style.height = `${bgHeight}px`;
    meadow.style.width = `${bgHeight * ratio}px`;
    meadow.style.left = `${left + (width * scale - bgHeight * ratio) / 2}px`;
    meadow.style.top = `${pathY - bgHeight * PATH_AT}px`;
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

    tickInterval = setInterval(tick, 1000);
    setInterval(cpuTick, 100);
}

document.addEventListener('DOMContentLoaded', init);
