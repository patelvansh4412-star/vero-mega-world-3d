/**
 * VERO 06012012 - Advanced Vehicle Physics (Module 11)
 * Adds Nitro Boost (SHIFT), Flame effect, and Drift Smoke particles
 */

class VehiclePhysics {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.nitroFuel = 100;
        this.isBoosting = false;
        this.smokeParticles = [];

        this.createNitroBar();
        this.createFlameEffect();
    }

    createNitroBar() {
        const wrap = document.createElement('div');
        wrap.style.cssText = `
            position: fixed; bottom: 88px; left: 220px; width: 160px;
            background: rgba(0, 0, 0, 0.7); border: 2px solid #00ffcc;
            border-radius: 12px; padding: 6px; z-index: 998;
            font-family: 'Segoe UI', sans-serif;
        `;
        wrap.innerHTML = `
            <div style="font-size:11px; color:#00ffcc; font-weight:bold; margin-bottom:4px;">⚡ NITRO (SHIFT)</div>
            <div style="width:100%; height:10px; background:#222; border-radius:6px; overflow:hidden;">
                <div id="nitro-fill" style="width:100%; height:100%; background:linear-gradient(90deg, #00ffcc, #3498db);"></div>
            </div>
        `;
        document.body.appendChild(wrap);
    }

    createFlameEffect() {
        const geo = new THREE.ConeGeometry(0.45, 1.8, 8);
        geo.rotateX(-Math.PI / 2);
        const mat = new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.85 });

        this.leftFlame = new THREE.Mesh(geo, mat);
        this.leftFlame.position.set(-0.55, 0.5, -3.1);
        this.rightFlame = this.leftFlame.clone();
        this.rightFlame.position.x = 0.55;

        this.leftFlame.visible = false;
        this.rightFlame.visible = false;

        this.engine.player.mesh.add(this.leftFlame, this.rightFlame);
    }

    spawnSmoke(carPos) {
        const geo = new THREE.SphereGeometry(0.35, 6, 6);
        const mat = new THREE.MeshBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.5 });
        const puff = new THREE.Mesh(geo, mat);
        puff.position.set(
            carPos.x + (Math.random() - 0.5) * 1.2,
            0.35,
            carPos.z + (Math.random() - 0.5) * 1.2
        );
        this.scene.add(puff);
        this.smokeParticles.push({ mesh: puff, life: 1.0 });
    }

    update(keys) {
        const player = this.engine.player;
        const onFoot = this.engine.onFoot && !this.engine.onFoot.inCar;
        if (onFoot) {
            this.leftFlame.visible = false;
            this.rightFlame.visible = false;
            return;
        }

        // Nitro Boost (SHIFT)
        const wantsBoost = (keys['ShiftLeft'] || keys['ShiftRight']) && (keys['KeyW'] || keys['ArrowUp']);
        if (wantsBoost && this.nitroFuel > 1) {
            this.isBoosting = true;
            this.nitroFuel = Math.max(0, this.nitroFuel - 0.65);
            player.speed = Math.min(player.maxSpeed * 1.65, player.speed + 0.06);
            this.leftFlame.visible = true;
            this.rightFlame.visible = true;
            const scale = 0.8 + Math.random() * 0.5;
            this.leftFlame.scale.set(1, 1, scale);
            this.rightFlame.scale.set(1, 1, scale);
        } else {
            this.isBoosting = false;
            this.leftFlame.visible = false;
            this.rightFlame.visible = false;
            this.nitroFuel = Math.min(100, this.nitroFuel + 0.15);
        }

        const fill = document.getElementById('nitro-fill');
        if (fill) fill.style.width = `${this.nitroFuel}%`;

        // Drift Smoke (SPACE + Steering while moving)
        const isSteering = keys['KeyA'] || keys['KeyD'] || keys['ArrowLeft'] || keys['ArrowRight'];
        if (keys['Space'] && isSteering && Math.abs(player.speed) > 0.3) {
            this.spawnSmoke(player.mesh.position);
        }

        // Update Smoke Particles
        for (let i = this.smokeParticles.length - 1; i >= 0; i--) {
            const p = this.smokeParticles[i];
            p.life -= 0.04;
            p.mesh.position.y += 0.03;
            p.mesh.scale.multiplyScalar(1.04);
            p.mesh.material.opacity = p.life * 0.5;
            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                this.smokeParticles.splice(i, 1);
            }
        }
    }
}
