/**
 * VERO 06012012 - Drift Smoke Particles & Combo Cash System (Module 26)
 * Hold SPACE while turning at high speed to drift, emit tire smoke, and earn cash
 */

class DriftSystem {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.particles = [];
        this.driftScore = 0;
        this.isDrifting = false;
        this.spaceHeld = false;
        this.turnHeld = false;

        this.smokeGeo = new THREE.SphereGeometry(0.45, 6, 6);
        this.createUI();
        this.bindEvents();
    }

    createUI() {
        const box = document.createElement('div');
        box.id = 'drift-counter';
        box.style.cssText = `
            position: fixed; top: 165px; left: 50%; transform: translateX(-50%);
            background: rgba(255, 107, 0, 0.9); color: #fff; padding: 8px 20px;
            border-radius: 20px; font-family: 'Segoe UI', sans-serif;
            font-size: 16px; font-weight: bold; z-index: 999; display: none;
            box-shadow: 0 0 18px rgba(255, 107, 0, 0.65);
        `;
        box.innerText = '🔥 DRIFT: 0';
        document.body.appendChild(box);
    }

    bindEvents() {
        const keys = new Set();
        window.addEventListener('keydown', (e) => {
            keys.add(e.code);
            this.spaceHeld = keys.has('Space');
            this.turnHeld = keys.has('KeyA') || keys.has('KeyD') || keys.has('ArrowLeft') || keys.has('ArrowRight');
        });
        window.addEventListener('keyup', (e) => {
            keys.delete(e.code);
            this.spaceHeld = keys.has('Space');
            this.turnHeld = keys.has('KeyA') || keys.has('KeyD') || keys.has('ArrowLeft') || keys.has('ArrowRight');
        });
    }

    spawnSmoke(car) {
        const offsets = [
            new THREE.Vector3(-1.0, 0.25, -1.7),
            new THREE.Vector3(1.0, 0.25, -1.7)
        ];

        for (const offset of offsets) {
            const worldPos = offset.clone().applyMatrix4(car.matrixWorld);
            const mat = new THREE.MeshBasicMaterial({
                color: 0xe0e0e0,
                transparent: true,
                opacity: 0.55
            });
            const p = new THREE.Mesh(this.smokeGeo, mat);
            p.position.copy(worldPos);
            this.scene.add(p);
            this.particles.push({ mesh: p, life: 0.55 });
        }
    }

    update(dt) {
        const player = this.engine.player;
        const onFoot = this.engine.onFoot && !this.engine.onFoot.inCar;
        const speed = Math.abs(player.speed);
        const ui = document.getElementById('drift-counter');

        // Detect Active Drift
        const driftingNow = !onFoot && speed > 0.3 && this.spaceHeld && this.turnHeld;

        if (driftingNow) {
            this.isDrifting = true;
            this.driftScore += Math.round(speed * dt * 600);
            this.spawnSmoke(player.mesh);

            if (ui) {
                ui.style.display = 'block';
                ui.innerText = `🔥 DRIFT: ₹${this.driftScore.toLocaleString()}`;
            }
        } else if (this.isDrifting) {
            // Bank drift cash reward
            this.isDrifting = false;
            if (this.driftScore >= 100 && this.engine.phone) {
                this.engine.phone.cash += this.driftScore;
                const el = document.getElementById('cash-display');
                if (el) el.innerText = `₹ ${this.engine.phone.cash.toLocaleString()}`;
                if (this.engine.sound) this.engine.sound.playMissionComplete();
            }
            this.driftScore = 0;
            if (ui) {
                setTimeout(() => {
                    if (!this.isDrifting) ui.style.display = 'none';
                }, 800);
            }
        }

        // Update Smoke Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life -= dt;
            p.mesh.position.y += dt * 1.4;
            p.mesh.scale.addScalar(dt * 2.2);
            p.mesh.material.opacity = Math.max(0, p.life);

            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                p.mesh.material.dispose();
                this.particles.splice(i, 1);
            }
        }
    }
}