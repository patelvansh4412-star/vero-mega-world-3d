/**
 * VERO 06012012 - Core Pause Menu & Engine Controller (Module 19 - Final)
 * Press 'ESC' to Pause / Resume, Save, Reset, or view all Controls
 */

class EngineController {
    constructor(engine) {
        this.engine = engine;
        this.isPaused = false;
        this.createPauseUI();
        this.bindEvents();
    }

    createPauseUI() {
        const overlay = document.createElement('div');
        overlay.id = 'vero-pause-menu';
        overlay.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            background: rgba(5, 8, 15, 0.88); backdrop-filter: blur(6px);
            display: none; flex-direction: column; justify-content: center; align-items: center;
            z-index: 3000; color: #fff; font-family: 'Segoe UI', sans-serif;
        `;

        overlay.innerHTML = `
            <div style="background:#11161f; border:2px solid #00ffcc; border-radius:18px; padding:28px 36px; width:360px; text-align:center; box-shadow:0 0 30px rgba(0,255,204,0.25);">
                <h1 style="color:#00ffcc; margin-bottom:6px; font-size:24px;">VERO 06012012</h1>
                <div style="color:#aaa; font-size:13px; margin-bottom:20px;">GAME PAUSED (Press ESC to Resume)</div>

                <button id="pause-resume" style="width:100%; padding:11px; margin-bottom:10px; border:none; border-radius:10px; background:#00ffcc; color:#000; font-weight:bold; font-size:15px; cursor:pointer;">▶ Resume Game</button>
                <button id="pause-save" style="width:100%; padding:11px; margin-bottom:10px; border:none; border-radius:10px; background:#2ecc71; color:#000; font-weight:bold; font-size:14px; cursor:pointer;">💾 Save Progress Now</button>
                <button id="pause-reset" style="width:100%; padding:11px; margin-bottom:16px; border:none; border-radius:10px; background:#e74c3c; color:#fff; font-weight:bold; font-size:14px; cursor:pointer;">🗑 Reset Save & Restart</button>

                <div id="pause-status" style="min-height:18px; font-size:12px; color:#f1c40f; margin-bottom:12px;"></div>

                <div style="text-align:left; font-size:12px; color:#ccc; background:rgba(255,255,255,0.05); padding:10px 12px; border-radius:10px; line-height:1.6;">
                    <b style="color:#00ffcc;">Controls:</b><br>
                    <b>W A S D</b>: Drive / Walk &nbsp;|&nbsp; <b>SHIFT</b>: Nitro<br>
                    <b>SPACE</b>: Brake / Drift &nbsp;|&nbsp; <b>F</b>: Exit/Enter Car<br>
                    <b>P</b>: Phone &nbsp;|&nbsp; <b>B</b>: Shop &nbsp;|&nbsp; <b>H</b>: Horn<br>
                    <b>N</b>: Day/Night &nbsp;|&nbsp; <b>R</b>: Rain &nbsp;|&nbsp; <b>G</b>: GFX Quality
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        document.getElementById('pause-resume').onclick = () => this.togglePause();
        document.getElementById('pause-save').onclick = () => {
            if (this.engine.save) {
                this.engine.save.saveGame();
                document.getElementById('pause-status').innerText = '✅ Game Saved Successfully!';
            }
        };
        document.getElementById('pause-reset').onclick = () => {
            if (this.engine.save) {
                this.engine.save.resetSave();
            } else {
                location.reload();
            }
        };
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Escape') this.togglePause();
        });
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        document.getElementById('vero-pause-menu').style.display = this.isPaused ? 'flex' : 'none';
        document.getElementById('pause-status').innerText = '';
    }
}