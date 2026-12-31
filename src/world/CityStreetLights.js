/**
 * VERO 06012012 - GTA-Style City Streetlights & Road Glow (Module 47)
 * Adds lightweight metallic streetlamp poles with glowing LED fixtures along city roads.
 */

class CityStreetLights {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.buildStreetLights();
        console.log('[VERO 06012012] Module 47: City Streetlights active.');
    }

    buildStreetLights() {
        const poleMat = new THREE.MeshStandardMaterial({
            color: 0x2c3440,
            metalness: 0.75,
            roughness: 0.35
        });
        const bulbMat = new THREE.MeshBasicMaterial({
            color: 0xfff3c4
        });
        const glowPoolMat = new THREE.MeshBasicMaterial({
            color: 0xffe49c,
            transparent: true,
            opacity: 0.14,
            side: THREE.DoubleSide,
            depthWrite: false
        });

        const poleGeo = new THREE.CylinderGeometry(0.11, 0.16, 7.2, 8);
        const armGeo = new THREE.BoxGeometry(1.8, 0.12, 0.16);
        const bulbGeo = new THREE.BoxGeometry(0.75, 0.1, 0.32);
        const glowGeo = new THREE.CircleGeometry(3.8, 12);

        const group = new THREE.Group();
        group.name = 'vero_city_streetlights';

        const createLamp = (x, z, rotY) => {
            const lamp = new THREE.Group();

            const pole = new THREE.Mesh(poleGeo, poleMat);
            pole.position.y = 3.6;
            pole.castShadow = true;
            lamp.add(pole);

            const arm = new THREE.Mesh(armGeo, poleMat);
            arm.position.set(0.85, 7.1, 0);
            lamp.add(arm);

            const bulb = new THREE.Mesh(bulbGeo, bulbMat);
            bulb.position.set(1.45, 7.0, 0);
            lamp.add(bulb);

            // Soft ground light pool (super fast, no FPS drop)
            const pool = new THREE.Mesh(glowGeo, glowPoolMat);
            pool.rotation.x = -Math.PI / 2;
            pool.position.set(1.6, 0.06, 0);
            lamp.add(pool);

            lamp.position.set(x, 0, z);
            lamp.rotation.y = rotY;
            group.add(lamp);
        };

        // Main North-South Avenue lamps
        for (let z = -120; z <= 120; z += 30) {
            if (Math.abs(z) < 12) continue; // Keep central intersection clear
            createLamp(-11, z, 0);
            createLamp(11, z, Math.PI);
        }

        // Main East-West Avenue lamps
        for (let x = -120; x <= 120; x += 30) {
            if (Math.abs(x) < 18) continue;
            createLamp(x, -11, -Math.PI / 2);
            createLamp(x, 11, Math.PI / 2);
        }

        this.scene.add(group);
    }
}
