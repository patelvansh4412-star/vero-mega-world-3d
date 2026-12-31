/**
 * VERO 06012012 - Branded Splash Loader & Auto PixelRatio Optimizer (Module 41)
 * Shows a smooth loading screen on startup and caps pixel ratio for better mobile FPS.
 */

class SplashLoader {
    constructor(engine) {
        this.engine = engine;
        this.optimizeRenderer();
        this.showSplash();
    }

    optimizeRenderer() {
        if (!this.engine || !this.engine.renderer) return;
        const isMobile = window.innerWidth <= 900;
        const maxRatio = isMobile ? 1.5 : 2.0;
        this.engine.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxRatio));
    }

    showSplash() {
        if (document.getElementById('vero-splash')) return;

        const splash = document.createElement('div');
        splash.id = 'vero-splash';
        splash.style.cssText = `
            position: fixed; inset: 0; z-index: 9999;
            background: radial-gradient(circle at center, #111c2f 0%, #060910 100%);
            display: flex; flex-direction: column;
            align-items: center; justify-content: center;
            font-family: 'Segoe UI', sans-serif; color: #fff;
            transition: opacity 0.6s ease;
        `;

        splash.innerHTML = `
            <div style="font-size: 13px; letter-spacing: 4px; color: #00ffcc; font-weight: bold; margin-bottom: 8px;">VERO 06012012</div>
            <h1 style="margin: 0 0 18px; font-size: 28px; letter-spacing: 1px;">VERO-MEGA-WORLD-3D</h1>
            <div style="width: 240px; height: 8px; background: rgba(255,255,255,0.12); border-radius: 6px; overflow: hidden;">
                <div id="vero-splash-bar" style="width: 0%; height: 100%; background: linear-gradient(90deg, #00d2ff, #00ff88); transition: width 0.25s ease;"></div>
            </div>
            <div id="vero-splash-txt" style="margin-top: 10px; font-size: 12px; color: #aaa;">Loading City Engine... 0%</div>
        `;
        document.body.appendChild(splash);

        let pct = 0;
        const bar = document.getElementById('vero-splash-bar');
        const txt = document.getElementById('vero-splash-txt');

        const timer = setInterval(() => {
            pct += Math.floor(Math.random() * 22) + 12;
            if (pct >= 100) {
                pct = 100;
                clearInterval(timer);
                if (bar) bar.style.width = '100%';
                if (txt) txt.innerText = 'Ready! Entering VERO City...';
                setTimeout(() => {
                    splash.style.opacity = '0';
                    setTimeout(() => splash.remove(), 650);
                }, 300);
            } else {
                if (bar) bar.style.width = pct + '%';
                if (txt) txt.innerText = `Loading City Engine... ${pct}%`;
            }
        }, 160);
    }
}
