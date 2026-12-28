/**
 * VERO 06012012 - On-Foot Player Controller (Module 10)
 * Press 'F' to Exit / Enter the car and walk around the city
 */

class PlayerController {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.inCar = true;
        this.walkSpeed = 0.22;
        this.walkPhase = 0;

        this.buildCharacterMesh();
        this.createUI();
        this.bindEvents();
    }

    buildCharacterMesh() {
        this.mesh = new THREE.Group();

        const skinMat = new THREE.MeshStandardMaterial({ color: 0xd2996c, roughness: 0.7 });
        const shirtMat = new THREE.MeshStandardMaterial({ color: 0x00ffcc, roughness: 0.6 });
        const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e272e, roughness: 0.8 });

        // Head
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), skinMat);
        head.position.y = 1.65;
        head.castShadow = true;
        this.mesh.add(head);

        // Torso
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 0.3), shirtMat);
        torso.position.y = 1.05;
        torso.castShadow = true;
        this.mesh.add(torso);

        // Legs
        const legGeo = new THREE.BoxGeometry(0.2, 0.7, 0.22);
        this.leftLeg = new THREE.Mesh(legGeo, pantsMat);
        this.leftLeg.position.set(-0.14, 0.35, 0);
        this.rightLeg = new THREE.Mesh(legGeo, pantsMat);
        this.rightLeg.position.set(0.14, 0.35, 0);
        this.mesh.add(this.leftLeg, this.rightLeg);

        // Arms
        const armGeo = new THREE.BoxGeometry(0.16, 0.6, 0.16);
        this.leftArm = new THREE.Mesh(armGeo, shirtMat);
        this.leftArm.position.set(-0.38, 1.05, 0);
        this.rightArm = new THREE.Mesh(armGeo, shirtMat);
        this.rightArm.position.set(0.38, 1.05, 0);
        this.mesh.add(this.leftArm, this.rightArm);

        this.mesh.visible = false;
        this.scene.add(this.mesh);
    }

    createUI() {
        const hint = document.createElement('div');
        hint.id = 'exit-car-hint';
        hint.style.cssText = `
            position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.75); color: #00ffcc;
            padding: 8px 18px; border-radius: 20px; border: 1px solid #00ffcc;
            font-family: 'Segoe UI', sans-serif; font-size: 13px; font-weight: bold;
            z-index: 998;
        `;
        hint.innerText = 'Press F to Exit Car';
        document.body.appendChild(hint);
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'KeyF') this.toggleVehicle();
        });
    }

    toggleVehicle() {
        const car = this.engine.player.mesh;
        const hint = document.getElementById('exit-car-hint');

        if (this.inCar) {
            // Exit car to the left side
            this.inCar = false;
            this.engine.player.speed = 0;

            const exitOffset = new THREE.Vector3(-2.5, 0, 0);
            exitOffset.applyQuaternion(car.quaternion);
            this.mesh.position.copy(car.position).add(exitOffset);
            this.mesh.rotation.y = car.rotation.y;
            this.mesh.visible = true;

            if (hint) hint.innerText = 'Walk to Car & Press F to Enter';
        } else {
            // Check distance to enter car
            const dist = this.mesh.position.distanceTo(car.position);
            if (dist < 6) {
                this.inCar = true;
                this.mesh.visible = false;
                if (hint) hint.innerText = 'Press F to Exit Car';
            } else if (hint) {
                hint.innerText = 'Too far from car! Walk closer.';
            }
        }
    }

    getActivePosition() {
        return this.inCar ? this.engine.player.mesh.position : this.mesh.position;
    }

    update(keys) {
        if (this.inCar) return;

        let moving = false;
        if (keys['KeyW'] || keys['ArrowUp']) {
            this.mesh.translateZ(this.walkSpeed);
            moving = true;
        }
        if (keys['KeyS'] || keys['ArrowDown']) {
            this.mesh.translateZ(-this.walkSpeed * 0.6);
            moving = true;
        }
        if (keys['KeyA'] || keys['ArrowLeft']) {
            this.mesh.rotation.y += 0.055;
        }
        if (keys['KeyD'] || keys['ArrowRight']) {
            this.mesh.rotation.y -= 0.055;
        }

        // Limb Animation
        if (moving) {
            this.walkPhase += 0.25;
            const swing = Math.sin(this.walkPhase) * 0.5;
            this.leftLeg.rotation.x = swing;
            this.rightLeg.rotation.x = -swing;
            this.leftArm.rotation.x = -swing;
            this.rightArm.rotation.x = swing;
        } else {
            this.leftLeg.rotation.x = 0;
            this.rightLeg.rotation.x = 0;
            this.leftArm.rotation.x = 0;
            this.rightArm.rotation.x = 0;
        }

        // Smooth camera follow while on foot
        const relOffset = new THREE.Vector3(0, 3.2, -6.5);
        const camPos = relOffset.applyMatrix4(this.mesh.matrixWorld);
        this.engine.camera.position.lerp(camPos, 0.12);
        this.engine.camera.lookAt(this.mesh.position.x, this.mesh.position.y + 1.4, this.mesh.position.z);

        document.getElementById('speed-display').innerText = moving ? 'MODE: WALKING' : 'MODE: ON FOOT';
    }
}