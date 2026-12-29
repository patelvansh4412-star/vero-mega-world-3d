/**
 * VERO 06012012 - Fuel System & Petrol Pumps (Module 24)
 * Adds fuel gauge, consumption while driving, and glowing refuel stations
 */

class FuelStations {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.fuel = 100; // 0 to 100%
        this.stations = [
            { x: 100, z: -100, name: "North-East Pump" },
            { x: -100, z: 100, name: "South-West Pump" },
            { x: 0, z: 200, name: "Highway Pump" }
        ];
        this.cooldown = 0;

        this.createUI();
        this.buildStations();
    }

    createUI() {
        const box = document.createElement('div');
        box.id = 'fuel-box';
        box.style.cssText = `
            position: fixed; bottom: 162px; right: 20px; width: 170px;
            background: rgba(0, 0, 0, 0.72); border: 1px solid #f39c12;
            border-radius: 10px; padding: 6px 10px; z-index: 998;
            font-family: 'Segoe UI', sans-serif; color: #fff; font-size: 12px;
        `;
        box.innerHTML = `
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                <span>⛽ FUEL</span>
                <span id="fuel-pct" style="color:#f39c12; font-weight:bold;">100%</span>
            </div>
            <div style="width:100%; height:7px; background:#222; border-radius:4px; overflow:hidden;">
                <div id="fuel-bar" style="width:100%; height:100%; background:#2ecc71; transition:width 0.1s;"></div>
            </div>
        `;
        document.body.appendChild(box);
    }

    buildStations() {
        const roofMat = new THREE.MeshStandardMaterial({ color: 0x2ecc71, emissive: 0x1e8449, emissiveIntensity: 0.4 });
        const pillarMat = new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.5 });
        const pumpMat = new THREE.MeshStandardMaterial({ color: 0xe67e22, roughness: 0.4 });

        for (const s of this.stations) {
            const group = new THREE.Group();

            // Canopy Roof
            const roof = new THREE.Mesh(new THREE.BoxGeometry(16, 1.2, 12), roofMat);
            roof.position.y = 7;
            group.add(roof);

            // 4 Pillars
            const pGeo = new THREE.BoxGeometry(0.8, 7, 0.8);
            const coords = [[-6.5, -4.5], [6.5, -4.5], [-6.5, 4.5], [6.5, 4.5]];
            for (const [cx, cz] of coords) {
                const p = new THREE.Mesh(pGeo, pillarMat);
                p.position.set(cx, 3.5, cz);
                group.add(p);
            }

            // Fuel Dispenser Island
            const pump = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.2, 1.2), pumpMat);
            pump.position.set(0, 1.1, 0);
            group.add(pump);

            group.position.set(s.x, 0, s.z);
            this.scene.add(group);
        }
    }

    showPopup(text, color) {
        const pop = document.createElement('div');
        pop.innerText = text;
        pop.style.cssText = `
            position: fixed; top: 22%; left: 50%; transform: translate(-50%, -50%);
            background: ${color}; color: #000; padding: 10px 22px;
            border-radius: 10px; font-size: 16px; font-weight: bold; z-index: 2002;
        `;
        document.body.appendChild(pop);
        setTimeout(() => pop.remove(), 1800);
    }

    update(dt) {
        if (this.cooldown > 0) this.cooldown -= dt;

        const car = this.engine.player;
        const onFoot = this.engine.onFoot && !this.engine.onFoot.inCar;
        const speed = Math.abs(car.speed);

        // Consume fuel when driving
        if (!onFoot && speed > 0.02) {
            this.fuel = Math.max(0, this.fuel - speed * dt * 1.4);
            if (this.fuel <= 0) {
                car.speed *= 0.92; // Slow down when empty
            }
        }

        // Check Refuel Station proximity
        if (!onFoot && this.fuel < 98 && this.cooldown <= 0) {
            for (const s of this.stations) {
                const dist = Math.hypot(car.mesh.position.x - s.x, car.mesh.position.z - s.z);
                if (dist < 10) {
                    const cost = 500;
                    if (this.engine.phone && this.engine.phone.cash >= cost) {
                        this.engine.phone.cash -= cost;
                        const el = document.getElementById('cash-display');
                        if (el) el.innerText = `₹ ${this.engine.phone.cash.toLocaleString()}`;
                    }
                    this.fuel = 100;
                    this.cooldown = 4;
                    if (this.engine.sound) this.engine.sound.playMissionComplete();
                    this.showPopup(`⛽ FULL TANK at ${s.name}! (-₹${cost})`, '#2ecc71');
                    break;
                }
            }
        }

        // Update UI
        const pctEl = document.getElementById('fuel-pct');
        const barEl = document.getElementById('fuel-bar');
        const rounded = Math.round(this.fuel);
        if (pctEl) pctEl.innerText = `${rounded}%`;
        if (barEl) {
            barEl.style.width = `${rounded}%`;
            barEl.style.background = rounded < 20 ? '#ff2244' : (rounded < 50 ? '#f39c12' : '#2ecc71');
        }
    }
}