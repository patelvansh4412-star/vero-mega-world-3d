/**
 * VERO 06012012 - Mega Stunt Ramps & Air-Time Bonus (Module 22)
 * Adds glowing jump ramps across the city with gravity & cash rewards
 */

class StuntRamps {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.ramps = [];
        this.velocityY = 0;
        this.isAirborne = false;
        this.airTime = 0;

        this.rampConfigs = [
            { x: 0, z: -40, rotY: 0 },
            { x: 150, z: 0, rotY: Math.PI / 2 },
            { x: -150, z: 100, rotY: 0 },
            { x: 0, z: 180, rotY: Math.PI },
            { x: 200, z: -200, rotY: -Math.PI / 4 }
        ];

        this.buildRamps();
    }

    buildRamps() {
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0x222831, roughness: 0.6, metalness: 0.4 });
        const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf1c40f });

        for (const cfg of this.rampConfigs) {
            const rampGroup = new THREE.Group();

            // Sloped Wedge Deck
            const deck = new THREE.Mesh(new THREE.BoxGeometry(10, 0.8, 18), bodyMat);
            deck.rotation.x = -0.24;
            deck.position.set(0, 2.0, 0);
            rampGroup.add(deck);

            // Glowing Side Guide Strips
            const leftStrip = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.9, 18.2), stripeMat);
            leftStrip.rotation.x = -0.24;
            leftStrip.position.set(-4.9, 2.05, 0);
            const rightStrip = leftStrip.clone();
            rightStrip.position.x = 4.9;
            rampGroup.add(leftStrip, rightStrip);

            rampGroup.position.set(cfg.x, 0, cfg.z);
            rampGroup.rotation.y = cfg.rotY;
            this.scene.add(rampGroup);

            this.ramps.push(cfg);
        }
    }

    showPopup(text) {
        const pop = document.createElement('div');
        pop.innerText = text;
        pop.style.cssText = `
            position: fixed; top: 32%; left: 50%; transform: translate(-50%, -50%);
            background: #f1c40f; color: #000; padding: 12px 26px; border-radius: 10px;
            font-size: 20px; font-weight: bold; z-index: 2002;
            box-shadow: 0 0 20px rgba(241, 196, 15, 0.6);
        `;
        document.body.appendChild(pop);
        setTimeout(() => pop.remove(), 2000);
    }

    update(dt) {
        const player = this.engine.player;
        const onFoot = this.engine.onFoot && !this.engine.onFoot.inCar;
        if (onFoot) return;

        const car = player.mesh;
        const speed = Math.abs(player.speed);

        // Check Ramp Launch
        if (!this.isAirborne && speed > 0.35) {
            for (const r of this.ramps) {
                const dist = Math.hypot(car.position.x - r.x, car.position.z - r.z);
                if (dist < 6.5) {
                    this.isAirborne = true;
                    this.velocityY = Math.min(0.85, 0.35 + speed * 0.45);
                    this.airTime = 0;
                    break;
                }
            }
        }

        // Apply Jump Physics & Gravity
        if (this.isAirborne) {
            car.position.y += this.velocityY;
            this.velocityY -= 0.028; // Gravity
            this.airTime += dt;

            // Slight nose tilt in air
            car.rotation.x = Math.max(-0.25, Math.min(0.25, -this.velocityY * 0.35));

            if (car.position.y <= 0) {
                car.position.y = 0;
                car.rotation.x = 0;
                this.isAirborne = false;
                this.velocityY = 0;

                if (this.airTime > 0.6) {
                    const bonus = Math.round(this.airTime * 2500);
                    if (this.engine.phone) {
                        this.engine.phone.cash += bonus;
                        const el = document.getElementById('cash-display');
                        if (el) el.innerText = `₹ ${this.engine.phone.cash.toLocaleString()}`;
                    }
                    if (this.engine.sound) this.engine.sound.playMissionComplete();
                    this.showPopup(`🪂 STUNT JUMP (${this.airTime.toFixed(1)}s)! +₹${bonus.toLocaleString()}`);
                }
                this.airTime = 0;
            }
        }
    }
}