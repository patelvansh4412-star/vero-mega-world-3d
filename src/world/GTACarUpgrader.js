/**
 * VERO 06012012 - GTA-Style Supercar Body Upgrader (Module 46)
 * Replaces the basic box player car with a sleek metallic sports car,
 * tinted cabin, GT spoiler, 4 alloy wheels, LED headlights, taillights & underglow.
 */

class GTACarUpgrader {
    constructor(engine) {
        this.engine = engine;
        this.wheels = [];
        this.upgraded = false;
        this.tryUpgrade();
        console.log('[VERO 06012012] Module 46: GTA-Style Car Upgrader active.');
    }

    buildGTACarBody() {
        const car = new THREE.Group();
        car.name = 'vero_gta_supercar';

        // Shared GTA-style PBR materials
        const paintMat = new THREE.MeshStandardMaterial({
            color: 0xff1e42, // Sporty Crimson Red (GTA Banshee/Infernus vibe)
            metalness: 0.78,
            roughness: 0.22
        });
        const darkTrimMat = new THREE.MeshStandardMaterial({
            color: 0x11151d,
            metalness: 0.6,
            roughness: 0.4
        });
        const glassMat = new THREE.MeshStandardMaterial({
            color: 0x0b1a2a,
            metalness: 0.9,
            roughness: 0.08,
            transparent: true,
            opacity: 0.88
        });
        const wheelMat = new THREE.MeshStandardMaterial({
            color: 0x141414,
            roughness: 0.85,
            metalness: 0.1
        });
        const rimMat = new THREE.MeshStandardMaterial({
            color: 0x00ffcc,
            metalness: 0.85,
            roughness: 0.2,
            emissive: 0x004433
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

        // 3. Tinted cabin / cockpit
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.58, 2.05), glassMat);
        cabin.position.set(0, 1.05, 0.22);
        cabin.castShadow = true;
        car.add(cabin);

        // Roof cap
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
        const exhMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.95, roughness: 0.15 });
        const exhL = new THREE.Mesh(exhGeo, exhMat);
        exhL.rotation.x = Math.PI / 2;
        exhL.position.set(-0.48, 0.34, 2.28);
        const exhR = exhL.clone();
        exhR.position.x = 0.48;
        car.add(exhL, exhR);

        // 7. Bright LED Headlights (Front) & Red Tail Bar (Rear)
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

        // Hide old primitive box meshes inside player.mesh without breaking physics/position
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

        // Spin wheels smoothly based on car speed
        const spd = player.speed || player.velocityZ || 0;
        if (Math.abs(spd) > 0.01) {
            const spin = spd * (dt || 0.016) * 8;
            for (let i = 0; i < this.wheels.length; i++) {
                this.wheels[i].rotation.x -= spin;
            }
        }
    }
}
