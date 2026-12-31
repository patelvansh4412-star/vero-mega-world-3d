/**
 * Generates a crisp, non-stretched pastel camo texture (mint teal, pink, dark grey)
 */
function createCamoTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Base mint-teal coat
  ctx.fillStyle = '#a8e6cf';
  ctx.fillRect(0, 0, 512, 512);

  const colors = ['#ff85a2', '#f7b2c4', '#4a5568', '#78d5c7'];

  // Layered organic camo blobs
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const rx = 25 + Math.random() * 55;
    const ry = 18 + Math.random() * 40;
    const angle = Math.random() * Math.PI;
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Builds a sleek, detailed GTA-style sports car for Three.js
 */
export function createSportsCar(THREE) {
  const car = new THREE.Group();

  // --- Materials ---
  const camoTex = createCamoTexture(THREE);
  const bodyMat = new THREE.MeshStandardMaterial({
    map: camoTex,
    roughness: 0.25,
    metalness: 0.35,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x1e2229,
    roughness: 0.6,
    metalness: 0.4,
  });

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.08,
    metalness: 0.9,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.9,
    metalness: 0.1,
  });

  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xd4d4d8,
    roughness: 0.2,
    metalness: 0.85,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 2.2,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xff1f1f,
    emissive: 0xdc2626,
    emissiveIntensity: 2.0,
  });

  // --- 1. Main Lower Chassis ---
  const lowerBodyGeo = new THREE.BoxGeometry(2.05, 0.52, 4.4);
  const lowerBody = new THREE.Mesh(lowerBodyGeo, bodyMat);
  lowerBody.position.set(0, 0.56, 0);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  car.add(lowerBody);

  // Sloped Hood Accent
  const hoodGeo = new THREE.BoxGeometry(1.9, 0.16, 1.45);
  const hood = new THREE.Mesh(hoodGeo, bodyMat);
  hood.position.set(0, 0.85, 1.25);
  hood.rotation.x = 0.08;
  hood.castShadow = true;
  car.add(hood);

  // --- 2. Aerodynamic Cabin ---
  const cabinGeo = new THREE.BoxGeometry(1.68, 0.52, 2.0);
  const cabin = new THREE.Mesh(cabinGeo, bodyMat);
  cabin.position.set(0, 1.06, -0.25);
  cabin.castShadow = true;
  car.add(cabin);

  // Windshield
  const windshieldGeo = new THREE.PlaneGeometry(1.56, 0.56);
  const windshield = new THREE.Mesh(windshieldGeo, glassMat);
  windshield.position.set(0, 1.06, 0.77);
  windshield.rotation.x = -0.35;
  car.add(windshield);

  // Rear Window
  const rearWindow = new THREE.Mesh(windshieldGeo, glassMat);
  rearWindow.position.set(0, 1.06, -1.27);
  rearWindow.rotation.x = Math.PI + 0.35;
  car.add(rearWindow);

  // Side Windows
  const sideWinGeo = new THREE.BoxGeometry(1.7, 0.36, 1.55);
  const sideWin = new THREE.Mesh(sideWinGeo, glassMat);
  sideWin.position.set(0, 1.06, -0.25);
  car.add(sideWin);

  // --- 3. Front Splitter, Side Skirts & Rear Diffuser ---
  const splitterGeo = new THREE.BoxGeometry(2.1, 0.1, 0.45);
  const splitter = new THREE.Mesh(splitterGeo, trimMat);
  splitter.position.set(0, 0.28, 2.15);
  car.add(splitter);

  const skirtGeo = new THREE.BoxGeometry(2.12, 0.12, 2.8);
  const skirt = new THREE.Mesh(skirtGeo, trimMat);
  skirt.position.set(0, 0.28, 0);
  car.add(skirt);

  const diffuserGeo = new THREE.BoxGeometry(2.08, 0.18, 0.3);
  const diffuser = new THREE.Mesh(diffuserGeo, trimMat);
  diffuser.position.set(0, 0.32, -2.18);
  car.add(diffuser);

  // --- 4. Rear Spoiler (GT Wing) ---
  const wingGeo = new THREE.BoxGeometry(1.98, 0.08, 0.36);
  const wing = new THREE.Mesh(wingGeo, trimMat);
  wing.position.set(0, 1.12, -2.02);
  wing.rotation.x = 0.08;
  wing.castShadow = true;
  car.add(wing);

  [-0.65, 0.65].forEach((xPos) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.16), trimMat);
    strut.position.set(xPos, 0.94, -1.96);
    car.add(strut);
  });

  // --- 5. Headlights & Taillights ---
  [-0.68, 0.68].forEach((xPos) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.08), headlightMat);
    hl.position.set(xPos, 0.64, 2.2);
    car.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.08), taillightMat);
    tl.position.set(xPos, 0.64, -2.2);
    car.add(tl);
  });

  // --- 6. Wheels & Rims ---
  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 24);
  wheelGeo.rotateZ(Math.PI / 2);

  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.3, 12);
  rimGeo.rotateZ(Math.PI / 2);

  const wheelPositions = [
    [-1.02, 0.38, 1.35],
    [1.02, 0.38, 1.35],
    [-1.02, 0.38, -1.35],
    [1.02, 0.38, -1.35],
  ];

  const wheels = [];
  wheelPositions.forEach(([x, y, z]) => {
    const wheelGroup = new THREE.Group();
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, rimMat);

    wheelGroup.add(tire, rim);
    wheelGroup.position.set(x, y, z);
    car.add(wheelGroup);
    wheels.push(wheelGroup);
  });

  car.userData.wheels = wheels;
  return car;
}
