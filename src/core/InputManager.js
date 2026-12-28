/**
 * VERO 06012012 - Mobile Touch Input Manager (Module 13)
 * On-screen touch controls mapped directly to keyboard events
 */

class InputManager {
    constructor(engine) {
        this.engine = engine;
        this.createTouchControls();
    }

    createTouchControls() {
        const container = document.createElement('div');
        container.id = 'mobile-controls';
        container.style.cssText = `
            position: fixed; bottom: 18px; left: 0; width: 100%;
            display: flex; justify-content: space-between; align-items: flex-end;
            padding: 0 20px; pointer-events: none; z-index: 997;
        `;

        // Left: Steering (A / D)
        const leftPad = document.createElement('div');
        leftPad.style.cssText = 'display: flex; gap: 12px; pointer-events: auto; margin-left: 200px;';
        leftPad.appendChild(this.makeBtn('◄', 'KeyA'));
        leftPad.appendChild(this.makeBtn('►', 'KeyD'));

        // Right: Gas / Brake / Nitro / Enter-Exit
        const rightPad = document.createElement('div');
        rightPad.style.cssText = 'display: flex; gap: 10px; align-items: flex-end; pointer-events: auto;';
        rightPad.appendChild(this.makeBtn('F', 'KeyF', '#00ffcc', '#000', true));
        rightPad.appendChild(this.makeBtn('⚡', 'ShiftLeft', '#3498db', '#fff'));
        rightPad.appendChild(this.makeBtn('■', 'Space', '#e74c3c', '#fff'));
        rightPad.appendChild(this.makeBtn('▼', 'KeyS', '#f39c12', '#000'));
        rightPad.appendChild(this.makeBtn('▲', 'KeyW', '#2ecc71', '#000', false, true));

        container.appendChild(leftPad);
        container.appendChild(rightPad);
        document.body.appendChild(container);
    }

    makeBtn(label, code, bg = 'rgba(0,0,0,0.65)', color = '#fff', isToggle = false, isTall = false) {
        const btn = document.createElement('button');
        btn.innerText = label;
        btn.style.cssText = `
            width: 54px; height: ${isTall ? '72px' : '54px'}; border-radius: 14px;
            border: 2px solid rgba(255,255,255,0.35); background: ${bg}; color: ${color};
            font-size: 20px; font-weight: bold; touch-action: none; user-select: none;
            box-shadow: 0 4px 12px rgba(0,0,0,0.45);
        `;

        const press = (e) => {
            e.preventDefault();
            if (isToggle) {
                window.dispatchEvent(new KeyboardEvent('keydown', { code }));
            } else {
                this.engine.keys[code] = true;
            }
            btn.style.transform = 'scale(0.92)';
        };

        const release = (e) => {
            e.preventDefault();
            if (!isToggle) {
                this.engine.keys[code] = false;
            }
            btn.style.transform = 'scale(1)';
        };

        btn.addEventListener('touchstart', press, { passive: false });
        btn.addEventListener('touchend', release, { passive: false });
        btn.addEventListener('mousedown', press);
        btn.addEventListener('mouseup', release);
        btn.addEventListener('mouseleave', release);

        return btn;
    }
}