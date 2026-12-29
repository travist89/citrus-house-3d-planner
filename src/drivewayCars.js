import * as THREE from 'three';

function createMaterial(color, roughness = 0.4, metalness = 0.2, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    ...extra,
  });
}

function enableShadows(mesh, cast = true, receive = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

function createWheel(radius, width, rimColor, tireColor = 0x1a1c20, spokeCount = 6) {
  const wheel = new THREE.Group();

  // Tire
  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 24);
  tireGeo.rotateZ(Math.PI / 2);
  const tire = enableShadows(
    new THREE.Mesh(tireGeo, createMaterial(tireColor, 0.88, 0.05))
  );
  wheel.add(tire);

  // Outer rim lip
  const rimRadius = radius * 0.66;
  const rimGeo = new THREE.CylinderGeometry(rimRadius, rimRadius, width + 0.03, 20);
  rimGeo.rotateZ(Math.PI / 2);
  const rim = enableShadows(
    new THREE.Mesh(rimGeo, createMaterial(rimColor, 0.25, 0.82))
  );
  wheel.add(rim);

  // Inner dark barrel recess
  const innerGeo = new THREE.CylinderGeometry(rimRadius * 0.86, rimRadius * 0.86, width + 0.04, 16);
  innerGeo.rotateZ(Math.PI / 2);
  const inner = new THREE.Mesh(
    innerGeo,
    createMaterial(0x1e2024, 0.6, 0.4)
  );
  wheel.add(inner);

  // Spokes
  const spokeMat = createMaterial(rimColor, 0.22, 0.85);
  for (let i = 0; i < spokeCount; i++) {
    const angle = (i / spokeCount) * Math.PI * 2;
    const spoke = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, rimRadius * 1.72, radius * 0.14),
      spokeMat
    );
    spoke.rotation.x = angle;
    spoke.position.x = 0.02;
    wheel.add(spoke);
    const spokeOuter = spoke.clone();
    spokeOuter.position.x = -0.02;
    wheel.add(spokeOuter);
  }

  // Center cap
  const capGeo = new THREE.CylinderGeometry(rimRadius * 0.24, rimRadius * 0.24, width + 0.08, 12);
  capGeo.rotateZ(Math.PI / 2);
  wheel.add(new THREE.Mesh(capGeo, createMaterial(rimColor, 0.2, 0.9)));

  return wheel;
}

function addWheelSet(parent, positions, radius, width, rimColor, spokeCount = 6) {
  for (const [x, y, z] of positions) {
    const w = createWheel(radius, width, rimColor, 0x1a1c20, spokeCount);
    w.position.set(x, y, z);
    parent.add(w);
  }
}

function createSideMirror(bodyMat, glassMat, side = 1) {
  const mirror = new THREE.Group();
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.14), bodyMat);
  arm.position.set(side * 0.16, 0, 0);
  mirror.add(arm);

  const housing = enableShadows(
    new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.26), bodyMat)
  );
  housing.position.set(side * 0.36, 0.06, 0);
  mirror.add(housing);

  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.03), glassMat);
  glass.position.set(side * 0.36, 0.06, -0.13);
  mirror.add(glass);

  return mirror;
}

/**
 * 1. Blue Subaru BRZ (sports coupe with bright gold alloy wheels)
 * Dimensions: ~6.0 ft wide × 13.8 ft long × 4.2 ft tall
 * Faces +Z (toward street).
 */
function createSubaruBRZ() {
  const car = new THREE.Group();
  car.name = 'subaru_brz';

  const paintMat = createMaterial(0x1b5ec9, 0.22, 0.65);
  const darkTrimMat = createMaterial(0x1b1f26, 0.65, 0.2);
  const glassMat = createMaterial(0x111924, 0.08, 0.85, { transparent: true, opacity: 0.86 });
  const headlightMat = createMaterial(0xeef6ff, 0.12, 0.2, { emissive: 0xbfd9ff, emissiveIntensity: 0.55 });
  const taillightMat = createMaterial(0xc61c24, 0.2, 0.3, { emissive: 0x8f0d14, emissiveIntensity: 0.45 });
  const chromeMat = createMaterial(0xc8cdd4, 0.18, 0.92);
  const goldColor = 0xd4a63a;

  // Lower body shell
  const lowerBody = enableShadows(
    new THREE.Mesh(new THREE.BoxGeometry(5.85, 1.32, 13.4), paintMat)
  );
  lowerBody.position.set(0, 1.6, 0);
  car.add(lowerBody);

  // Sculpted front splitter / chin
  const frontLip = enableShadows(
    new THREE.Mesh(new THREE.BoxGeometry(5.75, 0.22, 1.0), darkTrimMat)
  );
  frontLip.position.set(0, 0.96, 6.42);
  car.add(frontLip);

  // Sloped front hood
  const hood = enableShadows(
    new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.42, 4.6), paintMat)
  );
  hood.position.set(0, 2.28, 4.1);
  hood.rotation.x = 0.08;
  car.add(hood);

  // Subtle hood scoop / center bulge & vents
  const hoodVent = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.55), darkTrimMat);
  hoodVent.position.set(0, 2.52, 4.25);
  hoodVent.rotation.x = 0.08;
  car.add(hoodVent);

  const sideVentL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.9), darkTrimMat);
  sideVentL.position.set(-2.9, 1.9, 3.6);
  car.add(sideVentL);
  const sideVentR = sideVentL.clone();
  sideVentR.position.x = 2.9;
  car.add(sideVentR);

  // Front grille opening
  const grille = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.62, 0.14), darkTrimMat);
  grille.position.set(0, 1.38, 6.7);
  car.add(grille);

  // Front bumper nose cap
  const frontNose = enableShadows(
    new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.85, 0.65), paintMat)
  );
  frontNose.position.set(0, 1.48, 6.55);
  car.add(frontNose);

  // Fastback cabin / greenhouse
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-4.8, 2.22);
  cabinShape.lineTo(-1.3, 4.08);
  cabinShape.lineTo(1.2, 4.08);
  cabinShape.lineTo(3.3, 2.22);
  cabinShape.closePath();

  const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 4.5,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.14,
    bevelSegments: 2,
  });
  cabinGeo.rotateY(Math.PI / 2);
  cabinGeo.translate(-2.25, 0, 0);
  const cabin = enableShadows(new THREE.Mesh(cabinGeo, paintMat));
  car.add(cabin);

  // Dark tinted windows (windshield, rear glass, side glass)
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.08, 2.6), glassMat);
  windshield.position.set(0, 3.16, 2.15);
  windshield.rotation.x = 0.72;
  car.add(windshield);

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 3.15), glassMat);
  rearGlass.position.set(0, 3.12, -3.0);
  rearGlass.rotation.x = -0.49;
  car.add(rearGlass);

  const sideGlassL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.12, 4.35), glassMat);
  sideGlassL.position.set(-2.38, 3.1, -0.35);
  car.add(sideGlassL);
  const sideGlassR = sideGlassL.clone();
  sideGlassR.position.x = 2.38;
  car.add(sideGlassR);

  // Rear deck / trunk
  const rearDeck = enableShadows(
    new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.35, 2.1), paintMat)
  );
  rearDeck.position.set(0, 2.22, -5.65);
  car.add(rearDeck);

  // Rear wing spoiler
  const wingBlade = enableShadows(
    new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.14, 0.95), paintMat)
  );
  wingBlade.position.set(0, 3.22, -6.15);
  wingBlade.rotation.x = 0.12;
  car.add(wingBlade);

  const wingEndL = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 1.05), darkTrimMat));
  wingEndL.position.set(-2.75, 3.24, -6.15);
  car.add(wingEndL);
  const wingEndR = wingEndL.clone();
  wingEndR.position.x = 2.75;
  car.add(wingEndR);

  const wingStandL = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.92, 0.45), darkTrimMat));
  wingStandL.position.set(-1.7, 2.75, -6.05);
  car.add(wingStandL);
  const wingStandR = wingStandL.clone();
  wingStandR.position.x = 1.7;
  car.add(wingStandR);

  // Side skirts
  const skirtL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 7.6), darkTrimMat);
  skirtL.position.set(-2.96, 1.02, 0.0);
  car.add(skirtL);
  const skirtR = skirtL.clone();
  skirtR.position.x = 2.96;
  car.add(skirtR);

  // Side mirrors
  const mirrorL = createSideMirror(paintMat, glassMat, -1);
  mirrorL.position.set(-2.62, 2.65, 2.15);
  car.add(mirrorL);
  const mirrorR = createSideMirror(paintMat, glassMat, 1);
  mirrorR.position.set(2.62, 2.65, 2.15);
  car.add(mirrorR);

  // Headlights
  const hlL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.34, 0.2), headlightMat);
  hlL.position.set(-2.05, 1.88, 6.72);
  car.add(hlL);
  const hlR = hlL.clone();
  hlR.position.x = 2.05;
  car.add(hlR);

  // Taillights
  const tlL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.34, 0.18), taillightMat);
  tlL.position.set(-1.95, 1.92, -6.72);
  car.add(tlL);
  const tlR = tlL.clone();
  tlR.position.x = 1.95;
  car.add(tlR);

  // Rear diffuser & dual exhaust tips
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.42, 0.32), darkTrimMat);
  diffuser.position.set(0, 1.06, -6.68);
  car.add(diffuser);

  const tipGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.45, 16);
  tipGeo.rotateX(Math.PI / 2);
  const exhaustL = new THREE.Mesh(tipGeo, chromeMat);
  exhaustL.position.set(-1.55, 1.05, -6.86);
  car.add(exhaustL);
  const exhaustR = exhaustL.clone();
  exhaustR.position.x = 1.55;
  car.add(exhaustR);

  // Bright gold alloy wheels
  addWheelSet(
    car,
    [
      [-2.86, 1.08, 4.35],
      [2.86, 1.08, 4.35],
      [-2.86, 1.08, -4.25],
      [2.86, 1.08, -4.25],
    ],
    1.08,
    0.72,
    goldColor,
    6
  );

  return car;
}

/**
 * 2. Black Toyota Camry (clean mid-size 4-door sedan)
 * Dimensions: ~6.1 ft wide × 15.6 ft long × 4.7 ft tall
 * Faces +Z (toward street).
 */
function createToyotaCamry() {
  const car = new THREE.Group();
  car.name = 'toyota_camry';

  const paintMat = createMaterial(0x181b20, 0.18, 0.55);
  const darkTrimMat = createMaterial(0x13161a, 0.72, 0.18);
  const glassMat = createMaterial(0x101720, 0.08, 0.85, { transparent: true, opacity: 0.84 });
  const chromeMat = createMaterial(0xd2d6dc, 0.16, 0.92);
  const headlightMat = createMaterial(0xf5f9ff, 0.1, 0.2, { emissive: 0xcbe0ff, emissiveIntensity: 0.5 });
  const taillightMat = createMaterial(0xc01b22, 0.2, 0.3, { emissive: 0x8a0d14, emissiveIntensity: 0.42 });
  const silverColor = 0xbec4cc;

  // Lower body
  const lowerBody = enableShadows(
    new THREE.Mesh(new THREE.BoxGeometry(6.0, 1.62, 15.4), paintMat)
  );
  lowerBody.position.set(0, 1.85, 0);
  car.add(lowerBody);

  // Hood slope
  const hood = enableShadows(
    new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.28, 4.4), paintMat)
  );
  hood.position.set(0, 2.7, 5.15);
  hood.rotation.x = 0.05;
  car.add(hood);

  // Front grille
  const grille = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.76, 0.16), darkTrimMat);
  grille.position.set(0, 1.52, 7.72);
  car.add(grille);

  const grilleBar = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 0.2), chromeMat);
  grilleBar.position.set(0, 1.86, 7.73);
  car.add(grilleBar);

  // Sedan cabin greenhouse
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-4.7, 2.62);
  cabinShape.lineTo(-2.35, 4.55);
  cabinShape.lineTo(1.7, 4.55);
  cabinShape.lineTo(3.85, 2.62);
  cabinShape.closePath();

  const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 5.05,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.14,
    bevelSegments: 2,
  });
  cabinGeo.rotateY(Math.PI / 2);
  cabinGeo.translate(-2.525, 0, 0);
  const cabin = enableShadows(new THREE.Mesh(cabinGeo, paintMat));
  car.add(cabin);

  // Windows
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.08, 2.75), glassMat);
  windshield.position.set(0, 3.6, 2.75);
  windshield.rotation.x = 0.74;
  car.add(windshield);

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.08, 2.95), glassMat);
  rearGlass.position.set(0, 3.56, -3.5);
  rearGlass.rotation.x = -0.7;
  car.add(rearGlass);

  const sideGlassL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.25, 5.55), glassMat);
  sideGlassL.position.set(-2.66, 3.55, -0.35);
  car.add(sideGlassL);
  const sideGlassR = sideGlassL.clone();
  sideGlassR.position.x = 2.66;
  car.add(sideGlassR);

  // Chrome window trim accents
  const trimBottomL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 5.85), chromeMat);
  trimBottomL.position.set(-2.7, 2.92, -0.35);
  car.add(trimBottomL);
  const trimBottomR = trimBottomL.clone();
  trimBottomR.position.x = 2.7;
  car.add(trimBottomR);

  const trimTopL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 4.15), chromeMat);
  trimTopL.position.set(-2.7, 4.22, -0.3);
  car.add(trimTopL);
  const trimTopR = trimTopL.clone();
  trimTopR.position.x = 2.7;
  car.add(trimTopR);

  // B-pillar
  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.28, 0.24), darkTrimMat);
  pillarL.position.set(-2.68, 3.56, -0.1);
  car.add(pillarL);
  const pillarR = pillarL.clone();
  pillarR.position.x = 2.68;
  car.add(pillarR);

  // Trunk deck
  const trunk = enableShadows(
    new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.24, 3.1), paintMat)
  );
  trunk.position.set(0, 2.66, -6.15);
  car.add(trunk);

  // Side mirrors
  const mirrorL = createSideMirror(paintMat, glassMat, -1);
  mirrorL.position.set(-2.82, 2.86, 2.45);
  car.add(mirrorL);
  const mirrorR = createSideMirror(paintMat, glassMat, 1);
  mirrorR.position.set(2.82, 2.86, 2.45);
  car.add(mirrorR);

  // Headlights & taillights
  const hlL = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.34, 0.18), headlightMat);
  hlL.position.set(-2.15, 2.18, 7.72);
  car.add(hlL);
  const hlR = hlL.clone();
  hlR.position.x = 2.15;
  car.add(hlR);

  const tlL = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.36, 0.18), taillightMat);
  tlL.position.set(-2.05, 2.25, -7.72);
  car.add(tlL);
  const tlR = tlL.clone();
  tlR.position.x = 2.05;
  car.add(tlR);

  // Rear license plate recess accent
  const plate = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 0.08), createMaterial(0xe6e8eb, 0.5, 0.1));
  plate.position.set(0, 1.95, -7.73);
  car.add(plate);

  // Silver alloy wheels
  addWheelSet(
    car,
    [
      [-2.94, 1.15, 4.9],
      [2.94, 1.15, 4.9],
      [-2.94, 1.15, -4.85],
      [2.94, 1.15, -4.85],
    ],
    1.15,
    0.72,
    silverColor,
    5
  );

  return car;
}

/**
 * 3. Junky old beater Subaru Outback (boxy wagon with gold wheels)
 * Dimensions: ~5.9 ft wide × 15.2 ft long × 5.2 ft tall
 * Faces +Z (toward street).
 */
function createBeaterOutback() {
  const car = new THREE.Group();
  car.name = 'subaru_outback_beater';

  const bodyMat = createMaterial(0x6f7568, 0.72, 0.12); // faded weathered olive-gray
  const claddingMat = createMaterial(0x4a4d46, 0.85, 0.08); // dull lower cladding
  const primerHoodMat = createMaterial(0x8e5638, 0.92, 0.05); // mismatched rusty/primer hood
  const rustPatchMat = createMaterial(0x7c3e26, 0.95, 0.04); // rust patch
  const ductTapeMat = createMaterial(0x9ca1a6, 0.48, 0.35); // silver duct tape quirk
  const cardboardMat = createMaterial(0xb49567, 0.95, 0.0); // cardboard taped window patch
  const darkTrimMat = createMaterial(0x232528, 0.8, 0.15);
  const glassMat = createMaterial(0x1f282e, 0.25, 0.45, { transparent: true, opacity: 0.76 });
  const foggyHeadlightMat = createMaterial(0xd8d2b8, 0.75, 0.05, { emissive: 0x6b6446, emissiveIntensity: 0.18 });
  const taillightMat = createMaterial(0x8f2326, 0.55, 0.15);
  const goldColor = 0xc89b38;

  // Lower body
  const lowerBody = enableShadows(
    new THREE.Mesh(new THREE.BoxGeometry(5.85, 1.78, 14.9), bodyMat)
  );
  lowerBody.position.set(0, 1.98, 0);
  car.add(lowerBody);

  // Two-tone Outback lower cladding band
  const cladding = new THREE.Mesh(new THREE.BoxGeometry(5.94, 0.65, 14.8), claddingMat);
  cladding.position.set(0, 1.4, 0);
  car.add(cladding);

  // Mismatched rusty/primer hood
  const hood = enableShadows(
    new THREE.Mesh(new THREE.BoxGeometry(5.55, 0.24, 4.35), primerHoodMat)
  );
  hood.position.set(0, 2.9, 5.15);
  hood.rotation.x = 0.04;
  car.add(hood);

  // Rust patch on front-left fender
  const rustPatch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 1.45), rustPatchMat);
  rustPatch.position.set(-2.94, 2.15, 4.9);
  car.add(rustPatch);

  // Boxy wagon greenhouse
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-7.15, 2.82);
  cabinShape.lineTo(-6.35, 4.98);
  cabinShape.lineTo(2.15, 4.98);
  cabinShape.lineTo(3.85, 2.82);
  cabinShape.closePath();

  const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 5.15,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.1,
    bevelSegments: 1,
  });
  cabinGeo.rotateY(Math.PI / 2);
  cabinGeo.translate(-2.575, 0, 0);
  const cabin = enableShadows(new THREE.Mesh(cabinGeo, bodyMat));
  car.add(cabin);

  // Roof rack rails & crossbars
  const railGeo = new THREE.BoxGeometry(0.14, 0.16, 8.2);
  const railL = enableShadows(new THREE.Mesh(railGeo, darkTrimMat));
  railL.position.set(-2.15, 5.14, -2.1);
  car.add(railL);
  const railR = railL.clone();
  railR.position.x = 2.15;
  car.add(railR);

  for (const zOff of [1.1, -1.9, -4.9]) {
    const crossbar = enableShadows(new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.09, 0.16), darkTrimMat));
    crossbar.position.set(0, 5.22, zOff);
    car.add(crossbar);
  }

  // Windows
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(4.95, 0.08, 2.55), glassMat);
  windshield.position.set(0, 3.88, 2.95);
  windshield.rotation.x = 0.88;
  car.add(windshield);

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.08, 2.05), glassMat);
  rearGlass.position.set(0, 3.88, -6.78);
  rearGlass.rotation.x = -1.2;
  car.add(rearGlass);

  const sideGlassL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.48, 8.3), glassMat);
  sideGlassL.position.set(-2.68, 3.86, -2.1);
  car.add(sideGlassL);
  const sideGlassR = sideGlassL.clone();
  sideGlassR.position.x = 2.68;
  car.add(sideGlassR);

  // Cardboard + duct-tape patch on rear driver-side window
  const cardboard = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.28, 2.35), cardboardMat);
  cardboard.position.set(-2.7, 3.84, -4.85);
  car.add(cardboard);

  const tapeTop = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 2.55), ductTapeMat);
  tapeTop.position.set(-2.71, 4.46, -4.85);
  tapeTop.rotation.x = 0.04;
  car.add(tapeTop);

  const tapeDiag = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 1.85), ductTapeMat);
  tapeDiag.position.set(-2.71, 3.84, -3.72);
  tapeDiag.rotation.x = 1.42;
  car.add(tapeDiag);

  // Slightly crooked front bumper with duct tape holding right corner
  const frontBumper = enableShadows(
    new THREE.Mesh(new THREE.BoxGeometry(5.98, 0.72, 0.55), claddingMat)
  );
  frontBumper.position.set(0.06, 1.26, 7.5);
  frontBumper.rotation.z = -0.055; // visibly sagging/crooked
  frontBumper.rotation.y = 0.02;
  car.add(frontBumper);

  const bumperTape = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 0.25), ductTapeMat);
  bumperTape.position.set(2.58, 1.56, 7.55);
  bumperTape.rotation.z = -0.35;
  car.add(bumperTape);

  // Foggy headlights & grille
  const grille = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.62, 0.14), darkTrimMat);
  grille.position.set(0, 2.24, 7.46);
  car.add(grille);

  const hlL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.44, 0.16), foggyHeadlightMat);
  hlL.position.set(-2.05, 2.28, 7.46);
  car.add(hlL);
  const hlR = hlL.clone();
  hlR.position.x = 2.05;
  car.add(hlR);

  // Rear taillights
  const tlL = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.65, 0.16), taillightMat);
  tlL.position.set(-2.3, 2.38, -7.46);
  car.add(tlL);
  const tlR = tlL.clone();
  tlR.position.x = 2.3;
  car.add(tlR);

  // Side mirrors (one slightly mismatched black)
  const mirrorL = createSideMirror(darkTrimMat, glassMat, -1);
  mirrorL.position.set(-2.82, 3.05, 2.35);
  car.add(mirrorL);
  const mirrorR = createSideMirror(bodyMat, glassMat, 1);
  mirrorR.position.set(2.82, 3.05, 2.35);
  car.add(mirrorR);

  // Gold wheels (weathered Subaru style)
  addWheelSet(
    car,
    [
      [-2.86, 1.18, 4.75],
      [2.86, 1.18, 4.75],
      [-2.86, 1.18, -4.6],
      [2.86, 1.18, -4.6],
    ],
    1.18,
    0.7,
    goldColor,
    5
  );

  return car;
}

/**
 * Creates the 3 parked vehicles on the south concrete driveway at true 1:1 scale.
 * Driveway bounds: x = 28.7..54.5, z = -14.0..39.5 (facing +Z toward street).
 */
export function createDrivewayCars() {
  const group = new THREE.Group();
  group.name = 'driveway_cars';

  // 1. Blue Subaru BRZ (front/north side of driveway)
  const brz = createSubaruBRZ();
  brz.position.set(34.5, 0, 15.0);
  group.add(brz);

  // 2. Black Toyota Camry (front/south side, beside the BRZ)
  const camry = createToyotaCamry();
  camry.position.set(44.5, 0, 16.0);
  group.add(camry);

  // 3. Junky old beater Subaru Outback (further back, next to Bedroom 3)
  const outback = createBeaterOutback();
  outback.position.set(39.0, 0, -3.5);
  group.add(outback);

  return { group };
}
