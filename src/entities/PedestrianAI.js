/**
 * VERO 06012012 - Pedestrian AI System (Module 7)
 * Spawns 50+ walking NPCs along city sidewalks with limb animation
 */

class PedestrianAI {
    constructor(scene, count = 50) {
        this.scene = scene;
        this.npcs = [];
        this.shirtColors = [0xe74c3c, 0x3498db, 0x2ecc71, 0xf1c40f, 0x9b59b6, 0x1abc9c, 0xffffff, 0xe67e22];
        this.pantsColors = [0x2c3e50, 0x34495e, 0x111111, 0x4a3b32];
        this.blockSize = 100;
        this.roadWidth = 18;

        this.spawnNPCs(count);
    }

    createNPCMesh() {
        const group = new THREE.Group();

        const shirt = this.shirtColors[Math.floor(Math.random() * this.shirtColors.length)];
        const pants = this.pantsColors[Math.floor(Math.random() * this.pantsColors.length)];

        const skinMat = new THREE.MeshStandardMaterial({ color: 0xd2996c, roughness: 0.7 });
        const shirtMat = new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.8 });
        const pantsMat = new THREE.MeshStandardMaterial({ color: pants, roughness: 0.9 });

        // Head
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), skinMat);
        head.position.y = 1.65;
        head.castShadow = true;
        group.add(head);

        // Torso
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 0.3), shirtMat);
        torso.position.y = 1.05;
        torso.castShadow = true;
        group.add(torso);

        // Legs
        const legGeo = new THREE.BoxGeometry(0.2, 0.7, 0.22);
        const leftLeg = new THREE.Mesh(legGeo, pantsMat);
        leftLeg.position.set(-0.14, 0.35, 0);
        const rightLeg = new THREE.Mesh(legGeo, pantsMat);
        rightLeg.position.set(0.14, 0.35, 0);
        group.add(leftLeg, rightLeg);

        // Arms
        const armGeo = new THREE.BoxGeometry(0.16, 0.6, 0.16);
        const leftArm = new THREE.Mesh(armGeo, shirtMat);
        leftArm.position.set(-0.38, 1.05, 0);
        const rightArm = new THREE.Mesh(armGeo, shirtMat);
        rightArm.position.set(0.38, 1.05, 0);
        group.add(leftArm, rightArm);

        return { group, leftLeg, rightLeg, leftArm, rightArm };
    }

    spawnNPCs(count) {
        for (let i = 0; i < count; i++) {
            const npc = this.createNPCMesh();

            const isAxisX = Math.random() > 0.5;
            const sidewalkOffset = (this.roadWidth / 2 + 2.5) * (Math.random() > 0.5 ? 1 : -1);
            const roadIndex = Math.floor(Math.random() * 10) - 5;
            const roadCoord = roadIndex * this.blockSize;

            if (isAxisX) {
                npc.group.position.set((Math.random() - 0.5) * 800, 0, roadCoord + sidewalkOffset);
                npc.group.rotation.y = Math.random() > 0.5 ? Math.PI / 2 : -Math.PI / 2;
            } else {
                npc.group.position.set(roadCoord + sidewalkOffset, 0, (Math.random() - 0.5) * 800);
                npc.group.rotation.y = Math.random() > 0.5 ? 0 : Math.PI;
            }

            this.scene.add(npc.group);
            this.npcs.push({
                ...npc,
                speed: 0.04 + Math.random() * 0.04,
                walkPhase: Math.random() * Math.PI * 2
            });
        }
    }

    update(playerPos) {
        for (const npc of this.npcs) {
            // Simple stop if player car is very close
            const dist = npc.group.position.distanceTo(playerPos);
            if (dist < 6) continue;

            npc.group.translateZ(npc.speed);
            npc.walkPhase += npc.speed * 2.5;

            // Limb Swing Animation
            const swing = Math.sin(npc.walkPhase) * 0.45;
            npc.leftLeg.rotation.x = swing;
            npc.rightLeg.rotation.x = -swing;
            npc.leftArm.rotation.x = -swing;
            npc.rightArm.rotation.x = swing;

            // City border wrap-around
            const limit = 600;
            if (npc.group.position.x > limit) npc.group.position.x = -limit;
            if (npc.group.position.x < -limit) npc.group.position.x = limit;
            if (npc.group.position.z > limit) npc.group.position.z = -limit;
            if (npc.group.position.z < -limit) npc.group.position.z = limit;
        }
    }
}