/**
 * VERO 06012012 - Detailed Buildings & Glowing Windows (Module 16)
 * Adds glowing window textures and rooftop blinking red beacons
 */

class BuildingsEnhancer {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.beacons = [];
        this.windowMats = [];

        this.enhanceCity();
    }

    createWindowTexture(isNight) {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#1b2028';
        ctx.fillRect(0, 0, 64, 128);

        for (let y = 6; y < 122; y += 12) {
            for (let x = 6; x < 58; x += 14) {
                const lit = Math.random() > (isNight ? 0.35 : 0.75);
                if (lit) {
                    const colors = ['#ffeaa7', '#74b9ff', '#55efc4', '#ffffff'];
                    ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
                } else {
                    ctx.fillStyle = '#2d3436';
                }
                ctx.fillRect(x, y, 8, 7);
            }
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    enhanceCity() {
        const buildings = this.engine.city.buildings;
        const tex1 = this.createWindowTexture(true);
        const tex2 = this.createWindowTexture(true);

        const beaconGeo = new THREE.SphereGeometry(0.9, 6, 6);
        const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff2244 });
        const antennaGeo = new THREE.CylinderGeometry(0.15, 0.25, 10, 4);
        const antennaMat = new THREE.MeshStandardMaterial({ color: 0x444444 });

        for (let i = 0; i < buildings.length; i++) {
            const b = buildings[i];
            const tex = i % 2 === 0 ? tex1 : tex2;

            // Wrap glowing window shell around building
            const shellGeo = new THREE.BoxGeometry(b.width + 0.3, b.height, b.width + 0.3);
            const shellMat = new THREE.MeshStandardMaterial({
                map: tex,
                emissiveMap: tex,
                emissive: new THREE.Color(0xffffff),
                emissiveIntensity: 0.25,
                roughness: 0.5
            });
            const shell = new THREE.Mesh(shellGeo, shellMat);
            shell.position.set(b.x, b.height / 2, b.z);
            this.scene.add(shell);
            this.windowMats.push(shellMat);

            // Tall buildings get rooftop antenna & blinking red beacon
            if (b.height > 60) {
                const antenna = new THREE.Mesh(antennaGeo, antennaMat);
                antenna.position.set(b.x, b.height + 5, b.z);
                this.scene.add(antenna);

                const beacon = new THREE.Mesh(beaconGeo, beaconMat);
                beacon.position.set(b.x, b.height + 10.2, b.z);
                this.scene.add(beacon);
                this.beacons.push(beacon);
            }
        }
    }

    update() {
        const t = this.engine.weather.timeOfDay;
        const isNight = (t <= 6 || t >= 18);
        const targetIntensity = isNight ? 0.9 : 0.12;

        for (let i = 0; i < this.windowMats.length; i++) {
            this.windowMats[i].emissiveIntensity = targetIntensity;
        }

        const blink = Math.sin(Date.now() * 0.005) > 0;
        for (let i = 0; i < this.beacons.length; i++) {
            this.beacons[i].visible = blink;
        }
    }
}