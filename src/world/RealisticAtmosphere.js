/**
 * VERO 06012012 - Realistic Atmosphere, ACES Tone Mapping & Reflections (Module 39)
 * Upgrades renderer contrast, adds procedural sky gradient, horizon fog & PMREM reflections
 */

class RealisticAtmosphere {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.renderer = engine.renderer;

        this.applyToneMapping();
        this.applySkyAndFog();
        this.applyEnvReflections();

        console.log('[VERO 06012012] Module 39: Realistic Atmosphere & Reflections active.');
    }

    applyToneMapping() {
        if (!this.renderer) return;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.08;
        if (THREE.sRGBEncoding !== undefined) {
            this.renderer.outputEncoding = THREE.sRGBEncoding;
        }
    }

    applySkyAndFog() {
        // Subtle realistic horizon fog for depth
        this.scene.fog = new THREE.FogExp2(0x8fa8c2, 0.0022);

        // Procedural Sky Gradient Texture
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        const grad = ctx.createLinearGradient(0, 0, 0, 512);
        grad.addColorStop(0.0, '#1c3d6e');   // Deep Zenith Blue
        grad.addColorStop(0.45, '#5b9bd5');  // Mid Sky Blue
        grad.addColorStop(0.55, '#c8dceb');  // Warm Hazy Horizon
        grad.addColorStop(1.0, '#2a3441');   // Ground Bounce

        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 512);

        const skyTex = new THREE.CanvasTexture(canvas);
        const skyGeo = new THREE.SphereGeometry(750, 24, 16);
        const skyMat = new THREE.MeshBasicMaterial({
            map: skyTex,
            side: THREE.BackSide,
            fog: false
        });
        this.skyDome = new THREE.Mesh(skyGeo, skyMat);
        this.scene.add(this.skyDome);
    }

    applyEnvReflections() {
        if (!this.renderer || typeof THREE.PMREMGenerator === 'undefined') return;
        try {
            const pmrem = new THREE.PMREMGenerator(this.renderer);
            const envScene = new THREE.Scene();

            // Bright sky hemisphere + warm sun glow bounce
            envScene.add(new THREE.HemisphereLight(0xcfe8ff, 0x333840, 2.2));
            const sunBall = new THREE.Mesh(
                new THREE.SphereGeometry(12, 12, 12),
                new THREE.MeshBasicMaterial({ color: 0xfff2d6 })
            );
            sunBall.position.set(80, 90, 60);
            envScene.add(sunBall);

            const envRT = pmrem.fromScene(envScene, 0.04);
            this.scene.environment = envRT.texture;
            pmrem.dispose();
        } catch (err) {
            // Silently fallback if older Three.js build lacks PMREM.fromScene
        }
    }
}
