/**
 * VERO 06012012 - Sky Helipad & Free Drone Camera (Module 36 - Fixed)
 * Press 'V' to toggle Drone View. Car stays parked while flying the drone.
 * Use WASD/Arrows to fly, Q/E for Down/Up.
 */

class HelipadDrone {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.camera = engine.camera;
        this.active = false;
        this.dronePos = new THREE.Vector3(-160, 48, -160);
        this.keys = {};
        this.savedCarPos = null;
        this.savedCarRotY = 0;

        this.buildHelipad();
        this.createUI();
        this.bindEvents();
    }

    buildHelipad() {
        const group = new THREE.Group();

        const pad = new THREE.Mesh(
            new THREE.CylinderGeometry(16, 17, 1.2, 24),
            new THREE.MeshStandardMaterial({ color: 0x2c3e50, roughness: 0.7 })
        );
        pad.position.y = 0.6;
        group.add(pad);

        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(13.5, 0.35, 8, 32),
            new THREE.MeshBasicMaterial({ color: 0x00d2ff })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 1.25;
        group.add(ring);

        const hMat = new THREE.MeshBasicMaterial({ color: 0xf1c40f });
        const leftBar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.15, 10), hMat);
        leftBar.position.set(-3.2, 1.26, 0);
        const rightBar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.15, 10), hMat);
        rightBar.position.set(3.2, 1.26, 0);
        const midBar = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.15, 1.4), hMat);
        midBar.position.set(0, 1.26, 0);
        group.add(leftBar, rightBar, midBar);

        group.position.set(-160, 0, -160);
        this.scene.add(group);
    }

    createUI() {
        const badge = document.createElement('div');
        badge.id = 'drone-badge';
        badge.style.cssText = `
            position: fixed; top: 382px; left: 20px; z-index: 998;
            background: rgba(0, 0, 0, 0.75); border: 1px solid #00d2ff;
            color: #00d2ff; padding: 6px 14px; border-radius: 16px;
            font-family: 'Segoe UI', sans-serif; font-size: 12px;
            font-weight: bold; cursor: pointer;
        `;
        badge.innerText = '🚁 Drone: OFF (V)';
        badge.onclick = () => this.toggle();
        document.body.appendChild(badge);
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            if (e.code === 'KeyV') this.toggle();
        });
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }

    toggle() {
        this.active = !this.active;
        const badge = document.getElementById('drone-badge');
        if (badge) {
            badge.innerText = this.active ? '🚁 Drone: ON (V)' : '🚁 Drone: OFF (V)';
            badge.style.background = this.active ? 'rgba(0, 210, 255, 0.25)' : 'rgba(0, 0, 0, 0.75)';
        }

        const car = this.engine.player;
        if (this.active && car) {
            // Save car position and freeze it
            this.savedCarPos = car.mesh.position.clone();
            this.savedCarRotY = car.mesh.rotation.y;
            car.speed = 0;
            this.dronePos.set(this.savedCarPos.x, Math.max(35, this.savedCarPos.y + 40), this.savedCarPos.z + 35);
        } else {
            this.savedCarPos = null;
        }
    }

    update(dt) {
        if (!this.active) return;

        // Keep car completely parked while flying the drone
        const car = this.engine.player;
        if (car && this.savedCarPos) {
            car.mesh.position.copy(this.savedCarPos);
            car.mesh.rotation.y = this.savedCarRotY;
            car.speed = 0;
        }

        const speed = 55 * dt;
        if (this.keys['KeyW'] || this.keys['ArrowUp']) this.dronePos.z -= speed;
        if (this.keys['KeyS'] || this.keys['ArrowDown']) this.dronePos.z += speed;
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) this.dronePos.x -= speed;
        if (this.keys['KeyD'] || this.keys['ArrowRight']) this.dronePos.x += speed;
        if (this.keys['KeyE']) this.dronePos.y = Math.min(180, this.dronePos.y + speed * 0.7);
        if (this.keys['KeyQ']) this.dronePos.y = Math.max(8, this.dronePos.y - speed * 0.7);

        this.camera.position.lerp(this.dronePos, 0.18);
        this.camera.lookAt(this.dronePos.x, 0, this.dronePos.z - 25);
    }
}
