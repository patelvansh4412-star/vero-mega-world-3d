/**
 * VERO 06012012 - Car Dealership & Supercar Showroom (Module 33)
 * Drive to the showroom at (120, 120) and press 'B' to buy & switch vehicles
 */

class CarDealership {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.location = { x: 120, z: 120 };
        this.panelOpen = false;
        this.owned = new Set(['sedan']);
        this.activeId = 'sedan';

        this.cars = [
            { id: 'sedan', name: 'Street Sedan', price: 0, maxSpeed: 1.0, color: 0xe74c3c, scale: [1, 1, 1] },
            { id: 'coupe', name: 'Turbo Coupe', price: 10000, maxSpeed: 1.35, color: 0x00d2ff, scale: [1.05, 0.85, 1.08] },
            { id: 'suv', name: 'Mega SUV', price: 18000, maxSpeed: 1.15, color: 0xff6b00, scale: [1.22, 1.28, 1.15] },
            { id: 'hyper', name: 'VERO Hyper X', price: 35000, maxSpeed: 1.75, color: 0xf1c40f, scale: [1.15, 0.78, 1.22] }
        ];

        this.buildShowroom();
        this.createUI();
        this.bindEvents();
    }

    buildShowroom() {
        const group = new THREE.Group();

        // Showroom Floor
        const floor = new THREE.Mesh(
            new THREE.BoxGeometry(26, 0.4, 22),
            new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.3, metalness: 0.6 })
        );
        floor.position.y = 0.2;
        group.add(floor);

        // Glass Canopy Roof
        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(26, 0.8, 22),
            new THREE.MeshStandardMaterial({ color: 0x0a0e17, metalness: 0.8 })
        );
        roof.position.y = 9;
        group.add(roof);

        // Glowing Gold Neon Strip
        const neon = new THREE.Mesh(
            new THREE.BoxGeometry(24, 0.5, 0.6),
            new THREE.MeshBasicMaterial({ color: 0xf1c40f })
        );
        neon.position.set(0, 8.6, 10.8);
        group.add(neon);

        // 4 Corner Pillars
        const pGeo = new THREE.BoxGeometry(0.9, 9, 0.9);
        const pMat = new THREE.MeshStandardMaterial({ color: 0x333c4a, metalness: 0.7 });
        [[-12, -10], [12, -10], [-12, 10], [12, 10]].forEach(([px, pz]) => {
            const p = new THREE.Mesh(pGeo, pMat);
            p.position.set(px, 4.5, pz);
            group.add(p);
        });

        // Rotating Display Car on Pedestal
        const pedestal = new THREE.Mesh(
            new THREE.CylinderGeometry(5, 5.5, 0.6, 20),
            new THREE.MeshBasicMaterial({ color: 0x222831 })
        );
        pedestal.position.set(0, 0.6, -2);
        group.add(pedestal);

        this.displayCar = new THREE.Mesh(
            new THREE.BoxGeometry(2.4, 1.0, 4.8),
            new THREE.MeshStandardMaterial({ color: 0xf1c40f, metalness: 0.85, roughness: 0.2 })
        );
        this.displayCar.position.set(0, 1.5, -2);
        group.add(this.displayCar);

        group.position.set(this.location.x, 0, this.location.z);
        this.scene.add(group);
    }

    createUI() {
        const hint = document.createElement('div');
        hint.id = 'dealer-hint';
        hint.style.cssText = `
            position: fixed; bottom: 168px; left: 50%; transform: translateX(-50%);
            background: rgba(241, 196, 15, 0.95); color: #000; padding: 8px 18px;
            border-radius: 20px; font-family: 'Segoe UI', sans-serif; font-size: 13px;
            font-weight: bold; z-index: 999; display: none; cursor: pointer;
        `;
        hint.innerText = '🏎️ Press B to Open VERO Showroom';
        hint.onclick = () => this.togglePanel();
        document.body.appendChild(hint);

        const panel = document.createElement('div');
        panel.id = 'dealer-panel';
        panel.style.cssText = `
            position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
            width: 360px; background: rgba(12, 16, 24, 0.96); border: 2px solid #f1c40f;
            border-radius: 16px; padding: 20px; z-index: 2600; display: none;
            color: #fff; font-family: 'Segoe UI', sans-serif;
            box-shadow: 0 0 30px rgba(241, 196, 15, 0.25);
        `;
        panel.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <h3 style="margin:0; color:#f1c40f;">🏎️ VERO Showroom</h3>
                <button id="d-close" style="background:none; border:none; color:#ff4444; font-size:18px; font-weight:bold; cursor:pointer;">✕</button>
            </div>
            <div id="d-list"></div>
            <div id="d-msg" style="min-height:18px; text-align:center; font-size:12px; color:#00ffcc; margin-top:8px;"></div>
        `;
        document.body.appendChild(panel);

        document.getElementById('d-close').onclick = () => this.togglePanel(false);
        this.renderList();
    }

    renderList() {
        const listEl = document.getElementById('d-list');
        if (!listEl) return;
        listEl.innerHTML = '';

        this.cars.forEach((c) => {
            const isOwned = this.owned.has(c.id);
            const isActive = this.activeId === c.id;
            const hexStr = '#' + c.color.toString(16).padStart(6, '0');

            const row = document.createElement('div');
            row.style.cssText = `
                display:flex; justify-content:space-between; align-items:center;
                background:rgba(255,255,255,0.06); padding:10px; border-radius:10px;
                margin-bottom:8px; border-left:4px solid ${hexStr};
            `;
            row.innerHTML = `
                <div>
                    <div style="font-weight:bold; font-size:14px;">${c.name}</div>
                    <div style="font-size:11px; color:#aaa;">Top Speed: ${Math.round(c.maxSpeed * 110)} KM/H</div>
                </div>
                <button style="padding:6px 12px; border:none; border-radius:6px; font-weight:bold; cursor:pointer;
                    background:${isActive ? '#2ecc71' : (isOwned ? '#3498db' : '#f1c40f')}; color:#000;">
                    ${isActive ? 'EQUIPPED' : (isOwned ? 'DRIVE' : '₹' + c.price.toLocaleString())}
                </button>
            `;
            row.querySelector('button').onclick = () => this.selectCar(c);
            listEl.appendChild(row);
        });
    }

    selectCar(car) {
        const msgEl = document.getElementById('d-msg');
        if (!this.owned.has(car.id)) {
            if (this.engine.phone && this.engine.phone.cash < car.price) {
                msgEl.innerText = '❌ Not enough cash!';
                return;
            }
            if (this.engine.phone) {
                this.engine.phone.cash -= car.price;
                const el = document.getElementById('cash-display');
                if (el) el.innerText = `₹ ${this.engine.phone.cash.toLocaleString()}`;
            }
            this.owned.add(car.id);
        }

        this.activeId = car.id;
        const player = this.engine.player;
        if (player) {
            player.maxSpeed = car.maxSpeed;
            player.mesh.scale.set(car.scale[0], car.scale[1], car.scale[2]);
            player.mesh.traverse((child) => {
                if (child.isMesh && child.material && child.material.color) {
                    child.material.color.setHex(car.color);
                }
            });
        }
        if (this.engine.sound) this.engine.sound.playMissionComplete();
        msgEl.innerText = `✅ ${car.name} equipped!`;
        this.renderList();
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'KeyB') {
                const hint = document.getElementById('dealer-hint');
                if (this.panelOpen || (hint && hint.style.display === 'block')) {
                    this.togglePanel();
                }
            }
        });
    }

    togglePanel(force) {
        this.panelOpen = typeof force === 'boolean' ? force : !this.panelOpen;
        document.getElementById('dealer-panel').style.display = this.panelOpen ? 'block' : 'none';
        if (this.panelOpen) this.renderList();
    }

    update(dt) {
        if (this.displayCar) {
            this.displayCar.rotation.y += dt * 0.8;
        }
        const car = this.engine.player;
        if (!car) return;
        const dist = Math.hypot(car.mesh.position.x - this.location.x, car.mesh.position.z - this.location.z);
        const hint = document.getElementById('dealer-hint');
        if (hint) {
            hint.style.display = dist < 16 && !this.panelOpen ? 'block' : 'none';
        }
    }
}