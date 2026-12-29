import { getSunMoonPosition } from '../solarCompass.js';

export const PROTOTYPE_INFO = {
  id: 'proto1',
  label: '1. Chico Realism',
  description:
    'Instanced 3D grass blades, Chico valley oaks, dense pool-fence hedges, realistic 24h sun/moon/stars sky dome',
};

const TWO_PI = Math.PI * 2;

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

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(t) {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

/**
 * Merges an array of non-indexed or indexed BufferGeometries (position, normal, uv)
 * into one single BufferGeometry for minimal draw calls.
 */
function mergeGeometries(THREE, geometries) {
  const nonIndexed = geometries.map((g) => (g.index ? g.toNonIndexed() : g));
  let totalVerts = 0;
  for (const g of nonIndexed) {
    totalVerts += g.attributes.position.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);

  let offset = 0;
  for (const g of nonIndexed) {
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    const uv = g.attributes.uv;
    const count = pos.count;

    positions.set(pos.array, offset * 3);
    if (norm) {
      normals.set(norm.array, offset * 3);
    }
    if (uv) {
      uvs.set(uv.array, offset * 2);
    }
    offset += count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Procedural botanical leaf-sprig texture for oak/sycamore crowns and dense privet/ivy hedges.
 */
function createLeafSprigTexture(THREE, variant = 'oak') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  // Subtle central twig
  ctx.strokeStyle = variant === 'hedge' ? '#4a5a32' : '#5e4934';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(size * 0.5, size * 0.94);
  ctx.quadraticCurveTo(size * 0.48, size * 0.55, size * 0.52, size * 0.16);
  ctx.stroke();

  const drawLeaf = (cx, cy, rx, ry, angle, shade) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    // Grayscale/white tinted leaf so instanceColor / material color controls seasonal tint cleanly
    const g = Math.round(215 + shade * 40);
    const r = Math.round(205 + shade * 35);
    const b = Math.round(190 + shade * 30);
    ctx.fillStyle = `rgb(${r},${g},${b})`;

    ctx.beginPath();
    if (variant === 'oak') {
      // Lobed Chico Valley Oak leaf silhouette
      ctx.moveTo(0, ry);
      ctx.bezierCurveTo(-rx * 0.75, ry * 0.65, -rx * 1.05, ry * 0.25, -rx * 0.65, ry * 0.05);
      ctx.bezierCurveTo(-rx * 1.1, -ry * 0.15, -rx * 0.9, -ry * 0.55, -rx * 0.45, -ry * 0.48);
      ctx.bezierCurveTo(-rx * 0.6, -ry * 0.85, -rx * 0.2, -ry * 1.02, 0, -ry);
      ctx.bezierCurveTo(rx * 0.2, -ry * 1.02, rx * 0.6, -ry * 0.85, rx * 0.45, -ry * 0.48);
      ctx.bezierCurveTo(rx * 0.9, -ry * 0.55, rx * 1.1, -ry * 0.15, rx * 0.65, ry * 0.05);
      ctx.bezierCurveTo(rx * 1.05, ry * 0.25, rx * 0.75, ry * 0.65, 0, ry);
    } else {
      // Crisp oval privet / ivy leaf
      ctx.moveTo(0, ry);
      ctx.quadraticCurveTo(-rx * 1.05, 0, 0, -ry);
      ctx.quadraticCurveTo(rx * 1.05, 0, 0, ry);
    }
    ctx.closePath();
    ctx.fill();

    // Central vein highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, ry * 0.75);
    ctx.lineTo(0, -ry * 0.75);
    ctx.stroke();
    ctx.restore();
  };

  const leaves =
    variant === 'oak'
      ? [
          [0.5, 0.22, 0.14, 0.2, 0.08, 0.9],
          [0.32, 0.34, 0.13, 0.18, -0.68, 0.65],
          [0.68, 0.33, 0.13, 0.18, 0.62, 0.8],
          [0.26, 0.54, 0.14, 0.19, -0.95, 0.45],
          [0.74, 0.52, 0.14, 0.19, 0.92, 0.7],
          [0.44, 0.48, 0.12, 0.16, -0.25, 1.0],
          [0.59, 0.58, 0.12, 0.17, 0.35, 0.55],
          [0.34, 0.74, 0.13, 0.17, -0.78, 0.35],
          [0.66, 0.75, 0.13, 0.17, 0.75, 0.5],
        ]
      : [
          [0.5, 0.18, 0.1, 0.15, 0.04, 0.95],
          [0.35, 0.28, 0.09, 0.14, -0.58, 0.7],
          [0.65, 0.28, 0.09, 0.14, 0.58, 0.85],
          [0.27, 0.45, 0.1, 0.15, -0.82, 0.5],
          [0.73, 0.45, 0.1, 0.15, 0.82, 0.75],
          [0.45, 0.42, 0.09, 0.13, -0.18, 1.0],
          [0.57, 0.53, 0.09, 0.14, 0.26, 0.65],
          [0.31, 0.64, 0.1, 0.14, -0.74, 0.4],
          [0.69, 0.64, 0.1, 0.14, 0.74, 0.55],
          [0.46, 0.76, 0.09, 0.13, -0.28, 0.45],
          [0.56, 0.78, 0.09, 0.13, 0.38, 0.6],
        ];

  for (const [lx, ly, rx, ry, ang, shade] of leaves) {
    drawLeaf(lx * size, ly * size, rx * size, ry * size, ang, shade);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Soft radial particle texture for snow, fog wisps, and sun/moon glow sprites.
 */
function createSoftGlowTexture(THREE, innerAlpha = 1.0, falloff = 2.0) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, `rgba(255,255,255,${innerAlpha})`);
  grad.addColorStop(0.35, `rgba(255,255,255,${(innerAlpha * 0.55).toFixed(3)})`);
  grad.addColorStop(Math.min(0.95, 0.6 + 0.15 / falloff), 'rgba(255,255,255,0.12)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Subtle cratered moon disc texture.
 */
function createMoonTexture(THREE) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const rand = mulberry32(3974);
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.44;

  const grad = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.1, cx, cy, r);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.75, '#e8eef8');
  grad.addColorStop(1, '#bcc9df');

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TWO_PI);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TWO_PI);
  ctx.clip();

  // Subtle maria & craters
  for (let i = 0; i < 24; i++) {
    const a = rand() * TWO_PI;
    const dist = Math.sqrt(rand()) * r * 0.8;
    const cr = r * (0.06 + rand() * 0.16);
    ctx.fillStyle = `rgba(115, 132, 162, ${(0.08 + rand() * 0.14).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, cr, 0, TWO_PI);
    ctx.fill();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a 3-blade curved grass tuft BufferGeometry with root-to-tip vertex colors.
 */
function createGrassTuftGeometry(THREE) {
  const positions = [];
  const normals = [];
  const colors = [];

  const blades = [
    { angle: 0.0, offset: 0.04, tilt: 0.22, height: 1.0, width: 0.11 },
    { angle: 2.15, offset: 0.07, tilt: 0.34, height: 0.86, width: 0.095 },
    { angle: 4.35, offset: 0.06, tilt: 0.28, height: 0.92, width: 0.1 },
  ];
  const segments = 3;

  for (const b of blades) {
    const cosA = Math.cos(b.angle);
    const sinA = Math.sin(b.angle);
    const ox = cosA * b.offset;
    const oz = sinA * b.offset;

    const ringVerts = [];
    for (let s = 0; s <= segments; s++) {
      const t = s / segments;
      const w = b.width * (1 - t * 0.88) * 0.5;
      const y = t * b.height;
      const bend = t * t * b.tilt;
      const cx = ox + cosA * bend;
      const cz = oz + sinA * bend;

      // Tangent across blade width
      const tx = -sinA * w;
      const tz = cosA * w;

      // Root-to-tip ambient occlusion shading
      const shade = 0.44 + t * 0.68;

      // Normal roughly perpendicular to blade face & tilted slightly up
      const nx = cosA * 0.75;
      const ny = 0.55;
      const nz = sinA * 0.75;
      const nLen = Math.hypot(nx, ny, nz) || 1;

      ringVerts.push({
        lx: cx - tx,
        rx: cx + tx,
        y,
        lz: cz - tz,
        rz: cz + tz,
        shade,
        nx: nx / nLen,
        ny: ny / nLen,
        nz: nz / nLen,
      });
    }

    for (let s = 0; s < segments; s++) {
      const a = ringVerts[s];
      const c = ringVerts[s + 1];

      if (s < segments - 1) {
        // Triangle 1
        positions.push(a.lx, a.y, a.lz, a.rx, a.y, a.rz, c.lx, c.y, c.lz);
        normals.push(a.nx, a.ny, a.nz, a.nx, a.ny, a.nz, c.nx, c.ny, c.nz);
        colors.push(
          a.shade, a.shade, a.shade,
          a.shade, a.shade, a.shade,
          c.shade, c.shade, c.shade
        );
        // Triangle 2
        positions.push(a.rx, a.y, a.rz, c.rx, c.y, c.rz, c.lx, c.y, c.lz);
        normals.push(a.nx, a.ny, a.nz, c.nx, c.ny, c.nz, c.nx, c.ny, c.nz);
        colors.push(
          a.shade, a.shade, a.shade,
          c.shade, c.shade, c.shade,
          c.shade, c.shade, c.shade
        );
      } else {
        // Tapered tip triangle
        const tipX = (c.lx + c.rx) * 0.5;
        const tipZ = (c.lz + c.rz) * 0.5;
        positions.push(a.lx, a.y, a.lz, a.rx, a.y, a.rz, tipX, c.y, tipZ);
        normals.push(a.nx, a.ny, a.nz, a.nx, a.ny, a.nz, c.nx, c.ny, c.nz);
        colors.push(
          a.shade, a.shade, a.shade,
          a.shade, a.shade, a.shade,
          c.shade, c.shade, c.shade
        );
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Displaces an IcosahedronGeometry organically for realistic foliage crown clusters.
 */
function createOrganicClusterGeo(THREE, detail = 1, seed = 42) {
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const pos = geo.attributes.position;
  const rand = mulberry32(seed);
  const map = new Map();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const key = `${x.toFixed(3)}_${y.toFixed(3)}_${z.toFixed(3)}`;
    let jitter = map.get(key);
    if (jitter === undefined) {
      jitter = 0.84 + rand() * 0.34;
      map.set(key, jitter);
    }
    pos.setXYZ(i, x * jitter, y * (jitter * 0.92), z * jitter);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a crossed 2-plane sprig card geometry for crisp volumetric leaf clusters.
 */
function createCrossedSprigGeometry(THREE, width = 1.6, height = 1.6) {
  const p1 = new THREE.PlaneGeometry(width, height);
  p1.translate(0, height * 0.15, 0);
  const p2 = new THREE.PlaneGeometry(width, height);
  p2.rotateY(Math.PI * 0.48);
  p2.rotateZ(0.14);
  p2.translate(0, height * 0.15, 0);
  return mergeGeometries(THREE, [p1, p2]);
}

const SEASON_CONFIGS = {
  spring: {
    grassColors: [0x59a63c, 0x6fb848, 0x82c759, 0x4c9134],
    groundGrassTint: 0x73aa50,
    canopyColors: [0x60a844, 0x77bf55, 0x8ccf68, 0x4e9137],
    hedgeColors: [0x3d7d34, 0x4c9140, 0x356e2d],
    shrubColors: [0x4c8f3b, 0x5ea34a],
    lavenderBloom: 0.95,
    canopyScale: 1.0,
    leafSprigScale: 1.0,
    showBlossoms: true,
    barkColor: 0x5a4332,
  },
  summer: {
    grassColors: [0x4d8c37, 0x629b42, 0x7aa348, 0x3f782d],
    groundGrassTint: 0x83994d,
    canopyColors: [0x2d6b2b, 0x397d33, 0x488f3e, 0x255923],
    hedgeColors: [0x255924, 0x2f6b2c, 0x3a7a34],
    shrubColors: [0x2e662a, 0x3c7a36],
    lavenderBloom: 1.0,
    canopyScale: 1.06,
    leafSprigScale: 1.08,
    showBlossoms: false,
    barkColor: 0x503a2a,
  },
  pool_party: {
    grassColors: [0x4aa342, 0x5cb84f, 0x70c75d, 0x3e8f38],
    groundGrassTint: 0x64ab52,
    canopyColors: [0x2f7531, 0x3e8c3b, 0x4fa347, 0x276329],
    hedgeColors: [0x276327, 0x327830, 0x3f8a3c],
    shrubColors: [0x31702d, 0x428a3c],
    lavenderBloom: 1.0,
    canopyScale: 1.06,
    leafSprigScale: 1.1,
    showBlossoms: false,
    barkColor: 0x503a2a,
  },
  fall: {
    grassColors: [0x7e873c, 0x948d44, 0xa3914a, 0x6b7533],
    groundGrassTint: 0x8d8f44,
    canopyColors: [0xd97a29, 0xe8a835, 0xc44d24, 0xb83823],
    hedgeColors: [0x375e2c, 0x446b34, 0x4f7036],
    shrubColors: [0x6e6931, 0x825a2b],
    lavenderBloom: 0.35,
    canopyScale: 0.94,
    leafSprigScale: 0.92,
    showBlossoms: false,
    barkColor: 0x4d382a,
  },
  halloween: {
    grassColors: [0x4a5732, 0x5d6639, 0x3d4a2b, 0x68643c],
    groundGrassTint: 0x4e5c3b,
    canopyColors: [0xcc651f, 0xd98e2b, 0xa83b1e, 0x8c2e1c],
    hedgeColors: [0x274223, 0x314d29, 0x3a522e],
    shrubColors: [0x4c4a2b, 0x5e4226],
    lavenderBloom: 0.15,
    canopyScale: 0.88,
    leafSprigScale: 0.78,
    showBlossoms: false,
    barkColor: 0x3c2d23,
  },
  winter: {
    grassColors: [0x4c733e, 0x5c8549, 0x416336, 0x678a52],
    groundGrassTint: 0x54784a,
    canopyColors: [0x6b5c47, 0x7a6a52, 0x5e503d, 0x665b49],
    hedgeColors: [0x2b522a, 0x345e31, 0x3d6638],
    shrubColors: [0x3f5e3c, 0x4d6b47],
    lavenderBloom: 0.0,
    canopyScale: 0.18,
    leafSprigScale: 0.14,
    showBlossoms: false,
    barkColor: 0x483b32,
  },
  christmas: {
    grassColors: [0x3f6342, 0x4d734d, 0x365739, 0x577d56],
    groundGrassTint: 0x42634e,
    canopyColors: [0x5e5545, 0x6b604e, 0x524a3c, 0x645b4b],
    hedgeColors: [0x234a26, 0x2c572e, 0x356137],
    shrubColors: [0x355436, 0x426342],
    lavenderBloom: 0.0,
    canopyScale: 0.2,
    leafSprigScale: 0.16,
    showBlossoms: false,
    barkColor: 0x443830,
  },
};

// 24-hour atmosphere keyframes for Chico, CA (lat 39.74 N)
const TIME_KEYFRAMES = [
  {
    h: 0.0,
    top: 0x040814,
    mid: 0x0a1329,
    horizon: 0x13223d,
    fog: 0x0f1a2e,
    sunCol: 0x9ab8e8,
    sunInt: 0.44,
    hemiSky: 0x2c426e,
    hemiGround: 0x161d26,
    hemiInt: 0.36,
    fillCol: 0x4d6d9e,
    fillInt: 0.24,
    exposure: 0.88,
    stars: 1.0,
  },
  {
    h: 4.8,
    top: 0x0b132b,
    mid: 0x1c2547,
    horizon: 0x4a395e,
    fog: 0x332b45,
    sunCol: 0xb0a4d9,
    sunInt: 0.36,
    hemiSky: 0x444b78,
    hemiGround: 0x23202b,
    hemiInt: 0.4,
    fillCol: 0x6a6399,
    fillInt: 0.26,
    exposure: 0.9,
    stars: 0.65,
  },
  {
    h: 6.0,
    top: 0x2a5496,
    mid: 0x6d7aa8,
    horizon: 0xff9c69,
    fog: 0xe69f7a,
    sunCol: 0xffab6e,
    sunInt: 1.05,
    hemiSky: 0xaec2e6,
    hemiGround: 0x6b5647,
    hemiInt: 0.62,
    fillCol: 0x99b8e6,
    fillInt: 0.38,
    exposure: 1.0,
    stars: 0.08,
  },
  {
    h: 7.8,
    top: 0x3881d1,
    mid: 0x7cb9ed,
    horizon: 0xd1ebff,
    fog: 0xcce5fa,
    sunCol: 0xfff0d4,
    sunInt: 1.65,
    hemiSky: 0xdcf0ff,
    hemiGround: 0x7c8a66,
    hemiInt: 0.78,
    fillCol: 0xbde0ff,
    fillInt: 0.44,
    exposure: 1.05,
    stars: 0.0,
  },
  {
    h: 12.0,
    top: 0x246fcc,
    mid: 0x6db5f2,
    horizon: 0xc8e7ff,
    fog: 0xd2ebfc,
    sunCol: 0xfff5e0,
    sunInt: 2.0,
    hemiSky: 0xe8f5ff,
    hemiGround: 0x8f8767,
    hemiInt: 0.88,
    fillCol: 0xcce6ff,
    fillInt: 0.46,
    exposure: 1.1,
    stars: 0.0,
  },
  {
    h: 16.0,
    top: 0x2f75cc,
    mid: 0x78b5e8,
    horizon: 0xe6dec8,
    fog: 0xdfd9c8,
    sunCol: 0xffe4ad,
    sunInt: 1.85,
    hemiSky: 0xe6effa,
    hemiGround: 0x8f7b58,
    hemiInt: 0.82,
    fillCol: 0xffd7a8,
    fillInt: 0.44,
    exposure: 1.08,
    stars: 0.0,
  },
  {
    h: 18.0,
    top: 0x2a447d,
    mid: 0x8a5b73,
    horizon: 0xff7b47,
    fog: 0xe0895e,
    sunCol: 0xff8c4d,
    sunInt: 1.18,
    hemiSky: 0xd1989e,
    hemiGround: 0x614436,
    hemiInt: 0.62,
    fillCol: 0xb58cbf,
    fillInt: 0.36,
    exposure: 1.0,
    stars: 0.1,
  },
  {
    h: 19.3,
    top: 0x0e1938,
    mid: 0x232954,
    horizon: 0x5c3c5c,
    fog: 0x2b2540,
    sunCol: 0xaabde6,
    sunInt: 0.42,
    hemiSky: 0x455080,
    hemiGround: 0x22202b,
    hemiInt: 0.42,
    fillCol: 0x667aa8,
    fillInt: 0.28,
    exposure: 0.9,
    stars: 0.72,
  },
  {
    h: 21.0,
    top: 0x050a18,
    mid: 0x0c152e,
    horizon: 0x162442,
    fog: 0x111c33,
    sunCol: 0x9ab8e8,
    sunInt: 0.44,
    hemiSky: 0x2e4573,
    hemiGround: 0x181f29,
    hemiInt: 0.36,
    fillCol: 0x4d6d9e,
    fillInt: 0.24,
    exposure: 0.88,
    stars: 0.98,
  },
  {
    h: 24.0,
    top: 0x040814,
    mid: 0x0a1329,
    horizon: 0x13223d,
    fog: 0x0f1a2e,
    sunCol: 0x9ab8e8,
    sunInt: 0.44,
    hemiSky: 0x2c426e,
    hemiGround: 0x161d26,
    hemiInt: 0.36,
    fillCol: 0x4d6d9e,
    fillInt: 0.24,
    exposure: 0.88,
    stars: 1.0,
  },
];

export function createPrototype(ctx) {
  const {
    THREE,
    scene,
    renderer,
    hemiLight,
    sunLight,
    fillLight,
    grassMesh,
  } = ctx;

  // ---------------------------------------------------------------------------
  // Snapshot original scene state for clean restore in dispose()
  // ---------------------------------------------------------------------------
  const originalState = {
    background: scene?.background?.isColor
      ? scene.background.clone()
      : scene?.background ?? null,
    fog: scene?.fog ? scene.fog.clone() : null,
    hemiColor: hemiLight ? hemiLight.color.clone() : null,
    hemiGround: hemiLight ? hemiLight.groundColor.clone() : null,
    hemiInt: hemiLight ? hemiLight.intensity : null,
    sunPos: sunLight ? sunLight.position.clone() : null,
    sunColor: sunLight ? sunLight.color.clone() : null,
    sunInt: sunLight ? sunLight.intensity : null,
    fillPos: fillLight ? fillLight.position.clone() : null,
    fillColor: fillLight ? fillLight.color.clone() : null,
    fillInt: fillLight ? fillLight.intensity : null,
    exposure: renderer ? renderer.toneMappingExposure : null,
    grassColor: grassMesh?.material?.color
      ? grassMesh.material.color.clone()
      : null,
  };

  const group = new THREE.Group();
  group.name = 'proto1_ChicoRealism';

  const disposableGeos = new Set();
  const disposableMats = new Set();
  const disposableTexs = new Set();

  const trackGeo = (g) => {
    disposableGeos.add(g);
    return g;
  };
  const trackMat = (m) => {
    disposableMats.add(m);
    return m;
  };
  const trackTex = (t) => {
    disposableTexs.add(t);
    return t;
  };

  const rand = mulberry32(174095926);

  // Shared wind uniforms patched into grass, canopy, and hedge shaders
  const windUniforms = {
    uTime: { value: 0 },
    uWindStrength: { value: 0.55 },
  };

  function applyWindShader(material, { amplitude = 0.22, heightOffset = 0.0, heightScale = 1.0 } = {}) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = windUniforms.uTime;
      shader.uniforms.uWindStrength = windUniforms.uWindStrength;
      shader.vertexShader =
        `
        uniform float uTime;
        uniform float uWindStrength;
        ` + shader.vertexShader;

      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vec4 wpWind = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wpWind = instanceMatrix * wpWind;
        #endif
        float hMask = clamp((transformed.y - (${heightOffset.toFixed(2)})) * (${heightScale.toFixed(2)}), 0.0, 1.0);
        float gust = sin(uTime * 1.75 + wpWind.x * 0.19 + wpWind.z * 0.16)
                   + 0.45 * cos(uTime * 2.9 + wpWind.x * 0.42 - wpWind.z * 0.31);
        transformed.x += gust * hMask * hMask * (${amplitude.toFixed(3)}) * uWindStrength;
        transformed.z += sin(uTime * 1.45 + wpWind.z * 0.23) * hMask * hMask * (${(amplitude * 0.65).toFixed(3)}) * uWindStrength;
        `
      );
    };
  }

  // ---------------------------------------------------------------------------
  // 1. Sky Dome + Sun + Moon + Twinkling Stars
  // ---------------------------------------------------------------------------
  const skyGroup = new THREE.Group();
  skyGroup.name = 'skyAndCelestials';

  const skyUniforms = {
    uTopColor: { value: new THREE.Color(0x246fcc) },
    uMidColor: { value: new THREE.Color(0x6db5f2) },
    uHorizonColor: { value: new THREE.Color(0xc8e7ff) },
    uSunDir: { value: new THREE.Vector3(0.3, 0.8, 0.3).normalize() },
    uSunColor: { value: new THREE.Color(0xfff1cc) },
    uSunGlow: { value: 0.75 },
    uOvercast: { value: 0.0 },
  };

  const skyMat = trackMat(
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: skyUniforms,
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uSunGlow;
        uniform float uOvercast;
        varying vec3 vWorldDir;

        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = clamp(dir.y, -0.15, 1.0);
          float tLow = smoothstep(-0.04, 0.24, h);
          float tHigh = smoothstep(0.20, 0.88, h);

          vec3 col = mix(uHorizonColor, uMidColor, tLow);
          col = mix(col, uTopColor, tHigh);

          // Atmospheric sun scattering halo
          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
          float halo = pow(sunDot, 7.0) * 0.32 + pow(sunDot, 64.0) * 0.55;
          col += uSunColor * halo * uSunGlow * (1.0 - uOvercast * 0.85);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );

  const skyDome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(240, 32, 24)), skyMat);
  skyDome.renderOrder = -10;
  skyGroup.add(skyDome);

  // Visible Glowing Sun Disc + Corona Sprite
  const softGlowTex = trackTex(createSoftGlowTexture(THREE, 1.0, 2.2));
  const sunDiscMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfff8e2,
      fog: false,
      depthWrite: false,
    })
  );
  const sunDisc = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(6.2, 28)), sunDiscMat);
  const sunCoronaMat = trackMat(
    new THREE.SpriteMaterial({
      map: softGlowTex,
      color: 0xffdf9e,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  const sunCorona = new THREE.Sprite(sunCoronaMat);
  sunCorona.scale.set(34, 34, 1);
  const sunContainer = new THREE.Group();
  sunDisc.renderOrder = -8;
  sunCorona.renderOrder = -8;
  sunContainer.add(sunDisc);
  sunContainer.add(sunCorona);
  skyGroup.add(sunContainer);

  // Visible Moon Disc + Lunar Halo
  const moonTex = trackTex(createMoonTexture(THREE));
  const moonDiscMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: moonTex,
      color: 0xf0f5ff,
      transparent: true,
      fog: false,
      depthWrite: false,
    })
  );
  const moonDisc = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(4.6, 28)), moonDiscMat);
  const moonHaloMat = trackMat(
    new THREE.SpriteMaterial({
      map: softGlowTex,
      color: 0x9fc2ff,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  const moonHalo = new THREE.Sprite(moonHaloMat);
  moonHalo.scale.set(22, 22, 1);
  const moonContainer = new THREE.Group();
  moonDisc.renderOrder = -8;
  moonHalo.renderOrder = -8;
  moonContainer.add(moonDisc);
  moonContainer.add(moonHalo);
  skyGroup.add(moonContainer);

  // Twinkling Starfield (THREE.Points)
  const STAR_COUNT = 950;
  const starPositions = new Float32Array(STAR_COUNT * 3);
  const starColors = new Float32Array(STAR_COUNT * 3);
  const starPhases = new Float32Array(STAR_COUNT);
  const starSizes = new Float32Array(STAR_COUNT);

  const starPalette = [
    new THREE.Color(0xffffff),
    new THREE.Color(0xcde2ff),
    new THREE.Color(0xfff0d4),
    new THREE.Color(0xb8d4ff),
  ];

  for (let i = 0; i < STAR_COUNT; i++) {
    const theta = rand() * TWO_PI;
    const phi = Math.acos(0.06 + rand() * 0.94); // Upper hemisphere above horizon
    const r = 212 + rand() * 8;
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.cos(phi);
    starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const sc = starPalette[Math.floor(rand() * starPalette.length)];
    starColors[i * 3] = sc.r;
    starColors[i * 3 + 1] = sc.g;
    starColors[i * 3 + 2] = sc.b;

    starPhases[i] = rand() * TWO_PI;
    starSizes[i] = 1.6 + Math.pow(rand(), 2.2) * 3.8;
  }

  const starGeo = trackGeo(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('aColor', new THREE.BufferAttribute(starColors, 3));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));

  const starUniforms = {
    uTime: { value: 0 },
    uOpacity: { value: 0 },
  };

  const starMat = trackMat(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending,
      uniforms: starUniforms,
      vertexShader: `
        attribute vec3 aColor;
        attribute float aPhase;
        attribute float aSize;
        uniform float uTime;
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          vColor = aColor;
          vTwinkle = 0.65 + 0.35 * sin(uTime * 2.1 + aPhase);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (320.0 / max(-mv.z, 1.0));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          vec2 d = gl_PointCoord - vec2(0.5);
          float dist = length(d);
          if (dist > 0.5) discard;
          float alpha = smoothstep(0.5, 0.05, dist) * vTwinkle * uOpacity;
          gl_FragColor = vec4(vColor, alpha);
        }
      `,
    })
  );

  const starField = new THREE.Points(starGeo, starMat);
  starField.renderOrder = -9;
  skyGroup.add(starField);

  group.add(skyGroup);

  // ---------------------------------------------------------------------------
  // 2. Instanced 3D Grass Blades (~3,200 multi-blade tufts)
  // ---------------------------------------------------------------------------
  function isValidLawnPoint(x, z) {
    // Overall yard bounds (front lawn, north side yard, deeper backyard around pool)
    if (x < -39 || x > 60.2 || z < -89.2 || z > 38.0) return false;
    // Keep front/south-east street & east-of-driveway tidy
    if (x > 28.5 && z > -14.2) return false;
    // House main footprint + overhang buffer
    if (x >= -30.5 && x <= 29.5 && z >= -14.5 && z <= 14.5) return false;
    // Back bump-out (Laundry + Utility ½ Bath)
    if (x >= -2.8 && x <= 9.0 && z >= -18.0 && z <= -13.5) return false;
    // Front bay window alcove
    if (x >= -23.0 && x <= -12.0 && z >= 13.8 && z <= 16.8) return false;
    // Front covered brick porch
    if (x >= -29.8 && x <= 28.8 && z >= 13.8 && z <= 19.8) return false;
    // Front brick walkway
    if (x >= -4.6 && x <= 0.4 && z >= 19.0 && z <= 38.5) return false;
    // Existing front tree root dirt mound centered at (12.5, 26.5)
    if (Math.hypot(x - 12.5, z - 26.5) < 6.4) return false;
    // South Concrete Driveway (x: 28.7..54.5, z: -14.0..39.5)
    if (x >= 28.4 && x <= 55.0 && z >= -14.4 && z <= 40.0) return false;
    // Back brick patio + uncovered apron (x: -29.4..16.4, z: -23.4..-14.0)
    if (x >= -29.8 && x <= 16.8 && z >= -23.8 && z <= -13.8) return false;
    // Bed 3 covered back brick strip (x: 16.4..28.4, z: -20.4..-14.0)
    if (x >= 16.0 && x <= 28.8 && z >= -20.8 && z <= -13.8) return false;
    // Backyard brick path (x: 0.8..4.4, z: -46.7..-23.3)
    if (x >= 0.4 && x <= 4.8 && z >= -47.0 && z <= -23.0) return false;
    // Storage shed (-24.5, -42.2)
    if (x >= -29.0 && x <= -20.0 && z >= -46.0 && z <= -38.4) return false;
    // Mother-in-law back house (ADU) + side patio slab inside fenced NE corner
    if (x >= -20.8 && x <= 12.2 && z >= -83.5 && z <= -55.5) return false;
    // Real-scale Kidney Pool + terracotta deck (center 42.5, -60.5)
    if (x >= 24.5 && x <= 60.2 && z >= -84.2 && z <= -35.8) return false;
    // Fence lines themselves
    if (z >= -47.5 && z <= -45.5 && x >= -30.0 && x <= 13.5) return false;
    if (x >= 11.5 && x <= 13.5 && z >= -90.0 && z <= -46.0) return false;
    // 3D Ground Compass Rose in backyard lawn between brick walkway and pool
    if (Math.hypot(x - 16.0, z - -35.5) < 6.5) return false;
    return true;
  }

  const GRASS_COUNT = 4200;
  const grassGeo = trackGeo(createGrassTuftGeometry(THREE));
  const grassBladeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide,
      vertexColors: true,
    })
  );
  applyWindShader(grassBladeMat, { amplitude: 0.14, heightOffset: 0.0, heightScale: 1.0 });

  const grassInstanced = new THREE.InstancedMesh(grassGeo, grassBladeMat, GRASS_COUNT);
  grassInstanced.receiveShadow = true;
  grassInstanced.castShadow = false;
  grassInstanced.name = 'instancedGrassBlades';

  const grassJitters = new Float32Array(GRASS_COUNT * 2); // [paletteIdx, shadeFactor]
  const dummy = new THREE.Object3D();
  let placedGrass = 0;
  let attempts = 0;

  while (placedGrass < GRASS_COUNT && attempts < GRASS_COUNT * 12) {
    attempts++;
    // Bias sampling toward visible front/side/back/pool lawns
    const zoneRoll = rand();
    let gx, gz;
    if (zoneRoll < 0.30) {
      // Front lawn
      gx = lerp(-37, 28.0, rand());
      gz = lerp(19.8, 37.5, rand());
    } else if (zoneRoll < 0.42) {
      // North side yard
      gx = lerp(-38.5, -30.5, rand());
      gz = lerp(-46, 19.8, rand());
    } else if (zoneRoll < 0.72) {
      // Main backyard lawn
      gx = lerp(-29.0, 59.5, rand());
      gz = lerp(-46.0, -14.6, rand());
    } else {
      // Pool perimeter lawn
      gx = lerp(13.5, 59.5, rand());
      gz = lerp(-88.5, -45.0, rand());
    }

    if (!isValidLawnPoint(gx, gz)) continue;

    dummy.position.set(gx, -0.22, gz);
    dummy.rotation.set(
      (rand() - 0.5) * 0.12,
      rand() * TWO_PI,
      (rand() - 0.5) * 0.12
    );
    const sxz = 0.85 + rand() * 0.55;
    const sy = 0.46 + rand() * 0.34;
    dummy.scale.set(sxz, sy, sxz);
    dummy.updateMatrix();
    grassInstanced.setMatrixAt(placedGrass, dummy.matrix);

    grassJitters[placedGrass * 2] = Math.floor(rand() * 4);
    grassJitters[placedGrass * 2 + 1] = 0.86 + rand() * 0.28;
    placedGrass++;
  }
  grassInstanced.count = placedGrass;
  grassInstanced.instanceMatrix.needsUpdate = true;
  group.add(grassInstanced);

  // ---------------------------------------------------------------------------
  // 3. Mature Chico Valley Oaks & Sycamores (Multi-branched + Instanced Foliage)
  // ---------------------------------------------------------------------------
  const barkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x503a2a,
      roughness: 0.94,
      metalness: 0.0,
    })
  );
  const sycamoreBarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x867a6b,
      roughness: 0.9,
      metalness: 0.0,
    })
  );

  const canopyCoreGeo = trackGeo(createOrganicClusterGeo(THREE, 1, 701));
  const oakSprigTex = trackTex(createLeafSprigTexture(THREE, 'oak'));
  const sprigCardGeo = trackGeo(createCrossedSprigGeometry(THREE, 2.7, 2.7));

  const canopyCoreMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.02,
    })
  );
  applyWindShader(canopyCoreMat, { amplitude: 0.09, heightOffset: -0.5, heightScale: 0.65 });

  const oakSprigMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: oakSprigTex,
      alphaTest: 0.38,
      side: THREE.DoubleSide,
      roughness: 0.82,
      metalness: 0.02,
    })
  );
  applyWindShader(oakSprigMat, { amplitude: 0.16, heightOffset: -0.4, heightScale: 0.7 });

  const blossomGeo = trackGeo(createOrganicClusterGeo(THREE, 0, 911));
  const blossomMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffd1df,
      roughness: 0.72,
      metalness: 0.0,
    })
  );

  const treeSpecs = [
    // ---- GOOGLE EARTH 360° MATCHED CANOPY MAP (1740 Citrus Ave, Chico CA, 1:1 true feet) ----
    // 1. Massive towering front-yard Valley Oak CENTERED directly on root dirt mound & trunk (12.5, 26.5)
    { x: 12.5, z: 26.5, trunkH: 11.8, crownR: 11.6, species: 'oak', withTrunk: false, blossom: false },
    { x: 23.0, z: 34.0, trunkH: 10.2, crownR: 7.4, species: 'oak', blossom: false },

    // 2. Bright NW front corner shade tree (framing Living Room bay window side)
    { x: -31.5, z: 27.5, trunkH: 10.6, crownR: 9.2, species: 'sycamore', blossom: true },

    // 3. Dense tall North side-yard tree wall (runs continuously along Living/Dining/North fence)
    { x: -38.5, z: 18.0, trunkH: 11.5, crownR: 8.6, species: 'oak', blossom: false },
    { x: -39.5, z: 2.0, trunkH: 12.2, crownR: 9.0, species: 'sycamore', blossom: false },
    { x: -38.5, z: -14.0, trunkH: 11.8, crownR: 8.8, species: 'oak', blossom: false },
    { x: -39.5, z: -30.0, trunkH: 11.2, crownR: 8.4, species: 'sycamore', blossom: true },
    { x: -38.5, z: -46.0, trunkH: 10.8, crownR: 8.0, species: 'oak', blossom: false },

    // 4. Tall South driveway border tree line (clear of driveway edge x = 54.5)
    { x: 59.5, z: 29.0, trunkH: 12.0, crownR: 9.2, species: 'oak', blossom: false },
    { x: 61.0, z: 13.0, trunkH: 12.5, crownR: 9.5, species: 'oak', blossom: false },
    { x: 59.5, z: -3.0, trunkH: 11.8, crownR: 8.8, species: 'sycamore', blossom: false },

    // 5. Ornamental trees along SE fence clear of x = 60.5 fence and pool deck (x <= 59.5)
    { x: 65.0, z: -24.0, trunkH: 8.8, crownR: 7.0, species: 'sycamore', blossom: true },
    { x: 66.0, z: -42.0, trunkH: 9.2, crownR: 7.0, species: 'sycamore', blossom: true },
    { x: 65.5, z: -62.0, trunkH: 9.0, crownR: 6.8, species: 'oak', blossom: false },
    { x: 65.0, z: -78.0, trunkH: 9.4, crownR: 7.2, species: 'sycamore', blossom: true },

    // 6. Lush backdrop canopy behind kidney-bean pool (behind z = -89.5 back fence)
    { x: 18.0, z: -94.0, trunkH: 11.2, crownR: 8.2, species: 'oak', blossom: false },
    { x: 32.0, z: -96.0, trunkH: 12.4, crownR: 8.8, species: 'sycamore', blossom: false },
    { x: 46.0, z: -95.0, trunkH: 11.6, crownR: 8.4, species: 'oak', blossom: false },
    { x: 58.0, z: -94.0, trunkH: 10.8, crownR: 7.8, species: 'oak', blossom: true },

    // 7. Around fenced-off ADU
    { x: -28.5, z: -62.0, trunkH: 10.4, crownR: 7.4, species: 'oak', blossom: false },
    { x: -8.0, z: -90.5, trunkH: 11.0, crownR: 7.8, species: 'sycamore', blossom: false },
  ];

  const treesGroup = new THREE.Group();
  treesGroup.name = 'chicoTrees';

  const corePlacements = [];
  const sprigPlacements = [];
  const blossomPlacements = [];

  for (const spec of treeSpecs) {
    const { x, z, trunkH, crownR, species = 'oak', withTrunk = true, blossom = false } = spec;
    const barkPieces = [];

    if (withTrunk) {
      // Flared root collar
      const flare = new THREE.CylinderGeometry(0.68, 1.15, 1.6, 8);
      flare.translate(x, -0.22 + 0.8, z);
      barkPieces.push(flare);

      // Slightly leaning main trunk
      const leanX = (rand() - 0.5) * 0.6;
      const leanZ = (rand() - 0.5) * 0.6;
      const trunk = new THREE.CylinderGeometry(0.45, 0.72, trunkH, 9);
      trunk.translate(0, trunkH * 0.5, 0);
      trunk.rotateZ(leanX * 0.08);
      trunk.rotateX(leanZ * 0.08);
      trunk.translate(x, -0.22, z);
      barkPieces.push(trunk);
    }

    // Primary spreading limbs + secondary branches (visible in winter!)
    const boughCount = species === 'oak' ? 5 : 4;
    const limbTips = [];

    for (let i = 0; i < boughCount; i++) {
      const ang = (i / boughCount) * TWO_PI + rand() * 0.45;
      const bLen = crownR * (species === 'oak' ? 0.78 + rand() * 0.22 : 0.72 + rand() * 0.2);
      const tilt = species === 'oak' ? 0.68 + rand() * 0.22 : 0.45 + rand() * 0.18;

      const bough = new THREE.CylinderGeometry(0.14, 0.3, bLen, 6);
      bough.translate(0, bLen * 0.5, 0);
      bough.rotateZ(-Math.cos(ang) * tilt);
      bough.rotateX(Math.sin(ang) * tilt);
      const startY = trunkH - 0.9;
      bough.translate(x, startY, z);
      barkPieces.push(bough);

      const tipX = x + Math.cos(ang) * Math.sin(tilt) * bLen;
      const tipY = startY + Math.cos(tilt) * bLen;
      const tipZ = z + Math.sin(ang) * Math.sin(tilt) * bLen;
      limbTips.push({ x: tipX, y: tipY, z: tipZ, ang });

      // Two secondary branches forking out of each primary limb
      for (let sub = 0; sub < 2; sub++) {
        const subAng = ang + (sub === 0 ? -0.52 : 0.52) + (rand() - 0.5) * 0.2;
        const subLen = crownR * (0.42 + rand() * 0.16);
        const subTilt = tilt + 0.16 + (rand() - 0.5) * 0.15;
        const subGeo = new THREE.CylinderGeometry(0.06, 0.14, subLen, 5);
        subGeo.translate(0, subLen * 0.5, 0);
        subGeo.rotateZ(-Math.cos(subAng) * subTilt);
        subGeo.rotateX(Math.sin(subAng) * subTilt);
        const midX = lerp(x, tipX, 0.65);
        const midY = lerp(startY, tipY, 0.65);
        const midZ = lerp(z, tipZ, 0.65);
        subGeo.translate(midX, midY, midZ);
        barkPieces.push(subGeo);

        limbTips.push({
          x: midX + Math.cos(subAng) * Math.sin(subTilt) * subLen,
          y: midY + Math.cos(subTilt) * subLen,
          z: midZ + Math.sin(subAng) * Math.sin(subTilt) * subLen,
          ang: subAng,
        });
      }
    }

    if (barkPieces.length > 0) {
      const mergedBark = trackGeo(mergeGeometries(THREE, barkPieces));
      const treeBarkMesh = new THREE.Mesh(
        mergedBark,
        species === 'sycamore' ? sycamoreBarkMat : barkMat
      );
      treeBarkMesh.castShadow = true;
      treeBarkMesh.receiveShadow = true;
      treesGroup.add(treeBarkMesh);
    }

    // Core canopy foliage puffs centered around limb tips + crown center
    const crownCenterY = trunkH + crownR * 0.42;
    corePlacements.push({
      x,
      y: crownCenterY,
      z,
      sx: crownR * 0.68,
      sy: crownR * 0.48,
      sz: crownR * 0.68,
      rot: rand() * TWO_PI,
      palIdx: Math.floor(rand() * 4),
      shade: 0.92 + rand() * 0.14,
    });

    for (let t = 0; t < limbTips.length; t++) {
      const tip = limbTips[t];
      if (t % 2 === 0 || t < 5) {
        corePlacements.push({
          x: tip.x,
          y: tip.y + crownR * 0.14,
          z: tip.z,
          sx: crownR * (0.34 + rand() * 0.14),
          sy: crownR * (0.26 + rand() * 0.11),
          sz: crownR * (0.34 + rand() * 0.14),
          rot: rand() * TWO_PI,
          palIdx: Math.floor(rand() * 4),
          shade: 0.86 + rand() * 0.24,
        });
      }

      // Outer botanical oak-leaf sprig cards clustered around each limb tip
      const sprigsHere = 4;
      for (let s = 0; s < sprigsHere; s++) {
        const jR = crownR * (0.14 + rand() * 0.28);
        const jA = rand() * TWO_PI;
        const sx = tip.x + Math.cos(jA) * jR;
        const sy = tip.y + (rand() - 0.25) * crownR * 0.36;
        const sz = tip.z + Math.sin(jA) * jR;
        const cardScale = (0.72 + rand() * 0.48) * (crownR / 6.2);
        sprigPlacements.push({
          x: sx,
          y: sy,
          z: sz,
          s: cardScale,
          ry: rand() * TWO_PI,
          rx: (rand() - 0.5) * 0.45,
          palIdx: Math.floor(rand() * 4),
          shade: 0.85 + rand() * 0.26,
        });

        if (blossom && s === 0) {
          blossomPlacements.push({
            x: sx,
            y: sy + 0.3,
            z: sz,
            s: 0.34 + rand() * 0.22,
            ry: rand() * TWO_PI,
          });
        }
      }
    }
  }
  group.add(treesGroup);

  const canopyCoreInst = new THREE.InstancedMesh(
    canopyCoreGeo,
    canopyCoreMat,
    corePlacements.length
  );
  canopyCoreInst.castShadow = true;
  canopyCoreInst.receiveShadow = true;
  canopyCoreInst.name = 'treeCanopyCore';
  group.add(canopyCoreInst);

  const oakSprigDepthMat = trackMat(
    new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: oakSprigTex,
      alphaTest: 0.38,
      side: THREE.DoubleSide,
    })
  );

  const oakSprigInst = new THREE.InstancedMesh(
    sprigCardGeo,
    oakSprigMat,
    sprigPlacements.length
  );
  oakSprigInst.customDepthMaterial = oakSprigDepthMat;
  oakSprigInst.castShadow = true;
  oakSprigInst.receiveShadow = true;
  oakSprigInst.name = 'treeLeafSprigs';
  group.add(oakSprigInst);

  const blossomInst = new THREE.InstancedMesh(
    blossomGeo,
    blossomMat,
    Math.max(1, blossomPlacements.length)
  );
  blossomInst.name = 'springBlossoms';
  for (let i = 0; i < blossomPlacements.length; i++) {
    const b = blossomPlacements[i];
    dummy.position.set(b.x, b.y, b.z);
    dummy.rotation.set(rand() * 0.6, b.ry, rand() * 0.6);
    dummy.scale.setScalar(b.s);
    dummy.updateMatrix();
    blossomInst.setMatrixAt(i, dummy.matrix);
  }
  blossomInst.count = blossomPlacements.length;
  blossomInst.instanceMatrix.needsUpdate = true;
  group.add(blossomInst);

  // ---------------------------------------------------------------------------
  // 4. Dense Pool-Fence Privet/Ivy Hedges & Front Foundation Shrubs
  // ---------------------------------------------------------------------------
  const hedgeCoreGeo = trackGeo(createOrganicClusterGeo(THREE, 1, 503));
  const hedgeCoreMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.02,
    })
  );
  applyWindShader(hedgeCoreMat, { amplitude: 0.04, heightOffset: 0.0, heightScale: 0.3 });

  const hedgeSprigTex = trackTex(createLeafSprigTexture(THREE, 'hedge'));
  const hedgeSprigGeo = trackGeo(createCrossedSprigGeometry(THREE, 1.85, 1.85));
  const hedgeSprigMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: hedgeSprigTex,
      alphaTest: 0.38,
      side: THREE.DoubleSide,
      roughness: 0.84,
      metalness: 0.02,
    })
  );
  applyWindShader(hedgeSprigMat, { amplitude: 0.07, heightOffset: 0.0, heightScale: 0.45 });

  const hedgeCoreData = [];
  const hedgeSprigData = [];

  function addHedgeRun(x1, z1, x2, z2, spacing, height, width) {
    const dist = Math.hypot(x2 - x1, z2 - z1);
    const steps = Math.max(2, Math.round(dist / spacing));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const hx = lerp(x1, x2, t) + (rand() - 0.5) * 0.35;
      const hz = lerp(z1, z2, t) + (rand() - 0.5) * 0.35;
      const hh = height * (0.88 + rand() * 0.28);
      const hw = width * (0.88 + rand() * 0.26);

      hedgeCoreData.push({
        x: hx,
        y: -0.22 + hh * 0.48,
        z: hz,
        sx: hw,
        sy: hh * 0.56,
        sz: hw,
        ry: rand() * TWO_PI,
        palIdx: Math.floor(rand() * 3),
        shade: 0.84 + rand() * 0.26,
      });

      // Add outer protruding leafy twigs for rich privet/ivy texture
      for (let k = 0; k < 2; k++) {
        hedgeSprigData.push({
          x: hx + (rand() - 0.5) * hw * 1.1,
          y: -0.22 + hh * (0.38 + rand() * 0.56),
          z: hz + (rand() - 0.5) * hw * 1.1,
          s: 0.72 + rand() * 0.48,
          ry: rand() * TWO_PI,
          palIdx: Math.floor(rand() * 3),
          shade: 0.86 + rand() * 0.26,
        });
      }
    }
  }

  // Dense tall privet/ivy hedges along the calibrated 1:1 backyard pool perimeter fences (zero clipping into pool deck, house, or driveway)
  addHedgeRun(14.5, -88.2, 59.0, -88.2, 2.5, 6.4, 1.85); // Pool back fence (z = -89.5)
  addHedgeRun(61.2, -88.0, 61.2, -18.0, 2.5, 6.0, 1.8);  // Outside pool south fence (x = 60.5; keeps pool deck x <= 59.8 clear)
  addHedgeRun(13.8, -87.5, 13.8, -48.5, 2.4, 5.4, 1.5);  // Green partition fence separating pool from back ADU (x = 12.5)
  addHedgeRun(5.6, -45.3, 11.8, -45.3, 2.3, 5.0, 1.4);   // Right of red gate (z = -46.5)
  addHedgeRun(-20.0, -45.3, -0.4, -45.3, 2.3, 5.0, 1.4); // Between shed and red gate (z = -46.5)

  const hedgeCoreInst = new THREE.InstancedMesh(
    hedgeCoreGeo,
    hedgeCoreMat,
    hedgeCoreData.length
  );
  hedgeCoreInst.castShadow = true;
  hedgeCoreInst.receiveShadow = true;
  hedgeCoreInst.name = 'fenceHedgesCore';
  for (let i = 0; i < hedgeCoreData.length; i++) {
    const h = hedgeCoreData[i];
    dummy.position.set(h.x, h.y, h.z);
    dummy.rotation.set(0, h.ry, 0);
    dummy.scale.set(h.sx, h.sy, h.sz);
    dummy.updateMatrix();
    hedgeCoreInst.setMatrixAt(i, dummy.matrix);
  }
  hedgeCoreInst.instanceMatrix.needsUpdate = true;
  group.add(hedgeCoreInst);

  const hedgeSprigDepthMat = trackMat(
    new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: hedgeSprigTex,
      alphaTest: 0.38,
      side: THREE.DoubleSide,
    })
  );

  const hedgeSprigInst = new THREE.InstancedMesh(
    hedgeSprigGeo,
    hedgeSprigMat,
    hedgeSprigData.length
  );
  hedgeSprigInst.customDepthMaterial = hedgeSprigDepthMat;
  hedgeSprigInst.castShadow = true;
  hedgeSprigInst.receiveShadow = true;
  hedgeSprigInst.name = 'fenceHedgesSprigs';
  for (let i = 0; i < hedgeSprigData.length; i++) {
    const s = hedgeSprigData[i];
    dummy.position.set(s.x, s.y, s.z);
    dummy.rotation.set((rand() - 0.5) * 0.25, s.ry, (rand() - 0.5) * 0.25);
    dummy.scale.setScalar(s.s);
    dummy.updateMatrix();
    hedgeSprigInst.setMatrixAt(i, dummy.matrix);
  }
  hedgeSprigInst.instanceMatrix.needsUpdate = true;
  group.add(hedgeSprigInst);

  // Low front foundation shrubs
  const shrubMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.02,
    })
  );
  const shrubData = [];
  const addShrub = (x, z, r = 1.15, h = 1.05) => {
    shrubData.push({
      x,
      y: -0.22 + h * 0.45,
      z,
      sx: r * (0.9 + rand() * 0.22),
      sy: h * (0.85 + rand() * 0.22),
      sz: r * (0.88 + rand() * 0.22),
      ry: rand() * TWO_PI,
      palIdx: Math.floor(rand() * 2),
      shade: 0.88 + rand() * 0.22,
    });
  };

  // Low front shrubs strictly OUTSIDE the front brick porch (z = 20.6+, zero house/porch clipping)
  for (let x = -28.0; x <= -6.0; x += 2.8) addShrub(x, 20.6 + (rand() - 0.5) * 0.25, 1.05, 0.95);
  for (let x = 2.0; x <= 26.0; x += 3.0) addShrub(x, 20.6 + (rand() - 0.5) * 0.25, 1.02, 0.92);

  const shrubInst = new THREE.InstancedMesh(hedgeCoreGeo, shrubMat, shrubData.length);
  shrubInst.castShadow = true;
  shrubInst.receiveShadow = true;
  shrubInst.name = 'foundationShrubs';
  for (let i = 0; i < shrubData.length; i++) {
    const s = shrubData[i];
    dummy.position.set(s.x, s.y, s.z);
    dummy.rotation.set(0, s.ry, 0);
    dummy.scale.set(s.sx, s.sy, s.sz);
    dummy.updateMatrix();
    shrubInst.setMatrixAt(i, dummy.matrix);
  }
  shrubInst.instanceMatrix.needsUpdate = true;
  group.add(shrubInst);

  // ---------------------------------------------------------------------------
  // 5. Rosemary / Lavender Clumps & Terracotta Porch Planters
  // ---------------------------------------------------------------------------
  const herbFoliageGeo = trackGeo(createOrganicClusterGeo(THREE, 0, 313));
  const herbFoliageMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5c7d5a,
      roughness: 0.88,
    })
  );
  const spikeGeo = trackGeo(new THREE.ConeGeometry(0.065, 0.55, 5));
  const spikeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7e57c2,
      roughness: 0.72,
    })
  );

  const lavenderSpots = [
    [-5.2, 22.0], [-5.2, 26.0], [-5.2, 30.0], [-5.2, 34.0],
    [1.0, 22.0], [1.0, 26.0], [1.0, 30.0], [1.0, 34.0],
    [16.5, -56.0], [16.5, -63.0], [16.5, -70.0], [16.5, -77.0],
  ];

  const herbInst = new THREE.InstancedMesh(herbFoliageGeo, herbFoliageMat, lavenderSpots.length);
  herbInst.castShadow = true;
  herbInst.receiveShadow = true;
  herbInst.name = 'rosemaryLavenderFoliage';

  const spikePerClump = 7;
  const spikeInst = new THREE.InstancedMesh(
    spikeGeo,
    spikeMat,
    lavenderSpots.length * spikePerClump
  );
  spikeInst.name = 'lavenderFlowerSpikes';

  let spikeIdx = 0;
  for (let i = 0; i < lavenderSpots.length; i++) {
    const [lx, lz] = lavenderSpots[i];
    const r = 0.72 + rand() * 0.25;
    dummy.position.set(lx, -0.22 + 0.42, lz);
    dummy.rotation.set(0, rand() * TWO_PI, 0);
    dummy.scale.set(r, 0.58 + rand() * 0.16, r);
    dummy.updateMatrix();
    herbInst.setMatrixAt(i, dummy.matrix);

    for (let k = 0; k < spikePerClump; k++) {
      const a = (k / spikePerClump) * TWO_PI + rand() * 0.4;
      const d = 0.18 + rand() * 0.36;
      dummy.position.set(
        lx + Math.cos(a) * d,
        -0.22 + 0.78 + rand() * 0.18,
        lz + Math.sin(a) * d
      );
      dummy.rotation.set((rand() - 0.5) * 0.35, rand() * TWO_PI, (rand() - 0.5) * 0.35);
      dummy.scale.setScalar(0.85 + rand() * 0.4);
      dummy.updateMatrix();
      spikeInst.setMatrixAt(spikeIdx++, dummy.matrix);
    }
  }
  herbInst.instanceMatrix.needsUpdate = true;
  spikeInst.instanceMatrix.needsUpdate = true;
  group.add(herbInst);
  group.add(spikeInst);

  // Terracotta Porch & Patio Planters (sit cleanly on brick surfaces at y = 0.0)
  const potsGroup = new THREE.Group();
  potsGroup.name = 'terracottaPlanters';
  const terracottaMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb85e3e, roughness: 0.8, metalness: 0.04 })
  );
  const soilMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.95 }));
  const planterPlantMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b7a35, roughness: 0.82 })
  );
  const planterFlowerMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe65353, roughness: 0.7 })
  );

  const potGeo = trackGeo(new THREE.CylinderGeometry(0.72, 0.5, 1.15, 14));
  const rimGeo = trackGeo(new THREE.TorusGeometry(0.72, 0.085, 8, 16));
  const soilGeo = trackGeo(new THREE.CylinderGeometry(0.64, 0.64, 0.08, 14));
  const planterFlowerGeo = trackGeo(new THREE.DodecahedronGeometry(0.16, 0));

  const planterCoords = [
    [-5.5, 0, 17.5],   // Front door left (on brick porch)
    [1.3, 0, 17.5],    // Front door right (on brick porch)
    [-26.5, 0, 18.0],  // Front porch north corner
    [25.8, 0, 18.0],   // Front porch south corner
    [-24.0, 0, -22.2], // Back patio north
    [14.5, 0, -22.2],  // Back patio south
  ];

  const planterFlowers = [];
  for (const [px, py, pz] of planterCoords) {
    const pGroup = new THREE.Group();
    pGroup.position.set(px, py, pz);

    const pot = new THREE.Mesh(potGeo, terracottaMat);
    pot.position.y = 0.575;
    pot.castShadow = true;
    pot.receiveShadow = true;
    pGroup.add(pot);

    const rim = new THREE.Mesh(rimGeo, terracottaMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 1.12;
    pGroup.add(rim);

    const soil = new THREE.Mesh(soilGeo, soilMat);
    soil.position.y = 1.1;
    pGroup.add(soil);

    const foliage1 = new THREE.Mesh(hedgeCoreGeo, planterPlantMat);
    foliage1.scale.set(0.68, 0.78, 0.68);
    foliage1.position.y = 1.68;
    foliage1.castShadow = true;
    pGroup.add(foliage1);

    const foliage2 = new THREE.Mesh(hedgeCoreGeo, planterPlantMat);
    foliage2.scale.set(0.48, 0.56, 0.48);
    foliage2.position.set(0.14, 2.2, -0.08);
    foliage2.castShadow = true;
    pGroup.add(foliage2);

    for (let f = 0; f < 4; f++) {
      const a = (f / 4) * TWO_PI + rand() * 0.5;
      const fl = new THREE.Mesh(planterFlowerGeo, planterFlowerMat);
      fl.position.set(Math.cos(a) * 0.45, 1.82 + rand() * 0.35, Math.sin(a) * 0.45);
      pGroup.add(fl);
      planterFlowers.push(fl);
    }
    potsGroup.add(pGroup);
  }
  group.add(potsGroup);

  // ---------------------------------------------------------------------------
  // 6. Weather Systems (Clouds, Rain, Storm Lightning, Chico Tule Fog, Snow)
  // ---------------------------------------------------------------------------
  const weatherGroup = new THREE.Group();
  weatherGroup.name = 'weatherSystems';

  // Soft overhead cloud layer
  const CLOUD_COUNT = 34;
  const cloudGeo = trackGeo(createOrganicClusterGeo(THREE, 1, 808));
  const cloudMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.96,
      metalness: 0.0,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    })
  );
  const cloudInst = new THREE.InstancedMesh(cloudGeo, cloudMat, CLOUD_COUNT);
  cloudInst.visible = false;
  cloudInst.name = 'overheadClouds';

  const cloudStates = [];
  for (let i = 0; i < CLOUD_COUNT; i++) {
    const cx = lerp(-115, 115, rand());
    const cy = lerp(46, 62, rand());
    const cz = lerp(-115, 90, rand());
    const sx = lerp(12, 24, rand());
    const sy = lerp(2.8, 5.2, rand());
    const sz = lerp(9, 18, rand());
    const speed = lerp(0.9, 2.4, rand());
    cloudStates.push({ x: cx, y: cy, z: cz, sx, sy, sz, ry: rand() * TWO_PI, speed });
    dummy.position.set(cx, cy, cz);
    dummy.rotation.set(0, cloudStates[i].ry, 0);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    cloudInst.setMatrixAt(i, dummy.matrix);
  }
  cloudInst.instanceMatrix.needsUpdate = true;
  weatherGroup.add(cloudInst);

  // Rain streaks (THREE.LineSegments)
  const RAIN_COUNT = 1600;
  const rainPositions = new Float32Array(RAIN_COUNT * 6);
  const rainData = new Float32Array(RAIN_COUNT * 3); // [x, y, z]
  for (let i = 0; i < RAIN_COUNT; i++) {
    rainData[i * 3] = lerp(-60, 65, rand());
    rainData[i * 3 + 1] = lerp(0, 52, rand());
    rainData[i * 3 + 2] = lerp(-75, 48, rand());
  }
  const rainGeo = trackGeo(new THREE.BufferGeometry());
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = trackMat(
    new THREE.LineBasicMaterial({
      color: 0xc2dbf5,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    })
  );
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.visible = false;
  rainLines.frustumCulled = false;
  weatherGroup.add(rainLines);

  // Snowflakes (THREE.Points)
  const SNOW_COUNT = 1000;
  const snowPositions = new Float32Array(SNOW_COUNT * 3);
  const snowMeta = new Float32Array(SNOW_COUNT * 2); // [phase, speed]
  for (let i = 0; i < SNOW_COUNT; i++) {
    snowPositions[i * 3] = lerp(-60, 65, rand());
    snowPositions[i * 3 + 1] = lerp(0, 50, rand());
    snowPositions[i * 3 + 2] = lerp(-75, 48, rand());
    snowMeta[i * 2] = rand() * TWO_PI;
    snowMeta[i * 2 + 1] = lerp(2.2, 4.4, rand());
  }
  const snowGeo = trackGeo(new THREE.BufferGeometry());
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const snowTex = trackTex(createSoftGlowTexture(THREE, 0.95, 1.4));
  const snowMat = trackMat(
    new THREE.PointsMaterial({
      map: snowTex,
      color: 0xffffff,
      size: 0.65,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    })
  );
  const snowPoints = new THREE.Points(snowGeo, snowMat);
  snowPoints.visible = false;
  snowPoints.frustumCulled = false;
  weatherGroup.add(snowPoints);

  // Low drifting Chico Tule Fog wisps
  const FOG_WISP_COUNT = 28;
  const fogWispGeo = trackGeo(createOrganicClusterGeo(THREE, 1, 909));
  const fogWispMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xd9e4ec,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    })
  );
  const fogWispInst = new THREE.InstancedMesh(fogWispGeo, fogWispMat, FOG_WISP_COUNT);
  fogWispInst.visible = false;
  const fogWispStates = [];
  for (let i = 0; i < FOG_WISP_COUNT; i++) {
    const fw = {
      x: lerp(-58, 62, rand()),
      y: lerp(1.0, 5.5, rand()),
      z: lerp(-72, 44, rand()),
      sx: lerp(10, 20, rand()),
      sy: lerp(1.6, 3.0, rand()),
      sz: lerp(9, 17, rand()),
      speed: lerp(0.5, 1.4, rand()),
    };
    fogWispStates.push(fw);
    dummy.position.set(fw.x, fw.y, fw.z);
    dummy.rotation.set(0, rand() * TWO_PI, 0);
    dummy.scale.set(fw.sx, fw.sy, fw.sz);
    dummy.updateMatrix();
    fogWispInst.setMatrixAt(i, dummy.matrix);
  }
  fogWispInst.instanceMatrix.needsUpdate = true;
  weatherGroup.add(fogWispInst);

  group.add(weatherGroup);

  // ---------------------------------------------------------------------------
  // State & Dynamic Update Helpers
  // ---------------------------------------------------------------------------
  let currentSeason = 'summer';
  let currentHours = 14.5;
  let currentWeather = 'clear';
  let lightningFlash = 0;
  let nextLightningTimer = 4.5;

  const tmpColor = new THREE.Color();
  const tmpColor2 = new THREE.Color();
  const cTop = new THREE.Color();
  const cMid = new THREE.Color();
  const cHor = new THREE.Color();
  const cFog = new THREE.Color();
  const cSun = new THREE.Color();
  const cHemiSky = new THREE.Color();
  const cHemiGround = new THREE.Color();
  const cFill = new THREE.Color();

  function refreshAtmosphere() {
    const h = ((currentHours % 24) + 24) % 24;

    // Real astronomical Sun & Moon ephemeris for 1740 Citrus Ave, Chico, CA (39.7431° N, 59° ENE backyard)
    const solar = getSunMoonPosition(THREE, h, currentSeason);
    const { sunDir, moonDir, sunriseHour, sunsetHour, solarNoonHour } = solar;

    // Map true seasonal clock hour into the normalized 6:00-sunrise / 12:00-noon / 18:00-sunset keyframe scale
    // so Winter sunset (~4:45 PM) and Summer sunset (~8:35 PM) both get realistic golden hour & nightfall!
    let kfH;
    if (h >= sunriseHour && h <= solarNoonHour) {
      kfH = 6 + ((h - sunriseHour) / Math.max(0.5, solarNoonHour - sunriseHour)) * 6;
    } else if (h > solarNoonHour && h <= sunsetHour) {
      kfH = 12 + ((h - solarNoonHour) / Math.max(0.5, sunsetHour - solarNoonHour)) * 6;
    } else if (h > sunsetHour) {
      kfH = 18 + ((h - sunsetHour) / Math.max(0.5, 24 - sunsetHour)) * 6;
    } else {
      kfH = (h / Math.max(0.5, sunriseHour)) * 6;
    }

    let kfA = TIME_KEYFRAMES[0];
    let kfB = TIME_KEYFRAMES[TIME_KEYFRAMES.length - 1];
    for (let i = 0; i < TIME_KEYFRAMES.length - 1; i++) {
      if (kfH >= TIME_KEYFRAMES[i].h && kfH <= TIME_KEYFRAMES[i + 1].h) {
        kfA = TIME_KEYFRAMES[i];
        kfB = TIME_KEYFRAMES[i + 1];
        break;
      }
    }
    const span = Math.max(0.0001, kfB.h - kfA.h);
    const t = smoothstep((kfH - kfA.h) / span);

    cTop.setHex(kfA.top).lerp(tmpColor.setHex(kfB.top), t);
    cMid.setHex(kfA.mid).lerp(tmpColor.setHex(kfB.mid), t);
    cHor.setHex(kfA.horizon).lerp(tmpColor.setHex(kfB.horizon), t);
    cFog.setHex(kfA.fog).lerp(tmpColor.setHex(kfB.fog), t);
    cSun.setHex(kfA.sunCol).lerp(tmpColor.setHex(kfB.sunCol), t);
    cHemiSky.setHex(kfA.hemiSky).lerp(tmpColor.setHex(kfB.hemiSky), t);
    cHemiGround.setHex(kfA.hemiGround).lerp(tmpColor.setHex(kfB.hemiGround), t);
    cFill.setHex(kfA.fillCol).lerp(tmpColor.setHex(kfB.fillCol), t);

    let sunInt = lerp(kfA.sunInt, kfB.sunInt, t);
    let hemiInt = lerp(kfA.hemiInt, kfB.hemiInt, t);
    let fillInt = lerp(kfA.fillInt, kfB.fillInt, t);
    let exposure = lerp(kfA.exposure, kfB.exposure, t);
    let starOpacity = lerp(kfA.stars, kfB.stars, t);

    const orbitR = 185;
    const lightR = 68;

    sunContainer.position.copy(sunDir).multiplyScalar(orbitR);
    sunContainer.lookAt(0, 0, 0);
    sunContainer.visible = sunDir.y > -0.06;

    moonContainer.position.copy(moonDir).multiplyScalar(orbitR);
    moonContainer.lookAt(0, 0, 0);
    moonContainer.visible = moonDir.y > -0.06;

    // Weather atmosphere modulation
    let overcastFactor = 0.0;
    let fogNear = 80;
    let fogFar = 215;

    if (currentWeather === 'cloudy') {
      overcastFactor = 0.52;
      tmpColor2.setHex(0x8e9eab);
      if (sunDir.y < 0.05) tmpColor2.setHex(0x1f2a38);
      cTop.lerp(tmpColor2, 0.55);
      cMid.lerp(tmpColor2, 0.58);
      cHor.lerp(tmpColor2, 0.62);
      cFog.lerp(tmpColor2, 0.65);
      sunInt *= 0.58;
      hemiInt *= 0.95;
      starOpacity *= 0.12;
      fogNear = 60;
      fogFar = 180;
    } else if (currentWeather === 'rain') {
      overcastFactor = 0.78;
      tmpColor2.setHex(0x5f6e7d);
      if (sunDir.y < 0.05) tmpColor2.setHex(0x161f2b);
      cTop.lerp(tmpColor2, 0.75);
      cMid.lerp(tmpColor2, 0.78);
      cHor.lerp(tmpColor2, 0.8);
      cFog.lerp(tmpColor2, 0.82);
      sunInt *= 0.42;
      hemiInt *= 0.86;
      starOpacity = 0.0;
      fogNear = 38;
      fogFar = 135;
    } else if (currentWeather === 'fog') {
      overcastFactor = 0.82;
      tmpColor2.setHex(0xc9d5de);
      if (sunDir.y < 0.05) tmpColor2.setHex(0x2d3a4a);
      cTop.lerp(tmpColor2, 0.72);
      cMid.lerp(tmpColor2, 0.85);
      cHor.lerp(tmpColor2, 0.94);
      cFog.lerp(tmpColor2, 0.95);
      sunInt *= 0.48;
      hemiInt *= 1.05;
      starOpacity = 0.0;
      fogNear = 10;
      fogFar = 64;
    } else if (currentWeather === 'storm') {
      overcastFactor = 0.92;
      tmpColor2.setHex(0x36414f);
      if (sunDir.y < 0.05) tmpColor2.setHex(0x0d131c);
      cTop.lerp(tmpColor2, 0.86);
      cMid.lerp(tmpColor2, 0.88);
      cHor.lerp(tmpColor2, 0.88);
      cFog.lerp(tmpColor2, 0.9);
      sunInt *= 0.32;
      hemiInt *= 0.72;
      starOpacity = 0.0;
      fogNear = 28;
      fogFar = 115;
    } else if (currentWeather === 'snow') {
      overcastFactor = 0.65;
      tmpColor2.setHex(0xbccad6);
      if (sunDir.y < 0.05) tmpColor2.setHex(0x222f40);
      cTop.lerp(tmpColor2, 0.65);
      cMid.lerp(tmpColor2, 0.7);
      cHor.lerp(tmpColor2, 0.75);
      cFog.lerp(tmpColor2, 0.8);
      sunInt *= 0.55;
      hemiInt *= 1.02;
      starOpacity *= 0.08;
      fogNear = 36;
      fogFar = 135;
    }

    // Apply subtle storm lightning flash boost
    if (lightningFlash > 0.005) {
      tmpColor2.setHex(0xdcebff);
      cTop.lerp(tmpColor2, lightningFlash * 0.45);
      cMid.lerp(tmpColor2, lightningFlash * 0.5);
      cHor.lerp(tmpColor2, lightningFlash * 0.4);
      sunInt += lightningFlash * 2.4;
      hemiInt += lightningFlash * 1.1;
    }

    // Update sky dome uniforms
    skyUniforms.uTopColor.value.copy(cTop);
    skyUniforms.uMidColor.value.copy(cMid);
    skyUniforms.uHorizonColor.value.copy(cHor);
    skyUniforms.uSunDir.value.copy(sunDir);
    skyUniforms.uSunColor.value.copy(cSun);
    skyUniforms.uSunGlow.value = clamp((sunDir.y + 0.14) * 2.2, 0, 1);
    skyUniforms.uOvercast.value = overcastFactor;

    sunDiscMat.color.copy(cSun).lerp(tmpColor.setHex(0xffffff), 0.45);
    sunCoronaMat.color.copy(cSun);
    sunCoronaMat.opacity = clamp((sunDir.y + 0.08) * 1.8, 0, 0.88) * (1 - overcastFactor * 0.82);

    moonDiscMat.opacity = clamp((moonDir.y + 0.06) * 2.5, 0, 0.96) * (1 - overcastFactor * 0.75);
    moonHaloMat.opacity = moonDiscMat.opacity * 0.42;

    starUniforms.uOpacity.value = clamp(starOpacity, 0, 1);

    // Update directional sun/moon light + scene lights + fog
    if (sunLight) {
      const activeDir = sunDir.y >= -0.02 ? sunDir : moonDir.y > 0.02 ? moonDir : new THREE.Vector3(0.3, 0.6, 0.3).normalize();
      sunLight.position.copy(activeDir).multiplyScalar(lightR);
      sunLight.position.y = Math.max(sunLight.position.y, 7.5);
      sunLight.color.copy(cSun);
      sunLight.intensity = sunInt;
    }
    if (hemiLight) {
      hemiLight.color.copy(cHemiSky);
      hemiLight.groundColor.copy(cHemiGround);
      hemiLight.intensity = hemiInt;
    }
    if (fillLight) {
      fillLight.color.copy(cFill);
      fillLight.intensity = fillInt;
    }
    if (renderer) {
      renderer.toneMappingExposure = exposure;
    }
    if (scene) {
      if (scene.background?.isColor) {
        scene.background.copy(cHor);
      } else {
        scene.background = cHor.clone();
      }
      if (scene.fog && scene.fog.isFog) {
        scene.fog.color.copy(cFog);
        scene.fog.near = fogNear;
        scene.fog.far = fogFar;
      } else {
        scene.fog = new THREE.Fog(cFog.getHex(), fogNear, fogFar);
      }
    }

    // Tint clouds & tule fog wisps to match time of day
    cloudMat.color.copy(cHor).lerp(tmpColor.setHex(0xffffff), 0.35);
    if (currentWeather === 'storm') cloudMat.color.multiplyScalar(0.58);
    fogWispMat.color.copy(cFog);
  }

  function setSeason(themeId) {
    const cfg = SEASON_CONFIGS[themeId] || SEASON_CONFIGS.summer;
    currentSeason = SEASON_CONFIGS[themeId] ? themeId : 'summer';

    // Update base lawn ground mesh tint
    if (grassMesh?.material?.color) {
      grassMesh.material.color.setHex(cfg.groundGrassTint);
    }

    // Update 3D instanced grass blade colors
    for (let i = 0; i < grassInstanced.count; i++) {
      const pIdx = grassJitters[i * 2];
      const shade = grassJitters[i * 2 + 1];
      tmpColor.setHex(cfg.grassColors[pIdx]).multiplyScalar(shade);
      grassInstanced.setColorAt(i, tmpColor);
    }
    if (grassInstanced.instanceColor) grassInstanced.instanceColor.needsUpdate = true;

    // Update bark colors
    barkMat.color.setHex(cfg.barkColor);

    // Update tree core canopies (scale down dramatically in winter so branches shine!)
    const isWinter = currentSeason === 'winter' || currentSeason === 'christmas';
    for (let i = 0; i < corePlacements.length; i++) {
      const cp = corePlacements[i];
      const sc = cfg.canopyScale;
      dummy.position.set(cp.x, cp.y, cp.z);
      dummy.rotation.set(0, cp.rot, 0);
      dummy.scale.set(cp.sx * sc, cp.sy * sc, cp.sz * sc);
      dummy.updateMatrix();
      canopyCoreInst.setMatrixAt(i, dummy.matrix);

      tmpColor.setHex(cfg.canopyColors[cp.palIdx]).multiplyScalar(cp.shade);
      canopyCoreInst.setColorAt(i, tmpColor);
    }
    canopyCoreInst.instanceMatrix.needsUpdate = true;
    if (canopyCoreInst.instanceColor) canopyCoreInst.instanceColor.needsUpdate = true;
    canopyCoreInst.visible = cfg.canopyScale > 0.05;

    // Update oak leaf-sprig cards (bare in winter, sparse marcescent accent on ~15% of twigs)
    for (let i = 0; i < sprigPlacements.length; i++) {
      const sp = sprigPlacements[i];
      const showSprig = !isWinter || i % 7 === 0;
      const sc = showSprig ? sp.s * cfg.leafSprigScale : 0.0001;
      dummy.position.set(sp.x, sp.y, sp.z);
      dummy.rotation.set(sp.rx, sp.ry, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      oakSprigInst.setMatrixAt(i, dummy.matrix);

      tmpColor.setHex(cfg.canopyColors[sp.palIdx]).multiplyScalar(sp.shade);
      oakSprigInst.setColorAt(i, tmpColor);
    }
    oakSprigInst.instanceMatrix.needsUpdate = true;
    if (oakSprigInst.instanceColor) oakSprigInst.instanceColor.needsUpdate = true;

    blossomInst.visible = cfg.showBlossoms && blossomPlacements.length > 0;

    // Update evergreen Chico privet/ivy hedges
    for (let i = 0; i < hedgeCoreData.length; i++) {
      const h = hedgeCoreData[i];
      tmpColor.setHex(cfg.hedgeColors[h.palIdx]).multiplyScalar(h.shade);
      hedgeCoreInst.setColorAt(i, tmpColor);
    }
    if (hedgeCoreInst.instanceColor) hedgeCoreInst.instanceColor.needsUpdate = true;

    for (let i = 0; i < hedgeSprigData.length; i++) {
      const s = hedgeSprigData[i];
      tmpColor.setHex(cfg.hedgeColors[s.palIdx]).multiplyScalar(s.shade);
      hedgeSprigInst.setColorAt(i, tmpColor);
    }
    if (hedgeSprigInst.instanceColor) hedgeSprigInst.instanceColor.needsUpdate = true;

    // Update foundation shrubs
    for (let i = 0; i < shrubData.length; i++) {
      const sh = shrubData[i];
      tmpColor.setHex(cfg.shrubColors[sh.palIdx]).multiplyScalar(sh.shade);
      shrubInst.setColorAt(i, tmpColor);
    }
    if (shrubInst.instanceColor) shrubInst.instanceColor.needsUpdate = true;

    // Lavender blooms & porch planter flowers
    spikeInst.visible = cfg.lavenderBloom > 0.05;
    if (cfg.lavenderBloom > 0.05) {
      spikeMat.color.setHex(0x8862d1).lerp(tmpColor.setHex(0x6e5f80), 1 - cfg.lavenderBloom);
    }
    for (const fl of planterFlowers) {
      fl.visible = !isWinter;
    }
    planterFlowerMat.color.setHex(
      currentSeason === 'fall' || currentSeason === 'halloween' ? 0xd97526 : 0xe65353
    );

    refreshAtmosphere();
  }

  function setTimeOfDay(hours) {
    const parsed = Number(hours);
    currentHours = Number.isFinite(parsed) ? ((parsed % 24) + 24) % 24 : 12;
    refreshAtmosphere();
  }

  function setWeather(mode) {
    const valid = ['clear', 'cloudy', 'rain', 'fog', 'storm', 'snow'];
    currentWeather = valid.includes(mode) ? mode : 'clear';

    const showClouds = ['cloudy', 'rain', 'storm', 'snow'].includes(currentWeather);
    cloudInst.visible = showClouds;
    cloudMat.opacity =
      currentWeather === 'storm'
        ? 0.82
        : currentWeather === 'rain'
        ? 0.72
        : currentWeather === 'snow'
        ? 0.62
        : currentWeather === 'cloudy'
        ? 0.56
        : 0.0;

    rainLines.visible = currentWeather === 'rain' || currentWeather === 'storm';
    rainMat.opacity = currentWeather === 'storm' ? 0.66 : 0.48;

    snowPoints.visible = currentWeather === 'snow';
    fogWispInst.visible = currentWeather === 'fog';

    windUniforms.uWindStrength.value =
      currentWeather === 'storm'
        ? 2.15
        : currentWeather === 'rain'
        ? 1.35
        : currentWeather === 'cloudy'
        ? 0.8
        : currentWeather === 'fog'
        ? 0.28
        : currentWeather === 'snow'
        ? 0.48
        : 0.55;

    if (currentWeather !== 'storm') lightningFlash = 0;
    refreshAtmosphere();
  }

  function update(dt, elapsed) {
    const safeDt = Math.min(Math.max(dt || 0.016, 0), 0.1);
    windUniforms.uTime.value = elapsed;
    starUniforms.uTime.value = elapsed;

    // Drift overhead clouds
    if (cloudInst.visible) {
      const speedMult = currentWeather === 'storm' ? 3.2 : 1.0;
      for (let i = 0; i < CLOUD_COUNT; i++) {
        const c = cloudStates[i];
        c.x += c.speed * speedMult * safeDt;
        if (c.x > 125) c.x = -125;
        dummy.position.set(c.x, c.y, c.z);
        dummy.rotation.set(0, c.ry, 0);
        dummy.scale.set(c.sx, c.sy, c.sz);
        dummy.updateMatrix();
        cloudInst.setMatrixAt(i, dummy.matrix);
      }
      cloudInst.instanceMatrix.needsUpdate = true;
    }

    // Animate rain / storm streaks
    if (rainLines.visible) {
      const fallSpeed = currentWeather === 'storm' ? 58 : 42;
      const windTilt = currentWeather === 'storm' ? 9.5 : 3.2;
      const posArr = rainGeo.attributes.position.array;
      const streakLen = currentWeather === 'storm' ? 2.5 : 1.75;

      for (let i = 0; i < RAIN_COUNT; i++) {
        let rx = rainData[i * 3] + windTilt * safeDt;
        let ry = rainData[i * 3 + 1] - fallSpeed * safeDt;
        let rz = rainData[i * 3 + 2] + windTilt * 0.35 * safeDt;

        if (ry < -0.22) {
          ry = 50 + (i % 7) * 0.8;
          rx = lerp(-60, 65, ((i * 73) % 997) / 997);
          rz = lerp(-75, 48, ((i * 139) % 991) / 991);
        }
        if (rx > 68) rx -= 128;

        rainData[i * 3] = rx;
        rainData[i * 3 + 1] = ry;
        rainData[i * 3 + 2] = rz;

        const base = i * 6;
        posArr[base] = rx;
        posArr[base + 1] = ry;
        posArr[base + 2] = rz;
        posArr[base + 3] = rx - (windTilt / fallSpeed) * streakLen;
        posArr[base + 4] = ry + streakLen;
        posArr[base + 5] = rz - ((windTilt * 0.35) / fallSpeed) * streakLen;
      }
      rainGeo.attributes.position.needsUpdate = true;
    }

    // Storm lightning flashes
    if (currentWeather === 'storm') {
      nextLightningTimer -= safeDt;
      if (nextLightningTimer <= 0) {
        lightningFlash = 0.95;
        nextLightningTimer = 4.5 + rand() * 7.5;
      }
      if (lightningFlash > 0) {
        lightningFlash = Math.max(0, lightningFlash - safeDt * 4.2);
        refreshAtmosphere();
      }
    }

    // Animate snow particles
    if (snowPoints.visible) {
      const posArr = snowGeo.attributes.position.array;
      for (let i = 0; i < SNOW_COUNT; i++) {
        const idx = i * 3;
        const phase = snowMeta[i * 2];
        const spd = snowMeta[i * 2 + 1];

        posArr[idx] += Math.sin(elapsed * 0.9 + phase) * 1.15 * safeDt;
        posArr[idx + 1] -= spd * safeDt;
        posArr[idx + 2] += Math.cos(elapsed * 0.7 + phase) * 0.85 * safeDt;

        if (posArr[idx + 1] < -0.2) {
          posArr[idx + 1] = 49.5;
          posArr[idx] = lerp(-60, 65, ((i * 89) % 997) / 997);
          posArr[idx + 2] = lerp(-75, 48, ((i * 157) % 991) / 991);
        }
      }
      snowGeo.attributes.position.needsUpdate = true;
    }

    // Drift low tule fog wisps
    if (fogWispInst.visible) {
      for (let i = 0; i < FOG_WISP_COUNT; i++) {
        const fw = fogWispStates[i];
        fw.x += fw.speed * safeDt;
        if (fw.x > 66) fw.x = -62;
        dummy.position.set(fw.x, fw.y + Math.sin(elapsed * 0.4 + i) * 0.25, fw.z);
        dummy.rotation.set(0, i * 0.7, 0);
        dummy.scale.set(fw.sx, fw.sy, fw.sz);
        dummy.updateMatrix();
        fogWispInst.setMatrixAt(i, dummy.matrix);
      }
      fogWispInst.instanceMatrix.needsUpdate = true;
    }
  }

  function dispose() {
    if (group.parent) {
      group.parent.remove(group);
    }

    for (const g of disposableGeos) g.dispose();
    for (const m of disposableMats) m.dispose();
    for (const t of disposableTexs) t.dispose();
    disposableGeos.clear();
    disposableMats.clear();
    disposableTexs.clear();

    // Restore scene & light state captured at prototype creation
    if (scene) {
      if (originalState.background?.isColor) {
        if (scene.background?.isColor) {
          scene.background.copy(originalState.background);
        } else {
          scene.background = originalState.background.clone();
        }
      } else {
        scene.background = originalState.background;
      }
      scene.fog = originalState.fog ? originalState.fog.clone() : null;
    }

    if (hemiLight) {
      if (originalState.hemiColor) hemiLight.color.copy(originalState.hemiColor);
      if (originalState.hemiGround) hemiLight.groundColor.copy(originalState.hemiGround);
      if (originalState.hemiInt !== null) hemiLight.intensity = originalState.hemiInt;
    }
    if (sunLight) {
      if (originalState.sunPos) sunLight.position.copy(originalState.sunPos);
      if (originalState.sunColor) sunLight.color.copy(originalState.sunColor);
      if (originalState.sunInt !== null) sunLight.intensity = originalState.sunInt;
    }
    if (fillLight) {
      if (originalState.fillPos) fillLight.position.copy(originalState.fillPos);
      if (originalState.fillColor) fillLight.color.copy(originalState.fillColor);
      if (originalState.fillInt !== null) fillLight.intensity = originalState.fillInt;
    }
    if (renderer && originalState.exposure !== null) {
      renderer.toneMappingExposure = originalState.exposure;
    }
    if (grassMesh?.material?.color && originalState.grassColor) {
      grassMesh.material.color.copy(originalState.grassColor);
    }
  }

  // Apply initial summer afternoon clear state
  setSeason('summer');
  setWeather('clear');
  setTimeOfDay(14.5);

  return {
    group,
    setSeason,
    setTimeOfDay,
    setWeather,
    update,
    dispose,
  };
}
