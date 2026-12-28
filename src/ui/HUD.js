/**
 * VERO 06012012 - Advanced HUD Overlay (Module 15)
 * Adds Digital Speed Bar, Auto Gear Indicator, and Live Compass
 */

class HUD {
    constructor(engine) {
        this.engine = engine;
        this.createCompass();
        this.createSpeedGauge();
    }

    createCompass() {
        const compass = document.createElement('div');
        compass.id = 'vero-compass';
        compass.style.cssText = `
            position: fixed; top: 68px; left: 50%; transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.65); border: 1px solid rgba(0, 255, 204, 0.5);
            color: #00ffcc; padding: 4px 16px; border-radius: 16px;
            font-family: 'Segoe UI', sans-serif; font-size: 13px; font-weight: bold;
            letter-spacing: 2px; z-index: 998;
        `;
        compass.innerText = 'N | 0°';
        document.body.appendChild(compass);
    }

    createSpeedGauge() {
        const gauge = document.createElement('div');
        gauge.id = 'vero-gauge';
        gauge.style.cssText = `
            position: fixed; bottom: 88px; right: 20px; width: 170px;
            background: rgba(0, 0, 0, 0.72); border: 2px solid #00ffcc;
            border-radius: 12px; padding: 10px 12px; z-index: 998;
            font-family: 'Segoe UI', sans-serif; color: #fff;
        `;
        gauge.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <span style="font-size:12px; color:#aaa;">GEAR</span>
                <span id="hud-gear" style="font-size:20px; font-weight:bold; color:#f1c40f;">N</span>
            </div>
            <div style="width:100%; height:10px; background:#222; border-radius:5px; overflow:hidden;">
                <div id="hud-rpm-bar" style="width:0%; height:100%; background:#00ffcc; transition: width 0.08s;"></div>
            </div>
        `;
        document.body.appendChild(gauge);
    }

    getDirection(deg) {
        const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
        const idx = Math.round(deg / 45) % 8;
        return dirs[idx];
    }

    update() {
        const car = this.engine.player;
        const activeObj = (this.engine.onFoot && !this.engine.onFoot.inCar)
            ? this.engine.onFoot.mesh
            : car.mesh;

        // Compass update
        let deg = Math.round((-activeObj.rotation.y * 180) / Math.PI) % 360;
        if (deg < 0) deg += 360;
        const compassEl = document.getElementById('vero-compass');
        if (compassEl) {
            compassEl.innerText = `${this.getDirection(deg)} | ${deg}°`;
        }

        // Gear & RPM bar update
        const speed = car.speed;
        const kmh = Math.abs(Math.round(speed * 110));
        let gear = 'N';
        if (speed < -0.02) gear = 'R';
        else if (kmh > 0 && kmh < 35) gear = '1';
        else if (kmh >= 35 && kmh < 70) gear = '2';
        else if (kmh >= 70 && kmh < 110) gear = '3';
        else if (kmh >= 110 && kmh < 150) gear = '4';
        else if (kmh >= 150) gear = '5';

        const gearEl = document.getElementById('hud-gear');
        if (gearEl) gearEl.innerText = gear;

        const barEl = document.getElementById('hud-rpm-bar');
        if (barEl) {
            const pct = Math.min(100, (kmh / 200) * 100);
            barEl.style.width = `${pct}%`;
            barEl.style.background = pct > 80 ? '#ff2244' : (pct > 50 ? '#f1c40f' : '#00ffcc');
        }
    }
}