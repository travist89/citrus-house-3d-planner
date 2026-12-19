import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Light warm oak LVP plank flooring (Living, Dining, Bedrooms) */
export function createOakLvpTexture(rx = 6, ry = 6) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#b99c77';
  ctx.fillRect(0, 0, 512, 512);

  const plankH = 64;
  const tones = ['#c1a580', '#b79871', '#c7ac88', '#ae8f69', '#bfa17c', '#b4956e'];
  for (let row = 0; row < 8; row++) {
    const y = row * plankH;
    const offset = (row % 3) * 170;
    for (let col = -1; col < 3; col++) {
      const x = col * 256 + offset;
      ctx.fillStyle = tones[(row * 3 + col + 6) % tones.length];
      ctx.fillRect(x, y, 256, plankH);

      // Subtle wood grain streaks
      ctx.strokeStyle = 'rgba(90, 62, 34, 0.10)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 10; g++) {
        const gy = y + 4 + g * 6;
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.bezierCurveTo(x + 85, gy + (g % 2 ? 2 : -2), x + 170, gy - 1, x + 256, gy);
        ctx.stroke();
      }
      // Plank seam
      ctx.strokeStyle = 'rgba(72, 50, 28, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 0.5, y + 0.5, 255, plankH - 1);
    }
  }
  return finalizeTexture(c, rx, ry);
}

/** Dark brown wood-look plank tile (Entry Hall & Bedroom Hallway) */
export function createHallWoodTileTexture(rx = 2, ry = 6) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#755339';
  ctx.fillRect(0, 0, 512, 512);

  const plankW = 64;
  const tones = ['#845f42', '#7a563b', '#8d6648', '#6f4d34', '#7e593e'];
  for (let col = 0; col < 8; col++) {
    const x = col * plankW;
    const offset = (col % 2) * 128;
    for (let row = -1; row < 3; row++) {
      const y = row * 256 + offset;
      ctx.fillStyle = tones[(col * 5 + row + 8) % tones.length];
      ctx.fillRect(x, y, plankW, 256);

      ctx.strokeStyle = 'rgba(42, 24, 12, 0.14)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 8; g++) {
        const gx = x + 5 + g * 7;
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.lineTo(gx + (g % 2 ? 1.5 : -1.5), y + 256);
        ctx.stroke();
      }
      // Grout line
      ctx.strokeStyle = '#4c3525';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x + 1, y + 1, plankW - 2, 254);
    }
  }
  return finalizeTexture(c, rx, ry);
}

/** Square beige ceramic tile with dark brown diagonal diamond inlays (Kitchen, Laundry, Half-Bath) */
export function createDiamondKitchenTileTexture(rx = 4, ry = 4) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#d3c2a8';
  ctx.fillRect(0, 0, 512, 512);

  const step = 128;
  // Subtle tile shading
  for (let gx = 0; gx < 4; gx++) {
    for (let gy = 0; gy < 4; gy++) {
      const shade = (gx + gy) % 2 === 0 ? '#d8c8af' : '#d0bfa5';
      ctx.fillStyle = shade;
      ctx.fillRect(gx * step + 2, gy * step + 2, step - 4, step - 4);
      ctx.strokeStyle = '#8b7b66';
      ctx.lineWidth = 3;
      ctx.strokeRect(gx * step, gy * step, step, step);
    }
  }

  // Dark brown diamond inlays at intersections
  ctx.fillStyle = '#3f2e24';
  const r = 16;
  for (let gx = 0; gx <= 4; gx++) {
    for (let gy = 0; gy <= 4; gy++) {
      const cx = gx * step;
      const cy = gy * step;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r, cy);
      ctx.closePath();
      ctx.fill();
    }
  }
  return finalizeTexture(c, rx, ry);
}

/** Travertine bathroom tile */
export function createBathTileTexture(rx = 3, ry = 3, base = '#c7bba8') {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  const s = 64;
  for (let x = 0; x < 4; x++) {
    for (let y = 0; y < 4; y++) {
      ctx.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
      ctx.fillRect(x * s, y * s, s, s);
      ctx.strokeStyle = 'rgba(90,82,70,0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x * s, y * s, s, s);
    }
  }
  return finalizeTexture(c, rx, ry);
}

/** Red-brown brick pavers (Front Porch & Back Patio) */
export function createBrickTexture(rx = 8, ry = 3) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#8c7e73';
  ctx.fillRect(0, 0, 512, 512);

  const bh = 32;
  const bw = 64;
  const colors = ['#9a6552', '#8c5a49', '#a36e5b', '#7f5243', '#946251', '#885848'];
  for (let row = 0; row < 16; row++) {
    const offset = (row % 2) * (bw / 2);
    for (let col = -1; col < 9; col++) {
      const x = col * bw + offset;
      const y = row * bh;
      ctx.fillStyle = colors[(row * 7 + col * 3 + 30) % colors.length];
      ctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
    }
  }
  return finalizeTexture(c, rx, ry);
}

/** Speckled light quartz countertop */
export function createQuartzTexture(rx = 2, ry = 1) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ece9e2';
  ctx.fillRect(0, 0, 256, 256);
  const specks = ['#a6a096', '#726b62', '#cfcac0', '#5a544c'];
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = specks[i % specks.length];
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    const sz = (i % 3) + 1;
    ctx.fillRect(x, y, sz, sz);
  }
  return finalizeTexture(c, rx, ry);
}

/** Natural lawn grass texture */
export function createGrassTexture(rx = 12, ry = 12) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5c7c44';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const x = (i * 97) % 256;
    const y = (i * 53) % 256;
    ctx.fillStyle = i % 3 === 0 ? '#6b8c4e' : i % 3 === 1 ? '#4d6b38' : '#738e51';
    ctx.fillRect(x, y, 3, 3);
  }
  return finalizeTexture(c, rx, ry);
}
