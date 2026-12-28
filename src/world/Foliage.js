/**
 * VERO 06012012 - Foliage & Street Lights System (Module 6)
 * Spawns roadside trees and glowing street lamps across the city grid
 */

class FoliageSystem {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.streetLights = [];
        this.blockSize = 100;
        this.roadWidth = 18;

        this.buildTreesAndLights();
    }

    buildTreesAndLights() {
        // Shared geometries & materials for high FPS
        const trunkGeo = new THREE.CylinderGeometry(0.35, 0.45, 3.5, 6);
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });

        const leafGeo = new THREE.ConeGeometry(2.2, 5.5, 7);
        const leafMat = new THREE.MeshStandardMaterial({ color: 0x228b22, roughness: 0.8 });

        const poleGeo = new THREE.CylinderGeometry(0.12, 0.16, 7.5, 6);
        const poleMat = new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.7, roughness: 0.3 });

        const bulbGeo = new THREE.BoxGeometry(0.9, 0.25, 0.45);
        this.bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });

        const range = 700;
        const step = this.blockSize;

        for (let x = -range; x <= range; x += step) {
            for (let z = -range; z <= range; z += step) {
                // Corner positions around each road intersection
                const offset = this.roadWidth / 2 + 2.5;
                const corners = [
                    { cx: x + offset, cz: z + offset, isLight: true },
                    { cx: x - offset, cz: z - offset, isLight: true },
                    { cx: x + offset + 12, cz: z + offset, isLight: false },
                    { cx: x - offset - 12, cz: z - offset, isLight: false }
                ];

                for (const c of corners) {
                    if (c.isLight) {
                        // Street Lamp
                        const lamp = new THREE.Group();
                        const pole = new THREE.Mesh(poleGeo, poleMat);
                        pole.position.y = 3.75;
                        lamp.add(pole);

                        const bulb = new THREE.Mesh(bulbGeo, this.bulbMat);
                        bulb.position.set(0, 7.5, 0);
                        lamp.add(bulb);

                        lamp.position.set(c.cx, 0, c.cz);
                        this.scene.add(lamp);
                        this.streetLights.push(lamp);
                    } else {
                        // Roadside Tree
                        const tree = new THREE.Group();
                        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
                        trunk.position.y = 1.75;
                        trunk.castShadow = true;
                        tree.add(trunk);

                        const leaves = new THREE.Mesh(leafGeo, leafMat);
                        leaves.position.y = 5.2;
                        leaves.castShadow = true;
                        tree.add(leaves);

                        tree.position.set(c.cx, 0, c.cz);
                        const s = 0.85 + Math.random() * 0.4;
                        tree.scale.set(s, s, s);
                        this.scene.add(tree);
                    }
                }
            }
        }
    }

    update() {
        const t = this.engine.weather.timeOfDay;
        const isNight = (t <= 6 || t >= 18);

        // Toggle bulb brightness for Day vs Night
        if (this.bulbMat) {
            this.bulbMat.color.setHex(isNight ? 0xffe066 : 0x888888);
        }
    }
}