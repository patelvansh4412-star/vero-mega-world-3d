/**
 * VERO 06012012 - Procedural 3D Sound Engine (Module 4)
 * Real-time car engine sound, horn (H key), and mission complete audio
 */

class SoundEngine {
    constructor() {
        this.ctx = null;
        this.engineOsc = null;
        this.engineGain = null;
        this.initialized = false;

        this.bindInit();
    }

    bindInit() {
        // Browser security mate first click/key par audio chalu thay
        const startAudio = () => {
            if (!this.initialized) {
                this.init();
                this.initialized = true;
            }
        };
        window.addEventListener('keydown', (e) => {
            startAudio();
            if (e.code === 'KeyH') this.playHorn();
        });
        window.addEventListener('mousedown', startAudio);
    }

    init() {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();

        // Car Engine Sound (Sawtooth Oscillator + Lowpass Filter)
        this.engineOsc = this.ctx.createOscillator();
        this.engineOsc.type = 'sawtooth';
        this.engineOsc.frequency.value = 55;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 260;

        this.engineGain = this.ctx.createGain();
        this.engineGain.gain.value = 0.04;

        this.engineOsc.connect(filter);
        filter.connect(this.engineGain);
        this.engineGain.connect(this.ctx.destination);
        this.engineOsc.start();
    }

    updateEngine(speed) {
        if (!this.initialized || !this.engineOsc) return;
        const absSpeed = Math.abs(speed);
        const targetFreq = 50 + absSpeed * 95;
        const targetGain = 0.03 + Math.min(absSpeed * 0.04, 0.08);

        this.engineOsc.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.08);
        this.engineGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.08);
    }

    playHorn() {
        if (!this.initialized) return;
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = 'triangle';
        osc2.type = 'triangle';
        osc1.frequency.value = 390;
        osc2.frequency.value = 490;

        gain.gain.value = 0.12;
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start();
        osc2.start();
        setTimeout(() => {
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);
            setTimeout(() => { osc1.stop(); osc2.stop(); }, 180);
        }, 250);
    }

    playMissionComplete() {
        if (!this.initialized) return;
        const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.value = 0.1;

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            const t = this.ctx.currentTime + i * 0.1;
            osc.start(t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
            osc.stop(t + 0.36);
        });
    }
}