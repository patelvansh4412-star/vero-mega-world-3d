/**
 * VERO 06012012 - Mission & Checkpoint Manager (Module 3)
 * Spawns glowing checkpoint rings across the city with cash rewards
 */

class MissionManager {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.completedCount = 0;
        this.activeCheckpoint = null;
        this.targetPos = new THREE.Vector3();

        this.missionList = [
            { name: "City Center Sprint", x: 0, z: 0, reward: 10000 },
            { name: "East Avenue Delivery", x: 300, z: 100, reward: 15000 },
            { name: "North Tower Drop", x: -200, z: -300, reward: 20000 },
            { name: "South Highway Run", x: 100, z: 400, reward: 25000 },
            { name: "West Plaza Pickup", x: -400, z: 0, reward: 15000 }
        ];

        this.createUI();
        this.spawnNextMission();
    }

    createUI() {
        const banner = document.createElement('div');
        banner.id = 'mission-banner';
        banner.style.cssText = `
            position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.75); border: 2px solid #f1c40f;
            color: #fff; padding: 10px 24px; border-radius: 30px;
            font-family: 'Segoe UI', sans-serif; font-size: 16px; font-weight: bold;
            z-index: 999; text-align: center; box-shadow: 0 0 15px rgba(241, 196, 15, 0.4);
        `;
        document.body.appendChild(banner);
    }

    spawnNextMission() {
        // Remove old checkpoint
        if (this.activeCheckpoint) {
            this.scene.remove(this.activeCheckpoint);
        }

        const idx = this.completedCount % this.missionList.length;
        const m = this.missionList[idx];
        this.targetPos.set(m.x, 0, m.z);

        // Glowing Checkpoint Ring
        const group = new THREE.Group();
        const ringGeo = new THREE.TorusGeometry(6, 0.45, 16, 48);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xf1c40f });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.6;
        group.add(ring);

        // Tall Light Beam
        const beamGeo = new THREE.CylinderGeometry(1.5, 4, 60, 16, 1, true);
        const beamMat = new THREE.MeshBasicMaterial({
            color: 0xf1c40f,
            transparent: true,
            opacity: 0.25,
            side: THREE.DoubleSide
        });
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.y = 30;
        group.add(beam);

        group.position.copy(this.targetPos);
        this.scene.add(group);
        this.activeCheckpoint = group;

        this.updateBanner(m.name, m.reward);
    }

    updateBanner(name, reward) {
        const el = document.getElementById('mission-banner');
        if (el) {
            el.innerHTML = `🎯 <span style="color:#f1c40f;">${name}</span> | Reward: <span style="color:#2ecc71;">₹${reward.toLocaleString()}</span>`;
        }
    }

    showPopup(text) {
        const pop = document.createElement('div');
        pop.innerText = text;
        pop.style.cssText = `
            position: fixed; top: 30%; left: 50%; transform: translate(-50%, -50%);
            background: #2ecc71; color: #000; padding: 16px 32px; border-radius: 12px;
            font-size: 24px; font-weight: bold; z-index: 2000;
            box-shadow: 0 0 25px rgba(46, 204, 113, 0.8);
        `;
        document.body.appendChild(pop);
        setTimeout(() => pop.remove(), 2200);
    }

    update(playerPos) {
        if (!this.activeCheckpoint) return;

        // Rotate beam for animation
        this.activeCheckpoint.rotation.y += 0.03;

        const dist = Math.hypot(playerPos.x - this.targetPos.x, playerPos.z - this.targetPos.z);
        if (dist < 8) {
            const idx = this.completedCount % this.missionList.length;
            const reward = this.missionList[idx].reward;

            if (this.engine.phone) {
                this.engine.phone.cash += reward;
                document.getElementById('cash-display').innerText = `₹ ${this.engine.phone.cash.toLocaleString()}`;
            }

            this.completedCount++;
            if (this.engine.sound) this.engine.sound.playMissionComplete();
            this.showPopup(`✅ MISSION COMPLETE! +₹${reward.toLocaleString()}`);
            this.spawnNextMission();
        }
    }
}
