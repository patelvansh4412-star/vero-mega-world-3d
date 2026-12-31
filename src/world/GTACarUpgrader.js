/**
 * VERO 06012012 - Curved GTA Supercar Body (Module 46 v3)
 * Uses beveled ExtrudeGeometry silhouette instead of flat boxes
 * so light rolls smoothly across curves instead of looking like a cardboard box.
 */

class GTACarUpgrader {
    constructor(engine) {
        this.engine = engine;
        this.wheels = [];
        this.upgraded = false;
        this.envMap = this.createSoftEnvMap();
        this.tryUpgrade();
        console.log('[VERO 06012012] Module 46 v3: Curved GTA Supercar active.');
    }

    createSoftEnvMap() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        // Soft natural sky-to-road gradient (no harsh white sticker bands!)
        const grad = ctx.createLinearGradient(0, 0, 0, 128);
        grad.addColorStop(0.0, '#2c5364');
        grad.addColorStop(0.42, '#5c7c99');
        grad.addColorStop(0.50, '#b8c6db');
        grad.addColorStop(0.56, '#232526');
        grad.addColorStop(1.0, '#0f1014');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 128);

        const tex = new THREE.CanvasTexture(canvas);
        tex.mapping = THREE.EquirectangularReflectionMapping;
        return tex;
    }

    buildGTACarBody() {
        const car = new THREE.Group();
        car.name = 'vero_gta_supercar';

        // Rich satin-metallic automotive paint (smooth, deep shading)
        const paintMat = new THREE.MeshPhysicalMaterial({
            color: 0xa8071a, // Deep Ferrari Red
            metalness: 0.72,
            roughness: 0.24,
            clearcoat: 0.85,
            clearcoatRoughness: 0.14,
            envMap: this.envMap,
            envMapIntensity: 0.9
        });

        const darkMat = new THREE.MeshStandardMaterial({
            color: 0x151820,
            metalness: 0.5,
            roughness: 0.45
        });

        const glassMat = new THREE.MeshPhysicalMaterial({
            color: 0x0a1929,
            metalness: 0.85,
            roughness: 0.1,
            clearcoat: 1.0,
            transparent: true,
            opacity: 0.88,
            envMap: this.envMap,
            envMapIntensity: 1.4
        });

        const wheelMat = new THREE.MeshStandardMaterial({
            color: 0x181818,
            roughness: 0.88,
            metalness: 0.08
        });
        const rimMat = new THREE.MeshStandardMaterial({
            color: 0xc0c7d1,
            metalness: 0.92,
            roughness: 0.18,
            envMap: this.envMap
        });

        // 1. Curved side-profile chassis using ExtrudeGeometry + smooth bevels!
        const shape = new THREE.Shape();
        shape.moveTo(-2.25, 0.26);     // Front bumper bottom
        shape.lineTo(-2.22, 0.58);     // Front nose
        shape.quadraticCurveTo(-1.85, 0.80, -1.10, 0.86); // Sloped hood
        shape.lineTo(-0.45, 1.32);     // Windshield rake
        shape.quadraticCurveTo(0.20, 1.42, 0.95, 1.30);   // Curved roof
        shape.lineTo(1.65, 0.92);      // Fastback rear glass
        shape.lineTo(2.22, 0.84);      // Rear deck
        shape.lineTo(2.28, 0.30);      // Rear bumper
        shape.lineTo(-2.25, 0.26);     // Underbody

        const extrudeSettings = {
            depth: 1.72,
            bevelEnabled: true,
            bevelSegments: 4,
            steps: 1,
            bevelSize: 0.14,
            bevelThickness: 0.16
        };

        const bodyGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
        bodyGeo.center();
        // Rotate so car faces -Z (forward)
        bodyGeo.rotateY(Math.PI / 2);

        const bodyMesh = new THREE.Mesh(bodyGeo, paintMat);
        bodyMesh.position.set(0, 0.80, 0);
        bodyMesh.castShadow = true;
        bodyMesh.receiveShadow = true;
        car.add(bodyMesh);

        // 2. Inset tinted windshield & side windows
        const glassMesh = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.42, 1.55), glassMat);
        glassMesh.position.set(0, 1.12, 0.18);
        car.add(glassMesh);

        // 3. Low front splitter & rear diffuser
        const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.08, 0.48), darkMat);
        splitter.position.set(0, 0.26, -2.18);
        car.add(splitter);

        const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.16, 0.25), darkMat);
        diffuser.position.set(0, 0.32, 2.24);
        car.add(diffuser);

        // 4. Sleek Rear GT Wing
        const wing = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.07, 0.34), darkMat);
        wing.position.set(0, 1.24, 2.02);
        wing.rotation.x = -0.14;
        car.add(wing);

        const strutGeo = new THREE.BoxGeometry(0.08, 0.38, 0.16);
        const strutL = new THREE.Mesh(strutGeo, darkMat);
        strutL.position.set(-0.62, 1.02, 1.98);
        const strutR = strutL.clone();
        strutR.position.x = 0.62;
        car.add(strutL, strutR);

        // 5. Recessed LED Headlights & Tail Bar
        const headMat = new THREE.MeshBasicMaterial({ color: 0xfff8e7 });
        const headL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.08), headMat);
        headL.position.set(-0.62, 0.56, -2.30);
        const headR = headL.clone();
        headR.position.x = 0.62;
        car.add(headL, headR);

        const tailMat = new THREE.MeshBasicMaterial({ color: 0xff1122 });
        const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.11, 0.08), tailMat);
        tailBar.position.set(0, 0.66, 2.30);
        car.add(tailBar);

        // 6. 4 Deep-Dish Alloy Wheels
        const wheelPositions = [
            { x: -1.04, y: 0.36, z: -1.36 },
            { x: 1.04, y: 0.36, z: -1.36 },
            { x: -1.04, y: 0.36, z: 1.36 },
            { x: 1.04, y: 0.36, z: 1.36 }
        ];
        const tireGeo = new THREE.CylinderGeometry(0.37, 0.37, 0.28, 16);
        const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.30, 12);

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
