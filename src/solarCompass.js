/**
 * True Cardinal Orientation, Chico Astronomical Sun/Moon Ephemeris,
 * 3D Ground Compass Rose, 3D Sun-Path Arc, and Planting Sun-Exposure Heatmap
 * for 1740 Citrus Ave, Chico, CA 95926.
 *
 * Verified from Google Earth measurements of 1740 Citrus Ave:
 *  - Latitude:  39.7431° N
 *  - Longitude: -121.8545° W
 *  - House Front-to-Back axis (-Z in 3D scene = backyard/pool) bearing: 59.0° (ENE)
 *  - House Front Door / Street (+Z in 3D scene): 239.0° (WSW)
 *  - Driveway / South Side (+X in 3D scene):     149.0° (SSE)
 *  - Living Room / North Side (-X in 3D scene):  329.0° (NNW)
 */

import { HOUSE_SCALE, WALL_HEIGHT, WALL_THICK_EXT, WALL_THICK_INT, WALLS } from './houseData.js';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const TWO_PI = Math.PI * 2;

export const SITE_CONFIG = {
  address: '1740 Citrus Ave, Chico, CA 95926',
  latDeg: 39.7431,
  lonDeg: -121.8545,
  // Real-world compass azimuth (clockwise from True North) of the scene's -Z axis (backyard)
  backyardAzimuthDeg: 59.0,
};

// Representative day-of-year, solar declination (deg), and local solar noon (clock hour, incl. DST)
export const SEASON_SOLAR_PARAMS = {
  spring: { label: 'Mid-Spring (Apr 15)', declDeg: 9.8, solarNoonHour: 13.08 },
  summer: { label: 'Summer Solstice (Jun 21)', declDeg: 23.44, solarNoonHour: 13.12 },
  pool_party: { label: 'High Summer (Jul 15)', declDeg: 21.5, solarNoonHour: 13.18 },
  fall: { label: 'Early Fall (Oct 1)', declDeg: -3.2, solarNoonHour: 12.92 },
  halloween: { label: 'Late Fall (Oct 31)', declDeg: -14.1, solarNoonHour: 12.82 },
  winter: { label: 'Winter Solstice (Dec 21)', declDeg: -23.44, solarNoonHour: 12.08 },
  christmas: { label: 'Winter (Dec 25)', declDeg: -23.38, solarNoonHour: 12.12 },
};

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

/**
 * Convert a real-world compass azimuth (0=N, 90=E, 180=S, 270=W) and altitude (deg)
 * into a unit 3D world direction vector in the house's coordinate frame.
 * (-Z = 59° ENE backyard, +X = 149° SSE driveway, +Z = 239° WSW front, -X = 329° NNW living)
 */
export function azimuthAltToWorldDir(THREE, azDeg, altDeg = 0) {
  const theta = (azDeg - SITE_CONFIG.backyardAzimuthDeg) * DEG2RAD;
  const alt = altDeg * DEG2RAD;
  const cosAlt = Math.cos(alt);
  return new THREE.Vector3(
    cosAlt * Math.sin(theta),
    Math.sin(alt),
    -cosAlt * Math.cos(theta)
  ).normalize();
}

/**
 * Convert a compass azimuth (deg) to a 16-wind label (N, NNE, NE, ..., WNW, NW, NNW).
 */
export function azimuthToCardinal(azDeg) {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const norm = ((azDeg % 360) + 360) % 360;
  return dirs[Math.round(norm / 22.5) % 16];
}

/**
 * Compute accurate solar and lunar positions for Chico, CA at the given local clock hour and season.
 */
export function getSunMoonPosition(THREE, hours, seasonId = 'summer') {
  const params = SEASON_SOLAR_PARAMS[seasonId] || SEASON_SOLAR_PARAMS.summer;
  const phi = SITE_CONFIG.latDeg * DEG2RAD;
  const delta = params.declDeg * DEG2RAD;
  const hNorm = ((hours % 24) + 24) % 24;

  // Solar hour angle H (0 at solar noon, negative AM, positive PM)
  const H = (hNorm - params.solarNoonHour) * 15 * DEG2RAD;

  const sinAlt = Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * Math.cos(H);
  const altRad = Math.asin(clamp(sinAlt, -1, 1));
  const cosAlt = Math.max(0.0001, Math.cos(altRad));

  const cosAz = (Math.sin(delta) - Math.sin(phi) * Math.sin(altRad)) / (Math.cos(phi) * cosAlt);
  let azRad = Math.acos(clamp(cosAz, -1, 1));
  if (Math.sin(H) > 0) azRad = TWO_PI - azRad;

  const sunAltDeg = altRad * RAD2DEG;
  const sunAzDeg = (azRad * RAD2DEG + 360) % 360;
  const sunDir = azimuthAltToWorldDir(THREE, sunAzDeg, sunAltDeg);

  // Full-moon style lunar ephemeris (opposite the sun in hour angle & inverted declination so winter moons arc high)
  const moonH = H + Math.PI;
  const moonDelta = clamp(-delta * 0.85 + 4.0 * DEG2RAD, -28 * DEG2RAD, 28 * DEG2RAD);
  const sinMoonAlt = Math.sin(phi) * Math.sin(moonDelta) + Math.cos(phi) * Math.cos(moonDelta) * Math.cos(moonH);
  const moonAltRad = Math.asin(clamp(sinMoonAlt, -1, 1));
  const cosMoonAlt = Math.max(0.0001, Math.cos(moonAltRad));
  const cosMoonAz = (Math.sin(moonDelta) - Math.sin(phi) * Math.sin(moonAltRad)) / (Math.cos(phi) * cosMoonAlt);
  let moonAzRad = Math.acos(clamp(cosMoonAz, -1, 1));
  if (Math.sin(moonH) > 0) moonAzRad = TWO_PI - moonAzRad;

  const moonAltDeg = moonAltRad * RAD2DEG;
  const moonAzDeg = (moonAzRad * RAD2DEG + 360) % 360;
  const moonDir = azimuthAltToWorldDir(THREE, moonAzDeg, moonAltDeg);

  // Exact sunrise / sunset clock hours for this season
  const cosH0 = clamp(-Math.tan(phi) * Math.tan(delta), -0.999, 0.999);
  const halfDayHours = (Math.acos(cosH0) * RAD2DEG) / 15;
  const sunriseHour = params.solarNoonHour - halfDayHours;
  const sunsetHour = params.solarNoonHour + halfDayHours;

  return {
    sunDir,
    moonDir,
    sunAltDeg,
    sunAzDeg,
    sunCardinal: azimuthToCardinal(sunAzDeg),
    moonAltDeg,
    moonAzDeg,
    moonCardinal: azimuthToCardinal(moonAzDeg),
    sunriseHour,
    sunsetHour,
    dayLengthHours: halfDayHours * 2,
    solarNoonHour: params.solarNoonHour,
    seasonLabel: params.label,
    declinationDeg: params.declDeg,
  };
}

/**
 * Computes the compass bearing (0=N, 90=E, 180=S, 270=W) that the 3D camera is currently looking toward.
 */
export function getCameraAzimuthDeg(THREE, camera) {
  const look = new THREE.Vector3();
  camera.getWorldDirection(look);
  // In world frame, -Z is theta=0 (backyardAzimuthDeg), +X is theta=+90°
  const theta = Math.atan2(look.x, -look.z);
  return ((SITE_CONFIG.backyardAzimuthDeg + theta * RAD2DEG) % 360 + 360) % 360;
}

/**
 * Creates a crisp 3D Ground Compass Rose placed in the yard, oriented to True North,
 * plus an optional 3D Sun-Path Arc in the sky showing the current season's solar sweep.
 */
export function createCompass3D(THREE) {
  const root = new THREE.Group();
  root.name = 'TrueCompassAndSunArc';

  // ---- 1. Ground Compass Rose ----
  const compassGroup = new THREE.Group();
  compassGroup.name = 'GroundCompassRose';
  // Place in open backyard lawn centered between the brick walkway and the kidney-bean pool
  compassGroup.position.set(16.0, 0.06, -35.5);

  // Rotate compass rose so its local -Z (North needle) points to True North!
  // Local -Z rotated by rotY around Y points to (-sin(rotY), 0, -cos(rotY)).
  // True North has theta = -59° => worldDir = (sin(-59°), 0, -cos(-59°)) = (-sin(+59°), 0, -cos(+59°))
  // So rotY = +backyardAzimuthDeg * DEG2RAD!
  compassGroup.rotation.y = SITE_CONFIG.backyardAzimuthDeg * DEG2RAD;

  // High-res procedural stone/brass compass dial texture
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Outer dark slate disc
  ctx.beginPath();
  ctx.arc(cx, cy, 244, 0, TWO_PI);
  ctx.fillStyle = 'rgba(18, 25, 38, 0.88)';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#d4af6a';
  ctx.stroke();

  // Inner brass ring
  ctx.beginPath();
  ctx.arc(cx, cy, 198, 0, TWO_PI);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.55)';
  ctx.stroke();

  // Degree ticks every 15°
  for (let deg = 0; deg < 360; deg += 15) {
    const rad = (deg - 90) * DEG2RAD;
    const isMajor = deg % 90 === 0;
    const isMid = deg % 45 === 0;
    const rOuter = 236;
    const rInner = isMajor ? 204 : isMid ? 212 : 222;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * rInner, cy + Math.sin(rad) * rInner);
    ctx.lineTo(cx + Math.cos(rad) * rOuter, cy + Math.sin(rad) * rOuter);
    ctx.lineWidth = isMajor ? 5 : isMid ? 3 : 2;
    ctx.strokeStyle = deg === 0 ? '#ef4444' : '#e2cfa0';
    ctx.stroke();
  }

  // 4-point intercardinal star (NE, SE, SW, NW)
  const drawPointer = (angleDeg, length, halfW, colorA, colorB) => {
    const rad = (angleDeg - 90) * DEG2RAD;
    const perp = rad + Math.PI / 2;
    const tipX = cx + Math.cos(rad) * length;
    const tipY = cy + Math.sin(rad) * length;
    const leftX = cx + Math.cos(perp) * halfW;
    const leftY = cy + Math.sin(perp) * halfW;
    const rightX = cx - Math.cos(perp) * halfW;
    const rightY = cy - Math.sin(perp) * halfW;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(leftX, leftY);
    ctx.closePath();
    ctx.fillStyle = colorA;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(rightX, rightY);
    ctx.closePath();
    ctx.fillStyle = colorB;
    ctx.fill();
  };

  for (const d of [45, 135, 225, 315]) {
    drawPointer(d, 128, 16, '#9ca3af', '#6b7280');
  }
  // Cardinal pointers (N = vibrant red, E/S/W = warm ivory & gold)
  drawPointer(0, 178, 24, '#ef4444', '#b91c1c');
  drawPointer(180, 165, 22, '#f3f4f6', '#94a3b8');
  drawPointer(90, 165, 22, '#f5d08a', '#b88b3b');
  drawPointer(270, 165, 22, '#f5d08a', '#b88b3b');

  // Center brass cap
  ctx.beginPath();
  ctx.arc(cx, cy, 16, 0, TWO_PI);
  ctx.fillStyle = '#e7c272';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1e293b';
  ctx.stroke();

  // Cardinal letters (in canvas: top = -Z = True North, right = +X = True East)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 54px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#ff6b6b';
  ctx.fillText('N', cx, 42);
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('S', cx, size - 42);
  ctx.fillStyle = '#fde68a';
  ctx.fillText('E', size - 42, cy + 2);
  ctx.fillText('W', 42, cy + 2);

  ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
  ctx.fillText('NE', cx + 148, cy - 148);
  ctx.fillText('SE', cx + 148, cy + 148);
  ctx.fillText('SW', cx - 148, cy + 148);
  ctx.fillText('NW', cx - 148, cy - 148);

  const dialTex = new THREE.CanvasTexture(canvas);
  dialTex.anisotropy = 8;

  const discGeo = new THREE.CylinderGeometry(5.6, 5.8, 0.14, 48);
  const sideMat = new THREE.MeshStandardMaterial({ color: 0xb08b47, roughness: 0.45, metalness: 0.4 });
  const topMat = new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.55, metalness: 0.15 });
  const discMesh = new THREE.Mesh(discGeo, [sideMat, topMat, sideMat]);
  // Three.js CylinderGeometry top-cap UVs place canvas-top (+V) along +X;
  // rotate +90° around Y so N and the red star point align with local -Z (True North).
  discMesh.rotation.y = Math.PI / 2;
  discMesh.receiveShadow = true;
  compassGroup.add(discMesh);

  // Subtle raised 3D red North chevron tip on the outer rim (clear of the 'N' label)
  const tipGeo = new THREE.ConeGeometry(0.42, 1.25, 4);
  tipGeo.rotateX(-Math.PI / 2);
  const tipMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, emissive: 0x550808, emissiveIntensity: 0.35 });
  const northTip = new THREE.Mesh(tipGeo, tipMat);
  northTip.position.set(0, 0.22, -5.85);
  compassGroup.add(northTip);

  root.add(compassGroup);

  // ---- 2. 3D Sun-Path Arc in the Sky ----
  const arcGroup = new THREE.Group();
  arcGroup.name = 'SolarPathArc';
  arcGroup.visible = true;

  const ARC_RADIUS = 95;
  const arcPointsCount = 65;
  const arcPositions = new Float32Array(arcPointsCount * 3);
  const arcGeo = new THREE.BufferGeometry();
  arcGeo.setAttribute('position', new THREE.BufferAttribute(arcPositions, 3));
  const arcMat = new THREE.LineBasicMaterial({
    color: 0xffd166,
    transparent: true,
    opacity: 0.52,
  });
  const arcLine = new THREE.Line(arcGeo, arcMat);
  arcGroup.add(arcLine);

  // Hourly bead markers along the sun arc
  const beadGeo = new THREE.SphereGeometry(0.65, 10, 8);
  const beadMat = new THREE.MeshBasicMaterial({ color: 0xffe082, transparent: true, opacity: 0.8 });
  const hourBeads = [];
  for (let i = 0; i < 18; i++) {
    const bead = new THREE.Mesh(beadGeo, beadMat);
    bead.visible = false;
    arcGroup.add(bead);
    hourBeads.push(bead);
  }

  // Current sun position marker on the arc
  const curSunMarker = new THREE.Mesh(
    new THREE.SphereGeometry(1.45, 14, 12),
    new THREE.MeshBasicMaterial({ color: 0xffb703 })
  );
  arcGroup.add(curSunMarker);

  root.add(arcGroup);

  function updateSunArc(seasonId, currentHour) {
    const info = getSunMoonPosition(THREE, currentHour, seasonId);
    const startH = info.sunriseHour;
    const endH = info.sunsetHour;
    const posAttr = arcGeo.attributes.position;

    for (let i = 0; i < arcPointsCount; i++) {
      const t = i / (arcPointsCount - 1);
      const h = startH + (endH - startH) * t;
      const p = getSunMoonPosition(THREE, h, seasonId);
      posAttr.setXYZ(
        i,
        p.sunDir.x * ARC_RADIUS,
        Math.max(0.2, p.sunDir.y * ARC_RADIUS),
        p.sunDir.z * ARC_RADIUS
      );
    }
    posAttr.needsUpdate = true;

    // Position hourly beads from first whole hour after sunrise to last before sunset
    let beadIdx = 0;
    const firstWhole = Math.ceil(startH);
    const lastWhole = Math.floor(endH);
    for (let h = firstWhole; h <= lastWhole && beadIdx < hourBeads.length; h++) {
      const p = getSunMoonPosition(THREE, h, seasonId);
      const b = hourBeads[beadIdx++];
      b.position.set(p.sunDir.x * ARC_RADIUS, p.sunDir.y * ARC_RADIUS, p.sunDir.z * ARC_RADIUS);
      b.visible = p.sunDir.y > 0.02;
    }
    for (let i = beadIdx; i < hourBeads.length; i++) {
      hourBeads[i].visible = false;
    }

    if (info.sunDir.y > 0) {
      curSunMarker.visible = true;
      curSunMarker.position.set(
        info.sunDir.x * ARC_RADIUS,
        info.sunDir.y * ARC_RADIUS,
        info.sunDir.z * ARC_RADIUS
      );
    } else {
      curSunMarker.visible = false;
    }
  }

  return {
    group: root,
    compassGroup,
    arcGroup,
    updateSunArc,
    setArcVisible(v) {
      arcGroup.visible = !!v;
    },
    setCompassVisible(v) {
      compassGroup.visible = !!v;
    },
  };
}

/**
 * Builds an invisible, physically accurate full-height architectural occluder shell
 * (8.2 ft walls with open window/glass-door/cased-opening cutouts, full ceiling/roof slab
 * with the Galley Kitchen skylight cutout, and pitched gable roof ridge) in world coordinates
 * (scaled by HOUSE_SCALE) so the Sun Map computes true indoor window sunbeams and true
 * outdoor house/roof shadows even while viewing in Dollhouse cutaway mode.
 */
function buildVirtualHouseSolarShell(THREE) {
  const shell = new THREE.Group();
  shell.name = 'VirtualSolarHouseShell';
  shell.scale.set(HOUSE_SCALE, 1, HOUSE_SCALE);

  const solidMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });

  const addBox = (cx, cy, cz, w, h, d, rotY = 0) => {
    if (w <= 0.02 || h <= 0.02 || d <= 0.02) return;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), solidMat);
    m.position.set(cx, cy, cz);
    m.rotation.y = rotY;
    m.castShadow = true;
    shell.add(m);
  };

  // Light-transmitting opening types (solid doors like frontDoor/door/pantryDoor block direct sun)
  const LIGHT_OPENING_TYPES = new Set(['window', 'frenchDoor', 'glassDoor', 'casedOpening']);

  // 1. Full-height exterior & interior walls with true window/glass-door cutouts
  for (const w of WALLS) {
    const dx = w.x2 - w.x1;
    const dz = w.z2 - w.z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;
    const angle = Math.atan2(-dz, dx);
    const thick = w.ext ? WALL_THICK_EXT : WALL_THICK_INT;
    const ux = dx / len;
    const uz = dz / len;

    const openings = (w.openings || [])
      .filter((o) => LIGHT_OPENING_TYPES.has(o.type))
      .slice()
      .sort((a, b) => a.s1 - b.s1);

    let cursor = 0;
    for (const op of openings) {
      const s1 = clamp(op.s1, 0, len);
      const s2 = clamp(op.s2, s1, len);

      // Solid full-height segment before opening
      if (s1 > cursor + 0.05) {
        const segLen = s1 - cursor;
        const midS = (cursor + s1) * 0.5;
        addBox(w.x1 + ux * midS, WALL_HEIGHT * 0.5, w.z1 + uz * midS, segLen, WALL_HEIGHT, thick, angle);
      }

      // Sill below window (if bottom > 0)
      const opMidS = (s1 + s2) * 0.5;
      const opLen = s2 - s1;
      if (op.bottom > 0.05 && opLen > 0.05) {
        addBox(w.x1 + ux * opMidS, op.bottom * 0.5, w.z1 + uz * opMidS, opLen, op.bottom, thick, angle);
      }

      // Header above window/door
      const headerH = WALL_HEIGHT - op.top;
      if (headerH > 0.05 && opLen > 0.05) {
        addBox(
          w.x1 + ux * opMidS,
          op.top + headerH * 0.5,
          w.z1 + uz * opMidS,
          opLen,
          headerH,
          thick,
          angle
        );
      }

      cursor = Math.max(cursor, s2);
    }

    // Remaining solid segment after last opening
    if (len > cursor + 0.05) {
      const segLen = len - cursor;
      const midS = (cursor + len) * 0.5;
      addBox(w.x1 + ux * midS, WALL_HEIGHT * 0.5, w.z1 + uz * midS, segLen, WALL_HEIGHT, thick, angle);
    }
  }

  // 2. Full Ceiling / Roof Deck (y = 8.2..8.6) matching 59.7' × 39.9' roof with Galley Kitchen skylight cutout!
  // Skylight hole in Galley Kitchen: x in [-13.0, -9.4], z in [-10.25, -7.75]
  const roofY = WALL_HEIGHT + 0.2;
  const roofT = 0.4;
  // Main roof footprint: x = -30.35..29.35, z = -20.6..19.3 split around skylight hole
  // Left of skylight (x = -30.35..-13.0, full z = -20.6..19.3)
  addBox(-21.675, roofY, -0.65, 17.35, roofT, 39.9);
  // Right of skylight (x = -9.4..29.35, full z = -20.6..19.3)
  addBox(9.975, roofY, -0.65, 38.75, roofT, 39.9);
  // Behind skylight (x = -13.0..-9.4, z = -20.6..-10.25)
  addBox(-11.2, roofY, -15.425, 3.6, roofT, 10.35);
  // In front of skylight (x = -13.0..-9.4, z = -7.75..19.3)
  addBox(-11.2, roofY, 5.775, 3.6, roofT, 27.05);

  // Laundry + Utility ½ Bath bump-out roof (x = -2.6..8.8, z = -17.8..-14.0)
  addBox(3.1, roofY, -15.9, 11.4, roofT, 3.8);

  // Front Plant Alcove Bay Window roof overhang (x = -22.7..-12.3, z = 14.0..16.4)
  addBox(-17.5, roofY, 15.2, 10.4, roofT, 2.4);

  // 3. Pitched Gable Roof Volume above ceiling (ridge centered at z = -0.65 across 39.9 ft roof)
  // Split around the kitchen skylight shaft so overhead skylight rays pass cleanly through
  const ridgeZ = -0.65;
  const halfSpan = 19.95;
  const ridgeH = 6.2;
  const slopeLen = Math.hypot(halfSpan, ridgeH);
  const slopeAngle = Math.atan2(ridgeH, halfSpan); // ~17.3° ranch gable pitch
  const addSlopeSection = (xMin, xMax, includeEastSlope = true) => {
    const spanX = xMax - xMin;
    const cx = (xMin + xMax) * 0.5;
    // West-facing slope (+Z)
    const wSlope = new THREE.Mesh(new THREE.BoxGeometry(spanX, 0.35, slopeLen), solidMat);
    wSlope.position.set(cx, WALL_HEIGHT + ridgeH * 0.5, ridgeZ + halfSpan * 0.5);
    wSlope.rotation.x = slopeAngle;
    wSlope.castShadow = true;
    shell.add(wSlope);
    // East-facing slope (-Z)
    if (includeEastSlope) {
      const eSlope = new THREE.Mesh(new THREE.BoxGeometry(spanX, 0.35, slopeLen), solidMat);
      eSlope.position.set(cx, WALL_HEIGHT + ridgeH * 0.5, ridgeZ - halfSpan * 0.5);
      eSlope.rotation.x = -slopeAngle;
      eSlope.castShadow = true;
      shell.add(eSlope);
    }
  };
  addSlopeSection(-30.35, -13.0, true);
  addSlopeSection(-13.0, -9.4, false); // keep east slope open over the Galley Kitchen skylight shaft
  addSlopeSection(-9.4, 29.35, true);

  shell.updateMatrixWorld(true);
  return shell;
}

/**
 * Checks whether a world-space (x, z) point lies inside the house's conditioned interior footprint.
 */
export function isPointInsideHouse(x, z) {
  const ux = x / HOUSE_SCALE;
  const uz = z / HOUSE_SCALE;
  // Main rectangle
  if (ux >= -29.4 && ux <= 28.4 && uz >= -14.0 && uz <= 14.0) return true;
  // Laundry + Utility ½ Bath bump-out
  if (ux >= -2.4 && ux <= 8.6 && uz >= -17.6 && uz <= -14.0) return true;
  // Front Plant Alcove Bay Window
  if (ux >= -22.5 && ux <= -12.5 && uz >= 14.0 && uz <= 16.2) return true;
  return false;
}

/**
 * Planting Sun-Exposure / Hotspot Overlay:
 * Raycasts from a yard + interior grid toward the actual seasonal Chico sun positions
 * from sunrise to sunset against the full-height virtual house shell (walls with window/glass-door
 * cutouts, full roof with kitchen skylight, gable ridge) PLUS exterior porch/patio covers,
 * fences, ADU, and tree canopies to compute accurate daily direct sunlight hours for both
 * indoor house plants and outdoor garden beds (e.g. tomatoes).
 */
export function createSunExposureOverlay(THREE, getOccluderRoots) {
  const MIN_X = -38;
  const MAX_X = 64;
  const MIN_Z = -92;
  const MAX_Z = 40;
  const COLS = 76; // ~1.34 ft resolution covering house, deeper backyard, ADU, and pool
  const ROWS = 96;

  const virtualHouseShell = buildVirtualHouseSolarShell(THREE);

  const canvas = document.createElement('canvas');
  canvas.width = COLS;
  canvas.height = ROWS;
  const ctx = canvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;

  const width = MAX_X - MIN_X;
  const depth = MAX_Z - MIN_Z;
  const geo = new THREE.PlaneGeometry(width, depth);
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'SunExposureHeatmap';
  mesh.position.set((MIN_X + MAX_X) * 0.5, 0.16, (MIN_Z + MAX_Z) * 0.5);
  mesh.visible = false;
  mesh.renderOrder = 5;

  const hoursGrid = new Float32Array(COLS * ROWS);
  let lastSeasonComputed = null;
  const raycaster = new THREE.Raycaster();
  const origin = new THREE.Vector3();

  // Map daily direct sun hours -> RGBA color (indoor uses slightly higher sensitivity for window sunbeams)
  function sunHoursToRGBA(hrs, indoors) {
    if (indoors) {
      // Indoors: deep cool blue where roof blocks sun, glowing cyan -> green -> gold -> orange where window sunbeams hit!
      if (hrs >= 4.0) {
        const t = clamp((hrs - 4.0) / 3.0, 0, 1);
        return [245, Math.round(135 - t * 65), Math.round(30 - t * 15), 225];
      }
      if (hrs >= 2.0) {
        const t = (hrs - 2.0) / 2.0;
        return [Math.round(220 + t * 25), Math.round(205 - t * 70), Math.round(50 - t * 20), 210];
      }
      if (hrs >= 0.5) {
        const t = (hrs - 0.5) / 1.5;
        return [Math.round(65 + t * 155), Math.round(185 + t * 20), Math.round(160 - t * 110), 195];
      }
      // Interior roof-shaded area (indirect light only)
      return [28, 52, 128, 175];
    }

    if (hrs >= 8.0) {
      // Full Sun Hotspot (Tomatoes, Peppers, Citrus): fiery orange-red
      const t = clamp((hrs - 8.0) / 4.0, 0, 1);
      return [245, Math.round(125 - t * 65), Math.round(25 - t * 15), 225];
    }
    if (hrs >= 6.0) {
      // Full Sun (Most Veggies & Herbs): warm gold-yellow
      const t = (hrs - 6.0) / 2.0;
      return [Math.round(235 + t * 10), Math.round(205 - t * 75), Math.round(45 - t * 20), 205];
    }
    if (hrs >= 4.0) {
      // Part Sun (Greens, Brassicas): fresh lime-green
      const t = (hrs - 4.0) / 2.0;
      return [Math.round(115 + t * 120), Math.round(200 + t * 5), Math.round(80 - t * 35), 185];
    }
    if (hrs >= 2.0) {
      // Part Shade (Lettuce, Ferns, Hostas): cool cyan-teal
      const t = (hrs - 2.0) / 2.0;
      return [Math.round(45 + t * 70), Math.round(150 + t * 50), Math.round(185 - t * 105), 175];
    }
    // Deep Shade: indigo-blue
    const t = clamp(hrs / 2.0, 0, 1);
    return [Math.round(35 + t * 10), Math.round(55 + t * 95), Math.round(135 + t * 50), 170];
  }

  function collectShadowCasters() {
    const roots = getOccluderRoots ? getOccluderRoots() : [];
    const casters = [];

    // Always include our full-height Virtual House Shell (walls + window cutouts + roof + skylight + gable)
    virtualHouseShell.updateMatrixWorld(true);
    virtualHouseShell.traverse((obj) => {
      if (obj.isMesh) casters.push(obj);
    });

    for (const root of roots) {
      if (!root) continue;
      root.updateMatrixWorld(true);
      root.traverse((obj) => {
        if (!obj.visible || !obj.isMesh) return;
        if (obj === mesh) return;
        const name = (obj.name || '').toLowerCase();
        if (
          name.includes('grass') ||
          name.includes('water') ||
          name.includes('sky') ||
          name.includes('cloud') ||
          name.includes('fog') ||
          name.includes('star') ||
          name.includes('compass') ||
          name.includes('sunexposure')
        ) {
          return;
        }
        // Skip ultra-dense instanced leaf sprig cards (> 600 instances) — canopyCoreInst handles tree canopy shade fast
        if (obj.isInstancedMesh && obj.count > 600) return;
        if (obj.castShadow) {
          casters.push(obj);
        }
      });
    }
    return casters;
  }

  function compute(seasonId = 'summer') {
    const info = getSunMoonPosition(THREE, 12, seasonId);
    const stepHours = 0.5; // 30-minute solar intervals
    const sunDirs = [];
    for (let h = info.sunriseHour + 0.25; h <= info.sunsetHour - 0.25; h += stepHours) {
      const p = getSunMoonPosition(THREE, h, seasonId);
      if (p.sunAltDeg > 5) {
        sunDirs.push(p.sunDir);
      }
    }

    const casters = collectShadowCasters();
    raycaster.near = 0.25;
    raycaster.far = 120;

    const imgData = ctx.createImageData(COLS, ROWS);
    const data = imgData.data;

    let maxHours = 0;
    let bestX = 0;
    let bestZ = 0;

    for (let r = 0; r < ROWS; r++) {
      const z = MIN_Z + ((r + 0.5) / ROWS) * depth;
      for (let c = 0; c < COLS; c++) {
        const x = MIN_X + ((c + 0.5) / COLS) * width;
        const indoors = isPointInsideHouse(x, z);
        // Sample at 3.2 ft indoors (waist-height plant shelf / windowsill) and 2.0 ft outdoors (garden bed)
        origin.set(x, indoors ? 3.2 : 2.0, z);

        let directHours = 0;
        for (let s = 0; s < sunDirs.length; s++) {
          raycaster.set(origin, sunDirs[s]);
          const hits = raycaster.intersectObjects(casters, false);
          if (hits.length === 0) {
            directHours += stepHours;
          }
        }

        const idx = r * COLS + c;
        hoursGrid[idx] = directHours;

        if (!indoors && directHours > maxHours) {
          maxHours = directHours;
          bestX = x;
          bestZ = z;
        }

        const [R, G, B, A] = sunHoursToRGBA(directHours, indoors);
        const pIdx = idx * 4;
        data[pIdx] = R;
        data[pIdx + 1] = G;
        data[pIdx + 2] = B;
        data[pIdx + 3] = A;
      }
    }

    ctx.putImageData(imgData, 0, 0);
    tex.needsUpdate = true;
    lastSeasonComputed = seasonId;

    return { maxHours, bestX, bestZ, seasonLabel: info.seasonLabel };
  }

  function sampleHoursAt(x, z) {
    if (x < MIN_X || x > MAX_X || z < MIN_Z || z > MAX_Z) return null;
    const c = clamp(Math.floor(((x - MIN_X) / width) * COLS), 0, COLS - 1);
    const r = clamp(Math.floor(((z - MIN_Z) / depth) * ROWS), 0, ROWS - 1);
    return hoursGrid[r * COLS + c];
  }

  function getPlantAdvice(hrs, indoors = false) {
    if (indoors) {
      if (hrs >= 4.0) return '🏠 Direct Window Sun — Succulents, Cacti, Citrus, Fiddle Leaf Fig, Herbs';
      if (hrs >= 2.0) return '🏠 Bright Window Light — Monstera, Rubber Plant, Hoyas, String of Pearls';
      if (hrs >= 0.5) return '🏠 Bright Indirect — Pothos, Philodendron, Spider Plant, Calathea';
      return '🏠 Indoor Shade (Indirect) — Snake Plant, ZZ Plant, Peace Lily, Cast Iron Plant';
    }
    if (hrs >= 8.0) return '🔥 Outdoor Full Sun Hotspot — Tomatoes, Peppers, Squash, Citrus';
    if (hrs >= 6.0) return '☀️ Outdoor Full Sun — Herbs, Cucumbers, Lavender, Roses';
    if (hrs >= 4.0) return '⛅ Outdoor Part Sun — Kale, Spinach, Broccoli, Hydrangeas';
    if (hrs >= 2.0) return '🌥 Outdoor Part Shade — Lettuce, Mint, Ferns, Hostas';
    return '🌑 Outdoor Deep Shade — Shade Groundcover & Cool Seating';
  }

  return {
    mesh,
    compute,
    sampleHoursAt,
    isPointInsideHouse,
    getPlantAdvice,
    get lastSeasonComputed() {
      return lastSeasonComputed;
    },
    setVisible(v, seasonId) {
      mesh.visible = !!v;
      if (mesh.visible && lastSeasonComputed !== seasonId) {
        return compute(seasonId);
      }
      return null;
    },
  };
}
