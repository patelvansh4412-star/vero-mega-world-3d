/**
 * VERO 06012012 - Garage, Paint Shop & Turbo Upgrades (Module 25)
 * Drive into the glowing cyan garage or press 'U' nearby to customize your car
 */

class GarageSystem {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.location = { x: -100, z: -100 };
        this.turboLevel = 1;
        this.maxTurbo = 5;
        this.panelOpen = false;

        this.colors = [
            { name: 'Crimson Red', hex: 0xe74c3c },
            { name: 'Neon Cyan', hex: 0x00ffcc },
            { name: 'Electric Gold', hex: 0xf1c40f },
            { name: 'Stealth Black', hex: 0x1e272e },
            { name: 'Hyper Green', hex: 0x2ecc71 },
            { name: 'Hot Pink', hex: 0xff007f }
        ];

        this.buildGarage();
        this.createUI();
        this.bindEvents();
    }

    buildGarage() {
        const group = new THREE.Group();

        const wallMat = new THREE.MeshStandardMaterial({ color: 0x1b2028, roughness: 0.7 });
        const neonMat = new THREE.MeshBasicMaterial({ color: 0x00ffcc });

        // Back & Side Walls
        const back = new THREE.Mesh(new THREE.BoxGeometry(20, 9, 1), wallMat);
        back.position.set(0, 4.5, -10);
        const left = new THREE.Mesh(new THREE.BoxGeometry(1, 9, 20), wallMat);
        left.position.set(-9.5, 4.5, 0);
        const right = left.clone();
        right.position.x = 9.5;

        // Roof
        const roof = new THREE.Mesh(new THREE.BoxGeometry(20, 1, 20), wallMat);
        roof.position.set(0, 9.5, 0);

        // Glowing Entry Arch Strip
        const neonArch = new THREE.Mesh(new THREE.BoxGeometry(18, 0.7, 1.2), neonMat);
        neonArch.position.set(0, 8.8, 10);

        // Floor Pad
        const pad = new THREE.Mesh(
            new THREE.PlaneGeometry(16, 16),
            new THREE.MeshBasicMaterial({ color: 0x00ffcc, transparent: true, opacity: 0.18 })
        );
        pad.rotation.x = -Math.PI / 2;
        pad.position.y = 0.06;

        group.add(back, left, right, roof, neonArch, pad);
        group.position.set(this.location.x, 0, this.location.z);
        this.scene.add(group);
    }

    createUI() {
        // Proximity Hint
        const hint = document.createElement('div');
        hint.id = 'garage-hint';
        hint.style.cssText = `
            position: fixed; bottom: 130px; left: 50%; transform: translateX(-50%);
            background: rgba(0, 255, 204, 0.9); color: #000; padding: 8px 18px;
            border-radius: 20px; font-family: 'Segoe UI', sans-serif; font-size: 13px;
            font-weight: bold; z-index: 999; display: none; cursor: pointer;
        `;
        hint.innerText = '🔧 Press U to Open VERO Garage';
        hint.onclick = () => this.togglePanel();
        document.body.appendChild(hint);

        // Garage Menu Panel
        const panel = document.createElement('div');
        panel.id = 'garage-panel';
        panel.style.cssText = `
            position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
            width: 340px; background: rgba(12, 16, 24, 0.95); border: 2px solid #00ffcc;
            border-radius: 16px; padding: 20px; z-index: 2500; display: none;
            color: #fff; font-family: 'Segoe UI', sans-serif;
            box-shadow: 0 0 30px rgba(0, 255, 204, 0.28);
        `;

        let colorBtns = '';
        this.colors.forEach((c) => {
            const hexStr = '#' + c.hex.toString(16).padStart(6, '0');
            colorBtns += `<button class="g-paint" data-hex="${c.hex}" title="${c.name}" style="width:36px; height:36px; border-radius:50%; border:2px solid #fff; background:${hexStr}; cursor:pointer; margin:4px;"></button>`;
        });

        panel.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
                <h3 style="margin:0; color:#00ffcc;">🔧 VERO Garage</h3>
                <button id="g-close" style="background:none; border:none; color:#ff4444; font-size:18px; font-weight:bold; cursor:pointer;">✕</button>
            </div>

            <div style="margin-bottom:14px;">
                <div style="font-size:12px; color:#aaa; margin-bottom:6px;">PAINT COLOR (₹1,000)</div>
                <div style="display:flex; flex-wrap:wrap;">${colorBtns}</div>
            </div>

            <div style="margin-bottom:14px; background:rgba(255,255,255,0.06); padding:10px; border-radius:10px;">
                <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:6px;">
                    <span>⚡ Turbo Engine</span>
                    <span id="g-turbo-lvl" style="color:#f1c40f; font-weight:bold;">LVL 1 / 5</span>
                </div>
                <button id="g-upgrade" style="width:100%; padding:9px; border:none; border-radius:8px; background:#f1c40f; color:#000; font-weight:bold; cursor:pointer;">Upgrade Turbo (₹5,000)</button>
            </div>

            <button id="g-refuel" style="width:100%; padding:10px; border:none; border-radius:8px; background:#2ecc71; color:#000; font-weight:bold; cursor:pointer;">⛽ Full Fuel & Repair (Free)</button>
            <div id="g-msg" style="min-height:18px; text-align:center; font-size:12px; color:#00ffcc; margin-top:8px;"></div>
        `;
        document.body.appendChild(panel);

        document.getElementById('g-close').onclick = () => this.togglePanel(false);

        panel.querySelectorAll('.g-paint').forEach((btn) => {
            btn.onclick = () => {
                const hex = parseInt(btn.dataset.hex, 10);
                this.paintCar(hex);
            };
        });

        document.getElementById('g-upgrade').onclick = () => this.upgradeTurbo();
        document.getElementById('g-refuel').onclick = () => this.serviceCar();
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'KeyU') {
                const hint = document.getElementById('garage-hint');
                if (this.panelOpen || (hint && hint.style.display === 'block')) {
                    this.togglePanel();
                }
            }
        });
    }

    togglePanel(force) {
        this.panelOpen = typeof force === 'boolean' ? force : !this.panelOpen;
        document.getElementById('garage-panel').style.display = this.panelOpen ? 'block' : 'none';
        document.getElementById('g-msg').innerText = '';
    }

    paintCar(hex) {
        const cost = 1000;
        if (this.engine.phone && this.engine.phone.cash < cost) {
            document.getElementById('g-msg').innerText = '❌ Not enough cash!';
            return;
        }
        if (this.engine.phone) {
            this.engine.phone.cash -= cost;
            const el = document.getElementById('cash-display');
            if (el) el.innerText = `₹ ${this.engine.phone.cash.toLocaleString()}`;
        }

        // Apply color to player car meshes
        this.engine.player.mesh.traverse((child) => {
            if (child.isMesh && child.material && child.material.color) {
                child.material.color.setHex(hex);
            }
        });
        document.getElementById('g-msg').innerText = '✅ Paint Applied!';
    }

    upgradeTurbo() {
        if (this.turboLevel >= this.maxTurbo) {
            document.getElementById('g-msg').innerText = '🏆 Turbo is already MAX!';
            return;
        }
        const cost = 5000;
        if (this.engine.phone && this.engine.phone.cash < cost) {
            document.getElementById('g-msg').innerText = '❌ Need ₹5,000 for Turbo!';
            return;
        }
        if (this.engine.phone) {
            this.engine.phone.cash -= cost;
            const el = document.getElementById('cash-display');
            if (el) el.innerText = `₹ ${this.engine.phone.cash.toLocaleString()}`;
        }

        this.turboLevel++;
        if (typeof this.engine.player.maxSpeed === 'number') {
            this.engine.player.maxSpeed += 0.22;
        }
        document.getElementById('g-turbo-lvl').innerText = `LVL ${this.turboLevel} / ${this.maxTurbo}`;
        document.getElementById('g-msg').innerText = `⚡ Turbo Upgraded to Level ${this.turboLevel}!`;
    }

    serviceCar() {
        if (this.engine.fuelSystem) {
            this.engine.fuelSystem.fuel = 100;
        }
        if (this.engine.police) {
            this.engine.police.setWanted(0);
        }
        document.getElementById('g-msg').innerText = '✅ Fuel 100% & Wanted Cleared!';
    }

    update() {
        const car = this.engine.player;
        const dist = Math.hypot(
            car.mesh.position.x - this.location.x,
            car.mesh.position.z - this.location.z
        );
        const hint = document.getElementById('garage-hint');
        if (hint) {
            hint.style.display = dist < 14 && !this.panelOpen ? 'block' : 'none';
        }
    }
}