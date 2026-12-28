/**
 * VERO 06012012 - Advanced Weather System (Module 5)
 * Press 'R' to toggle Rain & Lightning storm
 */

class WeatherSystem {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.isRaining = false;
        this.rainCount = 4000;
        this.rainSystem = null;
        this.lightningTimer = 0;

        this.createRainParticles();
        this.bindEvents();
    }

    createRainParticles() {
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(this.rainCount * 3);

        for (let i = 0; i < this.rainCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 160;
            positions[i * 3 + 1] = Math.random() * 60;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 160;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const mat = new THREE.PointsMaterial({
            color: 0xaadfff,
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
            if (e.code === 'KeyR') {
                this.toggleRain();
            }
        });
    }

    toggleRain() {
        this.isRaining = !this.isRaining;
        this.rainSystem.visible = this.isRaining;
    }

    update(playerPos) {
        if (!this.isRaining) return;

        // Rain follows player around the city
        this.rainSystem.position.set(playerPos.x, 0, playerPos.z);

        const pos = this.rainSystem.geometry.attributes.position.array;
        for (let i = 0; i < this.rainCount; i++) {
            pos[i * 3 + 1] -= 1.3; // Falling speed
            if (pos[i * 3 + 1] < 0) {
                pos[i * 3 + 1] = 60;
            }
        }
        this.rainSystem.geometry.attributes.position.needsUpdate = true;

        // Darker foggy atmosphere during rain
        if (this.scene.fog) {
            this.scene.fog.density = 0.004;
        }

        // Occasional Lightning Flash
        this.lightningTimer++;
        if (this.lightningTimer > 220 && Math.random() < 0.02) {
            this.scene.background = new THREE.Color(0xddeeff);
            this.engine.weather.sunLight.intensity = 3.5;
            this.lightningTimer = 0;
        }
    }
}