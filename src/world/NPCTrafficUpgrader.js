/**
 * VERO 06012012 - NPC Traffic Curved Supercar Upgrader (Module 48)
 * Spawns and upgrades NPC traffic vehicles to sleek C8-style curved bodies
 * with vibrant GTA-style metallic colors and dark multi-spoke wheels.
 */

class NPCTrafficUpgrader {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.trafficCars = [];
        this.colors = [0x00d2ff, 0xff2e88, 0xffc300, 0x9b59b6, 0x00ff88, 0xe8edf2];
        this.initSharedAssets();
        this.spawnAmbientTraffic();
        console.log('[VERO 06012012] Module 48: Curved NPC Traffic Cars active.');
    }

    initSharedAssets() {
        // Shared curved C8 side profile (lightweight for mobile FPS)
        const shape = new THREE.Shape();
        shape.moveTo(-2.15, 0.24);
        shape.lineTo(-2.08, 0.50);
        shape.quadraticCurveTo(-1.65, 0.72, -0.90, 0.82);
        shape.lineTo(-0.28, 1.24);
        shape.quadraticCurveTo(0.25, 1.32, 0.90, 1.18);
        shape.lineTo(1.62, 0.86);
        shape.lineTo(2.14, 0.82);
        shape.lineTo(2.18, 0.28);
        shape.lineTo(-2.15, 0.24);

        this.bodyGeo = new THREE.ExtrudeGeometry(shape, {
            depth: 1.74,
            bevelEnabled: true,
            bevelSegments: 3,
            steps: 1,
            bevelSize: 0.12,
            bevelThickness: 0.14
        });
        this.bodyGeo.center();
        this.bodyGeo.rotateY(Math.PI / 2);

        this.glassGeo = new THREE.BoxGeometry(1.58, 0.36, 1.44);
        this.intakeGeo = new THREE.BoxGeometry(0.12, 0.36, 0.75);
        this.headGeo = new THREE.BoxGeometry(0.42, 0.08, 0.08);
        this.tailGeo = new THREE.BoxGeometry(0.58, 0.09, 0.08);
        this.tireGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 12);
        this.rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.28, 8);

        this.glassMat = new THREE.MeshPhysicalMaterial({
            color: 0x09131e,
            metalness: 0.85,
            roughness: 0.1,
            clearcoat: 0.9,
            transparent: true,
            opacity: 0.88
        });
        this.darkMat = new THREE.MeshStandardMaterial({ color: 0x12151c, roughness: 0.6 });
        this.tireMat = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.88 });
        this.rimMat = new THREE.MeshStandardMaterial({ color: 0x383e48, metalness: 0.85, roughness: 0.28 });
        this.headMat = new THREE.MeshBasicMaterial({ color: 0xfff8e7 });
        this.tailMat = new THREE.MeshBasicMaterial({ color: 0xff1133 });
    }

    createNPCCar(colorHex) {
        const car = new THREE.Group();
        const paintMat = new THREE.MeshPhysicalMaterial({
            color: colorHex,
            metalness: 0.52,
            roughness: 0.22,
            clearcoat: 0.85,
            clearcoatRoughness: 0.12
        });

        const body = new THREE.Mesh(this.bodyGeo, paintMat);
        body.position.set(0, 0.76, 0);
        body.castShadow = true;
        body.receiveShadow = true;
        car.add(body);

        const canopy = new THREE.Mesh(this.glassGeo, this.glassMat);
        canopy.position.set(0, 1.08, 0.08);
        car.add(canopy);

        // Side air scoops
        const scoopL = new THREE.Mesh(this.intakeGeo, this.darkMat);
        scoopL.position.set(-0.98, 0.66, 0.36);
        const scoopR = scoopL.clone();
        scoopR.position.x = 0.98;
        car.add(scoopL, scoopR);

        // LED headlights & taillights
        const headL = new THREE.Mesh(this.headGeo, this.headMat);
        headL.position.set(-0.62, 0.58, -2.14);
        const headR = headL.clone();
        headR.position.x = 0.62;
        const tailL = new THREE.Mesh(this.tailGeo, this.tailMat);
        tailL.position.set(-0.54, 0.70, 2.16);
        const tailR = tailL.clone();
        tailR.position.x = 0.54;
        car.add(headL, headR, tailL, tailR);

        // 4 alloy wheels
        const wheels = [];
        const wp = [
            { x: -1.00, y: 0.35, z: -1.30 },
            { x: 1.00, y: 0.35, z: -1.30 },
            { x: -1.00, y: 0.35, z: 1.30 },
            { x: 1.00, y: 0.35, z: 1.30 }
        ];
        wp.forEach((p) => {
            const wg = new THREE.Group();
            const tire = new THREE.Mesh(this.tireGeo, this.tireMat);
            tire.rotation.z = Math.PI / 2;
            const rim = new THREE.Mesh(this.rimGeo, this.rimMat);
            rim.rotation.z = Math.PI / 2;
            wg.add(tire, rim);
            wg.position.set(p.x, p.y, p.z);
            car.add(wg);
            wheels.push(wg);
        });

        car.userData.wheels = wheels;
        return car;
    }

    spawnAmbientTraffic() {
        const lanes = [
            { axis: 'z', fixed: 6.2, dir: -1, min: -130, max: 130, speed: 12 },
            { axis: 'z', fixed: -6.2, dir: 1, min: -130, max: 130, speed: 11 },
            { axis: 'x', fixed: 6.2, dir: 1, min: -130, max: 130, speed: 10 },
            { axis: 'x', fixed: -6.2, dir: -1, min: -130, max: 130, speed: 13 }
        ];

        // Spawn 8 stylish curved NPC sports cars across the main avenues
        for (let i = 0; i < 8; i++) {
            const lane = lanes[i % lanes.length];
            const color = this.colors[i % this.colors.length];
            const car = this.createNPCCar(color);
            const offset = -110 + (i * 32);

            if (lane.axis === 'z') {
                car.position.set(lane.fixed, 0, offset);
                car.rotation.y = lane.dir === -1 ? 0 : Math.PI;
            } else {
                car.position.set(offset, 0, lane.fixed);
                car.rotation.y = lane.dir === 1 ? -Math.PI / 2 : Math.PI / 2;
            }

            this.scene.add(car);
            this.trafficCars.push({ mesh: car, lane: lane });
        }
    }

    update(dt) {
        const delta = Math.min(dt || 0.016, 0.05);
        for (let i = 0; i < this.trafficCars.length; i++) {
            const item = this.trafficCars[i];
            const c = item.mesh;
            const l = item.lane;

            if (l.axis === 'z') {
                c.position.z += l.dir * l.speed * delta;
                if (c.position.z < l.min) c.position.z = l.max;
                if (c.position.z > l.max) c.position.z = l.min;
            } else {
                c.position.x += l.dir * l.speed * delta;
                if (c.position.x < l.min) c.position.x = l.max;
                if (c.position.x > l.max) c.position.x = l.min;
            }

            // Spin wheels smoothly
            const spin = l.speed * delta * 2.2;
            const wheels = c.userData.wheels;
            if (wheels) {
                for (let w = 0; w < wheels.length; w++) {
                    wheels[w].rotation.x -= spin;
                }
            }
        }
    }
}
