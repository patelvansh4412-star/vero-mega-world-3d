/**
 * VERO 06012012 - LocalStorage Auto-Save System (Module 8)
 * Automatically saves and restores cash, car position, color, time, and missions
 */

class SaveSystem {
    constructor(engine) {
        this.engine = engine;
        this.storageKey = 'VERO_MEGA_WORLD_SAVE_V1';
        this.saveTimer = 0;

        this.loadGame();
        window.addEventListener('beforeunload', () => this.saveGame());
    }

    saveGame() {
        try {
            const p = this.engine.player.mesh;
            const data = {
                cash: this.engine.phone ? this.engine.phone.cash : 50000,
                x: p.position.x,
                y: p.position.y,
                z: p.position.z,
                rotY: p.rotation.y,
                carColor: p.children[0].material.color.getHex(),
                timeOfDay: this.engine.weather.timeOfDay,
                completedMissions: this.engine.missions ? this.engine.missions.completedCount : 0
            };
            localStorage.setItem(this.storageKey, JSON.stringify(data));
        } catch (err) {
            console.warn('Save failed:', err);
        }
    }

    loadGame() {
        try {
            const raw = localStorage.getItem(this.storageKey);
            if (!raw) return;
            const data = JSON.parse(raw);

            if (this.engine.phone && typeof data.cash === 'number') {
                this.engine.phone.cash = data.cash;
                const el = document.getElementById('cash-display');
                if (el) el.innerText = `₹ ${data.cash.toLocaleString()}`;
            }

            if (this.engine.player && typeof data.x === 'number') {
                this.engine.player.mesh.position.set(data.x, data.y || 0, data.z);
                this.engine.player.mesh.rotation.y = data.rotY || 0;
            }

            if (this.engine.player && typeof data.carColor === 'number') {
                this.engine.player.mesh.children[0].material.color.setHex(data.carColor);
            }

            if (this.engine.weather && typeof data.timeOfDay === 'number') {
                this.engine.weather.timeOfDay = data.timeOfDay;
            }

            if (this.engine.missions && typeof data.completedMissions === 'number') {
                this.engine.missions.completedCount = data.completedMissions;
                this.engine.missions.spawnNextMission();
            }
        } catch (err) {
            console.warn('Load failed:', err);
        }
    }

    resetSave() {
        localStorage.removeItem(this.storageKey);
        location.reload();
    }

    update(dt) {
        this.saveTimer += dt;
        if (this.saveTimer >= 5) {
            this.saveGame();
            this.saveTimer = 0;
        }
    }
}