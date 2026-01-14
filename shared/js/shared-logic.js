/**
 * Shared Core Logic for Games
 */

const SharedLogic = {
    // Timer formatting
    formatTime: function (seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    },

    // Random integer helper
    randomInt: function (min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    // Shuffle array helper
    shuffleArray: function (array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    },

    // Fullscreen toggle
    toggleFullscreen: function () {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.error('Fullscreen error:', err);
            });
        } else {
            document.exitFullscreen();
        }
    },

    // Modal management
    showModal: function (modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.add('show');
    },

    hideModal: function (modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.remove('show');
    }
};

window.SharedLogic = SharedLogic;
