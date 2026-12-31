/**
 * VERO 06012012 - Auto-Save & Load Manager (Module 42)
 * Saves cash, coins, and last player position to localStorage automatically.
 */

class SaveManager {
    constructor(engine) {
        this.engine = engine;
        this.saveKey = 'vero_mega_world_save_v1';
        this.loadProgress();
        this.startAutoSave();
        console.log('[VERO 06012012] Module 42: Auto-Save Manager active.');
    }

    showToast(msg) {
        let toast = document.getElementById('vero-save-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'vero-save-toast';
            toast.style.cssText = `
                position: fixed; bottom: 52px; left: 50%; transform: translateX(-50%);
                z-index: 3000; background: rgba(10, 16, 28, 0.88);
                border: 1px solid #00ffcc; color: #00ffcc;
                padding: 4px 12px; border-radius: 14px;
                font-family: 'Segoe UI', sans-serif; font-size: 11px;
                font-weight: bold; opacity: 0; pointer-events: none;
                transition: opacity 0.35s ease;
            `;
            document.body.appendChild(toast);
        }
        toast.innerText = msg;
        toast.style.opacity = '1';
        setTimeout(() => { toast.style.opacity = '0'; }, 1200);
    }

    saveProgress() {
        try {
            const data = {
                cash: this.engine.cash !== undefined ? this.engine.cash : 0,
                coins: this.engine.coins !== undefined ? this.engine.coins : 0,
                pos: null,
                rotY: 0,
                time: Date.now()
            };

            if (this.engine.player && this.engine.player.mesh) {
                const pos = this.engine.player.mesh.position;
                data.pos = { x: pos.x, y: pos.y, z: pos.z };
                data.rotY = this.engine.player.mesh.rotation.y || 0;
            }

            localStorage.setItem(this.saveKey, JSON.stringify(data));
            this.showToast('💾 Progress Saved');
        } catch (err) {
            // Silently ignore storage errors in restricted browsers
        }
    }

    loadProgress() {
        try {
            const raw = localStorage.getItem(this.saveKey);
            if (!raw) return;
            const data = JSON.parse(raw);

            if (typeof data.cash === 'number' && this.engine.cash !== undefined) {
                this.engine.cash = data.cash;
            }
            if (typeof data.coins === 'number' && this.engine.coins !== undefined) {
                this.engine.coins = data.coins;
            }
            if (data.pos && this.engine.player && this.engine.player.mesh) {
                this.engine.player.mesh.position.set(data.pos.x, data.pos.y, data.pos.z);
                if (typeof data.rotY === 'number') {
                    this.engine.player.mesh.rotation.y = data.rotY;
                }
            }
            setTimeout(() => this.showToast('✅ Progress Restored'), 1800);
        } catch (err) {
            // Ignore malformed save data
        }
    }

    startAutoSave() {
        // Save every 10 seconds automatically
        setInterval(() => this.saveProgress(), 10000);
        // Save when closing/switching tabs
        window.addEventListener('beforeunload', () => this.saveProgress());
    }
}
