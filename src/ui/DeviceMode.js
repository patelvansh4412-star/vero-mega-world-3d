/**
 * VERO 06012012 - Mobile Play / PC Play Selector & Touch Controls (Module 40)
 * Shows a clean mode selector on start and provides responsive touch buttons for mobile.
 */

class DeviceMode {
    constructor(engine) {
        this.engine = engine;
        this.mode = null; // 'pc' or 'mobile'
        this.createSelectorModal();
        this.createTouchControls();
        this.createSwitchBadge();
    }

    fireKey(code, type) {
        window.dispatchEvent(new KeyboardEvent(type, { code: code, key: code, bubbles: true }));
    }

    createSelectorModal() {
        const overlay = document.createElement('div');
        overlay.id = 'device-mode-overlay';
        overlay.style.cssText = `
            position: fixed; inset: 0; z-index: 5000;
            background: rgba(8, 12, 22, 0.90);
            backdrop-filter: blur(8px);
            display: flex; flex-direction: column;
            align-items: center; justify-content: center;
            font-family: 'Segoe UI', sans-serif; color: #fff;
        `;

        overlay.innerHTML = `
            <div style="text-align:center; padding: 28px 24px; border: 2px solid #00ffcc; border-radius: 20px; background: rgba(15, 22, 36, 0.95); max-width: 380px; width: 88%; box-shadow: 0 0 36px rgba(0, 255, 204, 0.25);">
                <div style="font-size: 12px; letter-spacing: 2px; color: #00ffcc; font-weight: bold;">VERO 06012012</div>
                <h2 style="margin: 8px 0 6px; font-size: 24px;">VERO-MEGA-WORLD-3D</h2>
                <p style="margin: 0 0 22px; font-size: 13px; color: #aaa;">Select your play mode to continue:</p>
                <div style="display: flex; gap: 14px; justify-content: center;">
                    <button id="btn-pc-play" style="flex:1; padding: 14px 10px; border: 2px solid #00d2ff; border-radius: 14px; background: rgba(0, 210, 255, 0.16); color: #fff; font-size: 15px; font-weight: bold; cursor: pointer;">
                        💻<br>PC PLAY
                    </button>
                    <button id="btn-mobile-play" style="flex:1; padding: 14px 10px; border: 2px solid #00ff88; border-radius: 14px; background: rgba(0, 255, 136, 0.16); color: #fff; font-size: 15px; font-weight: bold; cursor: pointer;">
                        📱<br>MOBILE PLAY
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        document.getElementById('btn-pc-play').onclick = () => this.setMode('pc');
        document.getElementById('btn-mobile-play').onclick = () => this.setMode('mobile');
    }

    createTouchControls() {
        const container = document.createElement('div');
        container.id = 'mobile-touch-pad';
        container.style.cssText = `
            position: fixed; inset: 0; pointer-events: none; z-index: 1500;
            display: none; user-select: none; -webkit-user-select: none;
        `;

        const btnStyle = `
            pointer-events: auto; touch-action: none;
            width: 64px; height: 64px; border-radius: 50%;
            background: rgba(10, 16, 28, 0.72); border: 2px solid #00ffcc;
            color: #fff; font-size: 22px; font-weight: bold;
            display: flex; align-items: center; justify-content: center;
            box-shadow: 0 4px 14px rgba(0,0,0,0.45);
        `;

        const pillStyle = `
            pointer-events: auto; touch-action: none;
            padding: 8px 14px; border-radius: 16px;
            background: rgba(10, 16, 28, 0.8); border: 1px solid #f1c40f;
            color: #f1c40f; font-size: 12px; font-weight: bold;
            font-family: 'Segoe UI', sans-serif;
        `;

        container.innerHTML = `
            <!-- Left Steering -->
            <div style="position: fixed; bottom: 28px; left: 22px; display: flex; gap: 14px;">
                <button id="t-left" style="${btnStyle}">◀</button>
                <button id="t-right" style="${btnStyle}">▶</button>
            </div>

            <!-- Right Gas / Reverse / Drift -->
            <div style="position: fixed; bottom: 28px; right: 22px; display: flex; gap: 12px; align-items: flex-end;">
                <button id="t-brake" style="${btnStyle} border-color:#ff4444; width:56px; height:56px; font-size:16px;">BRK</button>
                <button id="t-rev" style="${btnStyle} border-color:#f39c12;">▼</button>
                <button id="t-gas" style="${btnStyle} border-color:#00ff88; width:72px; height:72px;">▲</button>
            </div>

            <!-- Quick Mobile Actions -->
            <div style="position: fixed; bottom: 112px; right: 22px; display: flex; gap: 8px;">
                <button id="t-race" style="${pillStyle}">🏁 R</button>
                <button id="t-drone" style="${pillStyle} border-color:#00d2ff; color:#00d2ff;">🚁 V</button>
                <button id="t-dealer" style="${pillStyle}">🏎️ B</button>
            </div>
        `;
        document.body.appendChild(container);

        const bindHold = (id, keyCode) => {
            const el = document.getElementById(id);
            if (!el) return;
            const down = (e) => { e.preventDefault(); this.fireKey(keyCode, 'keydown'); el.style.transform = 'scale(0.92)'; };
            const up = (e) => { e.preventDefault(); this.fireKey(keyCode, 'keyup'); el.style.transform = 'scale(1)'; };
            el.addEventListener('touchstart', down, { passive: false });
            el.addEventListener('touchend', up, { passive: false });
            el.addEventListener('touchcancel', up, { passive: false });
            el.addEventListener('mousedown', down);
            el.addEventListener('mouseup', up);
            el.addEventListener('mouseleave', up);
        };

        const bindTap = (id, keyCode) => {
            const el = document.getElementById(id);
            if (!el) return;
            const tap = (e) => {
                e.preventDefault();
                this.fireKey(keyCode, 'keydown');
                setTimeout(() => this.fireKey(keyCode, 'keyup'), 80);
            };
            el.addEventListener('touchstart', tap, { passive: false });
            el.addEventListener('click', tap);
        };

        bindHold('t-left', 'KeyA');
        bindHold('t-right', 'KeyD');
        bindHold('t-gas', 'KeyW');
        bindHold('t-rev', 'KeyS');
        bindHold('t-brake', 'Space');
        bindTap('t-race', 'KeyR');
        bindTap('t-drone', 'KeyV');
        bindTap('t-dealer', 'KeyB');
    }

    createSwitchBadge() {
                const badge = document.createElement('button');
        badge.id = 'device-switch-badge';
        badge.style.cssText = 'position:fixed; bottom:12px; left:50%; transform:translateX(-50%); top:auto; right:auto; height:28px; width:auto; padding:0 14px; line-height:28px; z-index:2500; background:rgba(10,16,28,0.88); border:1px solid #00ffcc; color:#00ffcc; border-radius:16px; font-family:Segoe UI,sans-serif; font-size:11px; font-weight:bold; cursor:pointer; display:none; white-space:nowrap;'; bottom: 14px; left: 50%; transform: translateX(-50%);
            z-index: 1200; background: rgba(10, 16, 28, 0.8);
            border: 1px solid #00ffcc; color: #00ffcc;
            padding: 5px 14px; border-radius: 16px;
            font-family: 'Segoe UI', sans-serif; font-size: 11px;
            font-weight: bold; cursor: pointer; display: none;
        `;
        badge.innerText = '💻 PC | Switch';
        badge.onclick = () => this.setMode(this.mode === 'mobile' ? 'pc' : 'mobile');
        document.body.appendChild(badge);
    }

    setMode(mode) {
        this.mode = mode;
        const overlay = document.getElementById('device-mode-overlay');
        if (overlay) overlay.style.display = 'none';

        const pad = document.getElementById('mobile-touch-pad');
        if (pad) pad.style.display = mode === 'mobile' ? 'block' : 'none';

        const badge = document.getElementById('device-switch-badge');
        if (badge) {
            badge.style.display = 'block';
            badge.innerText = mode === 'mobile' ? '📱 MOBILE | Switch' : '💻 PC | Switch';
        }
    }
}



