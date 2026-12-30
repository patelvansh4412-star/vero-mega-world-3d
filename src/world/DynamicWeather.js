/**
 * VERO 06012012 - Dynamic Weather & Storm System (Module 30)
 * Press 'T' to cycle weather: CLEAR -> FOG -> STORM (Rain + Lightning)
 */

class DynamicWeather {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.modes = ['CLEAR', 'FOG', 'STORM'];
        this.currentIndex = 0;

        this.rainCount = 600;
        this.rainSystem = null;
        this.lightningTimer = 0;

        this.createUI();
        this.createRain();
        this.bindEvents();
    }

    createUI() {
        const badge = document.createElement('div');
        badge.id = 'weather-badge';
        badge.style.cssText = `
            position: fixed; top: 172px; left: 20px; z-index: 998;
            background: rgba(0, 0, 0, 0.72); border: 1px solid #00d2ff;
            color: #7ee8fa; padding: 6px 14px; border-radius: 16px;
            font-family: 'Segoe UI', sans-serif; font-size: 12px;
            font-weight: bold; cursor: pointer;
        `;
        badge.innerText = '🌦 Weather: CLEAR (T)';
        badge.onclick = () => this.nextWeather();
        document.body.appendChild(badge);

        const flash = document.createElement('div');
        flash.id = 'lightning-flash';
        flash.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            background: #e0f7ff; opacity: 0; pointer-events: none;
            z-index: 2400; transition: opacity 0.2s ease-out;
        `;
        document.body.appendChild(flash);
    }

    createRain() {
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(this.rainCount * 3);

        for (let i = 0; i < this.rainCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 140;
            positions[i * 3 + 1] = Math.random() * 60;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 140;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({
            color: 0xaad8ff,
            size: 0.45,
            transparent: true,
            opacity: 0.75
        });

        this.rainSystem = new THREE.Points(geo, mat);
        this.rainSystem.visible = false;
        this.scene.add(this.rainSystem);
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'KeyT') this.nextWeather();
        });
    }

    nextWeather() {
        this.currentIndex = (this.currentIndex + 1) % this.modes.length;
        const mode = this.modes[this.currentIndex];
        const badge = document.getElementById('weather-badge');
        if (badge) badge.innerText = `🌦 Weather: ${mode} (T)`;

        if (mode === 'CLEAR') {
            this.rainSystem.visible = false;
            this.scene.fog = new THREE.FogExp2(0x111520, 0.0012);
        } else if (mode === 'FOG') {
            this.rainSystem.visible = false;
            this.scene.fog = new THREE.FogExp2(0x2c3e50, 0.012);
        } else if (mode === 'STORM') {
            this.rainSystem.visible = true;
            this.scene.fog = new THREE.FogExp2(0x0b1320, 0.008);
        }
    }

    update(dt) {
        const mode = this.modes[this.currentIndex];
        if (mode !== 'STORM' || !this.rainSystem) return;

        const targetPos = (this.engine.onFoot && !this.engine.onFoot.inCar)
            ? this.engine.onFoot.mesh.position
            : this.engine.player.mesh.position;

        // Keep rain cloud centered over player
        this.rainSystem.position.x = targetPos.x;
        this.rainSystem.position.z = targetPos.z;

        const posArr = this.rainSystem.geometry.attributes.position.array;
        for (let i = 0; i < this.rainCount; i++) {
            posArr[i * 3 + 1] -= dt * 52;
            if (posArr[i * 3 + 1] < 0) {
                posArr[i * 3 + 1] = 60;
            }
        }
        this.rainSystem.geometry.attributes.position.needsUpdate = true;

        // Occasional Lightning Flash
        this.lightningTimer += dt;
        if (this.lightningTimer > 6 + Math.random() * 8) {
            this.lightningTimer = 0;
            const flash = document.getElementById('lightning-flash');
            if (flash) {
                flash.style.opacity = '0.55';
                setTimeout(() => { flash.style.opacity = '0'; }, 100);
            }
        }
    }
}