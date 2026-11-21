// 8-Bit Web Audio Synthesizer for Pixel Portfolio
// Zero external sound dependencies - everything synthesized with Web Audio oscillators

class PixelAudio {
    constructor() {
        this.ctx = null;
        this.isMuted = false;
        this.bgmPlaying = false;
        this.bgmTimer = null;
        this.bgmStep = 0;
        this.initOnFirstGesture = false;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    ensureContext() {
        this.init();
        return this.ctx && !this.isMuted;
    }

    setMute(mute) {
        this.isMuted = mute;
        if (this.isMuted && this.bgmPlaying) {
            this.stopBgm();
            this.bgmPlaying = true; // flag to resume when unmuted if desired
        }
    }

    toggleMute() {
        this.setMute(!this.isMuted);
        return this.isMuted;
    }

    // Short retro UI click
    playClick() {
        if (!this.ensureContext()) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const now = this.ctx.currentTime;

        osc.type = 'square';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.04);

        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.04);
    }

    // Window open chime
    playWindowOpen() {
        if (!this.ensureContext()) return;
        const now = this.ctx.currentTime;
        const notes = [440, 554, 659, 880];
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const start = now + idx * 0.04;
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.08, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.08);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(start);
            osc.stop(start + 0.08);
        });
    }

    // Window close chirp
    playWindowClose() {
        if (!this.ensureContext()) return;
        const now = this.ctx.currentTime;
        const notes = [659, 523, 392];
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const start = now + idx * 0.035;
            osc.type = 'square';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.05, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.05);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(start);
            osc.stop(start + 0.05);
        });
    }

    // Character voice chirp (Undertale / Animal Crossing style)
    playChirp(pitch = 440) {
        if (!this.ensureContext()) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const now = this.ctx.currentTime;

        osc.type = 'square';
        // Randomize pitch slightly for natural voice feel
        const f = pitch + (Math.random() - 0.5) * 60;
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.setValueAtTime(f * 1.2, now + 0.02);

        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
    }

    // Heart / Petting love sound
    playHeart() {
        if (!this.ensureContext()) return;
        const now = this.ctx.currentTime;
        const notes = [587.33, 880];
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const start = now + idx * 0.07;
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.1, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(start);
            osc.stop(start + 0.12);
        });
    }

    // Success / Level Up Jingle
    playLevelUp() {
        if (!this.ensureContext()) return;
        const now = this.ctx.currentTime;
        const melody = [
            { f: 523.25, d: 0.08 }, // C5
            { f: 659.25, d: 0.08 }, // E5
            { f: 783.99, d: 0.08 }, // G5
            { f: 1046.50, d: 0.22 } // C6
        ];
        let offset = 0;
        melody.forEach(item => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const start = now + offset;
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(item.f, start);
            gain.gain.setValueAtTime(0.12, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + item.d);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(start);
            osc.stop(start + item.d);
            offset += item.d;
        });
    }

    // Konami code fanfare
    playSecretFanfare() {
        if (!this.ensureContext()) return;
        const now = this.ctx.currentTime;
        const chords = [
            [440, 554, 659],
            [493, 622, 739],
            [554, 698, 830],
            [659, 830, 987, 1318]
        ];
        chords.forEach((chord, step) => {
            const start = now + step * 0.12;
            const dur = step === 3 ? 0.4 : 0.1;
            chord.forEach(freq => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'square';
                osc.frequency.setValueAtTime(freq, start);
                gain.gain.setValueAtTime(0.05, start);
                gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(start);
                osc.stop(start + dur);
            });
        });
    }

    // Cozy Background Chiptune Generator (Town/Hub Theme)
    toggleBgm() {
        if (this.bgmPlaying) {
            this.stopBgm();
            return false;
        } else {
            this.startBgm();
            return true;
        }
    }

    startBgm() {
        this.init();
        if (!this.ctx) return;
        this.bgmPlaying = true;
        this.bgmStep = 0;

        // Pentatonic cozy loop in C Major / A Minor
        const lead = [
            523.25, 0, 659.25, 783.99,  1046.5, 783.99, 659.25, 523.25,
            587.33, 0, 659.25, 783.99,  880.00, 783.99, 587.33, 0,
            659.25, 0, 783.99, 880.00,  1046.5, 880.00, 783.99, 659.25,
            783.99, 0, 659.25, 587.33,  523.25, 392.00, 523.25, 0
        ];
        const bass = [
            261.63, 261.63, 261.63, 261.63, 329.63, 329.63, 329.63, 329.63,
            293.66, 293.66, 293.66, 293.66, 392.00, 392.00, 392.00, 392.00,
            329.63, 329.63, 329.63, 329.63, 440.00, 440.00, 440.00, 440.00,
            392.00, 392.00, 349.23, 349.23, 261.63, 261.63, 261.63, 261.63
        ];

        const tempo = 135; // ms per step (~110 bpm sixteenth-ish)
        const playTick = () => {
            if (!this.bgmPlaying) return;
            if (!this.isMuted && this.ctx && this.ctx.state === 'running') {
                const now = this.ctx.currentTime;
                const leadFreq = lead[this.bgmStep % lead.length];
                const bassFreq = bass[this.bgmStep % bass.length];

                // Play lead note
                if (leadFreq > 0) {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'pulse' in osc ? 'pulse' : 'square';
                    osc.frequency.setValueAtTime(leadFreq, now);
                    gain.gain.setValueAtTime(0.035, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.11);
                }

                // Play bass note on beats
                if (this.bgmStep % 2 === 0 && bassFreq > 0) {
                    const bOsc = this.ctx.createOscillator();
                    const bGain = this.ctx.createGain();
                    bOsc.type = 'triangle';
                    bOsc.frequency.setValueAtTime(bassFreq / 2, now);
                    bGain.gain.setValueAtTime(0.06, now);
                    bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
                    bOsc.connect(bGain);
                    bGain.connect(this.ctx.destination);
                    bOsc.start(now);
                    bOsc.stop(now + 0.2);
                }
            }

            this.bgmStep++;
            this.bgmTimer = setTimeout(playTick, tempo);
        };

        playTick();
    }

    stopBgm() {
        this.bgmPlaying = false;
        if (this.bgmTimer) {
            clearTimeout(this.bgmTimer);
            this.bgmTimer = null;
        }
    }
}

window.pixelAudio = new PixelAudio();
