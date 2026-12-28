/**
 * VERO 06012012 - Golden Coin Collectibles (Module 23)
 * Spawns 25 rotating golden coins across the city for cash rewards
 */

class CoinCollectibles {
    constructor(engine, count = 25) {
        this.engine = engine;
        this.scene = engine.scene;
        this.coins = [];
        this.collected = 0;
        this.total = count;

        this.createUI();
        this.spawnCoins(count);
    }

    createUI() {
        const badge = document.createElement('div');
        badge.id = 'coin-counter';
        badge.style.cssText = `
            position: fixed; top: 58px; left: 20px; z-index: 998;
            background: rgba(0, 0, 0, 0.72); border: 1px solid #f1c40f;
            color: #f1c40f; padding: 6px 14px; border-radius: 16px;
            font-family: 'Segoe UI', sans-serif; font-size: 13px; font-weight: bold;
        `;
        badge.innerText = `🪙 Coins: 0 / ${this.total}`;
        document.body.appendChild(badge);
    }

    spawnCoins(count) {
        const geo = new THREE.CylinderGeometry(1.1, 1.1, 0.28, 16);
        geo.rotateZ(Math.PI / 2);
        const mat = new THREE.MeshStandardMaterial({
            color: 0xffd700,
            emissive: 0xf39c12,
            emissiveIntensity: 0.55,
            metalness: 0.9,
            roughness: 0.2
        });

        for (let i = 0; i < count; i++) {
            const coin = new THREE.Mesh(geo, mat);
            const gridX = (Math.floor(Math.random() * 9) - 4) * 100;
            const gridZ = (Math.floor(Math.random() * 9) - 4) * 100;
            const offset = (Math.random() - 0.5) * 40;

            if (Math.random() > 0.5) {
                coin.position.set(gridX + offset, 1.6, gridZ);
            } else {
                coin.position.set(gridX, 1.6, gridZ + offset);
            }

            this.scene.add(coin);
            this.coins.push({ mesh: coin, active: true, phase: Math.random() * Math.PI * 2 });
        }
    }

    update() {
        const pos = (this.engine.onFoot && !this.engine.onFoot.inCar)
            ? this.engine.onFoot.mesh.position
            : this.engine.player.mesh.position;

        const time = Date.now() * 0.003;

        for (const c of this.coins) {
            if (!c.active) continue;

            // Rotate & bob up/down
            c.mesh.rotation.y += 0.05;
            c.mesh.position.y = 1.6 + Math.sin(time + c.phase) * 0.35;

            const dist = Math.hypot(pos.x - c.mesh.position.x, pos.z - c.mesh.position.z);
            if (dist < 4.5) {
                c.active = false;
                this.scene.remove(c.mesh);
                this.collected++;

                if (this.engine.phone) {
                    this.engine.phone.cash += 1000;
                    const el = document.getElementById('cash-display');
                    if (el) el.innerText = `₹ ${this.engine.phone.cash.toLocaleString()}`;
                }
                if (this.engine.sound) this.engine.sound.playMissionComplete();

                const badge = document.getElementById('coin-counter');
                if (badge) badge.innerText = `🪙 Coins: ${this.collected} / ${this.total}`;

                if (this.collected === this.total) {
                    if (this.engine.phone) {
                        this.engine.phone.cash += 25000;
                        const el = document.getElementById('cash-display');
                        if (el) el.innerText = `₹ ${this.engine.phone.cash.toLocaleString()}`;
                    }
                    const pop = document.createElement('div');
                    pop.innerText = '🏆 ALL 25 COINS COLLECTED! +₹25,000 BONUS!';
                    pop.style.cssText = `
                        position: fixed; top: 30%; left: 50%; transform: translate(-50%, -50%);
                        background: #f1c40f; color: #000; padding: 14px 28px;
                        border-radius: 12px; font-size: 20px; font-weight: bold; z-index: 2002;
                    `;
                    document.body.appendChild(pop);
                    setTimeout(() => pop.remove(), 3000);
                }
            }
        }
    }
}