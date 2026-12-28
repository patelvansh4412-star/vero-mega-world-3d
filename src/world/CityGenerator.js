/**
 * VERO 06012012 - Procedural Road & Marking Generator (Module 14)
 * Adds asphalt roads, dashed center lane lines, and zebra crossings
 */

class CityGenerator {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.citySize = 2000;
        this.blockSize = 100;
        this.roadWidth = 18;

        this.buildRoads();
    }

    buildRoads() {
        const roadMat = new THREE.MeshStandardMaterial({ color: 0x1b1d21, roughness: 0.85 });
        const lineMat = new THREE.MeshBasicMaterial({ color: 0xf1c40f });
        const zebraMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

        const half = 700;
        const step = this.blockSize;

        // Main Roads along X and Z axes
        const hRoadGeo = new THREE.PlaneGeometry(this.citySize, this.roadWidth);
        const vRoadGeo = new THREE.PlaneGeometry(this.roadWidth, this.citySize);

        for (let pos = -half; pos <= half; pos += step) {
            // Horizontal road (along X)
            const hRoad = new THREE.Mesh(hRoadGeo, roadMat);
            hRoad.rotation.x = -Math.PI / 2;
            hRoad.position.set(0, 0.02, pos);
            hRoad.receiveShadow = true;
            this.scene.add(hRoad);

            // Vertical road (along Z)
            const vRoad = new THREE.Mesh(vRoadGeo, roadMat);
            vRoad.rotation.x = -Math.PI / 2;
            vRoad.position.set(pos, 0.025, 0);
            vRoad.receiveShadow = true;
            this.scene.add(vRoad);
        }

        // Dashed Center Lane Markings & Zebra Crossings
        const dashH = new THREE.PlaneGeometry(6, 0.35);
        const dashV = new THREE.PlaneGeometry(0.35, 6);
        const zebraH = new THREE.PlaneGeometry(0.8, 3.2);

        for (let x = -half; x <= half; x += step) {
            for (let z = -half; z <= half; z += step) {
                // Dashed center lines between intersections
                for (let d = 20; d <= 80; d += 15) {
                    if (x + d <= half) {
                        const dh = new THREE.Mesh(dashH, lineMat);
                        dh.rotation.x = -Math.PI / 2;
                        dh.position.set(x + d, 0.04, z);
                        this.scene.add(dh);
                    }
                    if (z + d <= half) {
                        const dv = new THREE.Mesh(dashV, lineMat);
                        dv.rotation.x = -Math.PI / 2;
                        dv.position.set(x, 0.04, z + d);
                        this.scene.add(dv);
                    }
                }

                // Simple Zebra Crossing near intersection
                for (let s = -6; s <= 6; s += 3) {
                    const zb = new THREE.Mesh(zebraH, zebraMat);
                    zb.rotation.x = -Math.PI / 2;
                    zb.position.set(x + s, 0.045, z + this.roadWidth / 2 + 1.8);
                    this.scene.add(zb);
                }
            }
        }
    }
}