/**
 * VERO 06012012 - Neon City Billboards & Sky Banners (Module 31)
 * Adds glowing digital billboards across major city intersections
 */

class CityBillboards {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.boards = [];

        this.configs = [
            { x: 22, z: -22, rotY: -Math.PI / 4, text: 'VERO 06012012', sub: 'MEGA WORLD 3D', color: '#00ffcc' },
            { x: -22, z: -60, rotY: Math.PI / 6, text: 'MINIMEGAPLAYZ', sub: 'GAMING STUDIO', color: '#ff007f' },
            { x: 120, z: -18, rotY: Math.PI / 2, text: 'TURBO GARAGE', sub: 'UPGRADE NOW', color: '#f1c40f' },
            { x: -120, z: 22, rotY: -Math.PI / 2, text: 'DRIFT ZONE', sub: 'HOLD SPACE', color: '#ff6b00' },
            { x: 22, z: 160, rotY: Math.PI, text: 'HIGHWAY 01', sub: 'SPEED TRAP AHEAD', color: '#ff2244' },
            { x: -22, z: -210, rotY: 0, text: 'WELCOME TO', sub: 'VERO CITY', color: '#00d2ff' }
        ];

        this.buildBillboards();
    }

    createBoardTexture(title, subtitle, neonColor) {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');

        // Dark Tech Background
        ctx.fillStyle = '#0a0e17';
        ctx.fillRect(0, 0, 512, 256);

        // Glowing Border
        ctx.strokeStyle = neonColor;
        ctx.lineWidth = 10;
        ctx.strokeRect(12, 12, 488, 232);

        // Main Title
        ctx.fillStyle = neonColor;
        ctx.font = 'bold 52px Segoe UI, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(title, 256, 105);

        // Subtitle
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 30px Segoe UI, Arial, sans-serif';
        ctx.fillText(subtitle, 256, 168);

        return new THREE.CanvasTexture(canvas);
    }

    buildBillboards() {
        const poleMat = new THREE.MeshStandardMaterial({ color: 0x222831, metalness: 0.7, roughness: 0.4 });
        const poleGeo = new THREE.CylinderGeometry(0.45, 0.55, 18, 8);
        const frameGeo = new THREE.BoxGeometry(16.6, 8.6, 0.6);
        const screenGeo = new THREE.PlaneGeometry(16, 8);

        for (const cfg of this.configs) {
            const group = new THREE.Group();

            // Support Pole
            const pole = new THREE.Mesh(poleGeo, poleMat);
            pole.position.y = 9;
            group.add(pole);

            // Metal Backing Frame
            const frame = new THREE.Mesh(frameGeo, poleMat);
            frame.position.y = 20;
            group.add(frame);

            // Glowing Screen (Front & Back)
            const tex = this.createBoardTexture(cfg.text, cfg.sub, cfg.color);
            const screenMat = new THREE.MeshBasicMaterial({ map: tex });

            const front = new THREE.Mesh(screenGeo, screenMat);
            front.position.set(0, 20, 0.35);
            group.add(front);

            const back = new THREE.Mesh(screenGeo, screenMat);
            back.position.set(0, 20, -0.35);
            back.rotation.y = Math.PI;
            group.add(back);

            group.position.set(cfg.x, 0, cfg.z);
            group.rotation.y = cfg.rotY;
            this.scene.add(group);
            this.boards.push(group);
        }
    }
}