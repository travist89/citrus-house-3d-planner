import * as THREE from 'three';

/**
 * Creates the seasonal exterior landscape for the Citrus House 3D Planner.
 * Coordinate convention: 1 unit = 1 ft.
 *
 * House footprint: x = -24..+25, z = -14..+14
 * Back bump-out: x = -2..+25, z = -17.5..-14
 * Front bay window: x = -19..-10, z = 14..16.2
 * Front porch: x = -24..+24, z = 14..20
 * Front walkway: x = -2, z = 20..36
 * Existing front tree mound: (11.5, 0, 25.5) (trunk lives in houseBuilder.js)
 * Backyard brick patio: x = -24..+22, z = -24.5..-14
 * Backyard brick path: x = -1.5, z = -24.2..-35.4
 * Kidney-bean pool: centered at (23.5, 0, -33.5), ~16x10 ft + terracotta deck
 * South driveway: x = 25.25..39.75, z = -17.5..+36
 */

const SEASON_PALETTES = {
  spring: {
    canopy: [0x5ea342, 0x74b852, 0x89c765, 0x4f9138],
    bush: [0x4c8c3a, 0x62a64c],
    canopyScale: 1.0,
    showOuterPuffs: true,
    showBlossoms: true,
    showFallLeaves: false,
    bark: 0x5c4332,
  },
  summer: {
    canopy: [0x2f6e2d, 0x3b8034, 0x4a9140, 0x285e27],
    bush: [0x2d6629, 0x3c7d36],
    canopyScale: 1.06,
    showOuterPuffs: true,
    showBlossoms: false,
    showFallLeaves: false,
    bark: 0x523b2b,
  },
  pool_party: {
    canopy: [0x2f7531, 0x3e8c3b, 0x4fa347, 0x28662a],
    bush: [0x31702d, 0x428a3c],
    canopyScale: 1.06,
    showOuterPuffs: true,
    showBlossoms: false,
    showFallLeaves: false,
    bark: 0x523b2b,
  },
  fall: {
    canopy: [0xd97a29, 0xe8a835, 0xc44d24, 0xb83823],
    bush: [0x7a6b32, 0x8f5628],
    canopyScale: 0.96,
    showOuterPuffs: true,
    showBlossoms: false,
    showFallLeaves: true,
    bark: 0x4f3a2c,
  },
  halloween: {
    canopy: [0xcc651f, 0xd98e2b, 0xa83b1e, 0x8c2e1c],
    bush: [0x594d2e, 0x6b4226],
    canopyScale: 0.94,
    showOuterPuffs: true,
    showBlossoms: false,
    showFallLeaves: true,
    bark: 0x3d2e24,
  },
  winter: {
    canopy: [0x6f786b, 0x7e8579, 0x626b5f, 0x78736a],
    bush: [0x536350, 0x616e5e],
    canopyScale: 0.42,
    showOuterPuffs: false,
    showBlossoms: false,
    showFallLeaves: false,
    bark: 0x4a3d35,
  },
  christmas: {
    canopy: [0x5d6e5d, 0x6c7a6b, 0x4d5e4e, 0x72786e],
    bush: [0x3b593c, 0x4a664b],
    canopyScale: 0.45,
    showOuterPuffs: false,
    showBlossoms: false,
    showFallLeaves: false,
    bark: 0x473a32,
  },
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createExteriorLandscape() {
  const group = new THREE.Group();
  group.name = 'exteriorLandscape';

  const rand = mulberry32(196207);

  // Track dynamic materials and groups for seasonal updates
  const canopyMaterials = [];
  const bushMaterials = [];
  const barkMaterials = [];
  const canopyGroups = [];
  const outerPuffs = [];

  // Shared geometries
  const leafPuffGeo = new THREE.DodecahedronGeometry(1, 1);
  const bushPuffGeo = new THREE.DodecahedronGeometry(1, 0);
  const potGeo = new THREE.CylinderGeometry(0.68, 0.48, 1.05, 12);
  const potRimGeo = new THREE.TorusGeometry(0.68, 0.08, 8, 14);
  const soilGeo = new THREE.CylinderGeometry(0.6, 0.6, 0.08, 12);
  const leafPatchGeo = new THREE.CircleGeometry(0.45, 7);
  const blossomGeo = new THREE.DodecahedronGeometry(0.28, 0);

  // Create reusable material palette pools
  for (let i = 0; i < 4; i++) {
    canopyMaterials.push(
      new THREE.MeshStandardMaterial({
        color: SEASON_PALETTES.summer.canopy[i],
        roughness: 0.86,
        metalness: 0.02,
      })
    );
  }
  for (let i = 0; i < 2; i++) {
    bushMaterials.push(
      new THREE.MeshStandardMaterial({
        color: SEASON_PALETTES.summer.bush[i],
        roughness: 0.88,
        metalness: 0.02,
      })
    );
  }
  const barkMat = new THREE.MeshStandardMaterial({
    color: SEASON_PALETTES.summer.bark,
    roughness: 0.94,
    metalness: 0.0,
  });
  barkMaterials.push(barkMat);

  const terracottaMat = new THREE.MeshStandardMaterial({
    color: 0xb85e3e,
    roughness: 0.82,
    metalness: 0.04,
  });
  const soilMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c22,
    roughness: 0.95,
  });

  function createShadeTree({
    x,
    z,
    trunkHeight = 8.5,
    trunkRadiusBottom = 0.72,
    trunkRadiusTop = 0.42,
    crownRadius = 5.5,
    withTrunk = true,
  }) {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);

    if (withTrunk) {
      const trunkGeo = new THREE.CylinderGeometry(
        trunkRadiusTop,
        trunkRadiusBottom,
        trunkHeight,
        9
      );
      const trunk = new THREE.Mesh(trunkGeo, barkMat);
      trunk.position.y = trunkHeight * 0.5;
      trunk.castShadow = true;
      trunk.receiveShadow = true;
      tree.add(trunk);

      // 3-4 spreading structural branches so winter silhouette reads naturally
      const branchCount = 4;
      for (let i = 0; i < branchCount; i++) {
        const angle = (i / branchCount) * Math.PI * 2 + rand() * 0.45;
        const len = crownRadius * (0.58 + rand() * 0.2);
        const branchGeo = new THREE.CylinderGeometry(0.11, 0.22, len, 6);
        const branch = new THREE.Mesh(branchGeo, barkMat);
        branch.position.set(
          Math.cos(angle) * (len * 0.34),
          trunkHeight - 0.6 + len * 0.26,
          Math.sin(angle) * (len * 0.34)
        );
        branch.rotation.z = -Math.cos(angle) * (0.62 + rand() * 0.16);
        branch.rotation.x = Math.sin(angle) * (0.62 + rand() * 0.16);
        branch.castShadow = true;
        tree.add(branch);
      }
    }

    const canopy = new THREE.Group();
    canopy.position.y = trunkHeight + crownRadius * 0.38;
    canopy.userData.baseScale = 1.0;

    // Core canopy mass (stays visible in winter at reduced scale)
    const corePuff = new THREE.Mesh(
      leafPuffGeo,
      canopyMaterials[Math.floor(rand() * canopyMaterials.length)]
    );
    corePuff.scale.set(
      crownRadius * 0.72,
      crownRadius * 0.52,
      crownRadius * 0.72
    );
    corePuff.castShadow = true;
    corePuff.receiveShadow = true;
    canopy.add(corePuff);

    // Outer layered foliage puffs (hidden in winter/christmas)
    const puffCount = 6;
    for (let i = 0; i < puffCount; i++) {
      const a = (i / puffCount) * Math.PI * 2 + rand() * 0.5;
      const dist = crownRadius * (0.45 + rand() * 0.28);
      const puff = new THREE.Mesh(
        leafPuffGeo,
        canopyMaterials[Math.floor(rand() * canopyMaterials.length)]
      );
      const sx = crownRadius * (0.42 + rand() * 0.18);
      const sy = crownRadius * (0.34 + rand() * 0.14);
      const sz = crownRadius * (0.42 + rand() * 0.18);
      puff.scale.set(sx, sy, sz);
      puff.position.set(
        Math.cos(a) * dist,
        (rand() - 0.35) * crownRadius * 0.45,
        Math.sin(a) * dist
      );
      puff.rotation.set(rand() * 1.2, rand() * 2.2, rand() * 0.8);
      puff.castShadow = true;
      puff.receiveShadow = true;
      canopy.add(puff);
      outerPuffs.push(puff);
    }

    // Crown top puff
    const topPuff = new THREE.Mesh(
      leafPuffGeo,
      canopyMaterials[Math.floor(rand() * canopyMaterials.length)]
    );
    topPuff.scale.set(
      crownRadius * 0.56,
      crownRadius * 0.42,
      crownRadius * 0.56
    );
    topPuff.position.y = crownRadius * 0.42;
    topPuff.castShadow = true;
    canopy.add(topPuff);
    outerPuffs.push(topPuff);

    tree.add(canopy);
    canopyGroups.push(canopy);
    return tree;
  }

  // ---------------------------------------------------------------------------
  // 1. Mature Chico shade trees framing the property
  // ---------------------------------------------------------------------------
  const treesGroup = new THREE.Group();
  treesGroup.name = 'shadeTrees';

  const treeSpecs = [
    // North side yard framing
    { x: -29.0, z: 8.5, trunkHeight: 9.0, crownRadius: 5.8 },
    { x: -28.0, z: -5.5, trunkHeight: 9.5, crownRadius: 6.0 },
    { x: -29.5, z: -21.0, trunkHeight: 8.5, crownRadius: 5.5 },

    // Street edge / front yard west corner
    { x: -22.0, z: 27.0, trunkHeight: 9.2, crownRadius: 6.4 },

    // Layered crown supplement for existing front tree mound at (11.5, 0, 25.5)
    // (No trunk here to avoid duplicating houseBuilder.js trunk)
    {
      x: 11.5,
      z: 25.5,
      trunkHeight: 8.8,
      crownRadius: 6.8,
      withTrunk: false,
    },

    // Lush backdrop canopy behind moved kidney-bean pool (z = -69..-71, x = 14..38)
    { x: 15.5, z: -69.5, trunkHeight: 10.5, crownRadius: 6.6 },
    { x: 23.5, z: -70.5, trunkHeight: 11.5, crownRadius: 7.4 },
    { x: 31.5, z: -69.5, trunkHeight: 10.5, crownRadius: 6.8 },
    { x: 37.5, z: -69.0, trunkHeight: 9.2, crownRadius: 5.8 },

    // Behind the shed / north backyard fence (x = -26..-8, z = -38..-41)
    { x: -24.0, z: -39.2, trunkHeight: 9.5, crownRadius: 6.0 },
    { x: -16.5, z: -40.2, trunkHeight: 10.2, crownRadius: 6.4 },
    { x: -9.5, z: -38.8, trunkHeight: 8.8, crownRadius: 5.6 },
  ];

  for (const spec of treeSpecs) {
    treesGroup.add(createShadeTree(spec));
  }
  group.add(treesGroup);

  // ---------------------------------------------------------------------------
  // 2. Low front bushes / hedges along west/north side of porch & driveway edge
  // ---------------------------------------------------------------------------
  const hedgesGroup = new THREE.Group();
  hedgesGroup.name = 'frontHedges';

  function addBushCluster(x, z, radius = 1.25, height = 1.1) {
    const mesh = new THREE.Mesh(
      bushPuffGeo,
      bushMaterials[Math.floor(rand() * bushMaterials.length)]
    );
    mesh.scale.set(
      radius * (0.9 + rand() * 0.25),
      height * (0.85 + rand() * 0.25),
      radius * (0.85 + rand() * 0.25)
    );
    mesh.position.set(x, height * 0.55, z);
    mesh.rotation.y = rand() * Math.PI;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    hedgesGroup.add(mesh);
  }

  // Front porch west/north edge
  for (let x = -22.5; x <= -5.0; x += 2.2) {
    addBushCluster(x, 20.9 + (rand() - 0.5) * 0.35, 1.15, 1.05);
  }
  // Return along west side of porch
  for (let z = 15.0; z <= 19.5; z += 2.1) {
    addBushCluster(-24.9, z, 1.05, 0.95);
  }
  // East side of walkway / along front porch towards driveway
  for (let x = 2.0; x <= 21.5; x += 2.4) {
    addBushCluster(x, 20.9 + (rand() - 0.5) * 0.3, 1.1, 1.0);
  }
  // South driveway west edge buffer
  for (let z = 14.8; z <= 19.6; z += 2.2) {
    addBushCluster(24.3, z, 0.95, 0.9);
  }
  group.add(hedgesGroup);

  // ---------------------------------------------------------------------------
  // 3. Front porch terracotta potted shrubs flanking the olive front door
  // ---------------------------------------------------------------------------
  const potsGroup = new THREE.Group();
  potsGroup.name = 'porchPottedShrubs';

  function createPottedShrub(x, z) {
    const potGroup = new THREE.Group();
    potGroup.position.set(x, 0, z);

    const pot = new THREE.Mesh(potGeo, terracottaMat);
    pot.position.y = 0.525;
    pot.castShadow = true;
    pot.receiveShadow = true;
    potGroup.add(pot);

    const rim = new THREE.Mesh(potRimGeo, terracottaMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 1.02;
    potGroup.add(rim);

    const soil = new THREE.Mesh(soilGeo, soilMat);
    soil.position.y = 1.0;
    potGroup.add(soil);

    const shrubMain = new THREE.Mesh(bushPuffGeo, bushMaterials[0]);
    shrubMain.scale.set(0.68, 0.85, 0.68);
    shrubMain.position.y = 1.55;
    shrubMain.castShadow = true;
    potGroup.add(shrubMain);

    const shrubTop = new THREE.Mesh(bushPuffGeo, bushMaterials[1]);
    shrubTop.scale.set(0.45, 0.55, 0.45);
    shrubTop.position.set(0.12, 2.05, -0.08);
    shrubTop.castShadow = true;
    potGroup.add(shrubTop);

    return potGroup;
  }

  potsGroup.add(createPottedShrub(-4.2, 15.2));
  potsGroup.add(createPottedShrub(0.2, 15.2));
  group.add(potsGroup);

  // ---------------------------------------------------------------------------
  // 4. Fallen leaf piles / clusters (visible in fall & halloween only)
  // ---------------------------------------------------------------------------
  const fallLeavesGroup = new THREE.Group();
  fallLeavesGroup.name = 'fallenLeafClusters';
  fallLeavesGroup.visible = false;

  const leafColors = [0xd97a29, 0xe8a835, 0xb84321, 0xc95e22];
  const leafMaterials = leafColors.map(
    (c) =>
      new THREE.MeshStandardMaterial({
        color: c,
        roughness: 0.92,
        side: THREE.DoubleSide,
      })
  );

  const leafPileCenters = [
    [-20.5, 25.5],
    [-16.0, 29.0],
    [-8.5, 26.5],
    [8.0, 25.0],
    [14.0, 27.2],
    [18.5, 24.0],
    [-27.5, 5.5],
    [-26.5, -9.0],
    [-12.0, -29.0],
    [-18.5, -31.0],
    [5.5, -28.0],
  ];

  for (const [cx, cz] of leafPileCenters) {
    const count = 8 + Math.floor(rand() * 5);
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = rand() * 2.4;
      const patch = new THREE.Mesh(
        leafPatchGeo,
        leafMaterials[Math.floor(rand() * leafMaterials.length)]
      );
      patch.rotation.x = -Math.PI / 2;
      patch.rotation.z = rand() * Math.PI;
      const s = 0.55 + rand() * 0.75;
      patch.scale.set(s, s * (0.7 + rand() * 0.4), 1);
      patch.position.set(cx + Math.cos(a) * r, 0.04 + rand() * 0.03, cz + Math.sin(a) * r);
      patch.receiveShadow = true;
      fallLeavesGroup.add(patch);
    }
  }
  group.add(fallLeavesGroup);

  // ---------------------------------------------------------------------------
  // 5. Spring flower beds / pink-and-white blossom clusters (visible in spring)
  // ---------------------------------------------------------------------------
  const springBlossomsGroup = new THREE.Group();
  springBlossomsGroup.name = 'springBlossoms';
  springBlossomsGroup.visible = false;

  const blossomColors = [0xf7c5d8, 0xfff5f8, 0xf29bb9, 0xffe4ec];
  const blossomMaterials = blossomColors.map(
    (c) =>
      new THREE.MeshStandardMaterial({
        color: c,
        roughness: 0.78,
      })
  );

  const flowerBeds = [
    // Front bay window bed
    { xMin: -19.5, xMax: -9.5, zMin: 21.8, zMax: 23.0, count: 14 },
    // Front east porch bed
    { xMin: 2.0, xMax: 16.0, zMin: 21.8, zMax: 23.0, count: 12 },
    // Backyard patio border
    { xMin: -18.0, xMax: -4.0, zMin: -25.8, zMax: -24.8, count: 10 },
    // Canopy blossoms near front west tree
    { xMin: -24.5, xMax: -19.5, zMin: 24.5, zMax: 29.5, count: 10, yBase: 10.5, ySpread: 3.0 },
  ];

  for (const bed of flowerBeds) {
    const yBase = bed.yBase ?? 0.35;
    const ySpread = bed.ySpread ?? 0.35;
    for (let i = 0; i < bed.count; i++) {
      const blossom = new THREE.Mesh(
        blossomGeo,
        blossomMaterials[Math.floor(rand() * blossomMaterials.length)]
      );
      blossom.position.set(
        bed.xMin + rand() * (bed.xMax - bed.xMin),
        yBase + rand() * ySpread,
        bed.zMin + rand() * (bed.zMax - bed.zMin)
      );
      const s = 0.75 + rand() * 0.7;
      blossom.scale.set(s, s * 0.85, s);
      springBlossomsGroup.add(blossom);
    }
  }
  group.add(springBlossomsGroup);

  // ---------------------------------------------------------------------------
  // Season switcher
  // ---------------------------------------------------------------------------
  function setSeason(themeId) {
    const palette = SEASON_PALETTES[themeId] || SEASON_PALETTES.summer;

    for (let i = 0; i < canopyMaterials.length; i++) {
      canopyMaterials[i].color.setHex(palette.canopy[i % palette.canopy.length]);
    }
    for (let i = 0; i < bushMaterials.length; i++) {
      bushMaterials[i].color.setHex(palette.bush[i % palette.bush.length]);
    }
    for (const mat of barkMaterials) {
      mat.color.setHex(palette.bark);
    }
    for (const canopy of canopyGroups) {
      const s = palette.canopyScale;
      canopy.scale.set(s, s, s);
    }
    for (const puff of outerPuffs) {
      puff.visible = palette.showOuterPuffs;
    }

    fallLeavesGroup.visible = palette.showFallLeaves;
    springBlossomsGroup.visible = palette.showBlossoms;
  }

  // Initialize with summer theme
  setSeason('summer');

  return { group, setSeason };
}
