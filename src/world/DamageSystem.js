/**
 * VERO 06012012 - Vehicle Damage, Health Bar & Smoke FX (Module 34)
 * Tracks vehicle health on hard impacts, emits engine smoke, and auto-respawns at 0%
 */

class DamageSystem {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.health = 100;
        this.lastSpeed = 0;
        this.particles = [];
        this.smokeTimer = 0;
        this.smokeGeo = new THREE.SphereGeometry(0.42, 6, 6);

        this.createUI();
    }

    createUI() {
        const box = document.createElement('div');
        box.id = 'damage-box';
        box.style.cssText = `
            position: fixed; bottom: 204px; right: 20px; width: 170px;
            background: rgba(0, 0, 0, 0.72); border: 1px solid #e74c3c;
            border-radius: 10px; padding: 6px 10px; z-index: 998;
            font-family: 'Segoe UI', sans-serif; color: #fff; font-size: 12px;
        `;
        box.innerHTML = `
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                <span>❤️ CAR HP</span>
                <span id="hp-pct" style="color:#2ecc71; font-weight:bold;">100%</span>
            </div>
            <div style="width:100%; height:7px; background:#222; border-radius:4px; overflow:hidden;">
                <div id="hp-bar" style="width:100%; height:100%; background:#2ecc71; transition:width 0.15s;"></div>
            </div>
        `;
        document.body.appendChild(box);
    }

    repair() {
        this.health = 100;
        this.updateUI();
    }

    spawnEngineSmoke(car, colorHex) {
        const hoodOffset = new THREE.Vector3(0, 1.35, 1.8).applyMatrix4(car.matrixWorld);
        const mat = new THREE.MeshBasicMaterial({
            color: colorHex,
            transparent: true,
            opacity: 0.65
        });
        const p = new THREE.Mesh(this.smokeGeo, mat);
        p.position.copy(hoodOffset);
        this.scene.add(p);
        this.particles.push({ mesh: p, life: 0.75 });
    }

    showBanner(text, bg) {
        const pop = document.createElement('div');
        pop.innerText = text;
        pop.style.cssText = `
            position: fixed; top: 28%; left: 50%; transform: translate(-50%, -50%);
            background: ${bg}; color: #fff; padding: 12px 26px;
            border-radius: 12px; font-family: 'Segoe UI', sans-serif;
            font-size: 18px; font-weight: bold; z-index: 2600;
            box-shadow: 0 0 22px rgba(231, 76, 60, 0.7);
        `;
        document.body.appendChild(pop);
        setTimeout(() => pop.remove(), 2200);
    }

    updateUI() {
        const rounded = Math.max(0, Math.round(this.health));
        const pctEl = document.getElementById('hp-pct');
        const barEl = document.getElementById('hp-bar');
        const color = rounded > 60 ? '#2ecc71' : (rounded > 30 ? '#f39c12' : '#ff2244');
        if (pctEl) {
            pctEl.innerText = `${rounded}%`;
            pctEl.style.color = color;
        }
        if (barEl) {
            barEl.style.width = `${rounded}%`;
            barEl.style.background = color;
        }
    }

    update(dt) {
        const car = this.engine.player;
        if (!car) return;

        const onFoot = this.engine.onFoot && !this.engine.onFoot.inCar;
        const speed = Math.abs(car.speed);

        // Detect sudden high-speed crash / deceleration
        if (!onFoot) {
            const drop = this.lastSpeed - speed;
            if (this.lastSpeed > 0.45 && drop > 0.28) {
                const dmg = Math.min(35, drop * 48);
                this.health = Math.max(0, this.health - dmg);
                this.updateUI();

                if (this.health <= 0) {
                    this.showBanner('💥 WRECKED! Auto-Repairing...', '#e74c3c');
                    setTimeout(() => {
                        this.repair();
                        if (this.engine.fuelSystem) this.engine.fuelSystem.fuel = 100;
                    }, 1200);
                }
            }
        }
        this.lastSpeed = speed;

        // Emit smoke when damaged
        if (this.health < 50 && this.health > 0) {
            this.smokeTimer += dt;
            if (this.smokeTimer > 0.14) {
                this.smokeTimer = 0;
                const smokeColor = this.health < 25 ? 0x222222 : 0xaaaaaa;
                this.spawnEngineSmoke(car.mesh, smokeColor);
            }
        }

        // Update smoke particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life -= dt;
            p.mesh.position.y += dt * 2.1;
            p.mesh.scale.addScalar(dt * 1.8);
            p.mesh.material.opacity = Math.max(0, p.life);
            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                p.mesh.material.dispose();
                this.particles.splice(i, 1);
            }
        }
    }
}
