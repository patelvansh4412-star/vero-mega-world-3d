/**
 * VERO 06012012 - Mini-Race Checkpoint Time-Trial (Module 35)
 * Press 'R' to start a 6-checkpoint street race around the city for ₹10,000!
 */

class MiniRaceMode {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.active = false;
        this.currentIdx = 0;
        this.timer = 0;
        this.reward = 10000;

        this.checkpoints = [
            { x: 0, z: -80 },
            { x: 100, z: -80 },
            { x: 140, z: 40 },
            { x: 40, z: 120 },
            { x: -100, z: 80 },
            { x: 0, z: 0 }
        ];

        this.gate = null;
        this.buildGate();
        this.createUI();
        this.bindEvents();
    }

    buildGate() {
        const group = new THREE.Group();
        const mat = new THREE.MeshBasicMaterial({ color: 0x00ff88, wireframe: true });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(8, 0.45, 8, 24), mat);
        ring.position.y = 4;
        group.add(ring);

        const pad = new THREE.Mesh(
            new THREE.CircleGeometry(7.5, 20),
            new THREE.MeshBasicMaterial({ color: 0x00ff88, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
        );
        pad.rotation.x = -Math.PI / 2;
        pad.position.y = 0.1;
        group.add(pad);

        group.visible = false;
        this.gate = group;
        this.scene.add(group);
    }

    createUI() {
        const badge = document.createElement('div');
        badge.id = 'race-badge';
        badge.style.cssText = `
            position: fixed; top: 208px; left: 20px; z-index: 998;
            background: rgba(0, 0, 0, 0.75); border: 1px solid #00ff88;
            color: #00ff88; padding: 6px 14px; border-radius: 16px;
            font-family: 'Segoe UI', sans-serif; font-size: 12px;
            font-weight: bold; cursor: pointer;
        `;
        badge.innerText = '🏁 Race: OFF (R)';
        badge.onclick = () => this.toggleRace();
        document.body.appendChild(badge);
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'KeyR') this.toggleRace();
        });
    }

    toggleRace() {
        if (this.active) {
            this.active = false;
            this.gate.visible = false;
            document.getElementById('race-badge').innerText = '🏁 Race: OFF (R)';
            return;
        }
        this.active = true;
        this.currentIdx = 0;
        this.timer = 0;
        this.moveGate();
        this.gate.visible = true;
    }

    moveGate() {
        const cp = this.checkpoints[this.currentIdx];
        this.gate.position.set(cp.x, 0, cp.z);
    }

    finishRace() {
        this.active = false;
        this.gate.visible = false;
        const finalTime = this.timer.toFixed(1);
        document.getElementById('race-badge').innerText = `🏁 Race: OFF (R)`;

        if (this.engine.phone) {
            this.engine.phone.cash += this.reward;
            const el = document.getElementById('cash-display');
            if (el) el.innerText = `₹ ${this.engine.phone.cash.toLocaleString()}`;
        }
        if (this.engine.sound) this.engine.sound.playMissionComplete();

        const pop = document.createElement('div');
        pop.innerText = `🏆 RACE FINISHED in ${finalTime}s! +₹${this.reward.toLocaleString()}`;
        pop.style.cssText = `
            position: fixed; top: 24%; left: 50%; transform: translate(-50%, -50%);
            background: #00ff88; color: #000; padding: 12px 26px;
            border-radius: 12px; font-family: 'Segoe UI', sans-serif;
            font-size: 16px; font-weight: bold; z-index: 2600;
            box-shadow: 0 0 22px rgba(0, 255, 136, 0.7);
        `;
        document.body.appendChild(pop);
        setTimeout(() => pop.remove(), 2600);
    }

    update(dt) {
        if (!this.active) return;
        this.timer += dt;
        this.gate.rotation.y += dt * 1.5;

        const badge = document.getElementById('race-badge');
        if (badge) {
            badge.innerText = `🏁 CP ${this.currentIdx + 1}/${this.checkpoints.length} | ${this.timer.toFixed(1)}s`;
        }

        const car = this.engine.player;
        if (!car) return;
        const cp = this.checkpoints[this.currentIdx];
        const dist = Math.hypot(car.mesh.position.x - cp.x, car.mesh.position.z - cp.z);

        if (dist < 10) {
            this.currentIdx++;
            if (this.currentIdx >= this.checkpoints.length) {
                this.finishRace();
            } else {
                this.moveGate();
                if (this.engine.sound) this.engine.sound.playMissionComplete();
            }
        }
    }
}
