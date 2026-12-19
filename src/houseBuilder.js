import * as THREE from 'three';
import {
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
  const grassGeo = new THREE.PlaneGeometry(140, 120);
  const grassMat = new THREE.MeshStandardMaterial({ map: createGrassTexture(22, 20), roughness: 0.96 });
  const grass = new THREE.Mesh(grassGeo, grassMat);
  grass.rotation.x = -Math.PI / 2;
  grass.position.set(0, -0.22, 0);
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
    new THREE.BoxGeometry(27.6, 0.22, 3.8),
    mats.concrete
  );
  bumpSlab.position.set(11.5, -0.11, -15.8);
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

  // Front Brick Walkway leading straight from Front Door (x = -2) to street (matching Zillow front photo!)
  const frontWalk = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.14, 16),
    new THREE.MeshStandardMaterial({ map: createBrickTexture(2, 6), roughness: 0.88 })
  );
  frontWalk.position.set(-2.0, -0.15, 28);
  frontWalk.receiveShadow = true;
  exteriorGroup.add(frontWalk);

  // Iconic big front-yard shade tree on raised mulch/dirt mound (in front of Office / Bed 2, from Zillow photo #1!)
  const treeMound = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 5.4, 1.1, 20),
    new THREE.MeshStandardMaterial({ color: 0x5d4a3a, roughness: 0.96 })
  );
  treeMound.position.set(11.5, 0.3, 25.5);
  exteriorGroup.add(treeMound);
  const treeTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.95, 7.5, 12),
    new THREE.MeshStandardMaterial({ color: 0x4e3b2c, roughness: 0.92 })
  );
  treeTrunk.position.set(11.5, 4.2, 25.5);
  treeTrunk.castShadow = true;
  exteriorGroup.add(treeTrunk);
  fullWallParts.push(treeTrunk);
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x2e5e2b, roughness: 0.85 });
  [[0, 9.5, 0, 5.2], [-3.2, 8.4, 1.4, 3.8], [3.4, 8.6, -1.2, 4.0], [0.5, 11.4, -0.8, 3.6]].forEach(([cx, cy, cz, r]) => {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), canopyMat);
    puff.position.set(11.5 + cx, cy, 25.5 + cz);
    puff.castShadow = true;
    exteriorGroup.add(puff);
    fullWallParts.push(puff);
  });

  // Concrete Driveway on the SOUTH side (+X), butted right against Bedroom 2 & extending all the way along bumped-out Bedroom 3 to z = -17.5!
  const driveway = new THREE.Mesh(
    new THREE.BoxGeometry(14.5, 0.16, 53.5),
    mats.concrete
  );
  driveway.position.set(32.5, -0.13, 9.25); // x: 25.25..39.75, z: -17.5..+36
  driveway.receiveShadow = true;
  exteriorGroup.add(driveway);

  // Back Covered Brick Patio (East/Back side, z = -24.5 to -14, wrapping around the 3.5ft bump-out!)
  const backPatio = new THREE.Mesh(
    new THREE.BoxGeometry(47.5, 0.2, 10.5),
    new THREE.MeshStandardMaterial({ map: createBrickTexture(12, 3.5), roughness: 0.88 })
  );
  backPatio.position.set(-0.25, -0.1, -19.25);
  backPatio.receiveShadow = true;
  exteriorGroup.add(backPatio);

  // White patio support posts along outer edge of covered patio (z = -24.1)
  [-12, 2, 16].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 8.0, 0.45), mats.trimWhite);
    post.position.set(px, 4.0, -24.1);
    post.castShadow = true;
    exteriorGroup.add(post);
    fullWallParts.push(post);
  });

  // Backyard Brick Pathway (rotated 90°: connects straight from BBQ/Patio at z = -24.5 to Red Gate at z = -34 along x = -1.5!)
  const poolPath = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.14, 11.2),
    new THREE.MeshStandardMaterial({ map: createBrickTexture(1.6, 4.5), roughness: 0.88 })
  );
  poolPath.position.set(-1.5, -0.14, -29.8); // connects flush from z = -24.2 (patio) to z = -35.4 (through red gate!)
  poolPath.receiveShadow = true;
  exteriorGroup.add(poolPath);

  // Backyard Red Wood Fence split cleanly around the Red Gate lined up with the brick pathway (x = -3.6..+0.6)!
  const fenceRedLeft = new THREE.Mesh(new THREE.BoxGeometry(22.4, 5.5, 0.35), mats.redFence);
  fenceRedLeft.position.set(-14.8, 2.55, -34); // x: -26..-3.6
  fenceRedLeft.castShadow = true;
  exteriorGroup.add(fenceRedLeft);

  // Red Gate Door lined up directly with the brick pathway (hinged at x = +0.6, swung open slightly)
  const gatePivot = new THREE.Group();
  gatePivot.position.set(0.6, 0, -34);
  gatePivot.rotation.y = 0.72;
  const fenceGate = new THREE.Mesh(new THREE.BoxGeometry(4.0, 5.5, 0.25), mats.redFence);
  fenceGate.position.set(-2.0, 2.55, 0);
  fenceGate.castShadow = true;
  gatePivot.add(fenceGate);
  exteriorGroup.add(gatePivot);

  // Red fence continuing briefly right of gate (x = +0.6..+4.8) then Green Privacy Fence stopping clear of kidney pool (x = +4.8..+11.5)
  const fenceRedRight = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.5, 0.35), mats.redFence);
  fenceRedRight.position.set(2.7, 2.55, -34);
  fenceRedRight.castShadow = true;
  exteriorGroup.add(fenceRedRight);

  const fenceGreen = new THREE.Mesh(new THREE.BoxGeometry(6.8, 5.5, 0.35), mats.greenFence);
  fenceGreen.position.set(8.2, 2.55, -34); // stops at x = +11.6, well clear of kidney-bean pool!
  exteriorGroup.add(fenceGreen);

  // Fence separating the South Driveway from the Backyard: starts right at the bumped-out top wall of Bedroom 3 (x = +25, z = -17.5)!
  const fenceDrivewayBack = new THREE.Mesh(new THREE.BoxGeometry(15.2, 5.5, 0.35), mats.redFence);
  fenceDrivewayBack.position.set(32.6, 2.55, -17.5); // x: +25..+40.2, parallel to the Bed 2/Bed 3 divider wall!
  fenceDrivewayBack.castShadow = true;
  exteriorGroup.add(fenceDrivewayBack);

  // South outer backyard fence enclosing the pool yard (x = +40, z = -44..-17.5)
  const fenceSouthBackyard = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.5, 26.8), mats.greenFence);
  fenceSouthBackyard.position.set(40.0, 2.55, -30.75);
  exteriorGroup.add(fenceSouthBackyard);

  // Perimeter fence well BEHIND the pool (never touching pool!)
  const fenceBackPool = new THREE.Mesh(new THREE.BoxGeometry(28.8, 5.5, 0.35), mats.greenFence);
  fenceBackPool.position.set(25.8, 2.55, -44);
  exteriorGroup.add(fenceBackPool);

  const fenceWest = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.5, 22), mats.greenFence);
  fenceWest.position.set(-26, 2.55, -23.2);
  exteriorGroup.add(fenceWest);

  // Storage Shed in NW corner of backyard (seen out French doors & laundry window!)
  const shed = new THREE.Mesh(new THREE.BoxGeometry(7, 7.2, 6), mats.shedWall);
  shed.position.set(-21.5, 3.4, -30.5);
  shed.castShadow = true;
  exteriorGroup.add(shed);
  const shedRoof = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.4, 6.6), mats.roofGrey);
  shedRoof.position.set(-21.5, 7.1, -30.5);
  shedRoof.rotation.x = 0.08;
  exteriorGroup.add(shedRoof);

  // Shared Kidney-Bean Swimming Pool (North-East, completely clear of all fences!)
  const poolGroup = buildKidneyPool(mats);
  poolGroup.position.set(23.5, 0, -33.5);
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

  // Bath 2 NW stall shower alcove floor strip in the bump-out (x = 7.5..9.0, z = -17.5..-13.7)
  const bath2AlcoveFloor = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.9), floorMats.bathTile);
  bath2AlcoveFloor.rotation.x = -Math.PI / 2;
  bath2AlcoveFloor.position.set(8.25, 0.011, -15.6);
  houseGroup.add(bath2AlcoveFloor);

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

  // --- D. SPACIOUS HALL BATH 1 (x = 2.5..9.0, z = -13.7..-4) ---
  // Toilet on North wall (x = 3.55, z = -7.8)
  buildToilet(fixturesGroup, 3.55, -7.8, Math.PI / 2, mats, wallColliders);
  // Spacious walk-in glass-enclosed tiled shower along back wall (x = 4.6..8.7, z = -13.4..-9.8)
  addBox(6.65, 0.15, -11.6, 4.1, 0.3, 3.6, mats.whiteAppliance, true);
  addBox(6.65, 3.5, -9.8, 4.1, 6.6, 0.08, mats.glass, false, true);
  addBox(4.6, 3.5, -11.6, 0.08, 6.6, 3.6, mats.glass, false, true);
  // Full honey-oak vanity & white sink on South wall (x = 7.9, z = -6.2)
  addBox(7.9, 1.45, -6.2, 1.75, 2.9, 3.2, mats.oakCabinet, true);
  addBox(7.85, 2.96, -6.2, 1.85, 0.14, 3.3, mats.whiteAppliance);

  // --- E. BATHROOM 2 (Full Tub + Separate Stall Shower in bump-out, x = 9.0..14.5 + alcove x = 7.5..10.8, z = -17.5..-4) ---
  // White soaking tub along North wall (x = 9.3..11.5, z = -11.4..-6.2)
  addBox(10.35, 0.85, -8.8, 2.2, 1.7, 5.2, mats.whiteAppliance, true);
  addBox(10.35, 1.72, -8.8, 1.7, 0.06, 4.4, mats.concrete);
  addBox(9.25, 4.2, -8.8, 0.1, 5.2, 5.2, mats.brownBathTile, false, true);
  // Separate white stall shower in bumped-out alcove (x = 7.8..10.8, z = -17.2..-13.9)
  addBox(9.3, 0.18, -15.55, 3.0, 0.35, 3.3, mats.whiteAppliance, true);
  addBox(10.85, 3.4, -15.55, 0.18, 6.8, 3.3, mats.wallWhite, true, true);
  // Toilet under high back window (x = 12.7, z = -16.1)
  buildToilet(fixturesGroup, 12.7, -16.1, 0, mats, wallColliders);
  // Oak vanity w/ curved white sink & green tile backsplash on South wall (x = 13.5, z = -9.6)
  addBox(13.55, 1.45, -9.6, 1.65, 2.9, 3.4, mats.oakCabinet, true);
  addBox(13.5, 2.98, -9.6, 1.78, 0.16, 3.5, mats.whiteAppliance);
  addBox(14.25, 3.35, -9.6, 0.1, 0.65, 3.5, mats.greenTile);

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

  // --- G. BEDROOM 3 BUILT-IN WHITE BOOKCASE + CLOSET ALCOVE (North wall of Bed 3, x = 14.8..16.6, z = -16.8..-6.2) ---
  addBox(15.65, 4.1, -11.5, 1.8, 8.2, 0.25, mats.wallWhite, true, true);
  addBox(15.65, 4.1, -6.2, 1.8, 8.2, 0.25, mats.wallWhite, true, true);
  addBox(15.65, 4.1, -16.8, 1.8, 8.2, 0.25, mats.wallWhite, true, true);
  [1.2, 2.7, 4.2, 5.7].forEach((sy) => {
    addBox(15.65, sy, -14.15, 1.7, 0.14, 5.2, mats.wallWhite, false, sy > CUTAWAY_H);
  });
  // Raised floor shelf in closet alcove
  addBox(15.65, 0.25, -8.85, 1.7, 0.5, 5.1, mats.wallWhite, true);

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

  // Default to cutaway so interior is immediately clear and inviting
  setWallMode('cutaway');

  return {
    houseGroup,
    gridHelper,
    wallColliders,
    setWallMode,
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
