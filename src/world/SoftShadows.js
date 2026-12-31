/**
 * VERO 06012012 - Real-Time PCF Soft Shadows (Module 38)
 * Enables smooth soft shadows that dynamically follow the player across the city
 */

class SoftShadows {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.renderer = engine.renderer;
        this.sun = null;

        this.initShadows();
    }

    initShadows() {
        // 1. Enable PCFSoftShadowMap on renderer
        if (this.renderer) {
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        }

        // 2. Add Dedicated Shadow-Casting Sun Light
        this.sun = new THREE.DirectionalLight(0xfff5e6, 0.9);
        this.sun.position.set(80, 120, 60);
        this.sun.castShadow = true;

        this.sun.shadow.mapSize.width = 2048;
        this.sun.shadow.mapSize.height = 2048;
        this.sun.shadow.camera.near = 10;
        this.sun.shadow.camera.far = 300;
        this.sun.shadow.radius = 4; // Smooth soft shadow edges
        this.sun.shadow.bias = -0.0005;

        const d = 110;
        this.sun.shadow.camera.left = -d;
        this.sun.shadow.camera.right = d;
        this.sun.shadow.camera.top = d;
        this.sun.shadow.camera.bottom = -d;

        this.scene.add(this.sun);
        this.scene.add(this.sun.target);

        // 3. Auto-enable castShadow / receiveShadow on existing scene meshes
        this.scene.traverse((obj) => {
            if (!obj.isMesh || !obj.material) return;
            if (obj.material.type === 'MeshBasicMaterial') return;

            const geoParams = obj.geometry && obj.geometry.parameters;
            if (geoParams && (geoParams.width > 14 || geoParams.depth > 14) && obj.position.y < 1.5) {
                obj.receiveShadow = true;
            } else {
                obj.castShadow = true;
                obj.receiveShadow = true;
            }
        });

        // 4. Enable shadows on Player Car
        if (this.engine.player && this.engine.player.mesh) {
            this.engine.player.mesh.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });
        }

        console.log('[VERO 06012012] Module 38: Soft Shadows (PCFSoftShadowMap) enabled.');
    }

    update() {
        if (!this.sun || !this.engine.player || !this.engine.player.mesh) return;
        const pos = this.engine.player.mesh.position;

        // Keep shadow frustum centered on player for crisp shadows anywhere on the map
        this.sun.position.set(pos.x + 80, 120, pos.z + 60);
        this.sun.target.position.set(pos.x, 0, pos.z);
        this.sun.target.updateMatrixWorld();
    }
}
