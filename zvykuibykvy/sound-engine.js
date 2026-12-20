/**
 * Sound Engine for "Звуки і букви" (zvykuibykvy)
 * Features Web Speech API (Ukrainian uk-UA TTS) and Web Audio API Synthesizer
 */

class SoundEngine {
    constructor() {
        this.audioCtx = null;
        this.muted = false;
        this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
        this.ukVoice = null;
        this.isUnlocked = false;

        this.initSpeech();
        this.attachUnlockListeners();
    }

    // Unlock Web Audio Context and Speech Synthesis on first user interaction
    attachUnlockListeners() {
        if (typeof window === 'undefined') return;

        const unlock = () => {
            if (this.isUnlocked) return;
            this.isUnlocked = true;
            this.ensureAudioCtx();

            if (this.synth) {
                this.loadVoices();
                // Prime speech synthesis with a silent utterance to unlock audio on iOS / Chrome
                try {
                    const u = new SpeechSynthesisUtterance('');
                    u.volume = 0;
                    this.synth.speak(u);
                } catch (e) {}
            }
        };

        ['click', 'touchstart', 'mousedown', 'keydown'].forEach(evt => {
            window.addEventListener(evt, unlock, { once: true });
        });
    }

    // Initialize Web Audio Context
    ensureAudioCtx() {
        if (!this.audioCtx && typeof window !== 'undefined') {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.audioCtx = new AudioContext();
            }
        }
        if (this.audioCtx && this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
        }
    }

    // Load available voices & find Ukrainian voice
    loadVoices() {
        if (!this.synth) return;
        const voices = this.synth.getVoices() || [];
        this.ukVoice = voices.find(v => 
            v.lang.toLowerCase().includes('uk') || 
            v.name.toLowerCase().includes('ukrainian') ||
            v.lang.toLowerCase().includes('ua')
        ) || null;
    }

    initSpeech() {
        if (!this.synth) return;
        this.loadVoices();
        if (this.synth.onvoiceschanged !== undefined) {
            this.synth.onvoiceschanged = () => this.loadVoices();
        }
    }

    // Speak Ukrainian text out loud
    speak(text, onEndCallback = null) {
        if (this.muted) return;
        this.ensureAudioCtx();

        if (!this.synth) {
            this.fallbackBeep();
            if (onEndCallback) setTimeout(onEndCallback, 300);
            return;
        }

        // Make sure voices are loaded
        if (!this.ukVoice) {
            this.loadVoices();
        }

        // Create Utterance
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'uk-UA';
        utterance.rate = 0.9;  // Comfortable speed for children
        utterance.pitch = 1.05; // Pleasant friendly pitch

        if (this.ukVoice) {
            utterance.voice = this.ukVoice;
        }

        if (onEndCallback) {
            utterance.onend = onEndCallback;
            utterance.onerror = () => {
                this.fallbackBeep();
                onEndCallback();
            };
        }

        // Small delay before speak to prevent Chrome/Edge cancel bug
        setTimeout(() => {
            try {
                this.synth.cancel();
                this.synth.speak(utterance);
            } catch (e) {
                this.fallbackBeep();
            }
        }, 15);
    }

    // Speak letter or sound
    speakLetter(letter) {
        if (this.muted) return;
        this.playClick();

        let textToSay = letter;
        const upper = letter.toUpperCase();
        
        if (upper === 'Ь') {
            textToSay = "М'який знак";
        } else if (upper === 'Ї') {
            textToSay = "Буква Ї";
        } else if (upper === 'Щ') {
            textToSay = "Буква Щ";
        }

        this.speak(textToSay);
    }

    // Fallback audio tone if SpeechSynthesis is unavailable or blocked
    fallbackBeep() {
        if (this.muted) return;
        this.ensureAudioCtx();
        if (!this.audioCtx) return;

        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, this.audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, this.audioCtx.currentTime + 0.15);

        gain.gain.setValueAtTime(0.15, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.15);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.15);
    }

    // Sound effect: Button click (pop sound)
    playClick() {
        if (this.muted) return;
        this.ensureAudioCtx();
        if (!this.audioCtx) return;

        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(450, this.audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, this.audioCtx.currentTime + 0.08);

        gain.gain.setValueAtTime(0.2, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.08);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.08);
    }

    // Sound effect: Correct answer chime!
    playCorrect() {
        if (this.muted) return;
        this.ensureAudioCtx();
        if (!this.audioCtx) return;

        const now = this.audioCtx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6

        notes.forEach((freq, i) => {
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.08);

            gain.gain.setValueAtTime(0, now + i * 0.08);
            gain.gain.linearRampToValueAtTime(0.25, now + i * 0.08 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.35);

            osc.connect(gain);
            gain.connect(this.audioCtx.destination);

            osc.start(now + i * 0.08);
            osc.stop(now + i * 0.08 + 0.35);
        });
    }

    // Sound effect: Wrong answer boop
    playWrong() {
        if (this.muted) return;
        this.ensureAudioCtx();
        if (!this.audioCtx) return;

        const now = this.audioCtx.currentTime;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.linearRampToValueAtTime(130, now + 0.25);

        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(now);
        osc.stop(now + 0.25);
    }

    // Sound effect: Star ding
    playStar() {
        if (this.muted) return;
        this.ensureAudioCtx();
        if (!this.audioCtx) return;

        const now = this.audioCtx.currentTime;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(1174.66, now);
        osc.frequency.exponentialRampToValueAtTime(1760, now + 0.15);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(now);
        osc.stop(now + 0.4);
    }

    // Sound effect: Level victory fanfare
    playVictory() {
        if (this.muted) return;
        this.ensureAudioCtx();
        if (!this.audioCtx) return;

        const now = this.audioCtx.currentTime;
        const melody = [
            { f: 523.25, t: 0 },
            { f: 659.25, t: 0.12 },
            { f: 783.99, t: 0.24 },
            { f: 1046.50, t: 0.36 },
            { f: 880.00, t: 0.52 },
            { f: 1046.50, t: 0.68 }
        ];

        melody.forEach(n => {
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(n.f, now + n.t);

            gain.gain.setValueAtTime(0.22, now + n.t);
            gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + 0.4);

            osc.connect(gain);
            gain.connect(this.audioCtx.destination);

            osc.start(now + n.t);
            osc.stop(now + n.t + 0.4);
        });
    }

    // Toggle mute state
    toggleMute() {
        this.muted = !this.muted;
        if (this.muted && this.synth) {
            this.synth.cancel();
        }
        return this.muted;
    }
}

if (typeof window !== 'undefined') {
    window.soundEngine = new SoundEngine();
}
