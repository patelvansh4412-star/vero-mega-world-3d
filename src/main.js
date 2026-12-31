import { createSportsCar } from './entities/SportsCar.js';
/**
 * VERO 06012012 - Open World Core Engine v1.1 (Clean & Fixed)
 */

class WorldConfig {
    static CITY_SIZE = 2000;
    static BLOCK_SIZE = 100;
    static ROAD_WIDTH = 18;
}

class WeatherAndTimeSystem {
    constructor(scene) {
        this.scene = scene;
        this.timeOfDay = 10.0; // 10:00 AM
        this.daySpeed = 0.05;

        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
        this.scene.add(this.ambientLight);

        this.sunLight = new THREE.DirectionalLight(0xfff5e6, 1.2);
        this.sunLight.position.set(200, 400, 200);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.width = 2048;
        this.sunLight.shadow.mapSize.height = 2048;
        this.scene.add(this.sunLight);
    }

    update(dt) {
        this.timeOfDay += dt * this.daySpeed;
        if (this.timeOfDay >= 24) this.timeOfDay = 0;

        const angle = ((this.timeOfDay - 6) / 24) * Math.PI * 2;
        this.sunLight.position.x = Math.cos(angle) * 500;
        this.sunLight.position.y = Math.sin(angle) * 500;

        if (this.timeOfDay > 6 && this.timeOfDay < 18) {
            this.scene.background = new THREE.Color(0x87ceeb);
            this.scene.fog = new THREE.FogExp2(0x87ceeb, 0.0012);
            this.sunLight.intensity = 1.2;
            this.ambientLight.intensity = 0.55;
        } else {
            this.scene.background = new THREE.Color(0x0a0e1a);
            this.scene.fog = new THREE.FogExp2(0x0a0e1a, 0.002);
            this.sunLight.intensity = 0.15;
            this.ambientLight.intensity = 0.2;
        }

        const hrs = Math.floor(this.timeOfDay).toString().padStart(2, '0');
        const mins = Math.floor((this.timeOfDay % 1) * 60).toString().padStart(2, '0');
        document.getElementById('time-display').innerText = `TIME: ${hrs}:${mins}`;
    }
}

class CityBuilder {
    constructor(scene) {
        this.scene = scene;
        this.buildings = [];
        this.buildGround();
        this.buildCityGrid();
    }

    buildGround() {
        const geo = new THREE.PlaneGeometry(WorldConfig.CITY_SIZE, WorldConfig.CITY_SIZE);
        const mat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.9 });
        const ground = new THREE.Mesh(geo, mat);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);
    }

    buildCityGrid() {
        const half = WorldConfig.CITY_SIZE / 2;
        const step = WorldConfig.BLOCK_SIZE;

        for (let x = -half + step; x < half - step; x += step) {
            for (let z = -half + step; z < half - step; z += step) {
                if (Math.abs(x) < 120 && Math.abs(z) < 120) continue;

                const height = 20 + Math.random() * 90;
                const width = step - WorldConfig.ROAD_WIDTH - 10;

                const geo = new THREE.BoxGeometry(width, height, width);
                const hue = Math.random() * 0.1 + 0.55;
                const mat = new THREE.MeshStandardMaterial({
                    color: new THREE.Color().setHSL(hue, 0.2, 0.3 + Math.random() * 0.3),
                    roughness: 0.4,
                    metalness: 0.3
                });

                const mesh = new THREE.Mesh(geo, mat);
                mesh.position.set(x, height / 2, z);
                mesh.castShadow = true;
                mesh.receiveShadow = true;
                this.scene.add(mesh);

                this.buildings.push({ x: x, z: z, width: width, height: height });
            }
        }
    }
}

class PlayerVehicle {
    constructor(scene) {
        this.scene = scene;
        this.mesh = new THREE.Group();

        // Car Body
        const bodyGeo = new THREE.BoxGeometry(2.2, 0.9, 4.5);
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0xff2244, metalness: 0.6, roughness: 0.2 });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.position.y = 0.7;
        body.castShadow = true;
        this.mesh.add(body);

        // Cabin
        const cabinGeo = new THREE.BoxGeometry(1.8, 0.7, 2.4);
        const cabinMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.9, roughness: 0.1 });
        const cabin = new THREE.Mesh(cabinGeo, cabinMat);
        cabin.position.set(0, 1.4, -0.2);
        this.mesh.add(cabin);

        // Headlight
        this.headlight = new THREE.SpotLight(0xffffff, 2, 60, Math.PI / 5, 0.5);
        this.headlight.position.set(0, 1, 2.2);
        this.headlight.target.position.set(0, 0, 15);
        this.mesh.add(this.headlight);
        this.mesh.add(this.headlight.target);

        this.scene.add(this.mesh);

        this.speed = 0;
        this.maxSpeed = 1.8;
        this.acceleration = 0.03;
        this.friction = 0.97;
    }

    update(keys) {
        if (keys['KeyW'] || keys['ArrowUp']) this.speed += this.acceleration;
        if (keys['KeyS'] || keys['ArrowDown']) this.speed -= this.acceleration * 0.8;
        if (keys['Space']) this.speed *= 0.9;

        this.speed = Math.max(-this.maxSpeed * 0.5, Math.min(this.maxSpeed, this.speed));
        this.speed *= this.friction;

        if (Math.abs(this.speed) > 0.01) {
            const dir = this.speed > 0 ? 1 : -1;
            if (keys['KeyA'] || keys['ArrowLeft']) this.mesh.rotation.y += 0.035 * dir;
            if (keys['KeyD'] || keys['ArrowRight']) this.mesh.rotation.y -= 0.035 * dir;
        }

        this.mesh.translateZ(this.speed);

        const kmh = Math.abs(Math.round(this.speed * 110));
        document.getElementById('speed-display').innerText = `SPEED: ${kmh} KM/H`;
    }
}

class VeroMegaEngine {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1500);

        this.keys = {};
        this.clock = new THREE.Clock();

        this.weather = new WeatherAndTimeSystem(this.scene);
        this.city = new CityBuilder(this.scene);
        this.roads = typeof CityGenerator !== 'undefined' ? new CityGenerator(this) : null;
        this.hud = typeof HUD !== 'undefined' ? new HUD(this) : null;
        this.buildingsFx = typeof BuildingsEnhancer !== 'undefined' ? new BuildingsEnhancer(this) : null;
        this.story = typeof StoryChapter1 !== 'undefined' ? new StoryChapter1(this) : null;
        this.gfx = typeof RendererSettings !== 'undefined' ? new RendererSettings(this) : null;
        this.engineCtrl = typeof EngineController !== 'undefined' ? new EngineController(this) : null;
        this.landmarks = typeof MapLandmarks !== 'undefined' ? new MapLandmarks(this) : null;
        this.police = typeof PoliceAI !== 'undefined' ? new PoliceAI(this) : null;
        this.ramps = typeof StuntRamps !== 'undefined' ? new StuntRamps(this) : null;
        this.coins = typeof CoinCollectibles !== 'undefined' ? new CoinCollectibles(this, 25) : null;
        this.fuelSystem = typeof FuelStations !== 'undefined' ? new FuelStations(this) : null;
        this.garage = typeof GarageSystem !== 'undefined' ? new GarageSystem(this) : null;
        this.drift = typeof DriftSystem !== 'undefined' ? new DriftSystem(this) : null;
        this.speedCams = typeof SpeedCameras !== 'undefined' ? new SpeedCameras(this) : null;
        this.radio = typeof RadioSystem !== 'undefined' ? new RadioSystem(this) : null;
        this.camModes = typeof CameraModes !== 'undefined' ? new CameraModes(this) : null;
        this.dynWeather = typeof DynamicWeather !== 'undefined' ? new DynamicWeather(this) : null;
        this.billboards = typeof CityBillboards !== 'undefined' ? new CityBillboards(this) : null;
        this.streetNPCs = typeof StreetNPCs !== 'undefined' ? new StreetNPCs(this, 20) : null;
        this.dealership = typeof CarDealership !== 'undefined' ? new CarDealership(this) : null;
        this.damageSystem = typeof DamageSystem !== 'undefined' ? new DamageSystem(this) : null;
        this.raceMode = typeof MiniRaceMode !== 'undefined' ? new MiniRaceMode(this) : null;
        this.drone = typeof HelipadDrone !== 'undefined' ? new HelipadDrone(this) : null;
        this.pbrMaterials = typeof PBRMaterials !== 'undefined' ? new PBRMaterials(this) : null;
        this.softShadows = typeof SoftShadows !== 'undefined' ? new SoftShadows(this) : null;
        this.realisticAtmosphere = typeof RealisticAtmosphere !== 'undefined' ? new RealisticAtmosphere(this) : null;
        this.deviceMode = typeof DeviceMode !== 'undefined' ? new DeviceMode(this) : null;
        this.splashLoader = typeof SplashLoader !== 'undefined' ? new SplashLoader(this) : null;
        this.saveManager = typeof SaveManager !== 'undefined' ? new SaveManager(this) : null;
        this.speedEffects = typeof SpeedEffects !== 'undefined' ? new SpeedEffects(this) : null;
        this.driftParticles = typeof DriftParticles !== 'undefined' ? new DriftParticles(this) : null;
        this.stuntRamps = typeof StuntRamps !== 'undefined' ? new StuntRamps(this) : null;
        this.gtaCarUpgrader = typeof GTACarUpgrader !== 'undefined' ? new GTACarUpgrader(this) : null;
        this.cityStreetLights = typeof CityStreetLights !== 'undefined' ? new CityStreetLights(this) : null;
        this.npcTrafficUpgrader = typeof NPCTrafficUpgrader !== 'undefined' ? new NPCTrafficUpgrader(this) : null;
        this.player = new PlayerVehicle(this.scene);
        this.traffic = typeof TrafficAI !== 'undefined' ? new TrafficAI(this.scene, 35) : null;
        this.phone = typeof PhoneSystem !== 'undefined' ? new PhoneSystem(this) : null;
        this.missions = typeof MissionManager !== 'undefined' ? new MissionManager(this) : null;
        this.sound = typeof SoundEngine !== 'undefined' ? new SoundEngine() : null;
        this.storm = typeof WeatherSystem !== 'undefined' ? new WeatherSystem(this) : null;
        this.foliage = typeof FoliageSystem !== 'undefined' ? new FoliageSystem(this) : null;
        this.peds = typeof PedestrianAI !== 'undefined' ? new PedestrianAI(this.scene, 50) : null;
        this.save = typeof SaveSystem !== 'undefined' ? new SaveSystem(this) : null;
        this.shop = typeof ShopMenu !== 'undefined' ? new ShopMenu(this) : null;
        this.onFoot = typeof PlayerController !== 'undefined' ? new PlayerController(this) : null;
        this.vPhysics = typeof VehiclePhysics !== 'undefined' ? new VehiclePhysics(this) : null;
        this.sideQuests = typeof SideQuests !== 'undefined' ? new SideQuests(this) : null;
        this.inputManager = typeof InputManager !== 'undefined' ? new InputManager(this) : null;

        this.minimapCtx = document.getElementById('minimap').getContext('2d');

        this.bindEvents();
        this.animate();
    }

    bindEvents() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            if (e.code === 'KeyN') {
                this.weather.timeOfDay = (this.weather.timeOfDay + 6) % 24;
            }
        });
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    updateCamera() {
        const relativeOffset = new THREE.Vector3(0, 4.5, -10);
        const cameraOffset = relativeOffset.applyMatrix4(this.player.mesh.matrixWorld);
        this.camera.position.lerp(cameraOffset, 0.12);
        this.camera.lookAt(
            this.player.mesh.position.x,
            this.player.mesh.position.y + 1.5,
            this.player.mesh.position.z
        );
    }

    updateMinimap() {
        const ctx = this.minimapCtx;
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, 180, 180);

        const px = this.player.mesh.position.x;
        const pz = this.player.mesh.position.z;

        // Buildings
        ctx.fillStyle = '#555';
        for (const b of this.city.buildings) {
            const dx = (b.x - px) * 0.25 + 90;
            const dz = (b.z - pz) * 0.25 + 90;
            if (dx > -20 && dx < 200 && dz > -20 && dz < 200) {
                const size = b.width * 0.25;
                ctx.fillRect(dx - size / 2, dz - size / 2, size, size);
            }
        }

        // Traffic Cars (Red Dots)
        if (this.traffic) {
            ctx.fillStyle = '#ff4444';
            for (const car of this.traffic.cars) {
                const dx = (car.mesh.position.x - px) * 0.25 + 90;
                const dz = (car.mesh.position.z - pz) * 0.25 + 90;
                if (dx > 0 && dx < 180 && dz > 0 && dz < 180) {
                    ctx.fillRect(dx - 2, dz - 2, 4, 4);
                }
            }
        }

        // Player Dot (Cyan)
        ctx.fillStyle = '#00ffcc';
        ctx.beginPath();
        ctx.arc(90, 90, 5, 0, Math.PI * 2);
        ctx.fill();
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const dt = this.clock.getDelta();

        this.weather.update(dt);
        if (this.phone) this.phone.updateClock(document.getElementById('time-display').innerText);
        if (!this.onFoot || this.onFoot.inCar) { this.player.update(this.keys); } else { this.onFoot.update(this.keys); }
        if (this.sound) { this.sound.updateEngine(this.player.speed); }
        if (this.vPhysics) { this.vPhysics.update(this.keys); }
        if (this.sideQuests) { this.sideQuests.update(dt); }
        if (this.traffic) { this.traffic.update(this.player.mesh.position); }
        if (this.missions) { this.missions.update(this.player.mesh.position); }
        if (this.storm) { this.storm.update(this.player.mesh.position); }
        if (this.foliage) { this.foliage.update(); }
        if (this.peds) { this.peds.update(this.player.mesh.position); }
        if (this.save) { this.save.update(dt); }
        if (!this.onFoot || this.onFoot.inCar) { this.updateCamera(); }
        this.updateMinimap();
        if (this.hud) { this.hud.update(); }
        if (this.buildingsFx) { this.buildingsFx.update(); }
        if (this.landmarks) { this.landmarks.update(); }
        if (this.police) { this.police.update(dt); }
        if (this.ramps) { this.ramps.update(dt); }
        if (this.coins) { this.coins.update(); }
        if (this.fuelSystem) { this.fuelSystem.update(dt); }
        if (this.garage) { this.garage.update(); }
        if (this.drift) { this.drift.update(dt); }
        if (this.speedCams) { this.speedCams.update(dt); }
        if (this.camModes) { this.camModes.update(); }
        if (this.dynWeather) { this.dynWeather.update(dt); }
        if (this.streetNPCs) { this.streetNPCs.update(dt); }
        if (this.dealership) { this.dealership.update(dt); }
        if (this.damageSystem) { this.damageSystem.update(dt); }
        if (this.raceMode) { this.raceMode.update(dt); }
        if (this.drone) { this.drone.update(dt); }
        if (this.softShadows) { this.softShadows.update(); }
        if (this.speedEffects) { this.speedEffects.update(dt); }
        if (this.driftParticles) { this.driftParticles.update(dt); }
        if (this.stuntRamps) { this.stuntRamps.update(dt); }
        if (this.gtaCarUpgrader) { this.gtaCarUpgrader.update(dt); }
        if (this.npcTrafficUpgrader) { this.npcTrafficUpgrader.update(dt); }
        if (this.story) { this.story.update(); }

        if (dt > 0) {
            document.getElementById('fps-display').innerText = `FPS: ${Math.round(1 / dt)}`;
        }

        this.renderer.render(this.scene, this.camera);
    }
}

window.onload = () => new VeroMegaEngine();





















































