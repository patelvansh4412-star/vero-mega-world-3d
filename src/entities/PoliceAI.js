/**
 * VERO 06012012 - Police Chase & Wanted Star System (Module 21)
 * Speeding over 130 KM/H triggers a flashing Police Interceptor chase
 */

class PoliceAI {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.wantedLevel = 0; // 0 to 5 stars
        this.escapeTimer = 0;
        this.sirenFlash = 0;

        this.createUI();
        this.createPoliceCar();
    }

    createUI() {
        const badge = document.createElement('div');
        badge.id = 'wanted-stars';
        badge.style.cssText = `
            position: fixed; top: 105px; right: 20px;
            background: rgba(0, 0, 0, 0.72); border: 2px solid #ff2244;
            color: #f1c40f; padding: 6px 14px; border-radius: 12px;
            font-family: 'Segoe UI', sans-serif; font-size: 16px;
            font-weight: bold; letter-spacing: 3px; z-index: 998;
            display: none;
        `;
        badge.innerText = '★☆☆☆☆';
        document.body.appendChild(badge);
    }

    createPoliceCar() {
        this.policeCar = new THREE.Group();

        // Black & White Police Body
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(2.4, 1.1, 4.8),
            new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4, metalness: 0.6 })
        );
        body.position.y = 0.75;
        body.castShadow = true;
        this.policeCar.add(body);

        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(2.0, 0.75, 2.2),
            new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
        );
        roof.position.set(0, 1.65, -0.2);
        this.policeCar.add(roof);

        // Red & Blue Flashing Lightbar
        this.redMat = new THREE.MeshBasicMaterial({ color: 0xff0033 });
        this.blueMat = new THREE.MeshBasicMaterial({ color: 0x0088ff });

        const redLight = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.28, 0.4), this.redMat);
        redLight.position.set(-0.45, 2.15, 0);
        const blueLight = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.28, 0.4), this.blueMat);
        blueLight.position.set(0.45, 2.15, 0);

        this.policeCar.add(redLight, blueLight);
        this.policeCar.visible = false;
        this.scene.add(this.policeCar);
    }

    setWanted(level) {
        this.wantedLevel = Math.min(5, Math.max(0, level));
        const badge = document.getElementById('wanted-stars');

        if (this.wantedLevel === 0) {
            this.policeCar.visible = false;
            if (badge) badge.style.display = 'none';
            return;
        }

        if (badge) {
            badge.style.display = 'block';
            badge.innerText = '★'.repeat(this.wantedLevel) + '☆'.repeat(5 - this.wantedLevel);
        }

        if (!this.policeCar.visible) {
            const p = this.engine.player.mesh.position;
            this.policeCar.position.set(p.x + 55, 0, p.z + 55);
            this.policeCar.visible = true;
        }
    }

    showPopup(text, color) {
        const pop = document.createElement('div');
        pop.innerText = text;
        pop.style.cssText = `
            position: fixed; top: 26%; left: 50%; transform: translate(-50%, -50%);
            background: ${color}; color: #000; padding: 10px 24px;
            border-radius: 10px; font-size: 18px; font-weight: bold; z-index: 2002;
        `;
        document.body.appendChild(pop);
        setTimeout(() => pop.remove(), 2000);
    }

    update(dt) {
        const car = this.engine.player;
        const kmh = Math.abs(Math.round(car.speed * 110));

        // Trigger wanted star if speeding fast
        if (this.wantedLevel === 0 && kmh > 130) {
            this.setWanted(1);
            this.escapeTimer = 0;
            this.showPopup('🚨 WANTED! Lose the Police!', '#ff4444');
        }

        if (this.wantedLevel === 0) return;

        // Flash Red / Blue Siren Lights
        this.sirenFlash += dt * 10;
        const toggle = Math.sin(this.sirenFlash) > 0;
        this.redMat.color.setHex(toggle ? 0xff0033 : 0x330000);
        this.blueMat.color.setHex(toggle ? 0x001133 : 0x0088ff);

        // Chase Player
        const target = (this.engine.onFoot && !this.engine.onFoot.inCar)
            ? this.engine.onFoot.mesh.position
            : car.mesh.position;

        const dir = new THREE.Vector3().subVectors(target, this.policeCar.position);
        const dist = dir.length();
        dir.normalize();

        const chaseSpeed = 0.55 + this.wantedLevel * 0.08;
        this.policeCar.position.addScaledVector(dir, chaseSpeed);
        this.policeCar.lookAt(target.x, this.policeCar.position.y, target.z);

        // Escape Logic
        if (dist > 95) {
            this.escapeTimer += dt;
            if (this.escapeTimer >= 10) {
                this.setWanted(0);
                this.escapeTimer = 0;
                if (this.engine.phone) {
                    this.engine.phone.cash += 5000;
                    document.getElementById('cash-display').innerText = `₹ ${this.engine.phone.cash.toLocaleString()}`;
                }
                if (this.engine.sound) this.engine.sound.playMissionComplete();
                this.showPopup('✅ ESCAPED POLICE! +₹5,000', '#2ecc71');
            }
        } else {
            this.escapeTimer = 0;
        }
    }
}