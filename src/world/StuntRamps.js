/**
 * VERO 06012012 - Open-World Stunt Jump Ramps & Cash Bonus (Module 45)
 * Places glowing stunt ramps across the city with air-time physics and cash rewards.
 */

class StuntRamps {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.ramps = [];
        this.vy = 0;
        this.inAir = false;
        this.baseY = 0.5;
        this.cooldown = 0;

        this.buildRamps();
        console.log('[VERO 06012012] Module 45: Stunt Ramps active.');
    }

    buildRamps() {
        const rampGeo = new THREE.BoxGeometry(8, 2.6, 12);
        const rampMat = new THREE.MeshStandardMaterial({
            color: 0x1a2638,
            roughness: 0.45,
            metalness: 0.35
        });
        const stripGeo = new THREE.BoxGeometry(0.6, 0.12, 12.1);
        const stripMat = new THREE.MeshBasicMaterial({ color: 0x00ffcc });

        const spots = [
            { x: 0, z: -45, rotY: 0 },
            { x: 65, z: 0, rotY: Math.PI / 2 },
            { x: -65, z: -30, rotY: -Math.PI / 2 },
            { x: 40, z: 75, rotY: 0 },
            { x: -45, z: 70, rotY: Math.PI }
        ];

        spots.forEach((s) => {
            const group = new THREE.Group();

            const body = new THREE.Mesh(rampGeo, rampMat);
            body.rotation.x = -0.22; // Smooth upward slope
            body.position.y = 0.6;
            body.receiveShadow = true;
            body.castShadow = true;
            group.add(body);

            // Neon guide strips on edges
            const leftStrip = new THREE.Mesh(stripGeo, stripMat);
            leftStrip.position.set(-3.7, 1.9, 0);
            leftStrip.rotation.x = -0.22;
            group.add(leftStrip);

            const rightStrip = new THREE.Mesh(stripGeo, stripMat);
            rightStrip.position.set(3.7, 1.9, 0);
            rightStrip.rotation.x = -0.22;
            group.add(rightStrip);

            group.position.set(s.x, 0, s.z);
            group.rotation.y = s.rotY;
            this.scene.add(group);

            this.ramps.push({ x: s.x, z: s.z, radius: 5.5 });
        });
    }

    showBonusToast(text) {
        let toast = document.getElementById('vero-stunt-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'vero-stunt-toast';
            toast.style.cssText = `
                position: fixed; top: 22%; left: 50%; transform: translateX(-50%);
                z-index: 3200; background: rgba(10, 16, 28, 0.90);
                border: 2px solid #f1c40f; color: #f1c40f;
                padding: 8px 18px; border-radius: 18px;
                font-family: 'Segoe UI', sans-serif; font-size: 16px;
                font-weight: bold; opacity: 0; pointer-events: none;
                transition: opacity 0.3s ease;
                box-shadow: 0 0 22px rgba(241, 196, 15, 0.45);
            `;
            document.body.appendChild(toast);
        }
        toast.innerText = text;
        toast.style.opacity = '1';
        setTimeout(() => { toast.style.opacity = '0'; }, 1600);
    }

    update(dt) {
        const player = this.engine.player;
        if (!player || !player.mesh) return;
        const delta = Math.min(dt || 0.016, 0.05);
        const pos = player.mesh.position;

        if (this.cooldown > 0) this.cooldown -= delta;

        // Check ramp trigger if grounded
        if (!this.inAir && this.cooldown <= 0) {
            this.baseY = pos.y;
            for (let i = 0; i < this.ramps.length; i++) {
                const r = this.ramps[i];
                const dx = pos.x - r.x;
                const dz = pos.z - r.z;
                if (dx * dx + dz * dz < r.radius * r.radius) {
                    const spd = Math.abs(player.speed || player.velocityZ || 0);
                    if (spd > 0.25) {
                        this.inAir = true;
                        this.vy = 11.5 + Math.min(spd * 5, 6);
                        this.cooldown = 1.6;
                        if (typeof this.engine.cash === 'number') {
                            this.engine.cash += 500;
                        }
                        this.showBonusToast('🚀 STUNT JUMP! +₹500');
                        break;
                    }
                }
            }
        }

        // Apply simple vertical jump gravity
        if (this.inAir) {
            this.vy -= 26 * delta;
            pos.y += this.vy * delta;
            if (pos.y <= this.baseY) {
                pos.y = this.baseY;
                this.vy = 0;
                this.inAir = false;
            }
        }
    }
}
