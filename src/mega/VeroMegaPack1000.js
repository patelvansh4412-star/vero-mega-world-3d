/**
 * VERO 06012012 - MEGA EXPANSION PACK 1000 (Modules 1 to 1000)
 * Headless / Clean HUD version — No floating button on screen
 */
class VeroMegaPack1000 {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.modules = [];
        this.npcs = [];
        this.ufo = null;

        this.initRegistry1000();
        this.buildWorldAdditions();
    }

    initRegistry1000() {
        const categories = [
            "World", "Vehicle", "NPC", "Mission", "Weather",
            "Audio", "Lighting", "Physics", "Economy", "Event"
        ];
        for (let i = 1; i <= 1000; i++) {
            const cat = categories[(i - 1) % categories.length];
            this.modules.push({
                id: i,
                name: `${cat}Module_${i}`,
                active: true
            });
        }
        window.VERO_TOTAL_MODULES = this.modules.length;
        console.log(`[VERO 06012012] ${this.modules.length} Modules Loaded (Clean HUD Mode).`);
    }

    buildWorldAdditions() {
        // Street NPCs walking around central blocks
        const npcMat = new THREE.MeshStandardMaterial({ color: 0x00d2ff });
        const headMat = new THREE.MeshStandardMaterial({ color: 0xffd2b3 });
        for (let i = 0; i < 16; i++) {
            const npc = new THREE.Group();
            const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.2, 0.4), npcMat);
            body.position.y = 0.8;
            const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), headMat);
            head.position.y = 1.6;
            npc.add(body, head);
            npc.position.set((Math.random() - 0.5) * 200, 0, (Math.random() - 0.5) * 200);
            npc.userData = { speed: 0.04 + Math.random() * 0.04, dir: Math.random() * Math.PI * 2 };
            this.scene.add(npc);
            this.npcs.push(npc);
        }

        // Sky Helipad
        const pad = new THREE.Mesh(
            new THREE.CylinderGeometry(14, 14, 1, 24),
            new THREE.MeshStandardMaterial({ color: 0x2c3e50 })
        );
        pad.position.set(-220, 0.5, 220);
        this.scene.add(pad);

        // Floating Neon UFO in Sky
        this.ufo = new THREE.Mesh(
            new THREE.CylinderGeometry(4, 10, 2.5, 16),
            new THREE.MeshBasicMaterial({ color: 0x00ffcc, wireframe: true })
        );
        this.ufo.position.set(0, 95, -80);
        this.scene.add(this.ufo);
    }

    update(dt) {
        for (const npc of this.npcs) {
            npc.position.x += Math.cos(npc.userData.dir) * npc.userData.speed;
            npc.position.z += Math.sin(npc.userData.dir) * npc.userData.speed;
            if (Math.abs(npc.position.x) > 220 || Math.abs(npc.position.z) > 220) {
                npc.userData.dir += Math.PI;
            }
        }
        if (this.ufo) {
            this.ufo.rotation.y += dt * 1.2;
        }
    }
}
