/**
 * VERO 06012012 - Street NPCs / Pedestrians (Module 32)
 * Spawns 20 animated walking pedestrians across city sidewalks with basic car dodge AI
 */

class StreetNPCs {
    constructor(engine, count = 20) {
        this.engine = engine;
        this.scene = engine.scene;
        this.npcs = [];
        this.count = count;

        this.shirtColors = [0xe74c3c, 0x3498db, 0x2ecc71, 0xf1c40f, 0x9b59b6, 0x1abc9c, 0xe67e22];
        this.pantsColors = [0x2c3e50, 0x34495e, 0x1e272e, 0x4b4b4b];
        this.skinColor = 0xd2996c;

        this.spawnNPCs(count);
    }

    createNPCMesh() {
        const group = new THREE.Group();

        const shirtMat = new THREE.MeshStandardMaterial({
            color: this.shirtColors[Math.floor(Math.random() * this.shirtColors.length)],
            roughness: 0.7
        });
        const pantsMat = new THREE.MeshStandardMaterial({
            color: this.pantsColors[Math.floor(Math.random() * this.pantsColors.length)],
            roughness: 0.8
        });
        const skinMat = new THREE.MeshStandardMaterial({ color: this.skinColor, roughness: 0.6 });

        // Head
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), skinMat);
        head.position.y = 1.65;
        group.add(head);

        // Torso
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 0.3), shirtMat);
        torso.position.y = 1.1;
        group.add(torso);

        // Left & Right Legs
        const legGeo = new THREE.BoxGeometry(0.2, 0.7, 0.22);
        const legL = new THREE.Mesh(legGeo, pantsMat);
        legL.position.set(-0.15, 0.35, 0);
        const legR = new THREE.Mesh(legGeo, pantsMat);
        legR.position.set(0.15, 0.35, 0);
        group.add(legL, legR);

        // Left & Right Arms
        const armGeo = new THREE.BoxGeometry(0.16, 0.6, 0.16);
        const armL = new THREE.Mesh(armGeo, shirtMat);
        armL.position.set(-0.38, 1.1, 0);
        const armR = new THREE.Mesh(armGeo, shirtMat);
        armR.position.set(0.38, 1.1, 0);
        group.add(armL, armR);

        group.userData = {
            legL, legR, armL, armR,
            phase: Math.random() * Math.PI * 2,
            speed: 2.2 + Math.random() * 1.4,
            dir: Math.random() * Math.PI * 2,
            turnTimer: 3 + Math.random() * 5
        };

        return group;
    }

    spawnNPCs(count) {
        for (let i = 0; i < count; i++) {
            const npc = this.createNPCMesh();
            const gridX = (Math.floor(Math.random() * 7) - 3) * 80;
            const gridZ = (Math.floor(Math.random() * 7) - 3) * 80;
            const sideOffset = (Math.random() > 0.5 ? 1 : -1) * 14;

            if (Math.random() > 0.5) {
                npc.position.set(gridX + (Math.random() - 0.5) * 40, 0, gridZ + sideOffset);
            } else {
                npc.position.set(gridX + sideOffset, 0, gridZ + (Math.random() - 0.5) * 40);
            }

            npc.rotation.y = npc.userData.dir;
            this.scene.add(npc);
            this.npcs.push(npc);
        }
    }

    update(dt) {
        const car = this.engine.player;
        const carPos = car ? car.mesh.position : null;
        const time = Date.now() * 0.008;

        for (const npc of this.npcs) {
            const d = npc.userData;

            // Change direction periodically
            d.turnTimer -= dt;
            if (d.turnTimer <= 0) {
                d.dir += (Math.random() - 0.5) * Math.PI * 0.8;
                d.turnTimer = 3 + Math.random() * 5;
            }

            // Basic Car Dodge AI
            let currentSpeed = d.speed;
            if (carPos) {
                const dist = Math.hypot(npc.position.x - carPos.x, npc.position.z - carPos.z);
                if (dist < 10) {
                    // Turn away from incoming car and jog
                    const awayAngle = Math.atan2(npc.position.x - carPos.x, npc.position.z - carPos.z);
                    d.dir = awayAngle;
                    currentSpeed = d.speed * 1.9;
                }
            }

            // Move NPC
            npc.position.x += Math.sin(d.dir) * currentSpeed * dt;
            npc.position.z += Math.cos(d.dir) * currentSpeed * dt;
            npc.rotation.y = d.dir;

            // Keep inside city bounds
            if (Math.abs(npc.position.x) > 260 || Math.abs(npc.position.z) > 260) {
                d.dir += Math.PI;
            }

            // Simple Walking Limb Animation
            const swing = Math.sin(time + d.phase) * 0.45;
            d.legL.rotation.x = swing;
            d.legR.rotation.x = -swing;
            d.armL.rotation.x = -swing * 0.8;
            d.armR.rotation.x = swing * 0.8;
        }
    }
}
