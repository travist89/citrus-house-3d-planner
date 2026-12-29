import * as THREE from 'three';
import {
  HOUSE_SCALE,
  ROOMS,
  WALLS,
  WALL_HEIGHT,
  WALL_THICK_EXT,
  WALL_THICK_INT,
  FRONT_PORCH_PILLAR_XS,
  FRONT_PORCH_PILLAR_Z,
  BACK_PATIO_POST_XS,
  BACK_PATIO_BEAM_Z,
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
  const grassGeo = new THREE.PlaneGeometry(240, 260);
  const grassMat = new THREE.MeshStandardMaterial({ map: createGrassTexture(36, 40), roughness: 0.96 });
  const grass = new THREE.Mesh(grassGeo, grassMat);
  grass.rotation.x = -Math.PI / 2;
  grass.position.set(10, -0.22, -24);
  grass.receiveShadow = true;
  exteriorGroup.add(grass);

  // Foundation slab under house + Laundry/Half-Bath backyard bump-out (x = -2.4..+8.6, z = -17.6..-14.0)
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(58.4, 0.22, 28.6),
    mats.concrete
  );
  slab.position.set(-0.5, -0.11, 0);
  slab.receiveShadow = true;
  exteriorGroup.add(slab);

  const bumpSlab = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 0.22, 4.0),
    mats.concrete
  );
  bumpSlab.position.set(3.1, -0.11, -15.8);
  bumpSlab.receiveShadow = true;
  exteriorGroup.add(bumpSlab);

  // Front Brick Porch (West/Street side, z = +14.0 to +19.2, x = -29.5 to +28.5)
  const frontPorch = new THREE.Mesh(
    new THREE.BoxGeometry(58.0, 0.22, 5.2),
    new THREE.MeshStandardMaterial({ map: createBrickTexture(14, 2), roughness: 0.88 })
  );
  frontPorch.position.set(-0.5, -0.11, 16.6);
  frontPorch.receiveShadow = true;
  exteriorGroup.add(frontPorch);

  // 5 Red-Brown Square Brick Porch Pillars along front edge (shared constants keep holiday decor aligned)
  FRONT_PORCH_PILLAR_XS.forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 8.2, 1.4), mats.brickPillar);
    pillar.position.set(px, 4.1, FRONT_PORCH_PILLAR_Z);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    exteriorGroup.add(pillar);
    fullWallParts.push(pillar);
  });

  // Covered Front Porch Roof Overhang (continuous main gable envelope: x = -30.35..+29.35, z = 13.75..19.35)
  const frontPorchRoof = new THREE.Mesh(
    new THREE.BoxGeometry(59.7, 0.52, 5.6),
    mats.roofGrey
  );
  frontPorchRoof.position.set(-0.5, 8.45, 16.55);
  frontPorchRoof.castShadow = true;
  frontPorchRoof.receiveShadow = true;
  exteriorGroup.add(frontPorchRoof);
  fullWallParts.push(frontPorchRoof);

  const frontPorchBeam = new THREE.Mesh(
    new THREE.BoxGeometry(59.2, 0.5, 0.45),
    mats.trimWhite
  );
  frontPorchBeam.position.set(-0.5, 7.95, FRONT_PORCH_PILLAR_Z);
  exteriorGroup.add(frontPorchBeam);
  fullWallParts.push(frontPorchBeam);

  // Front Brick Walkway leading straight from Front Door (x = -2.1) to street (z = 19.1..38.1)
  const frontWalk = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.14, 19.0),
    new THREE.MeshStandardMaterial({ map: createBrickTexture(2, 7), roughness: 0.88 })
  );
  frontWalk.position.set(-2.1, -0.15, 28.6);
  frontWalk.receiveShadow = true;
  exteriorGroup.add(frontWalk);

  // Iconic big front-yard shade tree centered on raised root dirt mound (12.5, 26.5)
  const moundMat = new THREE.MeshStandardMaterial({ color: 0x5a4636, roughness: 0.96 });
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x4b382a, roughness: 0.92 });
  const treeMound = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 5.6, 1.3, 24), moundMat);
  treeMound.position.set(12.5, 0.4, 26.5);
  treeMound.receiveShadow = true;
  exteriorGroup.add(treeMound);

  // Centered tree trunk + flared surface roots radiating into the mound
  const treeTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.25, 11.2, 14), barkMat);
  treeTrunk.position.set(12.5, 6.2, 26.5);
  treeTrunk.castShadow = true;
  treeTrunk.receiveShadow = true;
  exteriorGroup.add(treeTrunk);
  for (let r = 0; r < 6; r++) {
    const a = (r / 6) * Math.PI * 2 + 0.3;
    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 3.6, 8), barkMat);
    root.position.set(12.5 + Math.cos(a) * 1.9, 0.95, 26.5 + Math.sin(a) * 1.9);
    root.rotation.z = Math.cos(a) * 1.15;
    root.rotation.x = -Math.sin(a) * 1.15;
    root.castShadow = true;
    exteriorGroup.add(root);
  }

  // Double-Wide Concrete Driveway on the SOUTH side (+X): 25.8 ft wide × 53.5 ft long (x: 28.7..54.5, z: -14.0..+39.5)
  const driveway = new THREE.Mesh(
    new THREE.BoxGeometry(25.8, 0.16, 53.5),
    mats.concrete
  );
  driveway.position.set(41.6, -0.13, 12.75);
  driveway.receiveShadow = true;
  exteriorGroup.add(driveway);

  // Back Brick Patio incl. 2.8 ft uncovered apron beyond eave, stopping at Bed 3 edge (x = -29.4..16.4, z = -23.4..-14.0)
  // Slightly offset (-0.105) so bumpSlab top (y = 0.0) inside the laundry/half-bath bump-out never z-fights.
  const backPatio = new THREE.Mesh(
    new THREE.BoxGeometry(45.8, 0.2, 9.4),
    new THREE.MeshStandardMaterial({ map: createBrickTexture(12, 3), roughness: 0.88 })
  );
  backPatio.position.set(-6.5, -0.105, -18.7);
  backPatio.receiveShadow = true;
  exteriorGroup.add(backPatio);

  // Covered back brick strip/stoop along Bed 3 under the back roof eave (x = 16.4..28.4, z = -20.4..-14.0)
  const backPatioBed3Strip = new THREE.Mesh(
    new THREE.BoxGeometry(12.0, 0.2, 6.4),
    new THREE.MeshStandardMaterial({ map: createBrickTexture(3.2, 2), roughness: 0.88 })
  );
  backPatioBed3Strip.position.set(22.4, -0.105, -17.2);
  backPatioBed3Strip.receiveShadow = true;
  exteriorGroup.add(backPatioBed3Strip);

  // Covered Back Patio Roof Overhang (total roof envelope w/ front porch = 59.7' × 39.95')
  const backPatioRoof = new THREE.Mesh(
    new THREE.BoxGeometry(59.7, 0.5, 6.8),
    mats.roofGrey
  );
  backPatioRoof.position.set(-0.5, 8.35, -17.2);
  backPatioRoof.castShadow = true;
  backPatioRoof.receiveShadow = true;
  exteriorGroup.add(backPatioRoof);
  fullWallParts.push(backPatioRoof);

  const backPatioBeam = new THREE.Mesh(
    new THREE.BoxGeometry(59.2, 0.45, 0.4),
    mats.trimWhite
  );
  backPatioBeam.position.set(-0.5, 7.9, BACK_PATIO_BEAM_Z);
  exteriorGroup.add(backPatioBeam);
  fullWallParts.push(backPatioBeam);

  // 4 White patio support posts along outer edge of covered patio (z = -20.2)
  BACK_PATIO_POST_XS.forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 8.0, 0.45), mats.trimWhite);
    post.position.set(px, 4.0, BACK_PATIO_BEAM_Z);
    post.castShadow = true;
    exteriorGroup.add(post);
    fullWallParts.push(post);
  });

  // Backyard Brick Pathway (connects patio at z = -23.3 straight to Red Gate at z = -46.7 along x = 2.6)
  const poolPath = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.14, 23.4),
    new THREE.MeshStandardMaterial({ map: createBrickTexture(1.5, 9), roughness: 0.88 })
  );
  poolPath.position.set(2.6, -0.14, -35.0);
  poolPath.receiveShadow = true;
  exteriorGroup.add(poolPath);

  // Backyard Red Wood Fence at z = -46.5
  const fenceRedLeft = new THREE.Mesh(new THREE.BoxGeometry(30.1, 5.5, 0.35), mats.redFence);
  fenceRedLeft.position.set(-14.45, 2.55, -46.5); // x: -29.5..+0.6
  fenceRedLeft.castShadow = true;
  exteriorGroup.add(fenceRedLeft);

  // Red Gate Door lined up directly with the brick pathway at z = -46.5 (closed span x: 0.6..4.6)
  const gatePivot = new THREE.Group();
  gatePivot.position.set(4.6, 0, -46.5);
  gatePivot.rotation.y = 0.72;
  const fenceGate = new THREE.Mesh(new THREE.BoxGeometry(4.0, 5.5, 0.25), mats.redFence);
  fenceGate.position.set(-2.0, 2.55, 0);
  fenceGate.castShadow = true;
  gatePivot.add(fenceGate);
  exteriorGroup.add(gatePivot);

  const fenceRedRight = new THREE.Mesh(new THREE.BoxGeometry(3.9, 5.5, 0.35), mats.redFence);
  fenceRedRight.position.set(6.55, 2.55, -46.5); // x: 4.6..8.5
  fenceRedRight.castShadow = true;
  exteriorGroup.add(fenceRedRight);

  const fenceGreen = new THREE.Mesh(new THREE.BoxGeometry(4.0, 5.5, 0.35), mats.greenFence);
  fenceGreen.position.set(10.5, 2.55, -46.5); // x: 8.5..12.5
  exteriorGroup.add(fenceGreen);

  // Partition fence turning 90° EAST (-Z) at x = 12.5 from z = -46.5 to z = -89.5, separating ADU from pool
  const fenceBackHousePartition = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.5, 43.2), mats.greenFence);
  fenceBackHousePartition.position.set(12.5, 2.55, -68.0);
  fenceBackHousePartition.castShadow = true;
  exteriorGroup.add(fenceBackHousePartition);

  // Separate Mother-in-Law Back House (ADU) inside the fenced-off NE corner (27'×24' body / ~29'×26' roof, ~720 sq ft)
  const aduGroup = new THREE.Group();
  aduGroup.position.set(-5.5, 0, -69.5);
  const aduBody = new THREE.Mesh(new THREE.BoxGeometry(27.0, 8.5, 24.0), mats.extStucco);
  aduBody.position.y = 4.25;
  aduBody.castShadow = true;
  aduBody.receiveShadow = true;
  aduGroup.add(aduBody);
  const aduRoof = new THREE.Mesh(new THREE.ConeGeometry(20.5, 4.6, 4), mats.roofGrey);
  aduRoof.rotation.y = Math.PI / 4;
  aduRoof.scale.set(1.0, 1.0, 0.9);
  aduRoof.position.y = 10.8;
  aduRoof.castShadow = true;
  aduGroup.add(aduRoof);
  // Small concrete ADU side patio slab tucked between ADU east wall (world x=8.0) and partition fence (x=12.5)
  const aduPatio = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.14, 9.0), mats.concrete);
  aduPatio.position.set(15.5, -0.14, -1.5);
  aduPatio.receiveShadow = true;
  aduGroup.add(aduPatio);
  exteriorGroup.add(aduGroup);

  // Fence separating the South Driveway from the Backyard: starts at Bed 3 SE corner (x = 28.4, z = -14.0)
  const fenceDrivewayBack = new THREE.Mesh(new THREE.BoxGeometry(32.3, 5.5, 0.35), mats.redFence);
  fenceDrivewayBack.position.set(44.45, 2.55, -14.0); // x: 28.3..60.6
  fenceDrivewayBack.castShadow = true;
  exteriorGroup.add(fenceDrivewayBack);

  // South outer backyard fence enclosing the pool yard (x = 60.5, z = -89.6..-13.9)
  const fenceSouthBackyard = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.5, 75.7), mats.greenFence);
  fenceSouthBackyard.position.set(60.5, 2.55, -51.75);
  exteriorGroup.add(fenceSouthBackyard);

  // Rear perimeter fence BEHIND the pool (z = -89.5, connecting ADU partition x = 12.5 to south fence x = 60.5)
  const fenceBackPool = new THREE.Mesh(new THREE.BoxGeometry(48.2, 5.5, 0.35), mats.greenFence);
  fenceBackPool.position.set(36.5, 2.55, -89.5);
  exteriorGroup.add(fenceBackPool);

  // North side backyard fence (x = -29.5, z = -46.6..-13.9)
  const fenceWest = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.5, 32.7), mats.greenFence);
  fenceWest.position.set(-29.5, 2.55, -30.25);
  exteriorGroup.add(fenceWest);

  // Storage Shed in NW corner of backyard (just in front of red fence)
  const shed = new THREE.Mesh(new THREE.BoxGeometry(7.5, 7.2, 6.5), mats.shedWall);
  shed.position.set(-24.5, 3.4, -42.2);
  shed.castShadow = true;
  exteriorGroup.add(shed);
  const shedRoof = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.4, 7.1), mats.roofGrey);
  shedRoof.position.set(-24.5, 7.1, -42.2);
  shedRoof.rotation.x = 0.08;
  exteriorGroup.add(shedRoof);

  // Real-scale Kidney-Bean Swimming Pool drawn directly in 1:1 scene-aligned coordinates (center 42.5, -60.5)
  const poolGroup = buildKidneyPool(mats);
  poolGroup.position.set(42.5, 0, -60.5);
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

  // Bay window floor trapezoid (Living Room West front bump-out; rotation.x = -PI/2 maps Shape Y -> -Z)
  const bayShape = new THREE.Shape();
  bayShape.moveTo(-22.5, -14.0);
  bayShape.lineTo(-12.5, -14.0);
  bayShape.lineTo(-14.0, -16.2);
  bayShape.lineTo(-21.0, -16.2);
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
  closetFloor.position.set(-5.2, 0.011, 0);
  houseGroup.add(closetFloor);

  // Pantry interior floor strip (x = 0..2.8, z = -7.2..-4.0)
  const pantryFloor = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 3.4), floorMats.diamondTile);
  pantryFloor.rotation.x = -Math.PI / 2;
  pantryFloor.position.set(1.4, 0.011, -5.6);
  houseGroup.add(pantryFloor);

  // Laundry-entry tile floor strip between Entry Hall, Pantry, and Laundry (x = -2.4..0.0, z = -7.2..-4.0)
  const laundryEntryFloor = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.4), floorMats.diamondTile);
  laundryEntryFloor.rotation.x = -Math.PI / 2;
  laundryEntryFloor.position.set(-1.2, 0.011, -5.6);
  houseGroup.add(laundryEntryFloor);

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

  // --- A. GALLEY KITCHEN (x = -17.0..-2.4, z = -14.0..-4.0) ---
  // North counter run (x = -16.7 to -3.0)
  addBox(-9.85, 1.45, -12.7, 13.7, 2.9, 2.0, mats.oakCabinet, true);
  addBox(-9.85, 2.96, -12.68, 13.8, 0.14, 2.1, mats.quartz);
  addBox(-9.85, 3.35, -13.68, 13.7, 0.65, 0.1, mats.quartz); // backsplash
  // White double-basin kitchen sink centered under backyard window (x = -11.3)
  addBox(-11.3, 3.04, -12.65, 2.75, 0.08, 1.6, mats.whiteAppliance);
  addBox(-11.95, 3.07, -12.65, 1.1, 0.04, 1.25, mats.concrete);
  addBox(-10.65, 3.07, -12.65, 1.1, 0.04, 1.25, mats.concrete);
  // Chrome gooseneck faucet
  addBox(-11.3, 3.55, -13.3, 0.12, 0.9, 0.12, mats.chrome);
  addBox(-11.3, 3.95, -13.05, 0.12, 0.12, 0.55, mats.chrome);
  // Black 24" dishwasher (east of sink)
  addBox(-7.8, 1.45, -11.67, 2.0, 2.75, 0.12, mats.blackAppliance);
  addBox(-7.8, 2.65, -11.6, 1.8, 0.22, 0.1, mats.chrome);
  // North upper cabinets (flanking sink window x = -13.2..-9.4)
  addBox(-15.0, 5.9, -13.1, 3.2, 2.5, 1.1, mats.oakCabinet, false, true);
  addBox(-6.2, 5.9, -13.1, 6.2, 2.5, 1.1, mats.oakCabinet, false, true);

  // South counter run (x = -16.7 to -4.5, keeping Entry Hallway x = -4.2..0 clear)
  addBox(-14.6, 1.45, -5.25, 4.2, 2.9, 2.0, mats.oakCabinet, true);
  addBox(-7.2, 1.45, -5.25, 5.4, 2.9, 2.0, mats.oakCabinet, true);
  addBox(-14.6, 2.96, -5.27, 4.3, 0.14, 2.1, mats.quartz);
  addBox(-7.2, 2.96, -5.27, 5.5, 0.14, 2.1, mats.quartz);
  // White 30" 4-burner gas range/oven (x = -12.475..-9.925, centered at -11.2)
  addBox(-11.2, 1.5, -5.3, 2.55, 3.0, 2.15, mats.whiteAppliance, true);
  addBox(-11.2, 3.3, -4.3, 2.55, 0.7, 0.25, mats.whiteAppliance); // back control panel
  addBox(-11.2, 1.3, -6.38, 2.15, 1.5, 0.08, mats.blackAppliance); // oven window
  // 4 black stove grates
  [[-11.82, -5.8], [-10.58, -5.8], [-11.82, -4.9], [-10.58, -4.9]].forEach(([bx, bz]) => {
    addBox(bx, 3.05, bz, 0.78, 0.1, 0.72, mats.blackAppliance);
  });
  // Over-the-range stainless/black microwave + South upper cabinets
  addBox(-11.2, 5.45, -5.0, 2.55, 1.4, 1.35, mats.chrome, false, true);
  addBox(-11.4, 5.45, -5.69, 1.7, 1.0, 0.06, mats.blackAppliance, false, true);
  addBox(-14.6, 5.9, -4.85, 4.2, 2.5, 1.1, mats.oakCabinet, false, true);
  addBox(-7.2, 5.9, -4.85, 5.4, 2.5, 1.1, mats.oakCabinet, false, true);
  addBox(-11.2, 6.7, -4.85, 2.55, 1.0, 1.1, mats.oakCabinet, false, true);

  // Kitchen Recessed Skylight Shaft indicator (matches solar shell cutout x = -13.0..-9.4, z = -10.25..-7.75)
  const skylight = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.18, 2.5),
    new THREE.MeshBasicMaterial({ color: 0xe6f7ff, transparent: true, opacity: 0.7 })
  );
  skylight.position.set(-11.2, WALL_HEIGHT + 0.05, -9.0);
  fixturesGroup.add(skylight);
  fullWallParts.push(skylight);

  // Pantry interior shelves (x = 0.2..2.6, z = -7.0..-4.2)
  [1.4, 2.8, 4.2, 5.6].forEach((sy) => {
    addBox(1.6, sy, -5.6, 1.5, 0.1, 2.4, mats.wallWhite, false, sy > CUTAWAY_H);
  });

  // --- B. LAUNDRY HOOKUP WALL MARKERS (South wall of laundry, z = -7.45) ---
  addBox(-0.95, 3.2, -7.45, 0.55, 0.7, 0.12, mats.whiteAppliance); // washer box
  addBox(1.15, 0.9, -7.45, 0.45, 0.45, 0.12, mats.blackAppliance); // dryer vent
  addBox(1.85, 1.6, -7.45, 0.4, 0.4, 0.12, mats.concrete); // 240V outlet

  // --- C. COMPACT UTILITY HALF-BATH (inside the bump-out: x = 3.4..8.6, z = -17.6..-13.7) ---
  // Cylindrical Water Heater tucked in corner (x = 4.35, z = -16.6)
  const waterHeater = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 5.0, 20), mats.whiteAppliance);
  waterHeater.position.set(4.35, 2.5, -16.6);
  waterHeater.castShadow = true;
  fixturesGroup.add(waterHeater);
  wallColliders.push({ minX: 3.65, maxX: 5.05, minZ: -17.3, maxZ: -15.9 });
  const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.67, 0.67, 0.16, 20), mats.chrome);
  strap.position.set(4.35, 3.3, -16.6);
  fixturesGroup.add(strap);
  // Half-bath toilet tightly beside water heater under high back window
  buildToilet(fixturesGroup, 6.1, -16.35, 0, mats, wallColliders);
  // Small wall-mount white sink + round mirror on South wall
  addBox(7.85, 2.75, -15.6, 0.9, 0.42, 1.3, mats.whiteAppliance, true);
  const roundMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.08, 24), mats.chrome);
  roundMirror.rotation.z = Math.PI / 2;
  roundMirror.position.set(8.32, 4.6, -15.6);
  fixturesGroup.add(roundMirror);
  fullWallParts.push(roundMirror);

  // --- D. SPACIOUS HALL BATH 1 (rectangular: x = 2.8..9.6, z = -13.7..-4.0) ---
  buildToilet(fixturesGroup, 3.9, -7.8, Math.PI / 2, mats, wallColliders);
  addBox(7.25, 0.15, -11.6, 4.1, 0.3, 3.6, mats.whiteAppliance, true);
  addBox(7.25, 3.5, -9.8, 4.1, 6.6, 0.08, mats.glass, false, true);
  addBox(5.2, 3.5, -11.6, 0.08, 6.6, 3.6, mats.glass, false, true);
  addBox(8.45, 1.45, -6.2, 1.75, 2.9, 3.1, mats.oakCabinet, true);
  addBox(8.4, 2.96, -6.2, 1.85, 0.14, 3.2, mats.whiteAppliance);

  // --- E. RECTANGULAR FULL BATH 2 (x = 9.6..16.4, z = -14.0..-4.0) ---
  // Standard 2.4' × 5.0' soaking tub
  addBox(11.0, 0.85, -7.2, 2.4, 1.7, 5.0, mats.whiteAppliance, true);
  addBox(11.0, 1.72, -7.2, 1.85, 0.06, 4.2, mats.concrete);
  addBox(9.85, 4.2, -7.2, 0.1, 5.2, 5.0, mats.brownBathTile, false, true);
  // Separate white stall shower cleanly inside rectangular Bath 2 (x = 9.8..12.6, z = -13.7..-10.3)
  addBox(11.2, 0.18, -12.0, 2.8, 0.35, 3.4, mats.whiteAppliance, true);
  addBox(12.6, 3.4, -12.0, 0.18, 6.8, 3.4, mats.wallWhite, true, true);
  // Toilet under high window (x = 13.2..15.2)
  buildToilet(fixturesGroup, 14.5, -12.7, 0, mats, wallColliders);
  addBox(15.35, 1.45, -8.4, 1.7, 2.9, 3.1, mats.oakCabinet, true);
  addBox(15.3, 2.98, -8.4, 1.8, 0.16, 3.2, mats.whiteAppliance);
  addBox(16.15, 3.35, -8.4, 0.1, 0.65, 3.2, mats.greenTile);

  // --- F. BEDROOM 2 BUILT-IN OPEN CLOSET (West wall of Bed 2, x = 12.4..14.4, z = 4.2..12.8) ---
  // Central 4-drawer white tower + dual hanging rods
  addBox(13.4, 2.4, 8.5, 1.9, 4.8, 2.2, mats.wallWhite, true);
  // Drawer fronts
  [0.6, 1.5, 2.4, 3.3].forEach((dy) => {
    addBox(14.37, dy, 8.5, 0.06, 0.72, 1.95, mats.trimWhite);
    addBox(14.42, dy, 8.5, 0.06, 0.08, 0.45, mats.chrome);
  });
  // Hanging rods on North and South sides of drawer tower
  const rod1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 10), mats.chrome);
  rod1.rotation.x = Math.PI / 2;
  rod1.position.set(13.4, 5.2, 5.8);
  fixturesGroup.add(rod1);
  fullWallParts.push(rod1);
  const rod2 = rod1.clone();
  rod2.position.set(13.4, 5.2, 11.2);
  fixturesGroup.add(rod2);
  fullWallParts.push(rod2);
  // Side framing walls for the closet niche
  addBox(13.4, 4.1, 4.2, 2.0, 8.2, 0.3, mats.wallBeige, true, true);
  addBox(13.4, 4.1, 12.8, 2.0, 8.2, 0.3, mats.wallBeige, true, true);

  // --- G. BEDROOM 3 BUILT-IN WHITE BOOKCASE + CLOSET ALCOVE (North wall of Bed 3, x = 16.6..18.4, z = -13.4..-5.2) ---
  addBox(17.5, 4.1, -9.2, 1.8, 8.2, 0.25, mats.wallWhite, true, true);
  addBox(17.5, 4.1, -5.2, 1.8, 8.2, 0.25, mats.wallWhite, true, true);
  addBox(17.5, 4.1, -13.4, 1.8, 8.2, 0.25, mats.wallWhite, true, true);
  [1.2, 2.7, 4.2, 5.7].forEach((sy) => {
    addBox(17.5, sy, -11.3, 1.7, 0.14, 3.9, mats.wallWhite, false, sy > CUTAWAY_H);
  });
  addBox(17.5, 0.25, -7.2, 1.7, 0.5, 3.8, mats.wallWhite, true);

  // --- H. LIVING ROOM SW CABLE / COAX OUTLET MARKER (great reference for TV placement!) ---
  const coax = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.35), mats.blackAppliance);
  coax.position.set(-29.08, 1.4, 12.2);
  fixturesGroup.add(coax);

  // ================= 5. FLOOR GRID OVERLAY =================
  const gridHelper = new THREE.GridHelper(70, 70, 0x3b82f6, 0x94a3b8);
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

  // 1:1 true-foot coordinates (HOUSE_SCALE = 1.0)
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

  // Verified 1:1 aerial kidney-bean contour centered at world (42.5, 0, -60.5)
  // Note: rotation.x = +PI/2 maps Shape (sx, sy) -> local (sx, 0, +sy).
  function makeWaterShape(scale = 1.0) {
    const s = new THREE.Shape();
    s.moveTo(-3.5 * scale, -17.0 * scale);
    s.bezierCurveTo(-9.0 * scale, -17.5 * scale, -12.5 * scale, -14.5 * scale, -11.0 * scale, -10.0 * scale);
    s.bezierCurveTo(-9.5 * scale, -5.5 * scale, -5.5 * scale, -4.5 * scale, -5.2 * scale, 0.0 * scale);
    s.bezierCurveTo(-5.0 * scale, 4.5 * scale, -10.5 * scale, 7.5 * scale, -9.2 * scale, 13.0 * scale);
    s.bezierCurveTo(-8.0 * scale, 17.8 * scale, -1.5 * scale, 19.0 * scale, 4.0 * scale, 17.5 * scale);
    s.bezierCurveTo(9.5 * scale, 16.0 * scale, 13.0 * scale, 10.5 * scale, 10.8 * scale, 5.5 * scale);
    s.bezierCurveTo(8.8 * scale, 1.0 * scale, 7.0 * scale, -2.5 * scale, 5.5 * scale, -8.5 * scale);
    s.bezierCurveTo(4.0 * scale, -14.0 * scale, 1.0 * scale, -16.6 * scale, -3.5 * scale, -17.0 * scale);
    return s;
  }

  // Asymmetric terracotta concrete deck (~47.6' × 34.6', wider SE lounger pad matching aerial imagery)
  function makeDeckShape() {
    const s = new THREE.Shape();
    s.moveTo(-3.5, -22.5);
    s.bezierCurveTo(-13.5, -22.5, -18.5, -16.5, -16.5, -9.0);
    s.bezierCurveTo(-14.8, -3.0, -11.0, -2.5, -11.2, 2.5);
    s.bezierCurveTo(-11.5, 7.5, -16.5, 12.0, -14.0, 18.0);
    s.bezierCurveTo(-11.2, 23.8, -1.5, 25.0, 5.5, 23.0);
    s.bezierCurveTo(12.5, 21.0, 17.5, 15.0, 17.0, 6.0);
    s.bezierCurveTo(16.8, -4.0, 17.5, -13.0, 16.5, -18.5);
    s.bezierCurveTo(15.5, -23.0, 6.0, -22.5, -3.5, -22.5);
    return s;
  }

  // Outer terracotta-red concrete patio surround around the kidney pool
  const terracottaDeckMat = new THREE.MeshStandardMaterial({ color: 0xb06b5c, roughness: 0.86 });
  const brickCopingMat = new THREE.MeshStandardMaterial({ color: 0x8f5042, roughness: 0.82 });
  const deckGeo = new THREE.ExtrudeGeometry(makeDeckShape(), {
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
  const copingGeo = new THREE.ExtrudeGeometry(makeWaterShape(1.07), {
    depth: 0.16,
    bevelEnabled: false,
    curveSegments: 32,
  });
  const coping = new THREE.Mesh(copingGeo, brickCopingMat);
  coping.rotation.x = Math.PI / 2;
  coping.position.y = -0.02;
  g.add(coping);

  // Sparkling turquoise kidney-bean water surface (~34.6' long × 12.5'–21.5' wide)
  const waterGeo = new THREE.ExtrudeGeometry(makeWaterShape(1.0), {
    depth: 0.12,
    bevelEnabled: false,
    curveSegments: 32,
  });
  const water = new THREE.Mesh(waterGeo, mats.water);
  water.rotation.x = Math.PI / 2;
  water.position.y = -0.01;
  g.add(water);
  g.userData.waterMesh = water;

  // Submerged shallow-end entry steps in the west shallow cove (facing +X into the pool)
  const stepMat = new THREE.MeshStandardMaterial({ color: 0x7fd4ec, roughness: 0.35 });
  [0, 1, 2].forEach((i) => {
    const r = 3.0 - i * 0.65;
    const step = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, 0.05, 18, 1, false, Math.PI * 0.15, Math.PI * 0.72),
      stepMat
    );
    step.position.set(-7.2, 0.005 + i * 0.008, 11.4);
    g.add(step);
  });

  // Subtle chrome pool ladder rails on the shallow west edge
  [[-7.8, 10.2], [-7.2, 11.8]].forEach(([lx, lz]) => {
    const rail = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.05, 8, 16, Math.PI), mats.chrome);
    rail.position.set(lx, 0.1, lz);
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
