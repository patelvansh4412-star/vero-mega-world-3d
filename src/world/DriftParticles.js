/**
 * VERO 06012012 - Lightweight Drift Smoke & Tire Particles (Module 44)
 * Spawns soft recycled smoke puffs from rear tires when braking or drifting.
 */

class DriftParticles {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.particles = [];
        this.maxParticles = 32;
        this.isDrifting = false;
        this.spawnTimer = 0;

        this.geo = new THREE.SphereGeometry(0.32, 6, 6);
        this.matBase = new THREE.MeshBasicMaterial({
            color: 0xd9e0e8,
            transparent: true,
            opacity: 0.45,
            depthWrite: false
        });

        this.initPool();
        this.bindInputs();
        console.log('[VERO 06012012] Module 44: Drift Smoke Particles active.');
    }

    initPool() {
        for (let i = 0; i < this.maxParticles; i++) {
            const mat = this.matBase.clone();
            const mesh = new THREE.Mesh(this.geo, mat);
            mesh.visible = false;
            this.scene.add(mesh);
            this.particles.push({
                mesh: mesh,
                active: false,
                life: 0,
                maxLife: 0.65,
                vy: 0.9,
                vx: 0,
                vz: 0
            });
        }
    }

    bindInputs() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space') this.isDrifting = true;
        });
        window.addEventListener('keyup', (e) => {
            if (e.code === 'Space') this.isDrifting = false;
        });
    }

    spawnPuff(pos, sideOffset) {
        const p = this.particles.find(item => !item.active);
        if (!p) return;

        const rotY = (this.engine.player && this.engine.player.mesh) ? this.engine.player.mesh.rotation.y : 0;
        const backX = Math.sin(rotY) * 1.8;
        const backZ = Math.cos(rotY) * 1.8;
        const sideX = Math.cos(rotY) * sideOffset;
        const sideZ = -Math.sin(rotY) * sideOffset;

        p.active = true;
        p.life = 0;
        p.maxLife = 0.55 + Math.random() * 0.25;
        p.vy = 0.8 + Math.random() * 0.7;
        p.vx = (Math.random() - 0.5) * 0.6;
        p.vz = (Math.random() - 0.5) * 0.6;

        p.mesh.position.set(
            pos.x + backX + sideX,
            pos.y + 0.25,
            pos.z + backZ + sideZ
        );
        p.mesh.scale.set(0.6, 0.6, 0.6);
        p.mesh.material.opacity = 0.48;
        p.mesh.visible = true;
    }

    update(dt) {
        const delta = Math.min(dt || 0.016, 0.05);
        const player = this.engine.player;

        if (player && player.mesh && this.isDrifting) {
            this.spawnTimer += delta;
            if (this.spawnTimer > 0.045) {
                this.spawnTimer = 0;
                this.spawnPuff(player.mesh.position, 0.75);
                this.spawnPuff(player.mesh.position, -0.75);
            }
        }

        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            if (!p.active) continue;

            p.life += delta;
            if (p.life >= p.maxLife) {
                p.active = false;
                p.mesh.visible = false;
                continue;
            }

            const progress = p.life / p.maxLife;
            p.mesh.position.x += p.vx * delta;
            p.mesh.position.y += p.vy * delta;
            p.mesh.position.z += p.vz * delta;

            const scale = 0.6 + progress * 2.1;
            p.mesh.scale.set(scale, scale, scale);
            p.mesh.material.opacity = 0.48 * (1 - progress);
        }
    }
}
