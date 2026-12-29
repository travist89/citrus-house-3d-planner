import * as THREE from 'three';
import { BACK_PATIO_POST_XS, BACK_PATIO_BEAM_Z } from '../houseData.js';

function createBeachBallTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const colors = ['#ff3b30', '#ffffff', '#007aff', '#ffffff', '#ffcc00', '#ffffff'];
  const stripeW = canvas.width / colors.length;
  colors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(i * stripeW, 0, stripeW + 1, canvas.height);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFlamingoFloatie() {
  const g = new THREE.Group();
  const pinkMat = new THREE.MeshStandardMaterial({
    color: 0xff4fa3,
    roughness: 0.25,
    metalness: 0.05,
  });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.4 });

  // Main inflatable ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.36, 14, 28), pinkMat);
  ring.rotation.x = Math.PI / 2;
  ring.castShadow = true;
  ring.receiveShadow = true;
  g.add(ring);

  // Inner subtle flat bottom floor
  const floor = new THREE.Mesh(new THREE.CircleGeometry(0.82, 20), pinkMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.14;
  g.add(floor);

  // Neck curve
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.2, 1.05),
    new THREE.Vector3(0, 0.9, 1.25),
    new THREE.Vector3(0, 1.55, 1.1),
    new THREE.Vector3(0, 1.78, 0.85),
  ]);
  const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 14, 0.16, 10, false), pinkMat);
  neck.castShadow = true;
  g.add(neck);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), pinkMat);
  head.position.set(0, 1.82, 0.78);
  head.castShadow = true;
  g.add(head);

  // Beak (white base + black tip)
  const beakBase = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 10), whiteMat);
  beakBase.rotation.x = -Math.PI / 2 - 0.35;
  beakBase.position.set(0, 1.76, 0.56);
  g.add(beakBase);

  const beakTip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.18, 10), blackMat);
  beakTip.rotation.x = -Math.PI / 2 - 0.75;
  beakTip.position.set(0, 1.66, 0.44);
  g.add(beakTip);

  // Eyes
  const eyeGeo = new THREE.SphereGeometry(0.035, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, blackMat);
  eyeL.position.set(-0.15, 1.87, 0.68);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.15;
  g.add(eyeL, eyeR);

  // Wings
  const wingGeo = new THREE.SphereGeometry(0.38, 10, 8);
  wingGeo.scale(0.35, 0.65, 1.45);
  const wingL = new THREE.Mesh(wingGeo, pinkMat);
  wingL.position.set(-1.18, 0.35, -0.05);
  wingL.rotation.z = 0.35;
  const wingR = wingL.clone();
  wingR.position.x = 1.18;
  wingR.rotation.z = -0.35;
  g.add(wingL, wingR);

  // Tail
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.55, 10), pinkMat);
  tail.rotation.x = -Math.PI / 2 + 0.45;
  tail.position.set(0, 0.36, -1.28);
  g.add(tail);

  return g;
}

function createDonutFloatie() {
  const g = new THREE.Group();
  const doughMat = new THREE.MeshStandardMaterial({ color: 0xe6b87d, roughness: 0.45 });
  const icingMat = new THREE.MeshStandardMaterial({ color: 0xff80b5, roughness: 0.25 });

  const dough = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.36, 14, 28), doughMat);
  dough.rotation.x = Math.PI / 2;
  dough.castShadow = true;
  dough.receiveShadow = true;
  g.add(dough);

  const icing = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.34, 14, 28), icingMat);
  icing.rotation.x = Math.PI / 2;
  icing.position.y = 0.08;
  icing.scale.set(1.01, 1.01, 0.78);
  g.add(icing);

  const sprinkleColors = [0xffeb3b, 0x00e5ff, 0xffffff, 0x76ff03, 0xff5252];
  const sprinkleGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.14, 6);
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2 + (i % 3) * 0.08;
    const r = 0.85 + ((i * 37) % 10) * 0.032;
    const mat = new THREE.MeshStandardMaterial({
      color: sprinkleColors[i % sprinkleColors.length],
      roughness: 0.3,
    });
    const sp = new THREE.Mesh(sprinkleGeo, mat);
    sp.position.set(Math.cos(angle) * r, 0.34, Math.sin(angle) * r);
    sp.rotation.set(Math.PI / 2, angle + 0.5, (i % 5) * 0.4);
    g.add(sp);
  }

  return g;
}

function createBeachBall() {
  const g = new THREE.Group();
  const ballMat = new THREE.MeshStandardMaterial({
    map: createBeachBallTexture(),
    roughness: 0.22,
    metalness: 0.05,
  });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.58, 20, 16), ballMat);
  ball.castShadow = true;
  g.add(ball);

  const capMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.05, 12), capMat);
  capTop.position.y = 0.56;
  const capBot = capTop.clone();
  capBot.position.y = -0.56;
  g.add(capTop, capBot);

  return g;
}

function createLoungeChair(towelColor) {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.4 });
  const slatMat = new THREE.MeshStandardMaterial({ color: 0xe6e6e6, roughness: 0.5 });
  const towelMat = new THREE.MeshStandardMaterial({ color: towelColor, roughness: 0.85 });

  // Side rails
  const railGeo = new THREE.BoxGeometry(0.14, 0.14, 6.2);
  const railL = new THREE.Mesh(railGeo, frameMat);
  railL.position.set(-1.1, 0.9, 0);
  railL.castShadow = true;
  const railR = railL.clone();
  railR.position.x = 1.1;
  g.add(railL, railR);

  // Legs
  const legGeo = new THREE.BoxGeometry(0.14, 0.9, 0.14);
  const legPositions = [
    [-1.1, 0.45, -2.5],
    [1.1, 0.45, -2.5],
    [-1.1, 0.45, 2.5],
    [1.1, 0.45, 2.5],
  ];
  legPositions.forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeo, frameMat);
    leg.position.set(x, y, z);
    leg.castShadow = true;
    g.add(leg);
  });

  // Flat seat cushion / slats
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 3.8), slatMat);
  seat.position.set(0, 1.0, 1.1);
  seat.castShadow = true;
  seat.receiveShadow = true;
  g.add(seat);

  // Reclined backrest
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 2.5), slatMat);
  back.position.set(0, 1.55, -1.8);
  back.rotation.x = 0.52;
  back.castShadow = true;
  g.add(back);

  // Bright towel draped over seat & backrest
  const towelSeat = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.06, 3.2), towelMat);
  towelSeat.position.set(0, 1.11, 0.95);
  g.add(towelSeat);

  const towelBack = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.06, 2.0), towelMat);
  towelBack.position.set(0, 1.62, -1.68);
  towelBack.rotation.x = 0.52;
  g.add(towelBack);

  return g;
}

function createPatioUmbrella() {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.7 });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xd8d8d8, roughness: 0.35, metalness: 0.5 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.35, 16), baseMat);
  base.position.y = 0.175;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 7.6, 12), poleMat);
  pole.position.y = 3.8;
  pole.castShadow = true;
  g.add(pole);

  // Striped canopy via alternating wedge colors
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const stripes = 8;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#00a8cc' : '#ffffff';
    ctx.fillRect((i * canvas.width) / stripes, 0, canvas.width / stripes + 1, canvas.height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;

  const canopyMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.75,
    side: THREE.DoubleSide,
  });
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(4.2, 1.45, 8, 1, true), canopyMat);
  canopy.position.y = 7.25;
  canopy.castShadow = true;
  g.add(canopy);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), poleMat);
  finial.position.y = 8.0;
  g.add(finial);

  return g;
}

function createPartyCooler() {
  const g = new THREE.Group();
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x1565c0, roughness: 0.35 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.35 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.8 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x999999, roughness: 0.3, metalness: 0.7 });

  // Body
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.5, 1.6), blueMat);
  body.position.y = 1.05;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Lid
  const lid = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.32, 1.68), whiteMat);
  lid.position.y = 1.9;
  lid.castShadow = true;
  g.add(lid);

  // Latch
  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.08), whiteMat);
  latch.position.set(0, 1.65, 0.83);
  g.add(latch);

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.18, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const wL = new THREE.Mesh(wheelGeo, wheelMat);
  wL.position.set(-1.32, 0.32, -0.45);
  const wR = wL.clone();
  wR.position.x = 1.32;
  g.add(wL, wR);

  // Front feet
  const footGeo = new THREE.BoxGeometry(0.25, 0.3, 0.25);
  const fL = new THREE.Mesh(footGeo, wheelMat);
  fL.position.set(-1.05, 0.15, 0.55);
  const fR = fL.clone();
  fR.position.x = 1.05;
  g.add(fL, fR);

  // Pull handle
  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8), metalMat);
  handleBar.rotation.z = Math.PI / 2;
  handleBar.position.set(0, 2.7, -0.82);
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8), metalMat);
  postL.position.set(-0.45, 2.1, -0.82);
  const postR = postL.clone();
  postR.position.x = 0.45;
  g.add(handleBar, postL, postR);

  return g;
}

function createStringLights() {
  const g = new THREE.Group();
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x222222 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3c4,
    emissive: 0xffc857,
    emissiveIntensity: 1.8,
    roughness: 0.2,
  });
  const bulbGeo = new THREE.SphereGeometry(0.16, 10, 8);

  const bz = BACK_PATIO_BEAM_Z;
  const [p0, p1, p2, p3] = BACK_PATIO_POST_XS;
  const spans = [
    [new THREE.Vector3(p0, 7.6, bz), new THREE.Vector3(p1, 7.6, bz), 0.75, 10],
    [new THREE.Vector3(p1, 7.6, bz), new THREE.Vector3(p2, 7.6, bz), 0.75, 10],
    [new THREE.Vector3(p2, 7.6, bz), new THREE.Vector3(p3, 7.6, bz), 0.75, 10],
    [new THREE.Vector3(p3, 7.6, bz), new THREE.Vector3(30.0, 7.1, -34.0), 0.85, 9],
    [new THREE.Vector3(p2, 7.6, bz), new THREE.Vector3(24.0, 7.1, -34.0), 1.15, 10],
  ];

  spans.forEach(([start, end, sag, count]) => {
    const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
    mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.025, 6, false), wireMat);
    g.add(tube);

    for (let i = 1; i < count; i++) {
      const t = i / count;
      const p = curve.getPoint(t);
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(p.x, p.y - 0.14, p.z);
      g.add(bulb);
    }
  });

  return g;
}

function createTikiTorch() {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x9c7244, roughness: 0.85 });
  const weaveMat = new THREE.MeshStandardMaterial({ color: 0x7a542e, roughness: 0.9 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.5, metalness: 0.5 });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.2, 8), poleMat);
  pole.position.y = 2.6;
  pole.castShadow = true;
  g.add(pole);

  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.13, 0.75, 8), weaveMat);
  basket.position.y = 5.2;
  basket.castShadow = true;
  g.add(basket);

  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.2, 10), capMat);
  cup.position.y = 5.6;
  g.add(cup);

  const outerFlameMat = new THREE.MeshBasicMaterial({ color: 0xff8c1a });
  const innerFlameMat = new THREE.MeshBasicMaterial({ color: 0xfff08a });

  const outerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.62, 8), outerFlameMat);
  outerFlame.position.y = 5.98;
  const innerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.36, 8), innerFlameMat);
  innerFlame.position.y = 5.88;
  g.add(outerFlame, innerFlame);

  const flameGroup = new THREE.Group();
  flameGroup.position.y = 5.68;
  outerFlame.position.y = 0.3;
  innerFlame.position.y = 0.2;
  flameGroup.add(outerFlame, innerFlame);
  g.add(flameGroup);

  return { group: g, flame: flameGroup };
}

export function createPoolPartyDecor() {
  const group = new THREE.Group();
  group.name = 'PoolPartyDecor';
  group.visible = false;

  // 1. Pool Floaties inside the real-scale kidney-bean pool centered at (42.5, 0, -60.5)
  const flamingo = createFlamingoFloatie();
  flamingo.position.set(41.0, 0.15, -67.5);
  flamingo.rotation.y = 0.65;
  group.add(flamingo);

  const donut = createDonutFloatie();
  donut.position.set(44.0, 0.15, -51.5);
  group.add(donut);

  const beachBall = createBeachBall();
  beachBall.position.set(42.5, 0.42, -59.0);
  group.add(beachBall);

  // 2. Poolside Lounge Setup on the wider SE terracotta deck pad (matching aerial imagery)
  const chair1 = createLoungeChair(0x00bcd4); // bright turquoise
  chair1.position.set(55.5, 0, -76.5);
  chair1.rotation.y = -Math.PI * 0.45;
  group.add(chair1);

  const chair2 = createLoungeChair(0xff6f61); // bright coral
  chair2.position.set(55.5, 0, -72.0);
  chair2.rotation.y = -Math.PI * 0.52;
  group.add(chair2);

  const umbrella = createPatioUmbrella();
  umbrella.position.set(56.5, 0, -67.5);
  group.add(umbrella);

  const cooler = createPartyCooler();
  cooler.position.set(-4.5, 0, -21.5);
  cooler.rotation.y = 0.35;
  group.add(cooler);

  // 3. Festoon Patio String Lights
  const stringLights = createStringLights();
  group.add(stringLights);

  // 4. Tiki Torches around outer edge of real-scale pool deck
  const torchPositions = [
    [24.5, 0, -42.0],
    [25.0, 0, -78.0],
    [58.5, 0, -44.0],
    [58.5, 0, -81.5],
  ];
  const flames = [];
  torchPositions.forEach(([x, y, z], i) => {
    const { group: torch, flame } = createTikiTorch();
    torch.position.set(x, y, z);
    torch.rotation.y = i * 1.1;
    group.add(torch);
    flames.push(flame);
  });

  function setTheme(themeId) {
    group.visible = themeId === 'pool_party';
  }

  function update(time) {
    if (!group.visible) return;
    const t = typeof time === 'number' ? time : 0;

    // Gentle bobbing & slow drift anchored to each floatie's true water position
    flamingo.position.y = 0.15 + Math.sin(t * 1.4) * 0.06;
    flamingo.position.x = 41.0 + Math.sin(t * 0.35) * 0.35;
    flamingo.position.z = -67.5 + Math.cos(t * 0.28) * 0.25;
    flamingo.rotation.y = 0.65 + Math.sin(t * 0.22) * 0.25;
    flamingo.rotation.z = Math.sin(t * 1.1) * 0.04;

    donut.position.y = 0.15 + Math.sin(t * 1.6 + 1.5) * 0.05;
    donut.position.x = 44.0 + Math.cos(t * 0.3) * 0.3;
    donut.position.z = -51.5 + Math.sin(t * 0.25) * 0.25;
    donut.rotation.y = t * 0.18;

    beachBall.position.y = 0.42 + Math.sin(t * 2.1 + 0.8) * 0.07;
    beachBall.position.x = 42.5 + Math.sin(t * 0.4 + 2.0) * 0.45;
    beachBall.position.z = -59.0 + Math.cos(t * 0.32) * 0.25;
    beachBall.rotation.x = t * 0.35;
    beachBall.rotation.z = t * 0.25;

    // Tiki flame flicker
    flames.forEach((flame, idx) => {
      const f = t * 9.0 + idx * 2.1;
      const sx = 0.92 + Math.sin(f) * 0.08 + Math.cos(f * 1.7) * 0.05;
      const sy = 0.9 + Math.sin(f * 1.3 + 0.5) * 0.18;
      flame.scale.set(sx, sy, sx);
      flame.rotation.z = Math.sin(f * 0.9) * 0.08;
    });
  }

  return { group, setTheme, update };
}
