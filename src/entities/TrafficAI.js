/**
 * VERO 06012012 - Smart Traffic AI System (Module 1)
 * 35 AI vehicles moving on city grid with player collision avoidance
 */

class TrafficAI {
    constructor(scene, count = 35) {
        this.scene = scene;
        this.cars = [];
        this.colors = [0xe74c3c, 0x3498db, 0xf1c40f, 0x2ecc71, 0x9b59b6, 0xffffff, 0xe67e22];
        this.blockSize = 100;
        this.spawnTraffic(count);
    }

    createCarMesh(color) {
        const group = new THREE.Group();

        // Body
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(2.0, 0.85, 4.2),
            new THREE.MeshStandardMaterial({ color: color, metalness: 0.5, roughness: 0.3 })
        );
        body.position.y = 0.65;
        body.castShadow = true;
        group.add(body);

        // Cabin
        const cabin = new THREE.Mesh(
            new THREE.BoxGeometry(1.7, 0.65, 2.1),
            new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.1 })
        );
        cabin.position.set(0, 1.35, -0.2);
        group.add(cabin);

        // Headlights
        const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffcc });
        const leftLight = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.1), lightMat);
        leftLight.position.set(-0.65, 0.7, 2.12);
        const rightLight = leftLight.clone();
        rightLight.position.x = 0.65;
        group.add(leftLight, rightLight);

        return group;
    }

    spawnTraffic(count) {
        for (let i = 0; i < count; i++) {
            const color = this.colors[Math.floor(Math.random() * this.colors.length)];
            const mesh = this.createCarMesh(color);

            const isAxisX = Math.random() > 0.5;
            const laneOffset = Math.random() > 0.5 ? 4 : -4;
            const roadIndex = Math.floor(Math.random() * 14) - 7;
            const roadCoord = roadIndex * this.blockSize;

            if (isAxisX) {
                mesh.position.set((Math.random() - 0.5) * 1400, 0, roadCoord + laneOffset);
                mesh.rotation.y = laneOffset > 0 ? Math.PI / 2 : -Math.PI / 2;
            } else {
                mesh.position.set(roadCoord + laneOffset, 0, (Math.random() - 0.5) * 1400);
                mesh.rotation.y = laneOffset > 0 ? 0 : Math.PI;
            }

            this.scene.add(mesh);
            const spd = 0.35 + Math.random() * 0.35;
            this.cars.push({
                mesh: mesh,
                speed: spd,
                baseSpeed: spd,
                isBraking: false
            });
        }
    }

    update(playerPos) {
        for (let i = 0; i < this.cars.length; i++) {
            const car = this.cars[i];
            const distToPlayer = car.mesh.position.distanceTo(playerPos);

            // Auto Brake jo player nazdik aave
            if (distToPlayer < 12) {
                car.speed *= 0.85;
                car.isBraking = true;
            } else {
                car.speed += (car.baseSpeed - car.speed) * 0.05;
                car.isBraking = false;
            }

            car.mesh.translateZ(car.speed);

            // Border wrap-around
            const limit = 900;
            if (car.mesh.position.x > limit) car.mesh.position.x = -limit;
            if (car.mesh.position.x < -limit) car.mesh.position.x = limit;
            if (car.mesh.position.z > limit) car.mesh.position.z = -limit;
            if (car.mesh.position.z < -limit) car.mesh.position.z = limit;
        }
    }
}