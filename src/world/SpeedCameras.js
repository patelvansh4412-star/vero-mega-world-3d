/**
 * VERO 06012012 - Highway Speed Cameras & Radar Flash (Module 27)
 * Adds speed trap gates that flash when you blast past over 100 KM/H
 */

class SpeedCameras {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.cooldown = 0;

        this.gates = [
            { x: 0, z: -150, rotY: 0, name: "North Highway Cam" },
            { x: 180, z: 0, rotY: Math.PI / 2, name: "East Avenue Cam" },
            { x: -180, z: 0, rotY: Math.PI / 2, name: "West Express Cam" }
        ];

        this.buildGates();
        this.createFlashOverlay();
    }

    buildGates() {
        const poleMat = new THREE.MeshStandardMaterial({ color: 0x2c3e50, metalness: 0.7, roughness: 0.4 });
        const sensorMat = new THREE.MeshBasicMaterial({ color: 0xff2244 });

        for (const g of this.gates) {
            const group = new THREE.Group();

            // Left & Right Poles
            const poleGeo = new THREE.CylinderGeometry(0.4, 0.5, 11, 8);
            const left = new THREE.Mesh(poleGeo, poleMat);
            left.position.set(-10, 5.5, 0);
            const right = left.clone();
            right.position.x = 10;

            // Overhead Gantry Beam
            const beam = new THREE.Mesh(new THREE.BoxGeometry(22, 1.2, 1.2), poleMat);
            beam.position.set(0, 11, 0);

            // Red Radar Sensor Lights
            const s1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 1.4), sensorMat);
            s1.position.set(-4, 10.6, 0);
            const s2 = s1.clone();
            s2.position.x = 4;

            group.add(left, right, beam, s1, s2);
            group.position.set(g.x, 0, g.z);
            group.rotation.y = g.rotY;
            this.scene.add(group);
        }
    }

    createFlashOverlay() {
        const flash = document.createElement('div');
        flash.id = 'cam-flash';
        flash.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            background: #ffffff; opacity: 0; pointer-events: none;
            z-index: 2500; transition: opacity 0.25s ease-out;
        `;
        document.body.appendChild(flash);
    }

    triggerFlash(kmh, camName) {
        const flash = document.getElementById('cam-flash');
        if (flash) {
            flash.style.opacity = '0.7';
            setTimeout(() => { flash.style.opacity = '0'; }, 120);
        }

        const bonus = kmh >= 140 ? 2500 : 1500;
        if (this.engine.phone) {
            this.engine.phone.cash += bonus;
            const el = document.getElementById('cash-display');
            if (el) el.innerText = `₹ ${this.engine.phone.cash.toLocaleString()}`;
        }

        if (kmh >= 140 && this.engine.police && this.engine.police.wantedLevel < 2) {
            this.engine.police.setWanted(this.engine.police.wantedLevel + 1);
        }

        const pop = document.createElement('div');
        pop.innerText = `📸 ${camName}: ${kmh} KM/H! +₹${bonus.toLocaleString()}`;
        pop.style.cssText = `
            position: fixed; top: 24%; left: 50%; transform: translate(-50%, -50%);
            background: #ff2244; color: #fff; padding: 10px 24px;
            border-radius: 10px; font-family: 'Segoe UI', sans-serif;
            font-size: 16px; font-weight: bold; z-index: 2501;
            box-shadow: 0 0 20px rgba(255, 34, 68, 0.7);
        `;
        document.body.appendChild(pop);
        setTimeout(() => pop.remove(), 2200);
    }

    update(dt) {
        if (this.cooldown > 0) {
            this.cooldown -= dt;
            return;
        }

        const onFoot = this.engine.onFoot && !this.engine.onFoot.inCar;
        if (onFoot) return;

        const car = this.engine.player;
        const kmh = Math.abs(Math.round(car.speed * 110));
        if (kmh < 100) return;

        for (const g of this.gates) {
            const dist = Math.hypot(car.mesh.position.x - g.x, car.mesh.position.z - g.z);
            if (dist < 10) {
                this.cooldown = 3.5;
                this.triggerFlash(kmh, g.name);
                break;
            }
        }
    }
}