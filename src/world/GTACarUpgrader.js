/**
 * VERO 06012012 - Corvette C8 Vice City Camo Supercar (Module 46 v4)
 * Features a procedural pink/teal/black camo wrap, low mid-engine C8 silhouette,
 * black front intakes, side air-scoops, and dark multi-spoke alloy wheels.
 */

class GTACarUpgrader {
    constructor(engine) {
        this.engine = engine;
        this.wheels = [];
        this.upgraded = false;
        this.envMap = this.createSoftEnvMap();
        this.camoMap = this.createCamoWrapTexture();
        this.tryUpgrade();
        console.log('[VERO 06012012] Module 46 v4: Vice City Camo C8 Supercar active.');
    }

    createSoftEnvMap() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        const grad = ctx.createLinearGradient(0, 0, 0, 128);
        grad.addColorStop(0.0, '#3a6073');
        grad.addColorStop(0.45, '#d6e4f0');
        grad.addColorStop(0.52, '#2b2d42');
        grad.addColorStop(1.0, '#121318');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 128);

        const tex = new THREE.CanvasTexture(canvas);
        tex.mapping = THREE.EquirectangularReflectionMapping;
        return tex;
    }

    createCamoWrapTexture() {
        const size = 512;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // Base teal/turquoise layer
        ctx.fillStyle = '#4ad6c8';
        ctx.fillRect(0, 0, size, size);

        // Layered organic camo patches (Hot Pink, Soft Coral, Charcoal Black, Deep Teal)
        const colors = ['#ff1f7a', '#ff7aa2', '#1c1f26', '#2aa89c', '#ff4d8d'];
        const drawBlob = (cx, cy, rx, ry, rot, color) => {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(rot);
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        };

        // Deterministic pseudo-random pattern for crisp consistent camo
        let seed = 42;
        const rand = () => {
            seed = (seed * 16807) % 2147483647;
            return (seed - 1) / 2147483646;
        };

        for (let i = 0; i < 85; i++) {
            const c = colors[i % colors.length];
            const x = rand() * size;
            const y = rand() * size;
            const rx = 22 + rand() * 56;
            const ry = 14 + rand() * 32;
            const rot = rand() * Math.PI;
            drawBlob(x, y, rx, ry, rot, c);
            // Wrap seamlessly on edges
            if (x < 60) drawBlob(x + size, y, rx, ry, rot, c);
            if (x > size - 60) drawBlob(x - size, y, rx, ry, rot, c);
            if (y < 60) drawBlob(x, y + size, rx, ry, rot, c);
            if (y > size - 60) drawBlob(x, y - size, rx, ry, rot, c);
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(1.2, 1.2);
        return tex;
    }

    buildGTACarBody() {
        const car = new THREE.Group();
        car.name = 'vero_gta_supercar';

        // Glossy Camo Wrap Automotive Material
        const camoPaintMat = new THREE.MeshPhysicalMaterial({
            map: this.camoMap,
            metalness: 0.35,
            roughness: 0.22,
            clearcoat: 0.9,
            clearcoatRoughness: 0.1,
            envMap: this.envMap,
            envMapIntensity: 0.85
        });

        const intakeMat = new THREE.MeshStandardMaterial({
            color: 0x0e1015,
            metalness: 0.3,
            roughness: 0.65
        });

        const glassMat = new THREE.MeshPhysicalMaterial({
            color: 0x09131e,
            metalness: 0.88,
            roughness: 0.08,
            clearcoat: 1.0,
            transparent: true,
            opacity: 0.88,
            envMap: this.envMap,
            envMapIntensity: 1.5
        });

        // 1. Mid-engine C8 low-slung curved side profile
        const shape = new THREE.Shape();
        shape.moveTo(-2.30, 0.24);     // Sharp front splitter
        shape.lineTo(-2.22, 0.50);     // Low nose tip
        shape.quadraticCurveTo(-1.75, 0.72, -0.95, 0.82); // Steep low hood
        shape.lineTo(-0.30, 1.26);     // Sleek windshield
        shape.quadraticCurveTo(0.25, 1.34, 0.95, 1.20);   // Low coupe roof
        shape.lineTo(1.72, 0.88);      // Mid-engine rear deck
        shape.lineTo(2.26, 0.84);      // Rear spoiler lip
        shape.lineTo(2.30, 0.28);      // Rear diffuser
        shape.lineTo(-2.30, 0.24);

        const bodyGeo = new THREE.ExtrudeGeometry(shape, {
            depth: 1.82,
            bevelEnabled: true,
            bevelSegments: 4,
            steps: 1,
            bevelSize: 0.14,
            bevelThickness: 0.16
        });
        bodyGeo.center();
        bodyGeo.rotateY(Math.PI / 2);

        const bodyMesh = new THREE.Mesh(bodyGeo, camoPaintMat);
        bodyMesh.position.set(0, 0.78, 0);
        bodyMesh.castShadow = true;
        bodyMesh.receiveShadow = true;
        car.add(bodyMesh);

        // 2. Wrap-around dark tinted cockpit canopy
        const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.38, 1.50), glassMat);
        canopy.position.set(0, 1.12, 0.10);
        car.add(canopy);

        // 3. Aggressive Black Front Bumper Air Intakes & Splitter
        const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.07, 0.44), intakeMat);
        splitter.position.set(0, 0.24, -2.26);
        car.add(splitter);

        const intakeL = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.12), intakeMat);
        intakeL.position.set(-0.68, 0.40, -2.28);
        const intakeR = intakeL.clone();
        intakeR.position.x = 0.68;
        const centerGrille = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.18, 0.12), intakeMat);
        centerGrille.position.set(0, 0.34, -2.29);
        car.add(intakeL, intakeR, centerGrille);

        // 4. Signature Corvette C8 Side Air Scoops
        const scoopGeo = new THREE.BoxGeometry(0.14, 0.42, 0.85);
        const scoopL = new THREE.Mesh(scoopGeo, intakeMat);
        scoopL.position.set(-1.04, 0.68, 0.42);
        const scoopR = scoopL.clone();
        scoopR.position.x = 1.04;
        car.add(scoopL, scoopR);

        // 5. Sleek Low Body-Matched Rear Wing
        const wing = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.07, 0.30), camoPaintMat);
        wing.position.set(0, 1.08, 2.08);
        wing.rotation.x = -0.10;
        car.add(wing);

        // 6. Sharp Angular LED Headlights & Red Taillights
        const headMat = new THREE.MeshBasicMaterial({ color: 0xf4fcff });
        const headL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.10), headMat);
        headL.position.set(-0.68, 0.60, -2.26);
        headL.rotation.z = -0.18;
        const headR = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.10), headMat);
        headR.position.set(0.68, 0.60, -2.26);
        headR.rotation.z = 0.18;
        car.add(headL, headR);

        const tailMat = new THREE.MeshBasicMaterial({ color: 0xff1133 });
        const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.10, 0.08), tailMat);
        tailL.position.set(-0.58, 0.72, 2.30);
        const tailR = tailL.clone();
        tailR.position.x = 0.58;
        car.add(tailL, tailR);

        // 7. 4 Dark Gunmetal Multi-Spoke Alloy Wheels
        const tireMat = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.88, metalness: 0.1 });
        const rimMat = new THREE.MeshStandardMaterial({ color: 0x2c3038, metalness: 0.9, roughness: 0.25, envMap: this.envMap });
        const tireGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 18);
        const rimGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.30, 14);
        const spokeGeo = new THREE.BoxGeometry(0.05, 0.48, 0.32);

        const wheelPositions = [
            { x: -1.06, y: 0.36, z: -1.38 },
            { x: 1.06, y: 0.36, z: -1.38 },
            { x: -1.06, y: 0.36, z: 1.38 },
            { x: 1.06, y: 0.36, z: 1.38 }
        ];

        wheelPositions.forEach((wp) => {
            const wGroup = new THREE.Group();
            const tire = new THREE.Mesh(tireGeo, tireMat);
            tire.rotation.z = Math.PI / 2;
            tire.castShadow = true;
            wGroup.add(tire);

            const rim = new THREE.Mesh(rimGeo, rimMat);
            rim.rotation.z = Math.PI / 2;
            wGroup.add(rim);

            // Multi-spoke cross detail
            for (let s = 0; s < 3; s++) {
                const spoke = new THREE.Mesh(spokeGeo, rimMat);
                spoke.rotation.x = (Math.PI / 3) * s;
                wGroup.add(spoke);
            }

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
