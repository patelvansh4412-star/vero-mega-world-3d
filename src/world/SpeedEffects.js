/**
 * VERO 06012012 - Dynamic Speed FOV & Nitro Screen Lines (Module 43)
 * Smoothly widens camera FOV at high speed and adds subtle speed lines.
 */

class SpeedEffects {
    constructor(engine) {
        this.engine = engine;
        this.baseFOV = (engine.camera && engine.camera.fov) ? engine.camera.fov : 60;
        this.createSpeedOverlay();
        console.log('[VERO 06012012] Module 43: Speed FOV & Effects active.');
    }

    createSpeedOverlay() {
        if (document.getElementById('vero-speed-lines')) return;
        const overlay = document.createElement('div');
        overlay.id = 'vero-speed-lines';
        overlay.style.cssText = `
            position: fixed; inset: 0; pointer-events: none; z-index: 900;
            opacity: 0; transition: opacity 0.2s ease;
            box-shadow: inset 0 0 90px rgba(0, 210, 255, 0.35);
            background: radial-gradient(circle, transparent 58%, rgba(0, 255, 204, 0.14) 100%);
        `;
        document.body.appendChild(overlay);
        this.overlay = overlay;
    }

    update(dt) {
        const cam = this.engine.camera;
        const player = this.engine.player;
        if (!cam || !player) return;

        // Read speed safely from player object (supports common property names)
        const rawSpeed = Math.abs(player.speed || player.velocityZ || 0);
        const speedNorm = Math.min(rawSpeed / 1.5, 1.0); // Clamp 0..1

        // 1. Smooth Dynamic FOV boost (up to +16 degrees at top speed)
        const targetFOV = this.baseFOV + (speedNorm * 16);
        if (Math.abs(cam.fov - targetFOV) > 0.05) {
            cam.fov += (targetFOV - cam.fov) * Math.min((dt || 0.016) * 5, 1);
            cam.updateProjectionMatrix();
        }

        // 2. Subtle glowing edge vignette when driving fast
        if (this.overlay) {
            this.overlay.style.opacity = speedNorm > 0.45 ? ((speedNorm - 0.45) * 1.4).toFixed(2) : '0';
        }
    }
}
