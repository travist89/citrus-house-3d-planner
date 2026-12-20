import * as THREE from 'three';

/**
 * Seasonal & holiday atmosphere presets tailored for Chico, CA
 * (Central Valley hot summers, mild rainy winters, crisp springs, golden falls).
 */
export const THEMES = [
  {
    id: 'spring',
    label: 'Spring',
    emoji: '🌸',
    sky: 0xcfe8ff,
    fog: 0xdceeff,
    hemiSky: 0xdff2ff,
    hemiGround: 0x7b9460,
    hemiInt: 0.78,
    sunColor: 0xfff5e0,
    sunInt: 1.55,
    sunPos: [26, 34, 22],
    fillColor: 0xbde0fe,
    fillInt: 0.45,
    grassColor: 0x6ea64b,
    waterColor: 0x35b6d8,
    exposure: 1.05,
    particles: 'blossoms',
  },
  {
    id: 'summer',
    label: 'Summer',
    emoji: '☀️',
    sky: 0x9ed0ff,
    fog: 0xd8e8f2,
    hemiSky: 0xe6f4ff,
    hemiGround: 0x9c8b5e,
    hemiInt: 0.85,
    sunColor: 0xffe9b8,
    sunInt: 1.95,
    sunPos: [18, 48, 16],
    fillColor: 0xffd7a3,
    fillInt: 0.4,
    grassColor: 0x8ea352,
    waterColor: 0x26b8d9,
    exposure: 1.12,
    particles: 'fireflies',
  },
  {
    id: 'pool_party',
    label: 'Pool Party',
    emoji: '🏊',
    sky: 0x6ec5ff,
    fog: 0xbbe4ff,
    hemiSky: 0xcceeff,
    hemiGround: 0x6ea87a,
    hemiInt: 0.9,
    sunColor: 0xfff6dc,
    sunInt: 1.85,
    sunPos: [22, 42, 24],
    fillColor: 0x80e5ff,
    fillInt: 0.55,
    grassColor: 0x5da84f,
    waterColor: 0x16d6e8,
    exposure: 1.14,
    particles: 'fireflies',
  },
  {
    id: 'fall',
    label: 'Fall',
    emoji: '🍂',
    sky: 0xf0cfa8,
    fog: 0xe8c49e,
    hemiSky: 0xffe2ba,
    hemiGround: 0x7a5638,
    hemiInt: 0.65,
    sunColor: 0xffb366,
    sunInt: 1.6,
    sunPos: [-32, 16, 20],
    fillColor: 0xf29f6d,
    fillInt: 0.42,
    grassColor: 0x8d8f44,
    waterColor: 0x2d94a8,
    exposure: 1.02,
    particles: 'leaves',
  },
  {
    id: 'halloween',
    label: 'Halloween',
    emoji: '🎃',
    sky: 0x24193d,
    fog: 0x2f1e47,
    hemiSky: 0x5b4280,
    hemiGround: 0x2b1d1a,
    hemiInt: 0.42,
    sunColor: 0xb8a8e8,
    sunInt: 0.62,
    sunPos: [-20, 26, -24],
    fillColor: 0xff7b29,
    fillInt: 0.65,
    grassColor: 0x3b4a34,
    waterColor: 0x1f4b66,
    exposure: 0.95,
    particles: 'leaves',
  },
  {
    id: 'winter',
    label: 'Winter',
    emoji: '🌧️',
    sky: 0x9aa9b8,
    fog: 0xaab8c4,
    hemiSky: 0xc8d4de,
    hemiGround: 0x5c665f,
    hemiInt: 0.72,
    sunColor: 0xdce6f0,
    sunInt: 0.75,
    sunPos: [14, 24, 18],
    fillColor: 0x9cb4c9,
    fillInt: 0.5,
    grassColor: 0x54784a,
    waterColor: 0x3e6f87,
    exposure: 0.98,
    particles: 'rain',
  },
  {
    id: 'christmas',
    label: 'Christmas',
    emoji: '🎄',
    sky: 0x13223b,
    fog: 0x1b2e4d,
    hemiSky: 0x5878a8,
    hemiGround: 0x22303c,
    hemiInt: 0.45,
    sunColor: 0xcfe0ff,
    sunInt: 0.7,
    sunPos: [22, 30, -18],
    fillColor: 0x7ea6e0,
    fillInt: 0.38,
    grassColor: 0x355447,
    waterColor: 0x1d4d6e,
    exposure: 0.96,
    particles: 'snow',
  },
];

const THEME_BY_ID = new Map(THEMES.map((t) => [t.id, t]));

/**
 * Safely applies a theme's sky, fog, lighting, ground/water tint, and tone-mapping exposure.
 * Any omitted or null scene reference is safely ignored.
 */
export function applyAtmosphere(
  themeId,
  { scene, hemiLight, sunLight, fillLight, renderer, grassMesh, poolWaterMesh } = {}
) {
  const theme = THEME_BY_ID.get(themeId) || THEMES[0];

  if (scene) {
    if (scene.background && scene.background.isColor) {
      scene.background.setHex(theme.sky);
    } else {
      scene.background = new THREE.Color(theme.sky);
    }

    if (scene.fog) {
      scene.fog.color.setHex(theme.fog);
    }
  }

  if (hemiLight) {
    hemiLight.color.setHex(theme.hemiSky);
    if (hemiLight.groundColor) {
      hemiLight.groundColor.setHex(theme.hemiGround);
    }
    hemiLight.intensity = theme.hemiInt;
  }

  if (sunLight) {
    sunLight.color.setHex(theme.sunColor);
    sunLight.intensity = theme.sunInt;
    if (Array.isArray(theme.sunPos) && theme.sunPos.length === 3) {
      sunLight.position.set(theme.sunPos[0], theme.sunPos[1], theme.sunPos[2]);
    }
  }

  if (fillLight) {
    fillLight.color.setHex(theme.fillColor);
    fillLight.intensity = theme.fillInt;
  }

  if (renderer && typeof renderer.toneMappingExposure === 'number') {
    renderer.toneMappingExposure = theme.exposure;
  }

  if (grassMesh && grassMesh.material && grassMesh.material.color) {
    grassMesh.material.color.setHex(theme.grassColor);
  }

  if (poolWaterMesh && poolWaterMesh.material && poolWaterMesh.material.color) {
    poolWaterMesh.material.color.setHex(theme.waterColor);
  }

  return theme;
}

const PARTICLE_COUNT = 260;
const BOUNDS = {
  x: 42,
  yMin: 0.2,
  yMax: 18,
  z: 42,
};

const MODE_CONFIG = {
  blossoms: {
    size: 0.28,
    opacity: 0.9,
    colors: [0xffb7d5, 0xffd6e8, 0xffffff, 0xff9ec4],
    blending: THREE.NormalBlending,
  },
  leaves: {
    size: 0.34,
    opacity: 0.92,
    colors: [0xd96b1f, 0xf2a32e, 0x8f4419, 0xc94f1d],
    blending: THREE.NormalBlending,
  },
  rain: {
    size: 0.16,
    opacity: 0.6,
    colors: [0xaecae0, 0xc9deee],
    blending: THREE.NormalBlending,
  },
  snow: {
    size: 0.22,
    opacity: 0.9,
    colors: [0xffffff, 0xe8f3ff],
    blending: THREE.NormalBlending,
  },
  fireflies: {
    size: 0.32,
    opacity: 0.85,
    colors: [0xfff08a, 0xffd24d, 0xffe699],
    blending: THREE.AdditiveBlending,
  },
};

function createSoftCircleTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.85)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a lightweight single-draw-call seasonal particle system.
 * Modes: 'none' | 'blossoms' | 'leaves' | 'rain' | 'snow' | 'fireflies'
 */
export function createSeasonParticles(scene) {
  const group = new THREE.Group();
  group.name = 'seasonParticles';

  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);

  // Per-particle simulation parameters
  const seeds = new Float32Array(PARTICLE_COUNT);
  const speeds = new Float32Array(PARTICLE_COUNT);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * BOUNDS.x * 2;
    positions[i * 3 + 1] = BOUNDS.yMin + Math.random() * (BOUNDS.yMax - BOUNDS.yMin);
    positions[i * 3 + 2] = (Math.random() - 0.5) * BOUNDS.z * 2;

    colors[i * 3] = 1;
    colors[i * 3 + 1] = 1;
    colors[i * 3 + 2] = 1;

    seeds[i] = Math.random() * Math.PI * 2;
    speeds[i] = 0.65 + Math.random() * 0.7;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const texture = typeof document !== 'undefined' ? createSoftCircleTexture() : null;
  const material = new THREE.PointsMaterial({
    size: 0.25,
    map: texture || undefined,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  group.add(points);

  if (scene && typeof scene.add === 'function') {
    scene.add(group);
  }

  const tempColor = new THREE.Color();
  let mode = 'none';
  let elapsed = 0;
  group.visible = false;

  function setMode(nextMode) {
    const resolved = MODE_CONFIG[nextMode] ? nextMode : 'none';
    mode = resolved;

    if (mode === 'none') {
      group.visible = false;
      return;
    }

    const cfg = MODE_CONFIG[mode];
    group.visible = true;
    material.size = cfg.size;
    material.opacity = cfg.opacity;
    material.blending = cfg.blending;
    material.needsUpdate = true;

    const colorAttr = geometry.getAttribute('color');
    const palette = cfg.colors;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      tempColor.setHex(palette[i % palette.length]);
      colorAttr.setXYZ(i, tempColor.r, tempColor.g, tempColor.b);
    }
    colorAttr.needsUpdate = true;

    // Reset vertical distribution nicely for fireflies (lower near lawn/pool)
    const posAttr = geometry.getAttribute('position');
    if (mode === 'fireflies') {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const y = 0.6 + Math.random() * 5.5;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }
  }

  function update(dt) {
    if (mode === 'none' || !group.visible) return;
    const step = Math.min(Math.max(dt || 0, 0), 0.1);
    elapsed += step;

    const posAttr = geometry.getAttribute('position');
    const arr = posAttr.array;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx = i * 3;
      const seed = seeds[i];
      const spd = speeds[i];

      let x = arr[idx];
      let y = arr[idx + 1];
      let z = arr[idx + 2];

      if (mode === 'rain') {
        y -= 16 * spd * step;
        x += 1.2 * step;
        if (y < BOUNDS.yMin) {
          y = BOUNDS.yMax;
          x = (Math.random() - 0.5) * BOUNDS.x * 2;
          z = (Math.random() - 0.5) * BOUNDS.z * 2;
        }
      } else if (mode === 'blossoms') {
        y -= 1.25 * spd * step;
        x += Math.sin(elapsed * 1.1 + seed) * 1.2 * step + 0.5 * step;
        z += Math.cos(elapsed * 0.9 + seed) * 0.8 * step;
        if (y < BOUNDS.yMin) {
          y = BOUNDS.yMax;
          x = (Math.random() - 0.5) * BOUNDS.x * 2;
          z = (Math.random() - 0.5) * BOUNDS.z * 2;
        }
      } else if (mode === 'leaves') {
        y -= 2.1 * spd * step;
        x += Math.sin(elapsed * 1.7 + seed) * 2.1 * step + 0.8 * step;
        z += Math.cos(elapsed * 1.3 + seed) * 1.5 * step;
        if (y < BOUNDS.yMin) {
          y = BOUNDS.yMax;
          x = (Math.random() - 0.5) * BOUNDS.x * 2;
          z = (Math.random() - 0.5) * BOUNDS.z * 2;
        }
      } else if (mode === 'snow') {
        y -= 1.6 * spd * step;
        x += Math.sin(elapsed * 0.8 + seed) * 0.7 * step;
        z += Math.cos(elapsed * 0.7 + seed) * 0.6 * step;
        if (y < BOUNDS.yMin) {
          y = BOUNDS.yMax;
          x = (Math.random() - 0.5) * BOUNDS.x * 2;
          z = (Math.random() - 0.5) * BOUNDS.z * 2;
        }
      } else if (mode === 'fireflies') {
        x += Math.sin(elapsed * 0.7 + seed) * 0.65 * spd * step;
        y += Math.sin(elapsed * 1.3 + seed * 2) * 0.45 * step;
        z += Math.cos(elapsed * 0.6 + seed) * 0.65 * spd * step;
        if (y < 0.4) y = 0.4;
        if (y > 6.5) y = 6.5;
      }

      // Wrap X/Z softly so particles stay over the property
      if (x > BOUNDS.x) x = -BOUNDS.x;
      if (x < -BOUNDS.x) x = BOUNDS.x;
      if (z > BOUNDS.z) z = -BOUNDS.z;
      if (z < -BOUNDS.z) z = BOUNDS.z;

      arr[idx] = x;
      arr[idx + 1] = y;
      arr[idx + 2] = z;
    }

    posAttr.needsUpdate = true;

    if (mode === 'fireflies') {
      material.opacity = 0.55 + Math.sin(elapsed * 2.4) * 0.25;
    }
  }

  return { group, setMode, update };
}
