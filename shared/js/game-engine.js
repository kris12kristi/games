/**
 * Abstract Game Engine Helpers
 */

const GameEngine = {
    phrases: {
        correct: [
            'Чудово!', 'Відповідь правильна!', 'Молодець!', 
            'Супер!', 'Так тримати!', 'Відмінно!', 'Браво!'
        ],
        incorrect: [
            'Спробуй ще раз!', 'Неправильно.', 'Подумай ще!', 
            'Майже!', 'Не здавайся!'
        ]
    },

    getRandomPhrase: function(isCorrect) {
        const list = isCorrect ? this.phrases.correct : this.phrases.incorrect;
        return list[Math.floor(Math.random() * list.length)];
    }
};

window.GameEngine = GameEngine;
