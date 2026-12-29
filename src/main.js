import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { HOUSE_SCALE, ROOMS, CAMERA_PRESETS } from './houseData.js';
import { buildHouseScene } from './houseBuilder.js';
import { FURNITURE_CATALOG, CATEGORIES, createFurnitureMesh } from './furnitureCatalog.js';
import {
  PRESET_EMPTY,
  PRESET_SUGGESTED,
  encodeLayoutToHash,
  decodeLayoutFromHash,
} from './presets.js';
import { createExteriorLandscape } from './exteriorLandscape.js';
import { createDrivewayCars } from './drivewayCars.js';
import { THEMES, applyAtmosphere, createSeasonParticles } from './themes/seasonalLighting.js';
import { createHolidayDecor } from './themes/holidayDecor.js';
import { createPoolPartyDecor } from './themes/poolPartyTheme.js';
import * as ChicoRealism from './prototypes/proto1.js';
import {
  SITE_CONFIG,
  getSunMoonPosition,
  getCameraAzimuthDeg,
  createCompass3D,
  createSunExposureOverlay,
} from './solarCompass.js';

const STORAGE_KEY = 'citrus_house_3d_layout_v5';

// ================= THREE.JS SCENE SETUP =================
const viewport = document.getElementById('viewport');
const labelsLayer = document.getElementById('labels-layer');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcce4f7);
scene.fog = new THREE.Fog(0xd8eaf8, 115, 270);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.2, 480);
camera.position.set(-2, 66, 58);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
viewport.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI / 2 - 0.04;
controls.minDistance = 4;
controls.maxDistance = 165;
controls.target.set(4, 0, -12);

// Warm California afternoon lighting
const hemiLight = new THREE.HemisphereLight(0xf6fbff, 0x8d8170, 0.85);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff5e4, 1.45);
sunLight.position.set(-28, 48, 32);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 5;
sunLight.shadow.camera.far = 230;
sunLight.shadow.camera.left = -105;
sunLight.shadow.camera.right = 105;
sunLight.shadow.camera.top = 105;
sunLight.shadow.camera.bottom = -105;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const fillLight = new THREE.DirectionalLight(0xdcecff, 0.45);
fillLight.position.set(30, 26, -24);
scene.add(fillLight);

// Build House Architecture
const { exteriorGroup, gridHelper, wallColliders, setWallMode, grassMesh, poolWaterMesh } = buildHouseScene(scene);

// Attach Chico Yard Landscape, Driveway Cars, Seasonal Particles & Holiday/Pool Party Decor
const exteriorLandscape = createExteriorLandscape();
exteriorGroup.add(exteriorLandscape.group);

const drivewayCars = createDrivewayCars();
exteriorGroup.add(drivewayCars.group);

const holidayDecor = createHolidayDecor();
exteriorGroup.add(holidayDecor.group);

const poolPartyDecor = createPoolPartyDecor();
exteriorGroup.add(poolPartyDecor.group);

const seasonParticles = createSeasonParticles(scene);
let particlesEnabled = true;
let activeThemeId = 'summer';

// ================= APPLICATION STATE =================
const furnitureRoot = new THREE.Group();
furnitureRoot.name = 'FurnitureRoot';
scene.add(furnitureRoot);

let placedItems = []; // Array<{ uid, catalogId, name, x, z, rot, w, d, h, color, isRug, shape, mesh, outline }>
let nextUid = 1;
let selectedUid = null;
let currentViewMode = 'dollhouse'; // 'dollhouse' | 'full' | 'blueprint' | 'walk'
let showLabels = false;
let snapIncrement = 0.5; // feet (default 6 inches)
let moveMode = false;
let measureMode = false;
let measurePoints = [];
let measureLine = null;
let measurePillEl = null;

// Undo / Redo history (snapshots of serialized items)
let historyStack = [];
let historyIndex = -1;

// Camera smooth lerp state
let camAnim = null;

// Walk-mode FPS state
const walkState = {
  yaw: 0,
  pitch: -0.06,
  keys: {},
  looking: false,
  lastX: 0,
  lastY: 0,
};

// Dragging state
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let draggingItem = null;
let dragOffset = new THREE.Vector3();
let didDragMove = false;

// ================= HELPER FUNCTIONS =================
function showToast(msg, ms = 2400) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), ms);
}

function formatFeetInches(ft) {
  const totalIn = Math.round(ft * 12);
  const f = Math.floor(totalIn / 12);
  const i = totalIn % 12;
  return f > 0 ? `${f}' ${i}"` : `${i}"`;
}

function findRoomAt(x, z) {
  const ux = x / HOUSE_SCALE;
  const uz = z / HOUSE_SCALE;
  for (const r of ROOMS) {
    if (ux >= r.x && ux <= r.x + r.w && uz >= r.z && uz <= r.z + r.d) {
      return { ...r, x: r.x * HOUSE_SCALE, z: r.z * HOUSE_SCALE, w: r.w * HOUSE_SCALE, d: r.d * HOUSE_SCALE };
    }
  }
  if (uz < -14) return { name: 'Backyard / Patio' };
  if (uz > 14) return { name: 'Front Porch / Yard' };
  return { name: 'Exterior' };
}

function getCatalogDef(catalogId) {
  return FURNITURE_CATALOG.find((c) => c.id === catalogId) || {
    id: 'custom',
    name: 'Custom Piece',
    w: 36,
    d: 24,
    h: 30,
    color: '#7c6354',
    shape: 'custom',
    isRug: false,
  };
}

function itemBounds2D(it) {
  const hw = it.w / 24;
  const hd = it.d / 24;
  const c = Math.abs(Math.cos(it.rot));
  const s = Math.abs(Math.sin(it.rot));
  const ex = hw * c + hd * s;
  const ez = hw * s + hd * c;
  return { minX: it.x - ex, maxX: it.x + ex, minZ: it.z - ez, maxZ: it.z + ez };
}

function boxesOverlap(a, b, tol = 0.08) {
  return (
    a.minX < b.maxX - tol &&
    a.maxX > b.minX + tol &&
    a.minZ < b.maxZ - tol &&
    a.maxZ > b.minZ + tol
  );
}

function checkItemCollision(it) {
  if (it.isRug) return false;
  const b = itemBounds2D(it);
  // Check wall & built-in fixture colliders
  for (const wc of wallColliders) {
    if (boxesOverlap(b, wc, 0.06)) return true;
  }
  // Check other non-rug furniture
  for (const other of placedItems) {
    if (other.uid === it.uid || other.isRug) continue;
    if (boxesOverlap(b, itemBounds2D(other), 0.08)) return true;
  }
  return false;
}

function updateItemVisuals(it) {
  it.mesh.position.set(it.x, 0, it.z);
  it.mesh.rotation.y = it.rot;

  const isSelected = it.uid === selectedUid;
  const colliding = checkItemCollision(it);
  it.colliding = colliding;

  if (it.outline) {
    it.outline.visible = isSelected || colliding;
    it.outline.material.color.setHex(colliding ? 0xef4444 : 0x38bdf8);
  }
}

function refreshAllCollisions() {
  placedItems.forEach(updateItemVisuals);
  updateInspectorUI();
}

function buildItemNode(data) {
  const def = getCatalogDef(data.catalogId);
  const scale = typeof data.scale === 'number' && data.scale > 0 ? data.scale : 1;
  const baseW = data.baseW ?? (data.scale && data.w ? Math.round(data.w / scale) : (data.w ?? def.w));
  const baseD = data.baseD ?? (data.scale && data.d ? Math.round(data.d / scale) : (data.d ?? def.d));
  const baseH = data.baseH ?? (data.scale && data.h ? Math.round(data.h / scale) : (data.h ?? def.h));

  const item = {
    uid: nextUid++,
    catalogId: data.catalogId || 'custom',
    name: data.name || def.name,
    x: data.x ?? -14,
    z: data.z ?? 6,
    rot: data.rot ?? 0,
    baseW,
    baseD,
    baseH,
    scale,
    w: Math.max(2, Math.round(baseW * scale)),
    d: Math.max(2, Math.round(baseD * scale)),
    h: Math.max(1, Math.round(baseH * scale)),
    color: data.color || def.color,
    isRug: data.isRug ?? !!def.isRug,
    shape: data.shape || def.shape || 'custom',
    colliding: false,
    mesh: null,
    outline: null,
  };

  rebuildItemMesh(item);
  placedItems.push(item);
  return item;
}

function rebuildItemMesh(item) {
  if (item.mesh) {
    furnitureRoot.remove(item.mesh);
  }
  const mesh = createFurnitureMesh(item);
  mesh.userData = { furnitureUid: item.uid };
  mesh.traverse((child) => {
    child.userData.furnitureUid = item.uid;
  });

  // Selection / collision bounding outline
  const boxGeo = new THREE.EdgesGeometry(
    new THREE.BoxGeometry(item.w / 12 + 0.14, Math.max(item.h / 12, 0.2) + 0.1, item.d / 12 + 0.14)
  );
  const outlineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8 });
  const outline = new THREE.LineSegments(boxGeo, outlineMat);
  outline.position.y = Math.max(item.h / 12, 0.2) / 2 + 0.05;
  outline.visible = false;
  mesh.add(outline);

  item.mesh = mesh;
  item.outline = outline;
  furnitureRoot.add(mesh);
  updateItemVisuals(item);
}

function serializeLayout() {
  return placedItems.map((it) => ({
    catalogId: it.catalogId,
    name: it.name,
    x: Math.round(it.x * 100) / 100,
    z: Math.round(it.z * 100) / 100,
    rot: Math.round(it.rot * 1000) / 1000,
    baseW: it.baseW,
    baseD: it.baseD,
    baseH: it.baseH,
    scale: Math.round(it.scale * 100) / 100,
    w: it.w,
    d: it.d,
    h: it.h,
    color: it.color,
    isRug: it.isRug,
    shape: it.shape,
  }));
}

function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeLayout()));
  } catch {
    // ignore quota errors
  }
}

function pushHistory() {
  const snap = JSON.stringify(serializeLayout());
  if (historyStack[historyIndex] === snap) return;
  historyStack = historyStack.slice(0, historyIndex + 1);
  historyStack.push(snap);
  if (historyStack.length > 50) historyStack.shift();
  historyIndex = historyStack.length - 1;
  saveToStorage();
}

function loadLayout(itemsData, recordHistory = true) {
  placedItems.forEach((it) => furnitureRoot.remove(it.mesh));
  placedItems = [];
  selectedUid = null;
  (itemsData || []).forEach((d) => buildItemNode(d));
  refreshAllCollisions();
  if (recordHistory) pushHistory();
}

function selectItem(uid) {
  selectedUid = uid;
  refreshAllCollisions();
}

function deleteSelected() {
  if (selectedUid == null) return;
  const idx = placedItems.findIndex((it) => it.uid === selectedUid);
  if (idx === -1) return;
  furnitureRoot.remove(placedItems[idx].mesh);
  placedItems.splice(idx, 1);
  selectedUid = null;
  refreshAllCollisions();
  pushHistory();
}

function duplicateSelected() {
  const it = placedItems.find((x) => x.uid === selectedUid);
  if (!it) return;
  const copy = buildItemNode({
    ...it,
    x: it.x + 1.5,
    z: it.z + 1.5,
  });
  selectItem(copy.uid);
  pushHistory();
}

function rotateSelected(deg) {
  const it = placedItems.find((x) => x.uid === selectedUid);
  if (!it) return;
  it.rot = it.rot + (deg * Math.PI) / 180;
  refreshAllCollisions();
  pushHistory();
}

// ================= ROOM LABELS & TAPE MEASURE =================
const roomLabelEls = ROOMS.map((r) => {
  const el = document.createElement('div');
  el.className = 'room-label';
  el.style.display = 'none';
  const sw = Math.round(r.w * HOUSE_SCALE * 10) / 10;
  const sd = Math.round(r.d * HOUSE_SCALE * 10) / 10;
  const area = Math.round(sw * sd);
  el.innerHTML = `<div class="rl-name">${r.name}</div><div class="rl-dim">${sw}' × ${sd}' (${area} sq ft)</div>`;
  labelsLayer.appendChild(el);
  return { room: r, el };
});

function updateProjectedLabels() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const v = new THREE.Vector3();

  roomLabelEls.forEach(({ room, el }) => {
    if (!showLabels || currentViewMode === 'walk') {
      el.style.display = 'none';
      return;
    }
    v.set((room.x + room.w / 2) * HOUSE_SCALE, 0.6, (room.z + room.d / 2) * HOUSE_SCALE).project(camera);
    if (v.z > 1 || v.z < -1) {
      el.style.display = 'none';
      return;
    }
    el.style.display = 'block';
    el.style.left = `${(v.x * 0.5 + 0.5) * w}px`;
    el.style.top = `${(-v.y * 0.5 + 0.5) * h}px`;
  });

  if (measurePillEl && measurePoints.length === 2) {
    const mid = new THREE.Vector3().addVectors(measurePoints[0], measurePoints[1]).multiplyScalar(0.5);
    mid.y = 0.5;
    mid.project(camera);
    measurePillEl.style.left = `${(mid.x * 0.5 + 0.5) * w}px`;
    measurePillEl.style.top = `${(-mid.y * 0.5 + 0.5) * h}px`;
  }
}

function clearMeasure() {
  measurePoints = [];
  if (measureLine) {
    scene.remove(measureLine);
    measureLine = null;
  }
  if (measurePillEl) {
    measurePillEl.remove();
    measurePillEl = null;
  }
}

function toggleMeasureMode(force) {
  measureMode = typeof force === 'boolean' ? force : !measureMode;
  document.getElementById('btn-measure').classList.toggle('active', measureMode);
  clearMeasure();
  updateModeBanner();
}

function handleMeasureClick(pt) {
  if (measurePoints.length >= 2) clearMeasure();
  const p = new THREE.Vector3(pt.x, 0.15, pt.z);
  measurePoints.push(p);

  if (measurePoints.length === 2) {
    const geom = new THREE.BufferGeometry().setFromPoints(measurePoints);
    const mat = new THREE.LineBasicMaterial({ color: 0x38bdf8, linewidth: 2 });
    measureLine = new THREE.Line(geom, mat);
    scene.add(measureLine);

    const dist = measurePoints[0].distanceTo(measurePoints[1]);
    measurePillEl = document.createElement('div');
    measurePillEl.className = 'measure-pill';
    measurePillEl.textContent = `${formatFeetInches(dist)} (${dist.toFixed(1)} ft)`;
    labelsLayer.appendChild(measurePillEl);
  }
}

// ================= VIEW MODES & CAMERA TRANSITIONS =================
function animateCameraTo(pos, target) {
  camAnim = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...pos),
    startTarget: controls.target.clone(),
    endTarget: new THREE.Vector3(...target),
    t: 0,
  };
}

function setViewMode(mode) {
  currentViewMode = mode;
  document.querySelectorAll('#view-modes .tool-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.view === mode);
  });

  if (mode === 'dollhouse') {
    controls.enabled = true;
    setWallMode('cutaway');
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    animateCameraTo([-2, 66, 58], [4, 0, -12]);
  } else if (mode === 'full') {
    controls.enabled = true;
    setWallMode('full');
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    animateCameraTo([-6, 46, 52], [0, 2, -6]);
  } else if (mode === 'blueprint') {
    controls.enabled = true;
    setWallMode('blueprint');
    animateCameraTo([-0.5, 76, 0.01], [-0.5, 0, -1]);
  } else if (mode === 'walk') {
    controls.enabled = false;
    camAnim = null;
    setWallMode('full');
    // Start inside the front entry looking into the living room & kitchen just like the video!
    camera.position.set(-2.1, 5.2, 12.2);
    walkState.yaw = 0.28;
    walkState.pitch = -0.05;
    applyWalkOrientation();
  }
  updateModeBanner();
}

function applyWalkOrientation() {
  const euler = new THREE.Euler(walkState.pitch, walkState.yaw, 0, 'YXZ');
  camera.quaternion.setFromEuler(euler);
}

function updateModeBanner() {
  const banner = document.getElementById('mode-banner');
  if (measureMode) {
    banner.textContent = '📏 Tape Measure: Click two points on the floor to measure distance (ESC to exit)';
    banner.classList.remove('hidden');
  } else if (currentViewMode === 'walk') {
    banner.textContent = '🚶 Walk Mode: Use WASD / Arrow Keys to walk • Drag mouse to look around • Pick a room below to teleport';
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

// ================= POINTER INTERACTION (SELECT & DRAG FURNITURE) =================
function setPointerFromEvent(e) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
}

function getFloorHit(e) {
  setPointerFromEvent(e);
  raycaster.setFromCamera(pointer, camera);
  const hit = new THREE.Vector3();
  return raycaster.ray.intersectPlane(floorPlane, hit) ? hit : null;
}

renderer.domElement.style.touchAction = 'none';
renderer.domElement.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || !e.isPrimary) return;

  if (currentViewMode === 'walk') {
    walkState.looking = true;
    walkState.lastX = e.clientX;
    walkState.lastY = e.clientY;
    return;
  }

  if (measureMode) {
    const pt = getFloorHit(e);
    if (pt) handleMeasureClick(pt);
    return;
  }

  setPointerFromEvent(e);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(furnitureRoot.children, true);

  if (hits.length > 0) {
    // Prefer non-rug item if clicking something resting on top of a rug
    const chosenHit =
      hits.find((h) => {
        const it = placedItems.find((p) => p.uid === h.object.userData.furnitureUid);
        return it && !it.isRug;
      }) || hits[0];

    const uid = chosenHit.object.userData.furnitureUid;
    const item = placedItems.find((p) => p.uid === uid);
    if (item) {
      selectItem(item.uid);
      const floorHit = moveMode ? getFloorHit(e) : null;
      if (floorHit) {
        draggingItem = item;
        didDragMove = false;
        dragOffset.set(item.x - floorHit.x, 0, item.z - floorHit.z);
        controls.enabled = false;
        renderer.domElement.style.cursor = 'grabbing';
      }
      return;
    }
  }

  // Clicked empty floor -> deselect
  selectItem(null);
});

window.addEventListener('pointermove', (e) => {
  if (currentViewMode === 'walk' && walkState.looking) {
    const dx = e.clientX - walkState.lastX;
    const dy = e.clientY - walkState.lastY;
    walkState.lastX = e.clientX;
    walkState.lastY = e.clientY;
    walkState.yaw -= dx * 0.0045;
    walkState.pitch = Math.max(-1.1, Math.min(1.1, walkState.pitch - dy * 0.004));
    applyWalkOrientation();
    return;
  }

  if (!draggingItem) return;
  const hit = getFloorHit(e);
  if (!hit) return;

  let nx = hit.x + dragOffset.x;
  let nz = hit.z + dragOffset.z;
  if (snapIncrement > 0) {
    nx = Math.round(nx / snapIncrement) * snapIncrement;
    nz = Math.round(nz / snapIncrement) * snapIncrement;
  }
  // Keep inside calibrated yard bounds
  nx = Math.max(-34, Math.min(58, nx));
  nz = Math.max(-84, Math.min(30, nz));

  if (Math.abs(nx - draggingItem.x) > 0.001 || Math.abs(nz - draggingItem.z) > 0.001) {
    didDragMove = true;
    draggingItem.x = nx;
    draggingItem.z = nz;
    refreshAllCollisions();
    saveToStorage();
  }
});

window.addEventListener('pointerup', () => {
  walkState.looking = false;
  if (draggingItem) {
    if (didDragMove) pushHistory();
    draggingItem = null;
    controls.enabled = currentViewMode !== 'walk';
    renderer.domElement.style.cursor = 'default';
  }
});

// ================= KEYBOARD SHORTCUTS =================
window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

  const key = e.key.toLowerCase();
  walkState.keys[key] = true;

  if (key === 'escape') {
    if (measureMode) toggleMeasureMode(false);
    else selectItem(null);
  } else if (key === 'm') {
    toggleMeasureMode();
  } else if (key === 'r' && selectedUid != null) {
    rotateSelected(e.shiftKey ? -15 : 90);
  } else if ((key === 'delete' || key === 'backspace') && selectedUid != null) {
    e.preventDefault();
    deleteSelected();
  } else if ((e.ctrlKey || e.metaKey) && key === 'd' && selectedUid != null) {
    e.preventDefault();
    duplicateSelected();
  } else if ((e.ctrlKey || e.metaKey) && key === 'z') {
    e.preventDefault();
    undo();
  } else if ((e.ctrlKey || e.metaKey) && (key === 'y' || (e.shiftKey && key === 'z'))) {
    e.preventDefault();
    redo();
  }
});

window.addEventListener('keyup', (e) => {
  walkState.keys[e.key.toLowerCase()] = false;
});

function undo() {
  if (historyIndex <= 0) return;
  historyIndex--;
  loadLayout(JSON.parse(historyStack[historyIndex]), false);
  saveToStorage();
  showToast('Undid last change');
}

function redo() {
  if (historyIndex >= historyStack.length - 1) return;
  historyIndex++;
  loadLayout(JSON.parse(historyStack[historyIndex]), false);
  saveToStorage();
  showToast('Redid change');
}

// ================= UI CONSTRUCTION & WIRING =================
// 1. Room Quick-Jump Bar
const roomBar = document.getElementById('room-bar');
CAMERA_PRESETS.forEach((p, idx) => {
  const btn = document.createElement('button');
  btn.className = 'room-jump-btn' + (idx === 0 ? ' active' : '');
  btn.textContent = p.label;
  btn.addEventListener('click', () => {
    document.querySelectorAll('.room-jump-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    if (currentViewMode === 'walk') {
      const room = ROOMS.find((r) => r.id === p.id) || ROOMS[0];
      camera.position.set(...room.walkPos);
      const dir = new THREE.Vector3(...room.walkLook).sub(camera.position).normalize();
      walkState.yaw = Math.atan2(-dir.x, -dir.z);
      walkState.pitch = Math.asin(Math.max(-0.8, Math.min(0.8, dir.y)));
      applyWalkOrientation();
    } else {
      if (currentViewMode === 'blueprint') setViewMode('dollhouse');
      animateCameraTo(p.pos, p.target);
    }
  });
  roomBar.appendChild(btn);
});

// 2. Furniture Catalog Tabs & List
let activeCat = 'All';
const catTabsEl = document.getElementById('cat-tabs');
const catalogListEl = document.getElementById('catalog-list');
const searchEl = document.getElementById('catalog-search');

CATEGORIES.forEach((cat) => {
  const btn = document.createElement('button');
  btn.className = 'cat-tab' + (cat === activeCat ? ' active' : '');
  btn.textContent = cat;
  btn.addEventListener('click', () => {
    activeCat = cat;
    catTabsEl.querySelectorAll('.cat-tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderCatalog();
  });
  catTabsEl.appendChild(btn);
});

function spawnFromCatalog(def) {
  // Spawn near current camera target (clamped inside house bounds)
  let sx = Math.max(-27, Math.min(27, controls.target.x));
  let sz = Math.max(-12, Math.min(12, controls.target.z));
  if (currentViewMode === 'walk') {
    const fwd = new THREE.Vector3(0, 0, -5).applyQuaternion(camera.quaternion);
    sx = Math.max(-27, Math.min(27, camera.position.x + fwd.x));
    sz = Math.max(-12, Math.min(12, camera.position.z + fwd.z));
  }
  if (snapIncrement > 0) {
    sx = Math.round(sx / snapIncrement) * snapIncrement;
    sz = Math.round(sz / snapIncrement) * snapIncrement;
  }
  const it = buildItemNode({
    catalogId: def.id,
    name: def.name,
    x: sx,
    z: sz,
    rot: 0,
    w: def.w,
    d: def.d,
    h: def.h,
    color: def.color,
    isRug: !!def.isRug,
    shape: def.shape,
  });
  selectItem(it.uid);
  pushHistory();
  showToast(`Added ${def.name} — drag to position, press R to rotate`);
}

function renderCatalog() {
  const q = searchEl.value.trim().toLowerCase();
  catalogListEl.innerHTML = '';
  FURNITURE_CATALOG.filter((c) => {
    if (activeCat !== 'All' && c.cat !== activeCat) return false;
    if (q && !c.name.toLowerCase().includes(q) && !c.cat.toLowerCase().includes(q)) return false;
    return true;
  }).forEach((def) => {
    const row = document.createElement('div');
    row.className = 'catalog-item';
    row.innerHTML = `
      <div class="ci-left">
        <span class="ci-swatch" style="background:${def.color}"></span>
        <div>
          <div class="ci-name">${def.name}</div>
          <div class="ci-dims">${def.w}" W × ${def.d}" D × ${def.h}" H</div>
        </div>
      </div>
      <span class="ci-plus">＋</span>
    `;
    row.addEventListener('click', () => spawnFromCatalog(def));
    catalogListEl.appendChild(row);
  });
}

searchEl.addEventListener('input', renderCatalog);
renderCatalog();

// 3. Custom Furniture Builder
document.getElementById('btn-add-custom').addEventListener('click', () => {
  const name = document.getElementById('custom-name').value.trim() || 'Custom Piece';
  const w = Math.max(6, Number(document.getElementById('custom-w').value) || 36);
  const d = Math.max(6, Number(document.getElementById('custom-d').value) || 24);
  const h = Math.max(1, Number(document.getElementById('custom-h').value) || 30);
  const color = document.getElementById('custom-color').value || '#7c6354';
  spawnFromCatalog({ id: 'custom', name, w, d, h, color, shape: 'custom', isRug: h <= 2 });
  document.getElementById('custom-name').value = '';
});

// 4. Right Inspector Panel Wiring
const inspectorEl = document.getElementById('inspector');
const inspName = document.getElementById('insp-name');
const inspScale = document.getElementById('insp-scale');
const inspScaleLabel = document.getElementById('insp-scale-label');
const inspColor = document.getElementById('insp-color');
const collisionBanner = document.getElementById('collision-banner');
const clearanceBox = document.getElementById('clearance-box');

const isMobileLayout = () => window.matchMedia('(max-width: 700px)').matches;
const editPieceBtn = document.getElementById('btn-edit-piece');
let mobileInspectorOpen = false;

function updateInspectorUI() {
  const it = placedItems.find((x) => x.uid === selectedUid);
  if (!it) {
    mobileInspectorOpen = false;
    inspectorEl.classList.add('hidden');
    editPieceBtn.classList.add('hidden');
    return;
  }
  // On mobile the sheet only opens when asked for via the "Edit piece" button
  const showInspector = !isMobileLayout() || mobileInspectorOpen;
  inspectorEl.classList.toggle('hidden', !showInspector);
  editPieceBtn.classList.toggle('hidden', showInspector);
  if (document.activeElement !== inspName) inspName.value = it.name;
  const pct = Math.round((it.scale ?? 1) * 100);
  if (document.activeElement !== inspScale) inspScale.value = pct;
  inspScaleLabel.textContent = `${pct}% (${it.w}" × ${it.d}" × ${it.h}")`;
  inspColor.value = it.color;
  collisionBanner.classList.toggle('hidden', !it.colliding);

  const room = findRoomAt(it.x, it.z);
  const b = itemBounds2D(it);
  const deg = Math.round(((it.rot * 180) / Math.PI) % 360);
  let roomClearance = '';
  if (room && room.w) {
    // Real-world orientation: North = Living (-X), South = Driveway (+X), East = Backyard (-Z), West = Front Porch (+Z)
    const distN = Math.max(0, b.minX - room.x);
    const distS = Math.max(0, room.x + room.w - b.maxX);
    const distE = Math.max(0, b.minZ - room.z);
    const distW = Math.max(0, room.z + room.d - b.maxZ);
    roomClearance = `
      <div><strong>Wall Clearances:</strong></div>
      <div>N: ${formatFeetInches(distN)} • S: ${formatFeetInches(distS)}</div>
      <div>E: ${formatFeetInches(distE)} • W: ${formatFeetInches(distW)}</div>
    `;
  }
  clearanceBox.innerHTML = `
    <div><strong>Room:</strong> ${room.name}</div>
    <div><strong>Footprint:</strong> ${formatFeetInches(it.w / 12)} × ${formatFeetInches(it.d / 12)} (Rot ${deg}°)</div>
    ${roomClearance}
  `;
}

function setSelectedScale(pct, recordHistory = false) {
  const it = placedItems.find((x) => x.uid === selectedUid);
  if (!it) return;
  const scale = Math.max(0.25, Math.min(2.0, pct / 100));
  it.scale = scale;
  it.w = Math.max(2, Math.round(it.baseW * scale));
  it.d = Math.max(2, Math.round(it.baseD * scale));
  it.h = Math.max(1, Math.round(it.baseH * scale));
  rebuildItemMesh(it);
  refreshAllCollisions();
  saveToStorage();
  if (recordHistory) pushHistory();
}

inspScale.addEventListener('input', () => setSelectedScale(Number(inspScale.value), false));
inspScale.addEventListener('change', () => setSelectedScale(Number(inspScale.value), true));

document.querySelectorAll('.scale-ticks .tiny-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const pct = Number(btn.dataset.scale);
    inspScale.value = pct;
    setSelectedScale(pct, true);
  });
});

function applyInspectorEdits() {
  const it = placedItems.find((x) => x.uid === selectedUid);
  if (!it) return;
  it.name = inspName.value.trim() || it.name;
  it.color = inspColor.value;
  rebuildItemMesh(it);
  refreshAllCollisions();
  pushHistory();
}

[inspName, inspColor].forEach((el) => {
  el.addEventListener('change', applyInspectorEdits);
});

document.querySelectorAll('.rotate-btns .small-btn').forEach((btn) => {
  btn.addEventListener('click', () => rotateSelected(Number(btn.dataset.rot)));
});
document.getElementById('btn-duplicate').addEventListener('click', duplicateSelected);
document.getElementById('btn-delete').addEventListener('click', deleteSelected);
document.getElementById('btn-close-inspector').addEventListener('click', () => selectItem(null));
editPieceBtn.addEventListener('click', () => {
  mobileInspectorOpen = true;
  updateInspectorUI();
});

// Furniture move mode: furniture can only be dragged while this is on
function setMoveMode(on) {
  moveMode = on;
  document.getElementById('btn-move-mode').classList.toggle('active', moveMode);
  showToast(moveMode ? '✋ Move mode ON — drag furniture' : 'Move mode off — furniture locked');
}
document.getElementById('btn-move-mode').addEventListener('click', () => setMoveMode(!moveMode));

// 5. Toolbar Controls
document.querySelectorAll('#view-modes .tool-btn').forEach((btn) => {
  btn.addEventListener('click', () => setViewMode(btn.dataset.view));
});

document.getElementById('btn-measure').addEventListener('click', () => toggleMeasureMode());

document.getElementById('btn-labels').addEventListener('click', (e) => {
  showLabels = !showLabels;
  e.currentTarget.classList.toggle('active', showLabels);
});

document.getElementById('btn-grid').addEventListener('click', (e) => {
  gridHelper.visible = !gridHelper.visible;
  e.currentTarget.classList.toggle('active', gridHelper.visible);
});

document.getElementById('snap-select').addEventListener('change', (e) => {
  snapIncrement = Number(e.target.value);
});

document.getElementById('btn-undo').addEventListener('click', undo);
document.getElementById('btn-redo').addEventListener('click', redo);

document.getElementById('preset-suggested').addEventListener('click', () => {
  loadLayout(PRESET_SUGGESTED, true);
  showToast('Loaded Suggested Move-In Layout');
});

document.getElementById('preset-empty').addEventListener('click', () => {
  loadLayout(PRESET_EMPTY, true);
  showToast('Cleared house to Empty Dec 7 Walkthrough state');
});

// Collapsible left panel
const leftPanel = document.getElementById('left-panel');
const reopenLeft = document.getElementById('reopen-left');
document.getElementById('toggle-left').addEventListener('click', () => {
  leftPanel.classList.add('collapsed');
  reopenLeft.classList.remove('hidden');
});
// Mobile / small screens: start with the furniture sheet closed so the 3D view is visible
if (window.matchMedia('(max-width: 700px)').matches) {
  leftPanel.classList.add('collapsed');
  reopenLeft.classList.remove('hidden');
}
reopenLeft.addEventListener('click', () => {
  leftPanel.classList.remove('collapsed');
  reopenLeft.classList.add('hidden');
});

// Shareable Link (encodes current furniture layout into URL hash!)
document.getElementById('btn-share').addEventListener('click', async () => {
  const hash = encodeLayoutToHash(placedItems);
  const url = `${window.location.origin}${window.location.pathname}${hash}`;
  window.history.replaceState(null, '', hash);
  try {
    await navigator.clipboard.writeText(url);
    showToast('🔗 Shareable layout link copied to clipboard!');
  } catch {
    showToast('🔗 URL updated with your layout — copy from address bar!');
  }
});

// Download PNG Snapshot
document.getElementById('btn-photo').addEventListener('click', () => {
  renderer.render(scene, camera);
  const a = document.createElement('a');
  a.download = 'citrus-house-3d-layout.png';
  a.href = renderer.domElement.toDataURL('image/png');
  a.click();
  showToast('📷 Saved 3D house snapshot PNG!');
});

// Export / Import JSON
document.getElementById('btn-export-json').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(serializeLayout(), null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.download = 'citrus-house-layout.json';
  a.href = URL.createObjectURL(blob);
  a.click();
  showToast('Exported layout JSON');
});

document.getElementById('input-import-json').addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (Array.isArray(data)) {
        loadLayout(data, true);
        showToast(`Imported ${data.length} furniture pieces!`);
      }
    } catch {
      showToast('Invalid layout JSON file');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});

// ================= INITIAL LAYOUT LOAD =================
const fromHash = decodeLayoutFromHash(window.location.hash);
if (fromHash) {
  loadLayout(fromHash, true);
  showToast('Loaded shared house layout from link!');
} else {
  let saved = null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch {
    saved = null;
  }
  loadLayout(Array.isArray(saved) ? saved : PRESET_SUGGESTED, true);
}

// ================= CHICO REALISM: SEASONS, DAY/NIGHT & WEATHER WIRING =================
const seasonToggleBtn = document.getElementById('season-toggle-btn');
const seasonMenu = document.getElementById('season-menu');
const seasonButtonsEl = document.getElementById('season-buttons');
const seasonActiveEmoji = document.getElementById('season-active-emoji');
const seasonActiveLabel = document.getElementById('season-active-label');
const timeSliderEl = document.getElementById('time-slider');
const timeReadoutEl = document.getElementById('time-readout');
const btnDayCycleEl = document.getElementById('btn-day-cycle');
const weatherButtonsEl = document.getElementById('weather-buttons');

let currentHour = 14.0;
let currentWeather = 'clear';
let autoDayCycle = false;
let floraVisible = true;

// Hide legacy basic landscape in favor of unified Chico Realism
exteriorLandscape.group.visible = false;

const activeProto = ChicoRealism.createPrototype({
  THREE,
  scene,
  renderer,
  camera,
  hemiLight,
  sunLight,
  fillLight,
  grassMesh,
  exteriorGroup,
});
if (activeProto.group) scene.add(activeProto.group);

// True Cardinal 3D Compass Rose, Sky Sun-Path Arc & Planting Sun-Exposure Heatmap
const compass3D = createCompass3D(THREE);
scene.add(compass3D.group);

const sunExposure = createSunExposureOverlay(THREE, () => [
  exteriorGroup,
  activeProto.group,
]);
scene.add(sunExposure.mesh);

const hudCompassBtn = document.getElementById('hud-compass');
const hudCompassDial = document.getElementById('hud-compass-dial');
const solarTelemetryEl = document.getElementById('solar-telemetry');
const btnSunMap = document.getElementById('btn-sunmap');
const toggleSunMap = document.getElementById('toggle-sunmap');
const toggleCompass = document.getElementById('toggle-compass');
const sunMapLegend = document.getElementById('sunmap-legend');
const sunMapSeasonLabel = document.getElementById('sunmap-season-label');
const sunMapHoverEl = document.getElementById('sunmap-hover');
let sunMapVisible = false;

function updateSolarHUD() {
  const info = getSunMoonPosition(THREE, currentHour, activeThemeId);
  compass3D.updateSunArc(activeThemeId, currentHour);
  if (solarTelemetryEl) {
    if (info.sunAltDeg >= 0) {
      solarTelemetryEl.textContent = `☀️ ${Math.round(info.sunAltDeg)}° ${info.sunCardinal} • ${info.dayLengthHours.toFixed(1)}h day`;
    } else if (info.moonAltDeg >= 0) {
      solarTelemetryEl.textContent = `🌙 ${Math.round(info.moonAltDeg)}° ${info.moonCardinal} • Night`;
    } else {
      solarTelemetryEl.textContent = `✨ Night • ${info.dayLengthHours.toFixed(1)}h day`;
    }
  }
}

function setSunMapVisible(visible) {
  sunMapVisible = !!visible;
  btnSunMap?.classList.toggle('active', sunMapVisible);
  if (toggleSunMap) toggleSunMap.checked = sunMapVisible;
  sunMapLegend?.classList.toggle('hidden', !sunMapVisible);

  const res = sunExposure.setVisible(sunMapVisible, activeThemeId);
  if (sunMapVisible) {
    const info = getSunMoonPosition(THREE, currentHour, activeThemeId);
    if (sunMapSeasonLabel) sunMapSeasonLabel.textContent = info.seasonLabel;
    if (res) {
      showToast(`🍅 Sun Map computed for ${res.seasonLabel} (peak ${res.maxHours.toFixed(1)} hrs/day)`);
    }
  }
}

btnSunMap?.addEventListener('click', () => setSunMapVisible(!sunMapVisible));
toggleSunMap?.addEventListener('change', (e) => setSunMapVisible(e.target.checked));
toggleCompass?.addEventListener('change', (e) => {
  compass3D.setCompassVisible(e.target.checked);
  compass3D.setArcVisible(e.target.checked);
});

// Clicking the HUD compass smoothly rotates the camera so True North is straight UP!
hudCompassBtn?.addEventListener('click', () => {
  if (currentViewMode === 'walk') return;
  const target = controls.target.clone();
  const dist = Math.max(24, camera.position.distanceTo(target));
  const polar = Math.max(0.35, Math.min(1.15, controls.getPolarAngle()));
  // Camera looking toward True North means camera sits in the True South direction from target
  const southTheta = (180 - SITE_CONFIG.backyardAzimuthDeg) * (Math.PI / 180);
  const horiz = dist * Math.sin(polar);
  const endPos = [
    target.x + horiz * Math.sin(southTheta),
    target.y + dist * Math.cos(polar),
    target.z - horiz * Math.cos(southTheta),
  ];
  animateCameraTo(endPos, [target.x, target.y, target.z]);
  showToast('🧭 Oriented True North-Up (1740 Citrus Ave)');
});

// Live yard sun-hours hover inspection when Planting Sun Map is active
const sunHoverRay = new THREE.Raycaster();
const sunHoverPtr = new THREE.Vector2();
const sunHoverPt = new THREE.Vector3();
renderer.domElement.addEventListener('pointermove', (e) => {
  if (!sunMapVisible || draggingItem) return;
  const rect = renderer.domElement.getBoundingClientRect();
  sunHoverPtr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  sunHoverPtr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  sunHoverRay.setFromCamera(sunHoverPtr, camera);
  if (sunHoverRay.ray.intersectPlane(floorPlane, sunHoverPt)) {
    const hrs = sunExposure.sampleHoursAt(sunHoverPt.x, sunHoverPt.z);
    if (hrs !== null && sunMapHoverEl) {
      const indoors = sunExposure.isPointInsideHouse(sunHoverPt.x, sunHoverPt.z);
      sunMapHoverEl.textContent = `${hrs.toFixed(1)} hrs/day direct sun • ${sunExposure.getPlantAdvice(hrs, indoors)}`;
    }
  }
});

function formatClock(hours) {
  const hNorm = ((hours % 24) + 24) % 24;
  const totalMin = Math.round(hNorm * 60) % (24 * 60);
  let h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m.toString().padStart(2, '0')} ${ampm}`;
}

function updatePillSummary() {
  const cur = THEMES.find((t) => t.id === activeThemeId) || THEMES[0];
  seasonActiveEmoji.textContent = cur.emoji;
  seasonActiveLabel.textContent = `${cur.label} • ${formatClock(currentHour)}`;
  timeReadoutEl.textContent = formatClock(currentHour);
}

function setSeasonTheme(themeId) {
  activeThemeId = themeId;
  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];

  activeProto.setSeason(theme.id);
  activeProto.setTimeOfDay(currentHour);
  activeProto.setWeather(currentWeather);

  holidayDecor.setTheme(theme.id);
  poolPartyDecor.setTheme(theme.id);
  seasonParticles.setMode(particlesEnabled ? theme.particles : 'none');

  updatePillSummary();
  updateSolarHUD();
  if (sunMapVisible) {
    const res = sunExposure.compute(theme.id);
    if (sunMapSeasonLabel) sunMapSeasonLabel.textContent = res.seasonLabel;
  }
  seasonButtonsEl.querySelectorAll('.season-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.theme === theme.id);
  });
}

THEMES.forEach((t) => {
  const btn = document.createElement('button');
  btn.className = 'season-btn' + (t.id === activeThemeId ? ' active' : '');
  btn.dataset.theme = t.id;
  btn.innerHTML = `<span>${t.emoji}</span><span>${t.label}</span>`;
  btn.addEventListener('click', () => {
    setSeasonTheme(t.id);
    showToast(`${t.emoji} Switched to ${t.label} theme`);
  });
  seasonButtonsEl.appendChild(btn);
});

timeSliderEl.addEventListener('input', () => {
  currentHour = Number(timeSliderEl.value);
  activeProto.setTimeOfDay(currentHour);
  updatePillSummary();
  updateSolarHUD();
});

document.querySelectorAll('.time-presets .tiny-btn[data-hour]').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentHour = Number(btn.dataset.hour);
    timeSliderEl.value = currentHour;
    activeProto.setTimeOfDay(currentHour);
    updatePillSummary();
    updateSolarHUD();
  });
});

btnDayCycleEl.addEventListener('click', () => {
  autoDayCycle = !autoDayCycle;
  btnDayCycleEl.classList.toggle('active', autoDayCycle);
  btnDayCycleEl.textContent = autoDayCycle ? '⏸' : '▶';
});

weatherButtonsEl.querySelectorAll('.tiny-btn[data-weather]').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentWeather = btn.dataset.weather;
    weatherButtonsEl.querySelectorAll('.tiny-btn').forEach((b) => b.classList.toggle('active', b === btn));
    activeProto.setWeather(currentWeather);
    showToast(`Weather: ${btn.textContent}`);
  });
});

if (window.matchMedia('(max-width: 700px)').matches) seasonMenu.classList.add('hidden');
seasonToggleBtn.addEventListener('click', () => {
  seasonMenu.classList.toggle('hidden');
});

document.getElementById('toggle-cars').addEventListener('change', (e) => {
  drivewayCars.group.visible = e.target.checked;
});
document.getElementById('toggle-trees').addEventListener('change', (e) => {
  floraVisible = e.target.checked;
  if (activeProto?.group) activeProto.group.visible = floraVisible;
});
document.getElementById('toggle-particles').addEventListener('change', (e) => {
  particlesEnabled = e.target.checked;
  const cur = THEMES.find((t) => t.id === activeThemeId);
  seasonParticles.setMode(particlesEnabled && cur ? cur.particles : 'none');
});

// Initialize default season, time of day, and weather
setSeasonTheme('summer');

// ================= ANIMATION LOOP =================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  if (autoDayCycle && activeProto) {
    currentHour = (currentHour + dt * 1.2) % 24;
    timeSliderEl.value = currentHour.toFixed(1);
    activeProto.setTimeOfDay(currentHour);
    updatePillSummary();
    updateSolarHUD();
  }

  // Rotate live HUD compass dial so red N always points to True North relative to camera view
  if (hudCompassDial) {
    const camAz = getCameraAzimuthDeg(THREE, camera);
    hudCompassDial.style.transform = `rotate(${(-camAz).toFixed(1)}deg)`;
  }

  if (activeProto) activeProto.update(dt, elapsed);
  holidayDecor.update(elapsed);
  poolPartyDecor.update(elapsed);
  seasonParticles.update(dt);

  if (camAnim) {
    camAnim.t = Math.min(1, camAnim.t + dt * 2.8);
    const ease = 1 - Math.pow(1 - camAnim.t, 3);
    camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
    controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, ease);
    if (camAnim.t >= 1) camAnim = null;
  }

  if (currentViewMode === 'walk') {
    const speed = 11 * dt;
    const forward = new THREE.Vector3(-Math.sin(walkState.yaw), 0, -Math.cos(walkState.yaw));
    const right = new THREE.Vector3(Math.cos(walkState.yaw), 0, -Math.sin(walkState.yaw));
    const move = new THREE.Vector3();
    if (walkState.keys['w'] || walkState.keys['arrowup']) move.add(forward);
    if (walkState.keys['s'] || walkState.keys['arrowdown']) move.sub(forward);
    if (walkState.keys['d'] || walkState.keys['arrowright']) move.add(right);
    if (walkState.keys['a'] || walkState.keys['arrowleft']) move.sub(right);
    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(speed);
      camera.position.add(move);
      camera.position.x = Math.max(-36, Math.min(62, camera.position.x));
      camera.position.z = Math.max(-90, Math.min(38, camera.position.z));
      camera.position.y = 5.2;
    }
  } else {
    controls.update();
  }

  renderer.render(scene, camera);
  updateProjectedLabels();
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

window.addEventListener('beforeunload', saveToStorage);

animate();
