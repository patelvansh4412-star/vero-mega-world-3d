/**
 * VERO 06012012 - Story Mode Chapter 1 (Module 17)
 * 5-stage narrative mission chain with dialogue box & big cash rewards
 */

class StoryChapter1 {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.chapterIndex = 0;
        this.active = false;
        this.marker = null;

        this.chapters = [
            {
                title: "Ch 1: The Morning Call",
                msg: "Welcome to VERO City! Head to the Central Plaza to meet your contact.",
                x: 0, z: -80, reward: 5000
            },
            {
                title: "Ch 2: Fast Delivery",
                msg: "Pick up the urgent tech package from East Tower.",
                x: 250, z: -100, reward: 12000
            },
            {
                title: "Ch 3: Speed Test",
                msg: "Use Nitro (SHIFT) and reach the South Highway checkpoint.",
                x: 0, z: 320, reward: 20000
            },
            {
                title: "Ch 4: Night Drop",
                msg: "Deliver the package safely to West Plaza.",
                x: -320, z: 120, reward: 30000
            },
            {
                title: "Ch 5: City Legend",
                msg: "Final stop! Return to HQ at City Center to claim the grand prize.",
                x: 0, z: 0, reward: 50000
            }
        ];

        this.createUI();
        this.startChapter(0);
    }

    createUI() {
        const box = document.createElement('div');
        box.id = 'story-box';
        box.style.cssText = `
            position: fixed; top: 105px; left: 20px; width: 280px;
            background: rgba(10, 14, 22, 0.85); border-left: 4px solid #00ffcc;
            color: #fff; padding: 12px 14px; border-radius: 8px;
            font-family: 'Segoe UI', sans-serif; font-size: 13px; z-index: 998;
            box-shadow: 0 6px 20px rgba(0,0,0,0.6);
        `;
        box.innerHTML = `
            <div id="story-title" style="color:#00ffcc; font-weight:bold; margin-bottom:4px;"></div>
            <div id="story-msg" style="color:#ddd; line-height:1.4;"></div>
        `;
        document.body.appendChild(box);
    }

    startChapter(idx) {
        if (this.marker) {
            this.scene.remove(this.marker);
            this.marker = null;
        }

        if (idx >= this.chapters.length) {
            this.active = false;
            document.getElementById('story-title').innerText = "🏆 Chapter 1 Complete!";
            document.getElementById('story-msg').innerText = "You are now a VERO City Legend!";
            return;
        }

        this.chapterIndex = idx;
        this.active = true;
        const ch = this.chapters[idx];

        document.getElementById('story-title').innerText = `📖 ${ch.title}`;
        document.getElementById('story-msg').innerText = ch.msg;

        // Cyan Story Marker Beam
        const group = new THREE.Group();
        const beam = new THREE.Mesh(
            new THREE.CylinderGeometry(1.2, 3.2, 55, 12, 1, true),
            new THREE.MeshBasicMaterial({ color: 0x00ffcc, transparent: true, opacity: 0.3, side: THREE.DoubleSide })
        );
        beam.position.y = 27.5;
        group.add(beam);

        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(5, 0.35, 12, 36),
            new THREE.MeshBasicMaterial({ color: 0x00ffcc })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.5;
        group.add(ring);

        group.position.set(ch.x, 0, ch.z);
        this.scene.add(group);
        this.marker = group;
    }

    update() {
        if (!this.active || !this.marker) return;

        this.marker.rotation.y -= 0.03;

        const ch = this.chapters[this.chapterIndex];
        const pos = (this.engine.onFoot && !this.engine.onFoot.inCar)
            ? this.engine.onFoot.mesh.position
            : this.engine.player.mesh.position;

        const dist = Math.hypot(pos.x - ch.x, pos.z - ch.z);
        if (dist < 7) {
            if (this.engine.phone) {
                this.engine.phone.cash += ch.reward;
                document.getElementById('cash-display').innerText = `₹ ${this.engine.phone.cash.toLocaleString()}`;
            }
            if (this.engine.sound) this.engine.sound.playMissionComplete();

            const pop = document.createElement('div');
            pop.innerText = `📖 ${ch.title} DONE! +₹${ch.reward.toLocaleString()}`;
            pop.style.cssText = `
                position: fixed; top: 36%; left: 50%; transform: translate(-50%, -50%);
                background: #00ffcc; color: #000; padding: 14px 28px; border-radius: 10px;
                font-size: 20px; font-weight: bold; z-index: 2002;
            `;
            document.body.appendChild(pop);
            setTimeout(() => pop.remove(), 2200);

            this.startChapter(this.chapterIndex + 1);
        }
    }
}