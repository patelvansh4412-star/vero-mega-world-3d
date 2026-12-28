/**
 * VERO 06012012 - Iconic City Landmarks (Module 20)
 * Adds Central Fountain Plaza, North Neon Arch, and East Skyscraper Tower
 */

class MapLandmarks {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.rotators = [];

        this.buildCentralFountain();
        this.buildNorthArch();
        this.buildEastTower();
    }

    buildCentralFountain() {
        const plaza = new THREE.Group();

        // Marble Base
        const base = new THREE.Mesh(
            new THREE.CylinderGeometry(12, 13, 0.8, 24),
            new THREE.MeshStandardMaterial({ color: 0x3a3f47, roughness: 0.6 })
        );
        base.position.y = 0.4;
        plaza.add(base);

        // Glowing Water Pool
        const water = new THREE.Mesh(
            new THREE.CylinderGeometry(10.5, 10.5, 0.85, 24),
            new THREE.MeshBasicMaterial({ color: 0x00d2ff, transparent: true, opacity: 0.75 })
        );
        water.position.y = 0.45;
        plaza.add(water);

        // Rotating Crystal Sculpture
        const crystal = new THREE.Mesh(
            new THREE.OctahedronGeometry(2.8),
            new THREE.MeshStandardMaterial({
                color: 0x00ffcc,
                emissive: 0x00ffcc,
                emissiveIntensity: 0.6,
                metalness: 0.8,
                roughness: 0.2
            })
        );
        crystal.position.y = 6.5;
        plaza.add(crystal);
        this.rotators.push(crystal);

        plaza.position.set(0, 0, 0);
        this.scene.add(plaza);
    }

    buildNorthArch() {
        const arch = new THREE.Group();
        const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1a1d24, metalness: 0.8, roughness: 0.3 });
        const neonMat = new THREE.MeshBasicMaterial({ color: 0xff007f });

        const left = new THREE.Mesh(new THREE.BoxGeometry(2.5, 26, 2.5), pillarMat);
        left.position.set(-14, 13, 0);
        const right = left.clone();
        right.position.x = 14;

        const top = new THREE.Mesh(new THREE.BoxGeometry(32, 3, 3.2), pillarMat);
        top.position.set(0, 26, 0);

        const neonStrip = new THREE.Mesh(new THREE.BoxGeometry(28, 0.6, 3.4), neonMat);
        neonStrip.position.set(0, 24.4, 0);

        arch.add(left, right, top, neonStrip);
        arch.position.set(0, 0, -250);
        this.scene.add(arch);
    }

    buildEastTower() {
        const tower = new THREE.Group();
        const bodyMat = new THREE.MeshStandardMaterial({
            color: 0x0f172a,
            metalness: 0.85,
            roughness: 0.2
        });
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xf1c40f });

        const main = new THREE.Mesh(new THREE.BoxGeometry(24, 140, 24), bodyMat);
        main.position.y = 70;
        tower.add(main);

        for (let y = 30; y <= 130; y += 25) {
            const ring = new THREE.Mesh(new THREE.BoxGeometry(25.2, 1.2, 25.2), ringMat);
            ring.position.y = y;
            tower.add(ring);
        }

        const spire = new THREE.Mesh(
            new THREE.CylinderGeometry(0.4, 1.5, 30, 8),
            new THREE.MeshBasicMaterial({ color: 0x00ffcc })
        );
        spire.position.y = 155;
        tower.add(spire);

        tower.position.set(280, 0, -100);
        this.scene.add(tower);
    }

    update() {
        for (const obj of this.rotators) {
            obj.rotation.y += 0.025;
            obj.rotation.x += 0.01;
        }
    }
}