/**
 * VERO 06012012 - Graphics & Renderer Quality Controller (Module 18)
 * Press 'G' to cycle Graphics: LOW -> MEDIUM -> HIGH
 */

class RendererSettings {
    constructor(engine) {
        this.engine = engine;
        this.renderer = engine.renderer;
        this.levels = ['LOW', 'MEDIUM', 'HIGH'];
        this.currentIndex = 1; // Default: MEDIUM

        this.createUI();
        this.applyQuality();
        this.bindEvents();
    }

    createUI() {
        const btn = document.createElement('button');
        btn.id = 'gfx-btn';
        btn.style.cssText = `
            position: fixed; top: 20px; left: 20px; z-index: 1000;
            padding: 8px 14px; border-radius: 20px; border: 1px solid #00ffcc;
            background: rgba(0, 0, 0, 0.78); color: #00ffcc;
            font-family: 'Segoe UI', sans-serif; font-size: 12px; font-weight: bold;
            cursor: pointer;
        `;
        btn.onclick = () => this.cycleQuality();
        document.body.appendChild(btn);
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'KeyG') this.cycleQuality();
        });
    }

    cycleQuality() {
        this.currentIndex = (this.currentIndex + 1) % this.levels.length;
        this.applyQuality();
    }

    applyQuality() {
        const mode = this.levels[this.currentIndex];
        const btn = document.getElementById('gfx-btn');
        if (btn) btn.innerText = `⚙️ GFX: ${mode} (G)`;

        if (mode === 'LOW') {
            this.renderer.setPixelRatio(0.75);
            this.renderer.shadowMap.enabled = false;
            this.engine.camera.far = 700;
            this.engine.camera.updateProjectionMatrix();
        } else if (mode === 'MEDIUM') {
            this.renderer.setPixelRatio(1);
            this.renderer.shadowMap.enabled = true;
            this.engine.camera.far = 1200;
            this.engine.camera.updateProjectionMatrix();
        } else {
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            this.renderer.shadowMap.enabled = true;
            this.engine.camera.far = 1800;
            this.engine.camera.updateProjectionMatrix();
        }
    }
}