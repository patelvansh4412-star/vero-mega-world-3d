/**
 * VERO 06012012 - GTA-Style Glossy Clearcoat Supercar (Module 46 v2)
 * Uses MeshPhysicalMaterial clearcoat + procedural reflection cube map
 * so the car paint looks like glossy automotive metal, not flat cardboard.
 */

class GTACarUpgrader {
    constructor(engine) {
        this.engine = engine;
        this.wheels = [];
        this.upgraded = false;
        this.envMap = this.createProceduralEnvMap();
        this.tryUpgrade();
        console.log('[VERO 06012012] Module 46 v2: Glossy GTA Clearcoat Car active.');
    }

    createProceduralEnvMap() {
        // Lightweight procedural sky+city gradient reflection map (zero downloads, mobile friendly)
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        const grad = ctx.createLinearGradient(0, 0, 0, 128);
        grad.addColorStop(0.0, '#1e3c72'); // Deep sky zenith
        grad.addColorStop(0.35, '#8ec5fc'); // Bright horizon sky
        grad.addColorStop(0.50, '#ffffff'); // Sun/horizon highlight band
        grad.addColorStop(0.55, '#2b2d42'); // Dark city/ground horizon
        grad.addColorStop(1.0, '#121318'); // Asphalt reflection
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 128);

        // Bright studio/street light streaks for sharp specular highlights on car curves
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fillRect(30, 24, 60, 10);
        ctx.fillRect(150, 18, 70, 8);
        ctx.fillStyle = 'rgba(0,255,204,0.35)';
        ctx.fillRect(90, 62, 80, 6);

        const tex = new THREE.CanvasTexture(canvas);
        tex.mapping = THREE.EquirectangularReflectionMapping;
        tex.colorSpace = THREE.SRGBColorSpace || undefined;

        if (this.engine.scene && !this.engine.scene.environment) {
            this.engine.scene.environment = tex;
        }
        return tex;
    }

    buildGTACarBody() {
        const car = new THREE.Group();
        car.name = 'vero_gta_supercar';

        // Glossy metallic automotive clearcoat paint (fixes cardboard look!)
        const paintMat = new THREE.MeshPhysicalMaterial({
            color: 0xd90429, // Deep Ferrari/GTA Crimson Red
            metalness: 0.65,
            roughness: 0.16,
            clearcoat: 1.0,
            clearcoatRoughness: 0.06,
            reflectivity: 1.0,
            envMap: this.envMap,
            envMapIntensity: 1.6
        });

        const darkTrimMat = new THREE.MeshPhysicalMaterial({
            color: 0x10141c,
            metalness: 0.55,
            roughness: 0.28,
            clearcoat: 0.6,
            envMap: this.envMap,
            envMapIntensity: 1.0
        });

        const glassMat = new THREE.MeshPhysicalMaterial({
            color: 0x071320,
            metalness: 0.9,
            roughness: 0.05,
            clearcoat: 1.0,
            transparent: true,
            opacity: 0.86,
            envMap: this.envMap,
            envMapIntensity: 2.2
        });

        const wheelMat = new THREE.MeshStandardMaterial({
            color: 0x141414,
            roughness: 0.85,
            metalness: 0.1
        });
        const rimMat = new THREE.MeshStandardMaterial({
            color: 0x00ffcc,
            metalness: 0.9,
            roughness: 0.15,
            emissive: 0x004433,
            envMap: this.envMap
        });

        // 1. Lower sculpted chassis
        const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.56, 4.5), paintMat);
        chassis.position.set(0, 0.52, 0);
        chassis.castShadow = true;
        chassis.receiveShadow = true;
        car.add(chassis);

        // 2. Low aerodynamic front nose/hood
        const hood = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.24, 1.55), paintMat);
        hood.position.set(0, 0.78, -1.32);
        hood.rotation.x = 0.08;
        hood.castShadow = true;
        car.add(hood);

        // 3. Tinted glossy cabin / cockpit
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.58, 2.05), glassMat);
        cabin.position.set(0, 1.05, 0.22);
        cabin.castShadow = true;
        car.add(cabin);

        // Carbon-look glossy roof cap
        const roof = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.1, 1.55), darkTrimMat);
        roof.position.set(0, 1.36, 0.32);
        car.add(roof);

        // 4. Side skirts & front splitter
        const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.1, 0.55), darkTrimMat);
        splitter.position.set(0, 0.25, -2.18);
        car.add(splitter);

        const skirtL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 2.7), darkTrimMat);
        skirtL.position.set(-1.1, 0.28, 0);
        car.add(skirtL);
        const skirtR = skirtL.clone();
        skirtR.position.x = 1.1;
        car.add(skirtR);

        // 5. Rear GT Racing Spoiler
        const wing = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.09, 0.42), darkTrimMat);
        wing.position.set(0, 1.24, 2.02);
        wing.rotation.x = -0.14;
        wing.castShadow = true;
        car.add(wing);

        const strutGeo = new THREE.BoxGeometry(0.1, 0.42, 0.18);
        const strutL = new THREE.Mesh(strutGeo, darkTrimMat);
        strutL.position.set(-0.68, 1.0, 2.0);
        const strutR = strutL.clone();
        strutR.position.x = 0.68;
        car.add(strutL, strutR);

        // 6. Dual Chrome Exhaust Pipes
        const exhGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.26, 8);
        const exhMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 1.0, roughness: 0.1, envMap: this.envMap });
        const exhL = new THREE.Mesh(exhGeo, exhMat);
        exhL.rotation.x = Math.PI / 2;
        exhL.position.set(-0.48, 0.34, 2.28);
        const exhR = exhL.clone();
        exhR.position.x = 0.48;
        car.add(exhL, exhR);

        // 7. Bright LED Headlights & Red Tail Bar
        const headMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const headL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.08), headMat);
        headL.position.set(-0.68, 0.62, -2.26);
        const headR = headL.clone();
        headR.position.x = 0.68;
        car.add(headL, headR);

        const tailMat = new THREE.MeshBasicMaterial({ color: 0xff0022 });
        const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.13, 0.08), tailMat);
        tailBar.position.set(0, 0.66, 2.26);
        car.add(tailBar);

        // 8. Neon Underglow Strip
        const glowMat = new THREE.MeshBasicMaterial({
            color: 0x00ffcc,
            transparent: true,
            opacity: 0.55,
            side: THREE.DoubleSide
        });
        const underglow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.8), glowMat);
        underglow.rotation.x = -Math.PI / 2;
        underglow.position.set(0, 0.14, 0);
        car.add(underglow);

        // 9. 4 Alloy Wheels
        const wheelPositions = [
            { x: -1.12, y: 0.36, z: -1.42 },
            { x: 1.12, y: 0.36, z: -1.42 },
            { x: -1.12, y: 0.36, z: 1.42 },
            { x: 1.12, y: 0.36, z: 1.42 }
        ];
        const tireGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 14);
        const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.30, 10);

        wheelPositions.forEach((wp) => {
            const wGroup = new THREE.Group();
            const tire = new THREE.Mesh(tireGeo, wheelMat);
            tire.rotation.z = Math.PI / 2;
            tire.castShadow = true;
            wGroup.add(tire);

            const rim = new THREE.Mesh(rimGeo, rimMat);
            rim.rotation.z = Math.PI / 2;
            wGroup.add(rim);

            wGroup.position.set(wp.x, wp.y, wp.z);
            car.add(wGroup);
            this.wheels.push(wGroup);
        });

        return car;
    }

    tryUpgrade() {
        const player = this.engine.player;
        if (!player || !player.mesh || this.upgraded) return;

        player.mesh.children.forEach((child) => {
            if (child.name !== 'vero_gta_supercar') {
                child.visible = false;
            }
        });
        if (player.mesh.material) {
            player.mesh.material.transparent = true;
            player.mesh.material.opacity = 0;
        }

        const gtaCar = this.buildGTACarBody();
        player.mesh.add(gtaCar);
        this.upgraded = true;
    }

    update(dt) {
        if (!this.upgraded) {
            this.tryUpgrade();
            return;
        }
        const player = this.engine.player;
        if (!player) return;

        const spd = player.speed || player.velocityZ || 0;
        if (Math.abs(spd) > 0.01) {
            const spin = spd * (dt || 0.016) * 8;
            for (let i = 0; i < this.wheels.length; i++) {
                this.wheels[i].rotation.x -= spin;
            }
        }
    }
}
