/**
 * VERO 06012012 - Procedural PBR Materials Upgrade (Module 37)
 * Generates offline CanvasTexture roughness/bump maps for roads, buildings & car
 * No external image files required!
 */

class PBRMaterials {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;

        this.asphaltMap = this.createNoiseTexture(256, 40, 52, 18);
        this.concreteBump = this.createNoiseTexture(256, 128, 128, 45);
        this.applyPBR();
    }

    createNoiseTexture(size, baseGray, maxGray, contrast) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const img = ctx.createImageData(size, size);

        for (let i = 0; i < img.data.length; i += 4) {
            const n = baseGray + (Math.random() - 0.5) * contrast;
            const v = Math.max(0, Math.min(255, n));
            img.data[i] = v;
            img.data[i + 1] = v;
            img.data[i + 2] = Math.min(255, v + (maxGray - baseGray));
            img.data[i + 3] = 255;
        }
        ctx.putImageData(img, 0, 0);

        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(4, 4);
        return tex;
    }

    applyPBR() {
        // 1. Upgrade Scene Meshes (Roads & Buildings)
        this.scene.traverse((obj) => {
            if (!obj.isMesh || !obj.material) return;
            const mat = obj.material;

            // Skip glowing basic materials (neon, sky, particles)
            if (mat.type === 'MeshBasicMaterial') return;

            const geoParams = obj.geometry && obj.geometry.parameters;
            if (geoParams && geoParams.height > 6) {
                // Tall Buildings: reflective glass & concrete look
                mat.roughness = 0.35;
                mat.metalness = 0.45;
                mat.bumpMap = this.concreteBump;
                mat.bumpScale = 0.08;
                mat.needsUpdate = true;
            } else if (geoParams && (geoParams.width > 12 || geoParams.depth > 12) && obj.position.y < 1.5) {
                // Ground / Road Planes: textured asphalt
                mat.roughness = 0.85;
                mat.metalness = 0.08;
                mat.bumpMap = this.asphaltMap;
                mat.bumpScale = 0.12;
                mat.needsUpdate = true;
            }
        });

        // 2. Upgrade Player Car with Glossy Metallic PBR Finish
        if (this.engine.player && this.engine.player.mesh) {
            this.engine.player.mesh.traverse((child) => {
                if (!child.isMesh || !child.material) return;
                if (child.material.type === 'MeshBasicMaterial') return;
                child.material.metalness = 0.72;
                child.material.roughness = 0.22;
                child.material.needsUpdate = true;
            });
        }

        // 3. Soft Hemisphere Lighting boost for richer PBR reflections
        const hemi = new THREE.HemisphereLight(0xddeeff, 0x222630, 0.45);
        this.scene.add(hemi);

        console.log('[VERO 06012012] Module 37: PBR Materials applied.');
    }
}
