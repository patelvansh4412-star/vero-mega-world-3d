/**
 * VERO 06012012 - In-Car Radio & Offline Synth Music (Module 28)
 * Press 'M' to switch radio stations: OFF -> PHONK DRIVE -> NIGHT CRUISE
 */

class RadioSystem {
    constructor(engine) {
        this.engine = engine;
        this.stations = ['OFF', 'PHONK DRIVE', 'NIGHT CRUISE'];
        this.currentIndex = 0;
        this.audioCtx = null;
        this.interval = null;
        this.step = 0;

        this.createUI();
        this.bindEvents();
    }

    createUI() {
        const badge = document.createElement('div');
        badge.id = 'radio-badge';
        badge.style.cssText = `
            position: fixed; top: 100px; left: 20px; z-index: 998;
            background: rgba(0, 0, 0, 0.72); border: 1px solid #9b59b6;
            color: #d2b4de; padding: 6px 14px; border-radius: 16px;
            font-family: 'Segoe UI', sans-serif; font-size: 12px;
            font-weight: bold; cursor: pointer;
        `;
        badge.innerText = '📻 Radio: OFF (M)';
        badge.onclick = () => this.nextStation();
        document.body.appendChild(badge);
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'KeyM') this.nextStation();
        });
    }

    initAudio() {
        if (!this.audioCtx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.audioCtx = new AudioCtx();
        }
        if (this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
        }
    }

    playNote(freq, duration, type = 'sawtooth', gainVal = 0.06) {
        if (!this.audioCtx) return;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
        gain.gain.setValueAtTime(gainVal, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start();
        osc.stop(this.audioCtx.currentTime + duration);
    }

    nextStation() {
        this.currentIndex = (this.currentIndex + 1) % this.stations.length;
        const station = this.stations[this.currentIndex];
        const badge = document.getElementById('radio-badge');
        if (badge) badge.innerText = `📻 Radio: ${station} (M)`;

        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
        this.step = 0;

        if (station === 'OFF') return;

        this.initAudio();

        if (station === 'PHONK DRIVE') {
            const bass = [55, 55, 65.4, 55, 49, 49, 58.2, 55];
            this.interval = setInterval(() => {
                const freq = bass[this.step % bass.length];
                this.playNote(freq, 0.22, 'sawtooth', 0.08);
                if (this.step % 2 === 0) this.playNote(110, 0.08, 'square', 0.03);
                this.step++;
            }, 220);
        } else if (station === 'NIGHT CRUISE') {
            const synth = [220, 261.6, 329.6, 392, 329.6, 261.6, 293.7, 349.2];
            this.interval = setInterval(() => {
                const freq = synth[this.step % synth.length];
                this.playNote(freq, 0.35, 'triangle', 0.05);
                if (this.step % 4 === 0) this.playNote(110, 0.45, 'sine', 0.06);
                this.step++;
            }, 340);
        }
    }
}