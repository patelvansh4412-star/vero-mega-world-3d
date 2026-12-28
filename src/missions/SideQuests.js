/**
 * VERO 06012012 - Side Quests & Speed Traps (Module 12)
 * Drive through glowing speed gates at 120+ KM/H to win bonus cash
 */

class SideQuests {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.traps = [];

        this.trapLocations = [
            { x: 0, z: -150, minKmh: 120, reward: 8000 },
            { x: 200, z: 0, minKmh: 140, reward: 12000 },
            { x: -200, z: 200, minKmh: 150, reward: 15000 },
            { x: 0, z: 250, minKmh: 130, reward: 10000 }
        ];

        this.buildSpeedTraps();
    }

    buildSpeedTraps() {
        const pillarGeo = new THREE.BoxGeometry(0.6, 8, 0.6);
        const pillarMat = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.7 });
        const barGeo = new THREE.BoxGeometry(14, 0.8, 0.8);
        const barMat = new THREE.MeshBasicMaterial({ color: 0xff0055 });

        for (const loc of this.trapLocations) {
            const gate = new THREE.Group();

            const leftPillar = new THREE.Mesh(pillarGeo, pillarMat);
            leftPillar.position.set(-7, 4, 0);
            const rightPillar = new THREE.Mesh(pillarGeo, pillarMat);
            rightPillar.position.set(7, 4, 0);

            const topBar = new THREE.Mesh(barGeo, barMat);
            topBar.position.set(0, 8, 0);

            gate.add(leftPillar, rightPillar, topBar);
            gate.position.set(loc.x, 0, loc.z);
            this.scene.add(gate);

            this.traps.push({
                ...loc,
                mesh: gate,
                cooldown: 0
            });
        }
    }

    triggerFlash(text, isWin) {
        const flash = document.createElement('div');
        flash.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            background: rgba(255, 255, 255, 0.65); z-index: 1999; pointer-events: none;
        `;
        document.body.appendChild(flash);
        setTimeout(() => flash.remove(), 120);

        const pop = document.createElement('div');
        pop.innerText = text;
        pop.style.cssText = `
            position: fixed; top: 20%; left: 50%; transform: translate(-50%, -50%);
            background: ${isWin ? '#00ffcc' : '#ff4444'}; color: #000;
            padding: 12px 26px; border-radius: 10px; font-size: 20px; font-weight: bold;
            z-index: 2001; box-shadow: 0 0 20px rgba(0,0,0,0.5);
        `;
        document.body.appendChild(pop);
        setTimeout(() => pop.remove(), 2200);
    }

    update(dt) {
        const player = this.engine.player;
        const onFoot = this.engine.onFoot && !this.engine.onFoot.inCar;
        if (onFoot) return;

        const kmh = Math.abs(Math.round(player.speed * 110));

        for (const trap of this.traps) {
            if (trap.cooldown > 0) {
                trap.cooldown -= dt;
                continue;
            }

            const dist = Math.hypot(player.mesh.position.x - trap.x, player.mesh.position.z - trap.z);
            if (dist < 8) {
                trap.cooldown = 6; // 6 second cooldown
                if (kmh >= trap.minKmh) {
                    if (this.engine.phone) {
                        this.engine.phone.cash += trap.reward;
                        document.getElementById('cash-display').innerText = `₹ ${this.engine.phone.cash.toLocaleString()}`;
                    }
                    if (this.engine.sound) this.engine.sound.playMissionComplete();
                    this.triggerFlash(`⚡ SPEED TRAP BEATEN (${kmh} KM/H)! +₹${trap.reward.toLocaleString()}`, true);
                } else {
                    this.triggerFlash(`📷 Too Slow (${kmh} KM/H)! Need ${trap.minKmh}+ KM/H`, false);
                }
            }
        }
    }
}