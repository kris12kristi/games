/**
 * Add and Subtract Game Logic
 */

// Game State
let currentQuestionIndex = 0;
let score = 0;
let incorrectScore = 0;
let questions = [];
let timerSeconds = 0;
let timerInterval = null;
let answeredQuestions = new Set();

// DOM Elements
const elements = {
    question: document.getElementById('question'),
    answerBtns: document.querySelectorAll('.answer-btn'),
    headerCorrect: document.getElementById('headerCorrect'),
    headerIncorrect: document.getElementById('headerIncorrect'),
    timerValue: document.getElementById('timerValue'),
    questionInfo: document.getElementById('questionInfo'),
    feedbackMessage: document.getElementById('feedbackMessage'),
    correctCount: document.getElementById('correctCount'),
    incorrectCount: document.getElementById('incorrectCount'),
    finalTime: document.getElementById('finalTime'),
    additionCheckbox: document.getElementById('additionCheckbox'),
    subtractionCheckbox: document.getElementById('subtractionCheckbox'),
    threeNumbersCheckbox: document.getElementById('threeNumbersCheckbox')
};

// Settings
let gameSettings = {
    addition: true,
    subtraction: true,
    maxNumber: 20,
    threeNumbers: false,
    timerLimit: 0
};

function showFeedback(isCorrect) {
    elements.feedbackMessage.textContent = GameEngine.getRandomPhrase(isCorrect);
    elements.feedbackMessage.className = 'feedback-message show ' + (isCorrect ? 'correct' : 'incorrect');
}

function hideFeedback() {
    elements.feedbackMessage.className = 'feedback-message show';
    elements.feedbackMessage.textContent = 'Обери правильну відповідь:';
}

function showResults() {
    const finalTime = gameSettings.timerLimit > 0 ? (gameSettings.timerLimit - timerSeconds) : timerSeconds;
    elements.correctCount.textContent = score;
    elements.incorrectCount.textContent = answeredQuestions.size - score;
    elements.finalTime.textContent = SharedLogic.formatTime(finalTime);

    SharedLogic.showModal('resultsModal');
    stopTimer();
}

function generateQuestion() {
    const range = gameSettings.maxNumber;
    const ops = [];
    if (gameSettings.addition) ops.push('+');
    if (gameSettings.subtraction) ops.push('-');
    if (ops.length === 0) ops.push('+');

    let num1, num2, num3, question, answer;

    if (gameSettings.threeNumbers) {
        num1 = SharedLogic.randomInt(1, range);
        num2 = SharedLogic.randomInt(1, range);
        const op1 = ops[Math.floor(Math.random() * ops.length)];
        let intermediate = (op1 === '+' || num1 >= num2) ? eval(`${num1} ${op1} ${num2}`) : num2 - num1;
        if (op1 === '-' && num1 < num2) [num1, num2] = [num2, num1];

        num3 = SharedLogic.randomInt(1, range);
        const op2 = ops[Math.floor(Math.random() * ops.length)];
        if (op2 === '-' && intermediate < num3) {
            answer = intermediate + num3;
            question = `${num1} ${op1} ${num2} + ${num3} =`;
        } else {
            answer = eval(`${intermediate} ${op2} ${num3}`);
            question = `${num1} ${op1} ${num2} ${op2} ${num3} =`;
        }
    } else {
        num1 = SharedLogic.randomInt(1, range);
        num2 = SharedLogic.randomInt(1, range);
        const op = ops[Math.floor(Math.random() * ops.length)];
        if (op === '-' && num1 < num2) [num1, num2] = [num2, num1];
        answer = eval(`${num1} ${op} ${num2}`);
        question = `${num1} ${op} ${num2} =`;
    }

    return { question, answer };
}

function generateWrongAnswers(correct) {
    const wrong = new Set();
    const spread = Math.max(10, Math.floor(gameSettings.maxNumber * 0.2));
    while (wrong.size < 5) {
        let w = SharedLogic.randomInt(Math.max(0, correct - spread), correct + spread);
        if (w !== correct) wrong.add(w);
    }
    return Array.from(wrong);
}

function initQuestions(count = 12) {
    questions = [];
    for (let i = 0; i < count; i++) {
        const q = generateQuestion();
        const answers = SharedLogic.shuffleArray([q.answer, ...generateWrongAnswers(q.answer)]);
        questions.push({ ...q, answers, correctIndex: answers.indexOf(q.answer) });
    }
}

function displayQuestion() {
    const q = questions[currentQuestionIndex];
    elements.question.textContent = q.question;
    elements.answerBtns.forEach((btn, i) => {
        btn.textContent = q.answers[i];
        btn.className = 'answer-btn';
        btn.disabled = false;
    });
    elements.questionInfo.textContent = `${currentQuestionIndex + 1} з ${questions.length}`;
    hideFeedback();
}

function handleAnswerClick(e) {
    const btn = e.target;
    const idx = parseInt(btn.dataset.answer);
    const q = questions[currentQuestionIndex];

    if (answeredQuestions.has(currentQuestionIndex)) return;
    elements.answerBtns.forEach(b => b.disabled = true);

    if (idx === q.correctIndex) {
        btn.classList.add('correct');
        score++;
        elements.headerCorrect.textContent = `✓ ${score}`;
        showFeedback(true);
    } else {
        btn.classList.add('incorrect');
        elements.answerBtns[q.correctIndex].classList.add('correct');
        incorrectScore++;
        elements.headerIncorrect.textContent = `✗ ${incorrectScore}`;
        showFeedback(false);
    }

    answeredQuestions.add(currentQuestionIndex);
    setTimeout(() => {
        if (currentQuestionIndex < questions.length - 1) {
            currentQuestionIndex++;
            displayQuestion();
        } else {
            setTimeout(showResults, 1000);
        }
    }, 1500);
}

function startTimer() {
    timerInterval = setInterval(() => {
        if (gameSettings.timerLimit > 0) {
            timerSeconds--;
            if (timerSeconds <= 0) {
                timerSeconds = 0;
                stopTimer();
                showResults();
            }
        } else {
            timerSeconds++;
        }
        elements.timerValue.textContent = SharedLogic.formatTime(timerSeconds);
        elements.timerValue.classList.toggle('low-time', gameSettings.timerLimit > 0 && timerSeconds <= 10);
    }, 1000);
}

function stopTimer() { clearInterval(timerInterval); }

function resetGame() {
    currentQuestionIndex = 0;
    score = 0;
    incorrectScore = 0;
    timerSeconds = gameSettings.timerLimit > 0 ? gameSettings.timerLimit : 0;
    answeredQuestions.clear();
    elements.headerCorrect.textContent = '✓ 0';
    elements.headerIncorrect.textContent = '✗ 0';
    elements.timerValue.textContent = SharedLogic.formatTime(timerSeconds);
    stopTimer();
    SharedLogic.hideModal('resultsModal');
    SharedLogic.hideModal('settingsModal');
    initQuestions();
    displayQuestion();
    startTimer();
}

// Event Listeners
elements.answerBtns.forEach(btn => btn.addEventListener('click', handleAnswerClick));
document.getElementById('prevBtn').addEventListener('click', () => { if (currentQuestionIndex > 0) { currentQuestionIndex--; displayQuestion(); } });
document.getElementById('nextBtn').addEventListener('click', () => { if (currentQuestionIndex < questions.length - 1) { currentQuestionIndex++; displayQuestion(); } });
document.getElementById('menuBtn').addEventListener('click', () => SharedLogic.showModal('settingsModal'));
document.getElementById('newGameBtn').addEventListener('click', resetGame);
document.getElementById('headerMobileNewGameBtn').addEventListener('click', resetGame);
document.getElementById('resultsNewGameBtn').addEventListener('click', resetGame);
document.getElementById('resultsSettingsBtn').addEventListener('click', () => { SharedLogic.hideModal('resultsModal'); SharedLogic.showModal('settingsModal'); });
document.getElementById('cancelSettingsBtn').addEventListener('click', () => SharedLogic.hideModal('settingsModal'));
document.getElementById('fullscreenBtn').addEventListener('click', () => SharedLogic.toggleFullscreen());

document.getElementById('applySettingsBtn').addEventListener('click', () => {
    gameSettings.addition = elements.additionCheckbox.checked;
    gameSettings.subtraction = elements.subtractionCheckbox.checked;
    gameSettings.threeNumbers = elements.threeNumbersCheckbox.checked;
    gameSettings.maxNumber = parseInt(document.querySelector('input[name="range"]:checked').value);
    gameSettings.timerLimit = parseInt(document.querySelector('input[name="timer"]:checked').value);
    resetGame();
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'f' || e.key === 'F') SharedLogic.toggleFullscreen();
    if (e.key === 'ArrowLeft') { if (currentQuestionIndex > 0) { currentQuestionIndex--; displayQuestion(); } }
    if (e.key === 'ArrowRight') { if (currentQuestionIndex < questions.length - 1) { currentQuestionIndex++; displayQuestion(); } }
});

window.addEventListener('load', resetGame);
