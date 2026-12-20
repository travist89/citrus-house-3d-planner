/**
 * Exact architectural floorplan data reconstructed from the Dec 7, 2026 walkthrough video,
 * Zillow photos, and Google Earth measurements (19.19m x 12.95m).
 *
 * Coordinate convention:
 *   1 world unit = 1 foot (scaled uniformly by HOUSE_SCALE = 1.12)
 *   X: North/Living (-24) -> South/Bedrooms & Driveway (+25)
 *   Z: East/Backyard (-14, bumping out to -17.5 ONLY for Laundry + Utility ½ Bath) -> West/Front Porch (+14)
 */

export const HOUSE_SCALE = 1.12;
export const WALL_HEIGHT = 8.2;
export const WALL_THICK_EXT = 0.55;
export const WALL_THICK_INT = 0.4;

export const ROOMS = [
  {
    id: 'living',
    name: 'Living Room',
    subtitle: 'North wing • Plant alcove (West)',
    x: -24, z: -4, w: 20, d: 18,
    floor: 'oak',
    camPos: [-18, 17, 25],
    camTarget: [-15, 1.5, 5],
    walkPos: [-14, 5.2, 11],
    walkLook: [-20, 4.5, -4],
  },
  {
    id: 'dining',
    name: 'Dining Area',
    subtitle: 'French doors to covered brick patio',
    x: -24, z: -14, w: 10, d: 10,
    floor: 'oak',
    camPos: [-24, 15, -24],
    camTarget: [-20, 1.5, -9],
    walkPos: [-20, 5.2, -3],
    walkLook: [-20, 4.5, -14],
  },
  {
    id: 'entry',
    name: 'Entry Hall',
    subtitle: 'Sliding closet on north wall',
    x: -4, z: -4, w: 4, d: 18,
    floor: 'hallTile',
    camPos: [-2, 15, 26],
    camTarget: [-2, 1.5, 4],
    walkPos: [-2.2, 5.2, 13.5],
    walkLook: [-2.2, 4.8, -11],
  },
  {
    id: 'kitchen',
    name: 'Galley Kitchen',
    subtitle: 'Skylight • Gas range • Pantry',
    x: -14, z: -14, w: 12, d: 10,
    floor: 'diamondTile',
    camPos: [-9, 15, 7],
    camTarget: [-9, 2, -10],
    walkPos: [-13.5, 5.2, -10],
    walkLook: [-2, 4.6, -10],
  },
  {
    id: 'laundry',
    name: 'Laundry',
    subtitle: 'Bumped-out back window + W/D hookups',
    x: -2, z: -17.5, w: 5, d: 10.3,
    floor: 'diamondTile',
    camPos: [0.5, 16, -28],
    camTarget: [0.5, 2, -14],
    walkPos: [-0.5, 5.2, -12],
    walkLook: [3, 4.5, -15],
  },
  {
    id: 'halfbath',
    name: 'Utility ½ Bath',
    subtitle: 'Water heater • Toilet • Sink',
    x: 3, z: -17.5, w: 4.5, d: 3.8,
    floor: 'diamondTile',
    camPos: [5.5, 14, -26],
    camTarget: [5.5, 2, -17],
    walkPos: [4.2, 5.2, -17],
    walkLook: [7.8, 4.5, -17],
  },
  {
    id: 'hallway',
    name: 'Bedroom Hallway',
    subtitle: 'Wood-look plank tile',
    x: 0, z: -4, w: 14.5, d: 4,
    floor: 'hallTile',
    camPos: [8, 16, 9],
    camTarget: [8, 1.5, -2],
    walkPos: [1, 5.2, -2.2],
    walkLook: [15, 4.8, -2.2],
  },
  {
    id: 'bath1',
    name: 'Hall Bath 1',
    subtitle: 'Walk-in glass shower',
    x: 2.5, z: -13.7, w: 6.0, d: 9.7,
    floor: 'bathTile',
    camPos: [6, 15, 4],
    camTarget: [6, 2, -9.5],
    walkPos: [6, 5.2, -5],
    walkLook: [6, 4.5, -13],
  },
  {
    id: 'bath2',
    name: 'Full Bath 2',
    subtitle: 'Rectangular • Soaking tub + shower',
    x: 8.5, z: -14, w: 6.0, d: 10.0,
    floor: 'bathTile',
    camPos: [13, 15, 4],
    camTarget: [13, 2, -10],
    walkPos: [13, 5.2, -5],
    walkLook: [13, 4.5, -13],
  },
  {
    id: 'bed1',
    name: 'Office (Bed 1)',
    subtitle: 'Front-center • Front yard double window',
    x: 0, z: 0, w: 10.5, d: 14,
    floor: 'oak',
    camPos: [6, 17, 26],
    camTarget: [6, 1.5, 8],
    walkPos: [6, 5.2, 2.2],
    walkLook: [6, 4.5, 14],
  },
  {
    id: 'bed2',
    name: 'Bedroom 2 (South-Front)',
    subtitle: 'Built-in 4-drawer closet • Driveway side',
    x: 10.5, z: 0, w: 14.5, d: 14,
    floor: 'oak',
    camPos: [21, 18, 27],
    camTarget: [20, 1.5, 8],
    walkPos: [15, 5.2, 2.2],
    walkLook: [21, 4.5, 14],
  },
  {
    id: 'bed3',
    name: 'Bedroom 3 (South-Back)',
    subtitle: 'Backyard glass door • Built-in shelves',
    x: 14.5, z: -14, w: 10.5, d: 14,
    floor: 'oak',
    camPos: [32, 18, -24],
    camTarget: [22, 1.5, -8],
    walkPos: [18, 5.2, -2.5],
    walkLook: [22, 4.5, -14],
  },
];

export const CAMERA_PRESETS = [
  { id: 'overview', label: 'Whole House', pos: [-4, 56, 48], target: [2, 0, -4] },
  { id: 'living', label: 'Living & Dining', pos: [-28, 22, 24], target: [-17, 1.5, 0] },
  { id: 'kitchen', label: 'Kitchen & Laundry', pos: [-6, 20, 11], target: [-5, 1.5, -12] },
  { id: 'bed1', label: 'Office (Bed 1)', pos: [6, 19, 27], target: [6, 1.5, 8] },
  { id: 'bed2', label: 'Bedroom 2', pos: [22, 19, 27], target: [20, 1.5, 8] },
  { id: 'bed3', label: 'Bedroom 3', pos: [35, 19, -24], target: [22, 1.5, -8] },
  { id: 'backyard', label: 'Back Patio & Pool', pos: [14, 38, -82], target: [12, 0, -40] },
];

export const WALLS = [
  // ================= EXTERIOR PERIMETER =================
  // NORTH exterior wall (Living/Dining side: x = -24, z = -14 -> +14, length 28)
  {
    x1: -24, z1: -14, x2: -24, z2: 14, ext: true,
    openings: [
      { s1: 4.5, s2: 9.5, bottom: 3.3, top: 6.7, type: 'window' },
    ],
  },

  // EAST (Backyard) exterior wall — PART 1: Dining & Galley Kitchen (z = -14, x = -24 -> -2)
  {
    x1: -24, z1: -14, x2: -2, z2: -14, ext: true,
    openings: [
      { s1: 3.2, s2: 8.8, bottom: 0, top: 6.9, type: 'frenchDoor' },
      { s1: 13.5, s2: 17.0, bottom: 3.6, top: 6.7, type: 'window' },
    ],
  },

  // EAST (Backyard) BUMP-OUT STEP OUT (x = -2, z = -14 -> -17.5)
  { x1: -2, z1: -14, x2: -2, z2: -17.5, ext: true, openings: [] },

  // EAST (Backyard) BUMPED-OUT WALL ONLY across Laundry + Utility ½ Bath (z = -17.5, x = -2 -> +7.5, length 9.5)
  {
    x1: -2, z1: -17.5, x2: 7.5, z2: -17.5, ext: true,
    openings: [
      { s1: 0.6, s2: 4.4, bottom: 2.8, top: 6.8, type: 'window' },
      { s1: 6.9, s2: 8.4, bottom: 4.6, top: 6.8, type: 'window' },
    ],
  },

  // EAST (Backyard) BUMP-OUT STEP BACK IN after Utility ½ Bath (x = 7.5, z = -17.5 -> -14)
  { x1: 7.5, z1: -17.5, x2: 7.5, z2: -14, ext: true, openings: [] },

  // EAST (Backyard) exterior wall — PART 3: Rectangular Full Bath 2 & Bedroom 3 (z = -14, x = 7.5 -> 25, length 17.5)
  {
    x1: 7.5, z1: -14, x2: 25, z2: -14, ext: true,
    openings: [
      // Bath 2 high window over toilet (x = 11.7..13.5 => s = 4.2..6.0)
      { s1: 4.2, s2: 6.0, bottom: 4.6, top: 6.8, type: 'window' },
      // Bed 3 backyard glass door (x = 17.4..20.2 => s = 9.9..12.7)
      { s1: 9.9, s2: 12.7, bottom: 0, top: 6.9, type: 'glassDoor' },
    ],
  },

  // SOUTH exterior wall (Driveway side: x = 25, z = -14 -> +14, length 28)
  {
    x1: 25, z1: -14, x2: 25, z2: 14, ext: true,
    openings: [
      { s1: 4.5, s2: 9.5, bottom: 3.0, top: 6.8, type: 'window' },
    ],
  },

  // WEST (Front Porch) exterior wall (z = 14, split around Living Room Plant Alcove Bay Window x = -19..-10)
  { x1: -24, z1: 14, x2: -19, z2: 14, ext: true, openings: [] },
  {
    x1: -19, z1: 14, x2: -17.5, z2: 16.2, ext: true,
    openings: [{ s1: 0.35, s2: 2.3, bottom: 2.2, top: 6.8, type: 'window' }],
  },
  {
    x1: -17.5, z1: 16.2, x2: -11.5, z2: 16.2, ext: true,
    openings: [{ s1: 0.4, s2: 5.6, bottom: 2.2, top: 6.8, type: 'window' }],
  },
  {
    x1: -11.5, z1: 16.2, x2: -10, z2: 14, ext: true,
    openings: [{ s1: 0.35, s2: 2.3, bottom: 2.2, top: 6.8, type: 'window' }],
  },
  {
    x1: -10, z1: 14, x2: 25, z2: 14, ext: true,
    openings: [
      { s1: 6.5, s2: 9.5, bottom: 0, top: 6.9, type: 'frontDoor' },
      { s1: 13.0, s2: 17.6, bottom: 2.8, top: 6.8, type: 'window' },
      { s1: 26.0, s2: 30.8, bottom: 2.8, top: 6.8, type: 'window' },
    ],
  },

  // ================= INTERIOR WALLS =================
  {
    x1: -14, z1: -14, x2: -14, z2: -4,
    openings: [{ s1: 3.0, s2: 7.0, bottom: 0, top: 6.9, type: 'casedOpening' }],
  },
  { x1: -14, z1: -4, x2: -4, z2: -4, openings: [] },
  {
    x1: -4, z1: -4, x2: -4, z2: 14,
    openings: [
      { s1: 1.0, s2: 7.2, bottom: 0, top: 6.8, type: 'closetOpening' },
      { s1: 9.2, s2: 15.8, bottom: 0, top: 7.1, type: 'casedOpening' },
    ],
  },
  { x1: -6, z1: -4, x2: -6, z2: 4, openings: [] },
  { x1: -6, z1: 4, x2: -4, z2: 4, openings: [] },
  { x1: 0, z1: 0, x2: 0, z2: 14, openings: [] },
  {
    x1: 0, z1: -7.2, x2: 0, z2: -4,
    openings: [{ s1: 0.4, s2: 2.8, bottom: 0, top: 6.8, type: 'pantryDoor' }],
  },
  { x1: 0, z1: -7.2, x2: 2.5, z2: -7.2, openings: [] },
  {
    x1: 3, z1: -17.5, x2: 3, z2: -13.7,
    openings: [{ s1: 0.9, s2: 3.1, bottom: 0, top: 6.8, type: 'door' }],
  },
  { x1: 2.5, z1: -13.7, x2: 2.5, z2: -4, openings: [] },
  { x1: 2.5, z1: -13.7, x2: 8.5, z2: -13.7, openings: [] },

  // Clean straight divider between Hall Bath 1 and rectangular Full Bath 2 (x = 8.5, z = -14..-4)
  { x1: 8.5, z1: -14, x2: 8.5, z2: -4, openings: [] },

  // Bath 2 / Bedroom 3 divider (x = 14.5, z = -14..0)
  {
    x1: 14.5, z1: -14, x2: 14.5, z2: 0,
    openings: [{ s1: 10.6, s2: 13.4, bottom: 0, top: 6.8, type: 'door' }],
  },

  // Bedroom Hallway walls
  {
    x1: 0, z1: -4, x2: 14.5, z2: -4,
    openings: [
      { s1: 4.4, s2: 6.8, bottom: 0, top: 6.8, type: 'door' },
      { s1: 10.4, s2: 12.8, bottom: 0, top: 6.8, type: 'door' },
    ],
  },
  {
    x1: 0, z1: 0, x2: 25, z2: 0,
    openings: [
      { s1: 4.5, s2: 7.1, bottom: 0, top: 6.8, type: 'door' },
      { s1: 11.4, s2: 14.0, bottom: 0, top: 6.8, type: 'door' },
    ],
  },
  { x1: 10.5, z1: 0, x2: 10.5, z2: 14, openings: [] },
];
