/**
 * Starter move-in layouts for 1740 Citrus Ave — aligned flush in 1:1 true feet!
 * House bounds (HOUSE_SCALE = 1.0):
 *   Living/Dining North wall: x = -29.4 | Bed 2/3 South wall: x = +28.4
 *   Front West wall: z = +14.0 (bay alcove out to +16.2) | Back East wall: z = -14.0 (Laundry/Half-Bath bump-out to -17.6)
 */

export const PRESET_EMPTY = [];

export const PRESET_SUGGESTED = [
  // ---- LIVING ROOM (x: -29.4..-4.2, z: -4.0..+14.0) ----
  { catalogId: 'rug_large', name: 'Living Area Rug', x: -18.8, z: 6.2, rot: 0, w: 120, d: 96, h: 1, scale: 1, color: '#8b9d8b' },
  { catalogId: 'tv_console', name: 'TV Stand + 65" TV', x: -28.1, z: 6.2, rot: Math.PI / 2, w: 66, d: 18, h: 52, scale: 1, color: '#3f352e' },
  { catalogId: 'sectional', name: 'L-Sectional Sofa', x: -14.5, z: 6.2, rot: -Math.PI / 2, w: 102, d: 68, h: 33, scale: 1, color: '#5c6e7e' },
  { catalogId: 'coffee_table', name: 'Coffee Table', x: -20.5, z: 6.2, rot: Math.PI / 2, w: 48, d: 26, h: 18, scale: 1, color: '#8c6239' },
  // Front Bay Window Plant Alcove — waist-height rectangular plant shelving + house plants galore!
  { catalogId: 'plant_shelf', name: 'Bay Window Plant Shelf', x: -17.5, z: 15.1, rot: Math.PI, w: 62, d: 14, h: 32, scale: 1, color: '#9c7248' },
  { catalogId: 'house_plant', name: 'Alcove Monstera (N)', x: -20.8, z: 13.0, rot: 0, w: 16, d: 16, h: 40, scale: 1, color: '#2f723c' },
  { catalogId: 'house_plant', name: 'Alcove Fiddle Leaf (S)', x: -14.2, z: 13.0, rot: 0.9, w: 16, d: 16, h: 42, scale: 1, color: '#3d8547' },
  { catalogId: 'floor_lamp', name: 'Corner Floor Lamp', x: -28.0, z: 12.6, rot: 0, w: 16, d: 16, h: 64, scale: 1, color: '#e5d8bc' },
  { catalogId: 'bookshelf', name: 'Living Bookshelf', x: -11.0, z: -3.1, rot: 0, w: 34, d: 13, h: 72, scale: 1, color: '#7c5636' },

  // ---- DINING AREA (x: -29.4..-17.0, z: -14.0..-4.0) ----
  { catalogId: 'dining_6', name: '6-Seat Dining Table', x: -23.0, z: -9.0, rot: Math.PI / 2, w: 72, d: 40, h: 30, scale: 1, color: '#8d5d38' },
  { catalogId: 'sideboard', name: 'Dining Sideboard', x: -28.1, z: -10.8, rot: Math.PI / 2, w: 42, d: 18, h: 34, scale: 1, color: '#7a5233' },

  // ---- KITCHEN / LAUNDRY (Fridge flush at dining/kitchen wall + full-size 27"x30" Washer/Dryer!) ----
  { catalogId: 'fridge', name: 'Refrigerator', x: -18.8, z: -5.6, rot: 0, w: 36, d: 33, h: 70, scale: 1, color: '#cdd3d8' },
  { catalogId: 'washer', name: 'Washing Machine', x: -0.95, z: -8.75, rot: Math.PI, w: 27, d: 30, h: 39, scale: 1, color: '#eef0f2' },
  { catalogId: 'dryer', name: 'Dryer', x: 1.4, z: -8.75, rot: Math.PI, w: 27, d: 30, h: 39, scale: 1, color: '#eef0f2' },

  // ---- OFFICE — BEDROOM 1 (Front-Center, x: 0..12.2, z: 0..14.0) ----
  { catalogId: 'desk_gaming', name: 'Travis PC / Gaming Desk', x: 1.6, z: 7.5, rot: Math.PI / 2, w: 60, d: 30, h: 30, scale: 1, color: '#2b2f38' },
  { catalogId: 'office_chair', name: 'Gaming Chair', x: 4.4, z: 7.5, rot: -Math.PI / 2, w: 26, d: 26, h: 45, scale: 1, color: '#22262e' },
  { catalogId: 'bookshelf', name: 'Office Shelf', x: 11.3, z: 4.2, rot: -Math.PI / 2, w: 34, d: 13, h: 72, scale: 1, color: '#5c4636' },
  { catalogId: 'file_cabinet', name: 'Filing Cabinet', x: 1.3, z: 12.1, rot: Math.PI / 2, w: 18, d: 22, h: 28, scale: 1, color: '#475569' },
  { catalogId: 'cat_tree', name: 'Pet Corner', x: 10.8, z: 12.4, rot: 0, w: 24, d: 24, h: 54, scale: 1, color: '#b5a48b' },

  // ---- BEDROOM 2 — PRIMARY SUITE (Front-South, x: 12.2..28.4, z: 0..14.0) ----
  { catalogId: 'bed_queen', name: 'Primary Queen Bed', x: 24.5, z: 7.2, rot: -Math.PI / 2, w: 60, d: 80, h: 46, scale: 1, color: '#4f6478' },
  { catalogId: 'nightstand', name: 'Nightstand (L)', x: 27.1, z: 3.5, rot: -Math.PI / 2, w: 22, d: 18, h: 25, scale: 1, color: '#7e593c' },
  { catalogId: 'nightstand', name: 'Nightstand (R)', x: 27.1, z: 10.9, rot: -Math.PI / 2, w: 22, d: 18, h: 25, scale: 1, color: '#7e593c' },
  { catalogId: 'dresser_wide', name: 'Primary Dresser', x: 20.5, z: 1.2, rot: 0, w: 60, d: 19, h: 33, scale: 1, color: '#7e593c' },
  { catalogId: 'rug_med', name: 'Bedroom Rug', x: 22.5, z: 7.2, rot: Math.PI / 2, w: 84, d: 60, h: 1, scale: 1, color: '#b49e82' },

  // ---- BEDROOM 3 — BACK-SOUTH BEDROOM (x: 16.4..28.4, z: -14.0..0) ----
  { catalogId: 'bed_full', name: 'Guest Full Bed', x: 24.6, z: -7.2, rot: -Math.PI / 2, w: 54, d: 75, h: 44, scale: 1, color: '#6b7d6a' },
  { catalogId: 'nightstand', name: 'Guest Nightstand', x: 27.1, z: -10.9, rot: -Math.PI / 2, w: 22, d: 18, h: 25, scale: 1, color: '#7e593c' },
  { catalogId: 'chest_tall', name: 'Tall Chest', x: 24.5, z: -1.2, rot: Math.PI, w: 34, d: 19, h: 52, scale: 1, color: '#7e593c' },

  // ---- COVERED BACK PATIO (Patio table centered under roof, BBQ tucked neatly off to the side!) ----
  { catalogId: 'patio_set', name: 'Patio Dining Set', x: -10.5, z: -18.8, rot: 0, w: 54, d: 54, h: 30, scale: 1, color: '#4c5750' },
  { catalogId: 'grill', name: 'BBQ Grill', x: -19.5, z: -21.2, rot: 0, w: 50, d: 24, h: 46, scale: 1, color: '#272a30' },
];

export function encodeLayoutToHash(items) {
  try {
    const compact = items.map((it) => [
      it.catalogId,
      it.name,
      Math.round(it.x * 100) / 100,
      Math.round(it.z * 100) / 100,
      Math.round(it.rot * 1000) / 1000,
      Math.round(it.w),
      Math.round(it.d),
      Math.round(it.h),
      it.color,
      Math.round((it.scale ?? 1) * 100) / 100,
    ]);
    const json = JSON.stringify(compact);
    const b64 = btoa(unescape(encodeURIComponent(json)));
    return `#layout=${b64}`;
  } catch {
    return '';
  }
}

export function decodeLayoutFromHash(hash) {
  if (!hash || !hash.startsWith('#layout=')) return null;
  try {
    const b64 = hash.slice('#layout='.length);
    const json = decodeURIComponent(escape(atob(b64)));
    const compact = JSON.parse(json);
    if (!Array.isArray(compact)) return null;
    return compact.map((row) => ({
      catalogId: row[0],
      name: row[1],
      x: row[2],
      z: row[3],
      rot: row[4],
      w: row[5],
      d: row[6],
      h: row[7],
      color: row[8],
      scale: row[9] ?? 1,
    }));
  } catch {
    return null;
  }
}
