/**
 * VERO 06012012 - Dynamic Camera Modes (Module 29)
 * Press 'C' to switch views: CHASE -> CLOSE -> HOOD -> TOP-DOWN
 */

class CameraModes {
    constructor(engine) {
        this.engine = engine;
        this.camera = engine.camera;
        this.modes = ['CHASE', 'CLOSE', 'HOOD', 'TOP-DOWN'];
        this.currentIndex = 0;

        this.createUI();
        this.bindEvents();
    }

    createUI() {
        const badge = document.createElement('div');
        badge.id = 'cam-mode-badge';
        badge.style.cssText = `
            position: fixed; top: 136px; left: 20px; z-index: 998;
            background: rgba(0, 0, 0, 0.72); border: 1px solid #3498db;
            color: #85c1e9; padding: 6px 14px; border-radius: 16px;
            font-family: 'Segoe UI', sans-serif; font-size: 12px;
            font-weight: bold; cursor: pointer;
        `;
        badge.innerText = '🎥 Cam: CHASE (C)';
        badge.onclick = () => this.nextMode();
        document.body.appendChild(badge);
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'KeyC') this.nextMode();
        });
    }

    nextMode() {
        this.currentIndex = (this.currentIndex + 1) % this.modes.length;
        const badge = document.getElementById('cam-mode-badge');
        if (badge) badge.innerText = `🎥 Cam: ${this.modes[this.currentIndex]} (C)`;
    }

    update() {
        const mode = this.modes[this.currentIndex];
        if (mode === 'CHASE') return; // Default engine camera handles CHASE

        const onFoot = this.engine.onFoot && !this.engine.onFoot.inCar;
        const targetObj = onFoot ? this.engine.onFoot.mesh : this.engine.player.mesh;
        const pos = targetObj.position;
        const rotY = targetObj.rotation.y;

        if (mode === 'CLOSE') {
            const offset = new THREE.Vector3(0, 3.2, -7.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
            this.camera.position.lerp(pos.clone().add(offset), 0.18);
            this.camera.lookAt(pos.x, pos.y + 1.5, pos.z);
        } else if (mode === 'HOOD') {
            const hoodPos = new THREE.Vector3(0, 2.0, 0.6).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
            const lookTarget = new THREE.Vector3(0, 1.6, 20).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
            this.camera.position.copy(pos.clone().add(hoodPos));
            this.camera.lookAt(pos.clone().add(lookTarget));
        } else if (mode === 'TOP-DOWN') {
            const topPos = new THREE.Vector3(pos.x, pos.y + 42, pos.z + 6);
            this.camera.position.lerp(topPos, 0.15);
            this.camera.lookAt(pos.x, pos.y, pos.z);
        }
    }
}