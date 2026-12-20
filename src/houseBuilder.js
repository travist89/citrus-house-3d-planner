import * as THREE from 'three';
import {
  HOUSE_SCALE,
  ROOMS,
  WALLS,
  WALL_HEIGHT,
  WALL_THICK_EXT,
  WALL_THICK_INT,
} from './houseData.js';
import {
  createOakLvpTexture,
  createHallWoodTileTexture,
  createDiamondKitchenTileTexture,
  createBathTileTexture,
  createBrickTexture,
  createQuartzTexture,
  createGrassTexture,
} from './textures.js';

export function buildHouseScene(scene) {
  const houseGroup = new THREE.Group();
  houseGroup.name = 'HouseRoot';
  scene.add(houseGroup);

  // Dynamic wall cutaway groups (upper wall parts hide/scale cleanly in cutaway mode)
  const fullWallParts = [];
  const cutawayWallParts = [];
  const wallColliders = []; // { minX, maxX, minZ, maxZ } for furniture collision

  // Shared materials matching video palette
  const mats = {
    wallBeige: new THREE.MeshStandardMaterial({ color: 0xe6decb, roughness: 0.88 }),
    wallWhite: new THREE.MeshStandardMaterial({ color: 0xf4f3ee, roughness: 0.82 }),
    extStucco: new THREE.MeshStandardMaterial({ color: 0xebe6d9, roughness: 0.92 }),
    trimWhite: new THREE.MeshStandardMaterial({ color: 0xfafaf8, roughness: 0.55 }),
    oliveDoor: new THREE.MeshStandardMaterial({ color: 0x5c6049, roughness: 0.65 }),
    oakCabinet: new THREE.MeshStandardMaterial({ color: 0x9b6233, roughness: 0.52 }),
    quartz: new THREE.MeshStandardMaterial({ map: createQuartzTexture(2, 1), roughness: 0.3 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xd8eef7,
      transparent: true,
      opacity: 0.34,
      roughness: 0.1,
      metalness: 0.05,
    }),
    frostedGlass: new THREE.MeshStandardMaterial({
      color: 0xe9eeef,
      transparent: true,
      opacity: 0.78,
      roughness: 0.65,
    }),
    curtain: new THREE.MeshStandardMaterial({
      color: 0xfaf9f5,
      transparent: true,
      opacity: 0.85,
      roughness: 0.9,
      side: THREE.DoubleSide,
    }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd1a84b, metalness: 0.78, roughness: 0.25 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xd8dde2, metalness: 0.82, roughness: 0.2 }),
    blackAppliance: new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.32, metalness: 0.25 }),
    whiteAppliance: new THREE.MeshStandardMaterial({ color: 0xf5f5f3, roughness: 0.35 }),
    brickPillar: new THREE.MeshStandardMaterial({ map: createBrickTexture(2, 6), roughness: 0.88 }),
    redFence: new THREE.MeshStandardMaterial({ color: 0x8f463d, roughness: 0.85 }),
    greenFence: new THREE.MeshStandardMaterial({ color: 0x3b6e68, roughness: 0.88 }),
    greenTile: new THREE.MeshStandardMaterial({ color: 0x557b6e, roughness: 0.4 }),
    brownBathTile: new THREE.MeshStandardMaterial({ map: createBathTileTexture(3, 3, '#9a8a78'), roughness: 0.65 }),
    water: new THREE.MeshStandardMaterial({ color: 0x3ba8d4, roughness: 0.18, metalness: 0.1 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0xc2beb6, roughness: 0.92 }),
    shedWall: new THREE.MeshStandardMaterial({ color: 0xe6e0cf, roughness: 0.85 }),
    roofGrey: new THREE.MeshStandardMaterial({ color: 0x625f5b, roughness: 0.9 }),
  };

  // ================= 1. GROUND, LAWN, DRIVEWAY, PORCH, PATIO =================
  const exteriorGroup = new THREE.Group();
  exteriorGroup.name = 'Exterior';
  houseGroup.add(exteriorGroup);

  // Main grass yard plane
  const grassGeo = new THREE.PlaneGeometry(180, 170);
  const grassMat = new THREE.MeshStandardMaterial({ map: createGrassTexture(28, 26), roughness: 0.96 });
  const grass = new THREE.Mesh(grassGeo, grassMat);
  grass.rotation.x = -Math.PI / 2;
  grass.position.set(0, -0.22, -16);
  grass.receiveShadow = true;
  exteriorGroup.add(grass);

  // Foundation slab under house + 27ft backyard bump-out (x = -2..+25, z = -17.5..-14)
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(49.6, 0.22, 28.6),
    mats.concrete
  );
  slab.position.set(0.5, -0.11, 0);
  slab.receiveShadow = true;
  exteriorGroup.add(slab);

  const bumpSlab = new THREE.Mesh(
    new THREE.BoxGeometry(9.8, 0.22, 3.8),
    mats.concrete
  );
  bumpSlab.position.set(2.75, -0.11, -15.8);
  bumpSlab.receiveShadow = true;
  exteriorGroup.add(bumpSlab);

  // Front Brick Porch (South side, z = +14 to +20, x = -24 to +24)
  const frontPorch = new THREE.Mesh(
    new THREE.BoxGeometry(48.4, 0.22, 6.2),
    new THREE.MeshStandardMaterial({ map: createBrickTexture(12, 2), roughness: 0.88 })
  );
  frontPorch.position.set(0.2, -0.11, 17.1);
  frontPorch.receiveShadow = true;
  exteriorGroup.add(frontPorch);

  // 4 Red-Brown Square Brick Porch Pillars along front edge (z = 19.4)
  [-21, -7.5, 6.5, 19.5].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 8.2, 1.5), mats.brickPillar);
    pillar.position.set(px, 4.1, 19.4);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    exteriorGroup.add(pillar);
    fullWallParts.push(pillar);
  });

  // Covered Front Porch Roof Overhang (rests cleanly on the 4 brick porch pillars in Full Walls & Walk modes!)
  const frontPorchRoof = new THREE.Mesh(
    new THREE.BoxGeometry(50.0, 0.55, 6.8),
    mats.roofGrey
  );
  frontPorchRoof.position.set(0.5, 8.45, 17.2);
  frontPorchRoof.castShadow = true;
  frontPorchRoof.receiveShadow = true;
  exteriorGroup.add(frontPorchRoof);
  fullWallParts.push(frontPorchRoof);

  const frontPorchBeam = new THREE.Mesh(
    new THREE.BoxGeometry(49.6, 0.5, 0.45),
    mats.trimWhite
  );
  frontPorchBeam.position.set(0.5, 7.95, 19.4);
  exteriorGroup.add(frontPorchBeam);
  fullWallParts.push(frontPorchBeam);
  // Front Brick Walkway leading straight from Front Door (x = -2) to street (matching Zillow front photo!)
  const frontWalk = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.14, 16),
    new THREE.MeshStandardMaterial({ map: createBrickTexture(2, 6), roughness: 0.88 })
  );
  frontWalk.position.set(-2.0, -0.15, 28);
  frontWalk.receiveShadow = true;
  exteriorGroup.add(frontWalk);

  // Iconic big front-yard shade tree centered on raised root dirt mound (planted high -> exposed root mound from Zillow photo #1!)
  const moundMat = new THREE.MeshStandardMaterial({ color: 0x5a4636, roughness: 0.96 });
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x4b382a, roughness: 0.92 });
  const treeMound = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 6.2, 1.35, 24), moundMat);
  treeMound.position.set(11.5, 0.42, 25.5);
  treeMound.receiveShadow = true;
  exteriorGroup.add(treeMound);

  // Centered tree trunk + flared surface roots radiating into the mound
  const treeTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.25, 11.2, 14), barkMat);
  treeTrunk.position.set(11.5, 6.2, 25.5);
  treeTrunk.castShadow = true;
  treeTrunk.receiveShadow = true;
  exteriorGroup.add(treeTrunk);
  for (let r = 0; r < 6; r++) {
    const a = (r / 6) * Math.PI * 2 + 0.3;
    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 3.6, 8), barkMat);
    root.position.set(11.5 + Math.cos(a) * 1.9, 0.95, 25.5 + Math.sin(a) * 1.9);
    root.rotation.z = Math.cos(a) * 1.15;
    root.rotation.x = -Math.sin(a) * 1.15;
    root.castShadow = true;
    exteriorGroup.add(root);
  }

  // Massive Double-Wide Concrete Driveway on the SOUTH side (+X), 28 ft wide!
  const driveway = new THREE.Mesh(
    new THREE.BoxGeometry(28.0, 0.16, 50.0),
    mats.concrete
  );
  driveway.position.set(39.25, -0.13, 11.0); // x: 25.25..53.25, z: -14.0..+36.0
  driveway.receiveShadow = true;
  exteriorGroup.add(driveway);

  // Back Covered Brick Patio (East/Back side, z = -24.5 to -14, covering the patio dining table!)
  const backPatio = new THREE.Mesh(
    new THREE.BoxGeometry(47.5, 0.2, 10.5),
    new THREE.MeshStandardMaterial({ map: createBrickTexture(12, 3.5), roughness: 0.88 })
  );
  backPatio.position.set(-0.25, -0.1, -19.25);
  backPatio.receiveShadow = true;
  exteriorGroup.add(backPatio);

  // Covered Back Patio Roof Overhang + White Beam (part of the roof, visible in Full Walls & Walk modes!)
  const backPatioRoof = new THREE.Mesh(
    new THREE.BoxGeometry(48.0, 0.5, 10.8),
    mats.roofGrey
  );
  backPatioRoof.position.set(-0.25, 8.35, -19.3);
  backPatioRoof.castShadow = true;
  backPatioRoof.receiveShadow = true;
  exteriorGroup.add(backPatioRoof);
  fullWallParts.push(backPatioRoof);

  const backPatioBeam = new THREE.Mesh(
    new THREE.BoxGeometry(47.6, 0.45, 0.4),
    mats.trimWhite
  );
  backPatioBeam.position.set(-0.25, 7.9, -24.1);
  exteriorGroup.add(backPatioBeam);
  fullWallParts.push(backPatioBeam);

  // White patio support posts along outer edge of covered patio (z = -24.1)
  [-12, 2, 16].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 8.0, 0.45), mats.trimWhite);
    post.position.set(px, 4.0, -24.1);
    post.castShadow = true;
    exteriorGroup.add(post);
    fullWallParts.push(post);
  });

  // Backyard Brick Pathway (connects straight from patio at z = -24.2 all the way to pushed-back Red Gate at z = -44 along x = -1.5!)
  const poolPath = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.14, 21.0),
    new THREE.MeshStandardMaterial({ map: createBrickTexture(1.6, 8), roughness: 0.88 })
  );
  poolPath.position.set(-1.5, -0.14, -34.7);
  poolPath.receiveShadow = true;
  exteriorGroup.add(poolPath);

  // Backyard Red Wood Fence pushed back to z = -44 for a much bigger backyard lawn!
  const fenceRedLeft = new THREE.Mesh(new THREE.BoxGeometry(22.4, 5.5, 0.35), mats.redFence);
  fenceRedLeft.position.set(-14.8, 2.55, -44); // x: -26..-3.6
  fenceRedLeft.castShadow = true;
  exteriorGroup.add(fenceRedLeft);

  // Red Gate Door lined up directly with the brick pathway at z = -44
  const gatePivot = new THREE.Group();
  gatePivot.position.set(0.6, 0, -44);
  gatePivot.rotation.y = 0.72;
  const fenceGate = new THREE.Mesh(new THREE.BoxGeometry(4.0, 5.5, 0.25), mats.redFence);
  fenceGate.position.set(-2.0, 2.55, 0);
  fenceGate.castShadow = true;
  gatePivot.add(fenceGate);
  exteriorGroup.add(gatePivot);

  const fenceRedRight = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.5, 0.35), mats.redFence);
  fenceRedRight.position.set(2.7, 2.55, -44);
  fenceRedRight.castShadow = true;
  exteriorGroup.add(fenceRedRight);

  const fenceGreen = new THREE.Mesh(new THREE.BoxGeometry(6.8, 5.5, 0.35), mats.greenFence);
  fenceGreen.position.set(8.2, 2.55, -44);
  exteriorGroup.add(fenceGreen);

  // Fence turning 90° EAST (-Z) from x = 11.6, z = -44 back to z = -66, fencing off the separate mother-in-law back house (ADU) from the pool!
  const fenceBackHousePartition = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.5, 22.4), mats.greenFence);
  fenceBackHousePartition.position.set(11.6, 2.55, -55.0);
  fenceBackHousePartition.castShadow = true;
  exteriorGroup.add(fenceBackHousePartition);

  // Separate Mother-in-Law Back House (ADU) inside the fenced-off NE corner (visible in Google Earth & walkthrough video!)
  const aduGroup = new THREE.Group();
  aduGroup.position.set(-10.5, 0, -56.5);
  const aduBody = new THREE.Mesh(new THREE.BoxGeometry(22, 8.5, 15), mats.extStucco);
  aduBody.position.y = 4.25;
  aduBody.castShadow = true;
  aduBody.receiveShadow = true;
  aduGroup.add(aduBody);
  const aduRoof = new THREE.Mesh(new THREE.ConeGeometry(16.2, 4.2, 4), mats.roofGrey);
  aduRoof.rotation.y = Math.PI / 4;
  aduRoof.scale.set(1.05, 1, 0.72);
  aduRoof.position.y = 10.6;
  aduRoof.castShadow = true;
  aduGroup.add(aduRoof);
  exteriorGroup.add(aduGroup);

  // Fence separating the massive South Driveway from the Backyard: starts at top wall of Bedroom 3 (x = +25, z = -14.0)!
  const fenceDrivewayBack = new THREE.Mesh(new THREE.BoxGeometry(28.5, 5.5, 0.35), mats.redFence);
  fenceDrivewayBack.position.set(39.25, 2.55, -14.0);
  fenceDrivewayBack.castShadow = true;
  exteriorGroup.add(fenceDrivewayBack);

  // South outer backyard fence enclosing the wider pool yard (x = +53.5, z = -66..-14)
  const fenceSouthBackyard = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.5, 52.2), mats.greenFence);
  fenceSouthBackyard.position.set(53.5, 2.55, -40.0);
  exteriorGroup.add(fenceSouthBackyard);

  // Perimeter fence well BEHIND the pool (z = -66, connecting from ADU partition x = 11.6 to south fence x = 53.5)
  const fenceBackPool = new THREE.Mesh(new THREE.BoxGeometry(42.2, 5.5, 0.35), mats.greenFence);
  fenceBackPool.position.set(32.55, 2.55, -66);
  exteriorGroup.add(fenceBackPool);

  const fenceWest = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.5, 32), mats.greenFence);
  fenceWest.position.set(-26, 2.55, -28.2);
  exteriorGroup.add(fenceWest);

  // Storage Shed in NW corner of larger backyard (just in front of pushed-back red fence)
  const shed = new THREE.Mesh(new THREE.BoxGeometry(7, 7.2, 6), mats.shedWall);
  shed.position.set(-21.5, 3.4, -40.5);
  shed.castShadow = true;
  exteriorGroup.add(shed);
  const shedRoof = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.4, 6.6), mats.roofGrey);
  shedRoof.position.set(-21.5, 7.1, -40.5);
  shedRoof.rotation.x = 0.08;
  exteriorGroup.add(shedRoof);

  // Shared Kidney-Bean Swimming Pool: moved West (+10 -> -43.5) & South (+10 -> +34.0), rotated 90°, enlarged 1.22x to match Google Earth!
  const poolGroup = buildKidneyPool(mats);
  poolGroup.position.set(34.0, 0, -43.5);
  poolGroup.rotation.y = Math.PI / 2;
  poolGroup.scale.set(1.22, 1, 1.22);
  exteriorGroup.add(poolGroup);

  // ================= 2. ROOM FLOORS =================
  const floorMats = {
    oak: new THREE.MeshStandardMaterial({ map: createOakLvpTexture(6, 5), roughness: 0.62 }),
    hallTile: new THREE.MeshStandardMaterial({ map: createHallWoodTileTexture(2, 6), roughness: 0.55 }),
    diamondTile: new THREE.MeshStandardMaterial({ map: createDiamondKitchenTileTexture(4, 4), roughness: 0.48 }),
    bathTile: new THREE.MeshStandardMaterial({ map: createBathTileTexture(3, 3, '#cfc3b0'), roughness: 0.52 }),
  };

  ROOMS.forEach((r) => {
    const mat = floorMats[r.floor].clone();
    if (mat.map) {
      mat.map = mat.map.clone();
      mat.map.needsUpdate = true;
      const scale = r.floor === 'hallTile' ? 3.2 : r.floor === 'diamondTile' ? 3.0 : 4.2;
      mat.map.repeat.set(Math.max(1, r.w / scale), Math.max(1, r.d / scale));
    }
    const geo = new THREE.PlaneGeometry(r.w, r.d);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(r.x + r.w / 2, 0.01, r.z + r.d / 2);
    mesh.receiveShadow = true;
    mesh.userData = { isFloor: true, roomId: r.id };
    houseGroup.add(mesh);
  });

  // Bay window floor trapezoid (Living Room South bump-out)
  const bayShape = new THREE.Shape();
  bayShape.moveTo(-19, -14);
  bayShape.lineTo(-10, -14);
  bayShape.lineTo(-11.5, -16.2);
  bayShape.lineTo(-17.5, -16.2);
  bayShape.closePath();
  const bayFloorGeo = new THREE.ShapeGeometry(bayShape);
  const bayFloor = new THREE.Mesh(bayFloorGeo, floorMats.oak);
  bayFloor.rotation.x = -Math.PI / 2;
  bayFloor.position.y = 0.012;
  bayFloor.receiveShadow = true;
  bayFloor.userData = { isFloor: true, roomId: 'living' };
  houseGroup.add(bayFloor);

  // Entry closet interior floor strip
  const closetFloor = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 8.2), floorMats.hallTile);
  closetFloor.rotation.x = -Math.PI / 2;
  closetFloor.position.set(-5, 0.011, 0);
  houseGroup.add(closetFloor);

  // Pantry interior floor strip (x = 0..2.5, z = -7.2..-4)
  const pantryFloor = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.4), floorMats.diamondTile);
  pantryFloor.rotation.x = -Math.PI / 2;
  pantryFloor.position.set(1.25, 0.011, -5.6);
  houseGroup.add(pantryFloor);

  // ================= 3. WALLS, WINDOWS, DOORS, BASEBOARDS =================
  const wallsGroup = new THREE.Group();
  wallsGroup.name = 'Walls';
  houseGroup.add(wallsGroup);

  const CUTAWAY_H = 3.6;

  function addWallBox(segGroup, localX, yBottom, yTop, width, thick, isExt, isBaseboard = false) {
    const h = yTop - yBottom;
    if (h <= 0.01 || width <= 0.01) return;

    // Split vertically at CUTAWAY_H so Cutaway mode lowers tall walls cleanly while keeping windows/doors legible
    if (!isBaseboard && yBottom < CUTAWAY_H && yTop > CUTAWAY_H) {
      addWallBox(segGroup, localX, yBottom, CUTAWAY_H, width, thick, isExt, false);
      addWallBox(segGroup, localX, CUTAWAY_H, yTop, width, thick, isExt, false);
      return;
    }

    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, h, thick),
      isBaseboard ? mats.trimWhite : isExt ? mats.wallBeige : mats.wallBeige
    );
    mesh.position.set(localX, yBottom + h / 2, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    segGroup.add(mesh);

    if (yBottom >= CUTAWAY_H - 0.02) {
      fullWallParts.push(mesh);
    } else if (!isBaseboard) {
      cutawayWallParts.push(mesh);
    }
  }

  WALLS.forEach((w) => {
    const dx = w.x2 - w.x1;
    const dz = w.z2 - w.z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dz, dx);
    const thick = w.ext ? WALL_THICK_EXT : WALL_THICK_INT;

    const segGroup = new THREE.Group();
    segGroup.position.set(w.x1, 0, w.z1);
    segGroup.rotation.y = -angle;
    wallsGroup.add(segGroup);

    // Register collision boxes for solid wall intervals (excluding doors/cased openings)
    const openings = [...(w.openings || [])].sort((a, b) => a.s1 - b.s1);

    let cursor = 0;
    const solidRuns = [];
    openings.forEach((op) => {
      if (op.s1 > cursor + 0.05) {
        solidRuns.push({ s1: cursor, s2: op.s1 });
      }
      // Wall below window
      if (op.bottom > 0.05) {
        addWallBox(segGroup, (op.s1 + op.s2) / 2, 0, op.bottom, op.s2 - op.s1, thick, w.ext);
        // Baseboard under window
        addWallBox(segGroup, (op.s1 + op.s2) / 2, 0, 0.35, op.s2 - op.s1, thick + 0.06, false, true);
        solidRuns.push({ s1: op.s1, s2: op.s2 }); // wall under window still blocks furniture
      }
      // Header above door/window
      if (op.top < WALL_HEIGHT - 0.05) {
        addWallBox(segGroup, (op.s1 + op.s2) / 2, op.top, WALL_HEIGHT, op.s2 - op.s1, thick, w.ext);
      }

      // Opening architectural details (trim, glass, blinds, doors, curtains)
      const opW = op.s2 - op.s1;
      const opH = op.top - op.bottom;
      const opMid = (op.s1 + op.s2) / 2;

      if (op.type === 'window') {
        // Window frame + glass + white blinds
        const sill = new THREE.Mesh(new THREE.BoxGeometry(opW + 0.25, 0.14, thick + 0.18), mats.trimWhite);
        sill.position.set(opMid, op.bottom + 0.07, 0);
        segGroup.add(sill);
        fullWallParts.push(sill);

        const glass = new THREE.Mesh(new THREE.BoxGeometry(opW - 0.16, opH - 0.16, 0.08), mats.glass);
        glass.position.set(opMid, op.bottom + opH / 2, 0);
        segGroup.add(glass);
        fullWallParts.push(glass);

        // Mullion bar
        const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.1, opH, 0.14), mats.trimWhite);
        mullion.position.set(opMid, op.bottom + opH / 2, 0);
        segGroup.add(mullion);
        fullWallParts.push(mullion);

        // Horizontal Venetian blinds slats (iconic from walkthrough!)
        const slatCount = Math.max(4, Math.floor(opH * 3));
        for (let i = 0; i < slatCount; i++) {
          const sy = op.bottom + 0.2 + (i / slatCount) * (opH - 0.35);
          const slat = new THREE.Mesh(new THREE.BoxGeometry(opW - 0.22, 0.04, 0.12), mats.trimWhite);
          slat.position.set(opMid, sy, 0.06);
          segGroup.add(slat);
          if (sy >= CUTAWAY_H) fullWallParts.push(slat);
        }
      } else if (op.type === 'frenchDoor') {
        // Dark olive double glass doors + white sheer curtains!
        const frameTop = new THREE.Mesh(new THREE.BoxGeometry(opW + 0.2, 0.18, thick + 0.14), mats.trimWhite);
        frameTop.position.set(opMid, op.top, 0);
        segGroup.add(frameTop);
        fullWallParts.push(frameTop);

        [-opW / 4, opW / 4].forEach((offsetX) => {
          const leafW = opW / 2 - 0.06;
          // Stile/rail frame
          const bottomRail = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.9, 0.16), mats.oliveDoor);
          bottomRail.position.set(opMid + offsetX, 0.45, 0);
          segGroup.add(bottomRail);
          const topRail = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.4, 0.16), mats.oliveDoor);
          topRail.position.set(opMid + offsetX, op.top - 0.2, 0);
          segGroup.add(topRail);
          fullWallParts.push(topRail);
          const pane = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.4, opH - 1.3, 0.06), mats.glass);
          pane.position.set(opMid + offsetX, 0.9 + (opH - 1.3) / 2, 0);
          segGroup.add(pane);
          fullWallParts.push(pane);
        });
        // Brass door handle
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), mats.brass);
        knob.position.set(opMid + 0.25, 3.1, 0.18);
        segGroup.add(knob);
        // White sheer curtains on both sides
        [-opW / 2 - 0.15, opW / 2 + 0.15].forEach((cx) => {
          const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, op.top, 10), mats.curtain);
          curtain.position.set(opMid + cx, op.top / 2, 0.38);
          segGroup.add(curtain);
          fullWallParts.push(curtain);
        });
      } else if (op.type === 'frontDoor') {
        // Olive-green front door ajar inward
        const pivot = new THREE.Group();
        pivot.position.set(op.s1, 0, 0);
        pivot.rotation.y = 0.55; // slightly open inward like the video!
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(opW - 0.06, opH, 0.16), mats.oliveDoor);
        leaf.position.set(opW / 2, opH / 2, 0);
        pivot.add(leaf);
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), mats.brass);
        knob.position.set(opW - 0.35, 3.1, 0.15);
        pivot.add(knob);
        segGroup.add(pivot);
        fullWallParts.push(pivot);
      } else if (op.type === 'glassDoor') {
        // Bedroom 3 / Office backyard glass exterior door
        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(opW, 0.8, 0.16), mats.trimWhite);
        doorFrame.position.set(opMid, 0.4, 0);
        segGroup.add(doorFrame);
        const pane = new THREE.Mesh(new THREE.BoxGeometry(opW - 0.5, opH - 1.1, 0.07), mats.glass);
        pane.position.set(opMid, 0.8 + (opH - 1.1) / 2, 0);
        segGroup.add(pane);
        fullWallParts.push(pane);
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), mats.brass);
        knob.position.set(opMid + opW / 2 - 0.3, 3.1, 0.16);
        segGroup.add(knob);
      } else if (op.type === 'pantryDoor') {
        // Frosted-glass pantry door at east end of galley kitchen
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(opW - 0.08, opH, 0.14), mats.trimWhite);
        leaf.position.set(opMid, opH / 2, 0);
        segGroup.add(leaf);
        fullWallParts.push(leaf);
        const frost = new THREE.Mesh(new THREE.BoxGeometry(opW - 0.65, opH - 1.2, 0.17), mats.frostedGlass);
        frost.position.set(opMid, opH / 2 + 0.1, 0);
        segGroup.add(frost);
        fullWallParts.push(frost);
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), mats.brass);
        knob.position.set(op.s1 + 0.25, 3.1, 0.14);
        segGroup.add(knob);
      } else if (op.type === 'closetOpening') {
        // Entry hall white sliding-door closet (2 overlapping sliding white panels + recessed shelves behind!)
        const panel1 = new THREE.Mesh(new THREE.BoxGeometry(opW / 2 + 0.15, opH, 0.1), mats.wallWhite);
        panel1.position.set(op.s1 + opW * 0.26, opH / 2, 0.07);
        segGroup.add(panel1);
        fullWallParts.push(panel1);
        const panel2 = new THREE.Mesh(new THREE.BoxGeometry(opW / 2 + 0.15, opH, 0.1), mats.wallWhite);
        panel2.position.set(op.s1 + opW * 0.74, opH / 2, -0.05);
        segGroup.add(panel2);
        fullWallParts.push(panel2);
        // Dark vertical handle on sliding door
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.12), mats.blackAppliance);
        handle.position.set(op.s1 + 0.35, 3.6, 0.16);
        segGroup.add(handle);
      } else if (op.type === 'door') {
        // Interior white door jambs + door opened inward slightly
        const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.12, opH, thick + 0.12), mats.trimWhite);
        jambL.position.set(op.s1, opH / 2, 0);
        segGroup.add(jambL);
        const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.12, opH, thick + 0.12), mats.trimWhite);
        jambR.position.set(op.s2, opH / 2, 0);
        segGroup.add(jambR);
        fullWallParts.push(jambL, jambR);
      }

      cursor = op.s2;
    });

    if (len > cursor + 0.05) {
      solidRuns.push({ s1: cursor, s2: len });
    }

    // Build solid wall segments + white baseboards + collision AABBs
    solidRuns.forEach((run) => {
      const rw = run.s2 - run.s1;
      const rMid = (run.s1 + run.s2) / 2;
      // Only add full wall height if not already built as window sill
      const isUnderWindow = openings.some((op) => Math.abs(op.s1 - run.s1) < 0.02 && Math.abs(op.s2 - run.s2) < 0.02);
      if (!isUnderWindow) {
        addWallBox(segGroup, rMid, 0, WALL_HEIGHT, rw, thick, w.ext);
        addWallBox(segGroup, rMid, 0, 0.35, rw, thick + 0.06, false, true);
      }

      // Compute world AABB for axis-aligned wall collision
      const p1x = w.x1 + (dx / len) * run.s1;
      const p1z = w.z1 + (dz / len) * run.s1;
      const p2x = w.x1 + (dx / len) * run.s2;
      const p2z = w.z1 + (dz / len) * run.s2;
      const pad = thick / 2;
      wallColliders.push({
        minX: Math.min(p1x, p2x) - pad,
        maxX: Math.max(p1x, p2x) + pad,
        minZ: Math.min(p1z, p2z) - pad,
        maxZ: Math.max(p1z, p2z) + pad,
      });
    });
  });

  // ================= 4. BUILT-IN ARCHITECTURAL FIXTURES =================
  const fixturesGroup = new THREE.Group();
  fixturesGroup.name = 'BuiltInFixtures';
  houseGroup.add(fixturesGroup);

  function addBox(x, y, z, w, h, d, mat, registerCollider = false, upperOnly = false) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    fixturesGroup.add(m);
    if (upperOnly) fullWallParts.push(m);
    if (registerCollider) {
      wallColliders.push({
        minX: x - w / 2,
        maxX: x + w / 2,
        minZ: z - d / 2,
        maxZ: z + d / 2,
      });
    }
    return m;
  }

  // --- A. GALLEY KITCHEN (expanded: x = -14..-2, z = -14..-4) ---
  // North counter run extended east toward laundry (x = -13.7 to -2.8)
  addBox(-8.25, 1.45, -12.7, 10.9, 2.9, 2.0, mats.oakCabinet, true);
  addBox(-8.25, 2.96, -12.68, 11.0, 0.14, 2.1, mats.quartz);
  addBox(-8.25, 3.35, -13.62, 10.9, 0.65, 0.1, mats.quartz); // backsplash
  // White double-basin kitchen sink under backyard window
  addBox(-8.75, 3.04, -12.65, 2.6, 0.08, 1.55, mats.whiteAppliance);
  addBox(-9.35, 3.07, -12.65, 1.05, 0.04, 1.2, mats.concrete);
  addBox(-8.15, 3.07, -12.65, 1.05, 0.04, 1.2, mats.concrete);
  // Chrome gooseneck faucet
  addBox(-8.75, 3.55, -13.3, 0.12, 0.9, 0.12, mats.chrome);
  addBox(-8.75, 3.95, -13.05, 0.12, 0.12, 0.55, mats.chrome);
  // Black dishwasher (east of sink)
  addBox(-5.75, 1.45, -11.67, 2.0, 2.75, 0.12, mats.blackAppliance);
  addBox(-5.75, 2.65, -11.6, 1.8, 0.22, 0.1, mats.chrome);
  // North upper cabinets (flanking sink window)
  addBox(-12.1, 5.9, -13.1, 3.1, 2.5, 1.1, mats.oakCabinet, false, true);
  addBox(-4.9, 5.9, -13.1, 4.1, 2.5, 1.1, mats.oakCabinet, false, true);

  // South counter run (x = -13.7 to -4.3, keeping Entry Hallway clear!)
  addBox(-11.9, 1.45, -5.3, 3.6, 2.9, 2.0, mats.oakCabinet, true);
  addBox(-5.9, 1.45, -5.3, 3.2, 2.9, 2.0, mats.oakCabinet, true);
  addBox(-11.9, 2.96, -5.32, 3.7, 0.14, 2.1, mats.quartz);
  addBox(-5.9, 2.96, -5.32, 3.3, 0.14, 2.1, mats.quartz);
  // White 4-burner gas range/oven (x = -10.1..-7.5)
  addBox(-8.8, 1.5, -5.35, 2.6, 3.0, 2.15, mats.whiteAppliance, true);
  addBox(-8.8, 3.3, -4.35, 2.6, 0.7, 0.25, mats.whiteAppliance); // back control panel
  addBox(-8.8, 1.3, -6.44, 2.2, 1.5, 0.08, mats.blackAppliance); // oven window
  // 4 black stove grates
  [[-9.45, -5.85], [-8.15, -5.85], [-9.45, -4.95], [-8.15, -4.95]].forEach(([bx, bz]) => {
    addBox(bx, 3.05, bz, 0.78, 0.1, 0.72, mats.blackAppliance);
  });
  // Over-the-range stainless/black microwave + South upper cabinets
  addBox(-8.8, 5.45, -5.0, 2.6, 1.4, 1.35, mats.chrome, false, true);
  addBox(-9.0, 5.45, -5.69, 1.7, 1.0, 0.06, mats.blackAppliance, false, true);
  addBox(-11.9, 5.9, -4.85, 3.6, 2.5, 1.1, mats.oakCabinet, false, true);
  addBox(-5.9, 5.9, -4.85, 3.2, 2.5, 1.1, mats.oakCabinet, false, true);
  addBox(-8.8, 6.7, -4.85, 2.6, 1.0, 1.1, mats.oakCabinet, false, true);

  // Kitchen Recessed Skylight Shaft indicator
  const skylight = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.18, 2.4),
    new THREE.MeshBasicMaterial({ color: 0xe6f7ff, transparent: true, opacity: 0.7 })
  );
  skylight.position.set(-8.6, WALL_HEIGHT + 0.05, -9.0);
  fixturesGroup.add(skylight);
  fullWallParts.push(skylight);

  // Pantry interior shelves (x = 0.2..2.3, z = -7.0..-4.2)
  [1.4, 2.8, 4.2, 5.6].forEach((sy) => {
    addBox(1.5, sy, -5.6, 1.3, 0.1, 2.4, mats.wallWhite, false, sy > CUTAWAY_H);
  });

  // --- B. LAUNDRY HOOKUP WALL MARKERS (South wall of smaller laundry, z = -7.45) ---
  addBox(-1.1, 3.2, -7.45, 0.55, 0.7, 0.12, mats.whiteAppliance); // washer box
  addBox(0.9, 0.9, -7.45, 0.45, 0.45, 0.12, mats.blackAppliance); // dryer vent
  addBox(1.6, 1.6, -7.45, 0.4, 0.4, 0.12, mats.concrete); // 240V outlet

  // --- C. COMPACT UTILITY HALF-BATH (inside the bump-out: x = 3..7.5, z = -17.5..-13.7) ---
  // Cylindrical Water Heater tucked in NE/NW corner (x = 3.85, z = -16.55)
  const waterHeater = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 5.0, 20), mats.whiteAppliance);
  waterHeater.position.set(3.85, 2.5, -16.55);
  waterHeater.castShadow = true;
  fixturesGroup.add(waterHeater);
  wallColliders.push({ minX: 3.15, maxX: 4.55, minZ: -17.25, maxZ: -15.85 });
  const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.16, 20), mats.chrome);
  strap.position.set(3.85, 3.3, -16.55);
  fixturesGroup.add(strap);
  // Half-bath toilet tightly beside water heater under high back window
  buildToilet(fixturesGroup, 5.55, -16.3, 0, mats, wallColliders);
  // Small wall-mount white sink + round mirror on South wall
  addBox(6.85, 2.75, -15.6, 0.85, 0.42, 1.25, mats.whiteAppliance, true);
  const roundMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.08, 24), mats.chrome);
  roundMirror.rotation.z = Math.PI / 2;
  roundMirror.position.set(7.25, 4.6, -15.6);
  fixturesGroup.add(roundMirror);
  fullWallParts.push(roundMirror);

  // --- D. SPACIOUS HALL BATH 1 (rectangular: x = 2.5..8.5, z = -13.7..-4) ---
  buildToilet(fixturesGroup, 3.55, -7.8, Math.PI / 2, mats, wallColliders);
  addBox(6.35, 0.15, -11.6, 3.8, 0.3, 3.6, mats.whiteAppliance, true);
  addBox(6.35, 3.5, -9.8, 3.8, 6.6, 0.08, mats.glass, false, true);
  addBox(4.45, 3.5, -11.6, 0.08, 6.6, 3.6, mats.glass, false, true);
  addBox(7.45, 1.45, -6.2, 1.75, 2.9, 3.0, mats.oakCabinet, true);
  addBox(7.4, 2.96, -6.2, 1.85, 0.14, 3.1, mats.whiteAppliance);

  // --- E. RECTANGULAR FULL BATH 2 (matching Hall Bath 1 size: x = 8.5..14.5, z = -14..-4) ---
  addBox(9.85, 0.85, -7.2, 2.2, 1.7, 4.8, mats.whiteAppliance, true);
  addBox(9.85, 1.72, -7.2, 1.7, 0.06, 4.1, mats.concrete);
  addBox(8.75, 4.2, -7.2, 0.1, 5.2, 4.8, mats.brownBathTile, false, true);
  // Separate white stall shower cleanly inside rectangular Bath 2 (x = 8.8..11.3, z = -13.7..-10.2)
  addBox(10.05, 0.18, -11.95, 2.5, 0.35, 3.3, mats.whiteAppliance, true);
  addBox(11.3, 3.4, -11.95, 0.18, 6.8, 3.3, mats.wallWhite, true, true);
  buildToilet(fixturesGroup, 12.8, -12.7, 0, mats, wallColliders);
  addBox(13.55, 1.45, -8.4, 1.65, 2.9, 3.0, mats.oakCabinet, true);
  addBox(13.5, 2.98, -8.4, 1.78, 0.16, 3.1, mats.whiteAppliance);
  addBox(14.25, 3.35, -8.4, 0.1, 0.65, 3.1, mats.greenTile);

  // --- F. BEDROOM 2 BUILT-IN OPEN CLOSET (West wall of Bed 2, x = 10.7..12.8, z = 4.2..12.8) ---
  // Central 4-drawer white tower + dual hanging rods (iconic from 1:52 in video!)
  addBox(11.65, 2.4, 8.5, 1.9, 4.8, 2.2, mats.wallWhite, true);
  // Drawer fronts
  [0.6, 1.5, 2.4, 3.3].forEach((dy) => {
    addBox(12.62, dy, 8.5, 0.06, 0.72, 1.95, mats.trimWhite);
    addBox(12.67, dy, 8.5, 0.06, 0.08, 0.45, mats.chrome);
  });
  // Hanging rods on North and South sides of drawer tower
  const rod1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 10), mats.chrome);
  rod1.rotation.x = Math.PI / 2;
  rod1.position.set(11.65, 5.2, 5.8);
  fixturesGroup.add(rod1);
  fullWallParts.push(rod1);
  const rod2 = rod1.clone();
  rod2.position.set(11.65, 5.2, 11.2);
  fixturesGroup.add(rod2);
  fullWallParts.push(rod2);
  // Side framing walls for the closet niche
  addBox(11.65, 4.1, 4.2, 2.0, 8.2, 0.3, mats.wallBeige, true, true);
  addBox(11.65, 4.1, 12.8, 2.0, 8.2, 0.3, mats.wallBeige, true, true);

  // --- G. BEDROOM 3 BUILT-IN WHITE BOOKCASE + CLOSET ALCOVE (North wall of Bed 3, x = 14.8..16.6, z = -13.5..-5.2) ---
  addBox(15.65, 4.1, -9.2, 1.8, 8.2, 0.25, mats.wallWhite, true, true);
  addBox(15.65, 4.1, -5.2, 1.8, 8.2, 0.25, mats.wallWhite, true, true);
  addBox(15.65, 4.1, -13.4, 1.8, 8.2, 0.25, mats.wallWhite, true, true);
  [1.2, 2.7, 4.2, 5.7].forEach((sy) => {
    addBox(15.65, sy, -11.3, 1.7, 0.14, 3.9, mats.wallWhite, false, sy > CUTAWAY_H);
  });
  addBox(15.65, 0.25, -7.2, 1.7, 0.5, 3.8, mats.wallWhite, true);

  // --- H. LIVING ROOM SW CABLE / COAX OUTLET MARKER (great reference for TV placement!) ---
  const coax = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.35), mats.blackAppliance);
  coax.position.set(-23.68, 1.4, 12.2);
  fixturesGroup.add(coax);

  // ================= 5. FLOOR GRID OVERLAY =================
  const gridHelper = new THREE.GridHelper(60, 60, 0x3b82f6, 0x94a3b8);
  gridHelper.position.set(0, 0.025, 0);
  gridHelper.material.opacity = 0.22;
  gridHelper.material.transparent = true;
  scene.add(gridHelper);

  // ================= 6. WALL MODE CONTROLLER =================
  function setWallMode(mode) {
    // 'cutaway' (default): walls lowered to 3.6 ft so every room & furniture piece is effortlessly visible!
    // 'full': full 8.2 ft walls + upper cabinets + blinds + skylight
    // 'blueprint': super low 0.9 ft wall outlines for clean 2D planning
    fullWallParts.forEach((m) => {
      m.visible = mode === 'full';
    });
    cutawayWallParts.forEach((m) => {
      if (mode === 'blueprint') {
        m.scale.y = 0.25;
        m.position.y = (m.geometry.parameters.height * 0.25) / 2;
      } else {
        m.scale.y = 1;
        m.position.y = m.geometry.parameters.height / 2;
      }
    });
    exteriorGroup.visible = mode !== 'blueprint';
  }

  // Scale house footprint & colliders uniformly by HOUSE_SCALE (1.12x to match Google Earth 19.19m x 12.95m!)
  houseGroup.scale.set(HOUSE_SCALE, 1, HOUSE_SCALE);
  wallColliders.forEach((wc) => {
    wc.minX *= HOUSE_SCALE;
    wc.maxX *= HOUSE_SCALE;
    wc.minZ *= HOUSE_SCALE;
    wc.maxZ *= HOUSE_SCALE;
  });

  // Default to cutaway so interior is immediately clear and inviting
  setWallMode('cutaway');

  return {
    houseGroup,
    exteriorGroup,
    gridHelper,
    wallColliders,
    setWallMode,
    grassMesh: grass,
    poolWaterMesh: poolGroup.userData.waterMesh || null,
  };
}

function buildKidneyPool(mats) {
  const g = new THREE.Group();

  // Smooth organic kidney-bean contour (scaled for ~16' × 10' pool + wider curved concrete deck)
  function makeKidneyShape(scaleX, scaleY) {
    const s = new THREE.Shape();
    s.moveTo(-6.2 * scaleX, -1.2 * scaleY);
    s.bezierCurveTo(-7.8 * scaleX, 2.8 * scaleY, -3.5 * scaleX, 5.4 * scaleY, 0.2 * scaleX, 3.6 * scaleY);
    s.bezierCurveTo(2.4 * scaleX, 2.5 * scaleY, 4.8 * scaleX, 4.8 * scaleY, 7.2 * scaleX, 2.4 * scaleY);
    s.bezierCurveTo(9.0 * scaleX, 0.5 * scaleY, 8.2 * scaleX, -3.8 * scaleY, 4.2 * scaleX, -4.6 * scaleY);
    s.bezierCurveTo(1.2 * scaleX, -5.2 * scaleY, -1.0 * scaleX, -2.5 * scaleY, -3.4 * scaleX, -3.6 * scaleY);
    s.bezierCurveTo(-5.2 * scaleX, -4.4 * scaleY, -5.5 * scaleX, -2.8 * scaleY, -6.2 * scaleX, -1.2 * scaleY);
    return s;
  }

  // Outer terracotta-red concrete patio surround around the kidney pool (matching Zillow pool photos!)
  const terracottaDeckMat = new THREE.MeshStandardMaterial({ color: 0xb06b5c, roughness: 0.86 });
  const brickCopingMat = new THREE.MeshStandardMaterial({ color: 0x8f5042, roughness: 0.82 });
  const deckGeo = new THREE.ExtrudeGeometry(makeKidneyShape(1.36, 1.42), {
    depth: 0.14,
    bevelEnabled: false,
    curveSegments: 32,
  });
  const deck = new THREE.Mesh(deckGeo, terracottaDeckMat);
  deck.rotation.x = Math.PI / 2;
  deck.position.y = -0.05;
  deck.receiveShadow = true;
  g.add(deck);

  // Brick coping lip around water edge
  const copingGeo = new THREE.ExtrudeGeometry(makeKidneyShape(1.07, 1.08), {
    depth: 0.16,
    bevelEnabled: false,
    curveSegments: 32,
  });
  const coping = new THREE.Mesh(copingGeo, brickCopingMat);
  coping.rotation.x = Math.PI / 2;
  coping.position.y = -0.02;
  g.add(coping);

  // Sparkling turquoise kidney-bean water surface
  const waterGeo = new THREE.ExtrudeGeometry(makeKidneyShape(0.96, 0.96), {
    depth: 0.12,
    bevelEnabled: false,
    curveSegments: 32,
  });
  const water = new THREE.Mesh(waterGeo, mats.water);
  water.rotation.x = Math.PI / 2;
  water.position.y = -0.01;
  g.add(water);
  g.userData.waterMesh = water;

  // Submerged shallow-end entry steps (matching Zillow photo #6!)
  const stepMat = new THREE.MeshStandardMaterial({ color: 0x7fd4ec, roughness: 0.35 });
  [0, 1, 2].forEach((i) => {
    const step = new THREE.Mesh(new THREE.CylinderGeometry(1.8 - i * 0.4, 1.8 - i * 0.4, 0.05, 16, 1, false, -0.8, Math.PI * 0.85), stepMat);
    step.position.set(-4.8 + i * 0.35, 0.01 + i * 0.005, -0.4);
    g.add(step);
  });

  // Subtle chrome pool ladder rails on the shallow west curve
  [-0.5, 0.5].forEach((lz) => {
    const rail = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.05, 8, 16, Math.PI), mats.chrome);
    rail.position.set(-5.6, 0.1, lz);
    rail.rotation.y = Math.PI / 2;
    g.add(rail);
  });

  return g;
}

function buildToilet(parent, x, z, rotY, mats, colliders) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  // Tank
  const tank = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.6, 0.65), mats.whiteAppliance);
  tank.position.set(0, 2.0, -0.55);
  g.add(tank);
  // Base & bowl
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.25, 14), mats.whiteAppliance);
  base.position.set(0, 0.62, 0.05);
  g.add(base);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.5, 0.35, 16), mats.whiteAppliance);
  bowl.scale.set(1, 1, 1.22);
  bowl.position.set(0, 1.32, 0.22);
  g.add(bowl);
  parent.add(g);
  colliders.push({ minX: x - 0.85, maxX: x + 0.85, minZ: z - 0.95, maxZ: z + 0.95 });
}
