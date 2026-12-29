/**
 * Exact architectural floorplan data reconstructed from the Dec 7, 2026 walkthrough video,
 * Zillow photos, Butte County GIS (APN 003-572-029-000), and geodetically calibrated aerial
 * imagery of 1740 Citrus Ave, Chico, CA 95926.
 *
 * Coordinate convention (1:1 true feet):
 *   1 world unit = 1 real foot (HOUSE_SCALE = 1.0)
 *   X: North/Living (-29.4) -> South/Bedrooms & Driveway (+28.4)  [57.8 ft walls / 59.7 ft roof]
 *   Z: East/Backyard (-14.0, bumping out to -17.6 ONLY for Laundry + Utility ½ Bath) -> West/Front Porch (+14.0)  [28.0 ft walls / 39.9 ft roof]
 */

export const HOUSE_SCALE = 1.0;
export const WALL_HEIGHT = 8.2;
export const WALL_THICK_EXT = 0.5;
export const WALL_THICK_INT = 0.38;

export const FRONT_PORCH_PILLAR_XS = [-28.2, -10.8, 0.4, 13.8, 27.4];
export const FRONT_PORCH_PILLAR_Z = 18.55;
export const BACK_PATIO_POST_XS = [-20.0, -4.0, 12.0, 27.4];
export const BACK_PATIO_BEAM_Z = -20.2;

export const ROOMS = [
  {
    id: 'living',
    name: 'Living Room',
    subtitle: 'North wing • Plant alcove (West)',
    x: -29.4, z: -4.0, w: 25.2, d: 18.0,
    floor: 'oak',
    camPos: [-20, 19, 28],
    camTarget: [-17, 1.5, 5],
    walkPos: [-16, 5.2, 10],
    walkLook: [-24, 4.5, -4],
  },
  {
    id: 'dining',
    name: 'Dining Area',
    subtitle: 'French doors to covered brick patio',
    x: -29.4, z: -14.0, w: 12.4, d: 10.0,
    floor: 'oak',
    camPos: [-28, 16, -26],
    camTarget: [-23, 1.5, -9],
    walkPos: [-23, 5.2, -3],
    walkLook: [-23, 4.5, -14],
  },
  {
    id: 'entry',
    name: 'Entry Hall',
    subtitle: 'Sliding closet on north wall',
    x: -4.2, z: -4.0, w: 4.2, d: 18.0,
    floor: 'hallTile',
    camPos: [-2.1, 16, 28],
    camTarget: [-2.1, 1.5, 4],
    walkPos: [-2.1, 5.2, 12.2],
    walkLook: [-2.1, 4.8, -11],
  },
  {
    id: 'kitchen',
    name: 'Galley Kitchen',
    subtitle: 'Skylight • Gas range • Pantry',
    x: -17.0, z: -14.0, w: 14.6, d: 10.0,
    floor: 'diamondTile',
    camPos: [-10, 16, 8],
    camTarget: [-10, 2, -9.5],
    walkPos: [-15.5, 5.2, -9.5],
    walkLook: [-2, 4.6, -9.5],
  },
  {
    id: 'laundry',
    name: 'Laundry',
    subtitle: 'Bumped-out back window + W/D hookups',
    x: -2.4, z: -17.6, w: 5.8, d: 10.4,
    floor: 'diamondTile',
    camPos: [0.5, 16, -30],
    camTarget: [0.5, 2, -13],
    walkPos: [-0.5, 5.2, -12],
    walkLook: [3.4, 4.5, -15],
  },
  {
    id: 'halfbath',
    name: 'Utility ½ Bath',
    subtitle: 'Water heater • Toilet • Sink',
    x: 3.4, z: -17.6, w: 5.2, d: 3.9,
    floor: 'diamondTile',
    camPos: [6, 14, -27],
    camTarget: [6, 2, -15.8],
    walkPos: [4.6, 5.2, -15.6],
    walkLook: [8.2, 4.5, -15.6],
  },
  {
    id: 'hallway',
    name: 'Bedroom Hallway',
    subtitle: 'Wood-look plank tile',
    x: 0.0, z: -4.0, w: 16.4, d: 4.0,
    floor: 'hallTile',
    camPos: [8.5, 16, 10],
    camTarget: [8.5, 1.5, -2],
    walkPos: [1, 5.2, -2],
    walkLook: [16, 4.8, -2],
  },
  {
    id: 'bath1',
    name: 'Hall Bath 1',
    subtitle: 'Walk-in glass shower',
    x: 2.8, z: -13.7, w: 6.8, d: 9.7,
    floor: 'bathTile',
    camPos: [6.2, 15, 5],
    camTarget: [6.2, 2, -9.0],
    walkPos: [6.2, 5.2, -5.0],
    walkLook: [6.2, 4.5, -13],
  },
  {
    id: 'bath2',
    name: 'Full Bath 2',
    subtitle: 'Rectangular • Soaking tub + shower',
    x: 9.6, z: -14.0, w: 6.8, d: 10.0,
    floor: 'bathTile',
    camPos: [13.5, 15, 5],
    camTarget: [13.5, 2, -9.5],
    walkPos: [13.5, 5.2, -5.0],
    walkLook: [13.5, 4.5, -13],
  },
  {
    id: 'bed1',
    name: 'Office (Bed 1)',
    subtitle: 'Front-center • Front yard double window',
    x: 0.0, z: 0.0, w: 12.2, d: 14.0,
    floor: 'oak',
    camPos: [6.1, 18, 27],
    camTarget: [6.1, 1.5, 7],
    walkPos: [6.1, 5.2, 2.2],
    walkLook: [6.1, 4.5, 14],
  },
  {
    id: 'bed2',
    name: 'Bedroom 2 (South-Front)',
    subtitle: 'Built-in 4-drawer closet • Driveway side',
    x: 12.2, z: 0.0, w: 16.2, d: 14.0,
    floor: 'oak',
    camPos: [21.5, 19, 28],
    camTarget: [21, 1.5, 7],
    walkPos: [16, 5.2, 2.2],
    walkLook: [23, 4.5, 14],
  },
  {
    id: 'bed3',
    name: 'Bedroom 3 (South-Back)',
    subtitle: 'Backyard glass door • Built-in shelves',
    x: 16.4, z: -14.0, w: 12.0, d: 14.0,
    floor: 'oak',
    camPos: [34, 19, -24],
    camTarget: [23, 1.5, -7],
    walkPos: [19, 5.2, -2.5],
    walkLook: [24, 4.5, -14],
  },
];

export const CAMERA_PRESETS = [
  { id: 'overview', label: 'Whole House', pos: [-2, 66, 58], target: [4, 0, -12] },
  { id: 'living', label: 'Living & Dining', pos: [-32, 23, 25], target: [-19, 1.5, 0] },
  { id: 'kitchen', label: 'Kitchen & Laundry', pos: [-8, 20, 12], target: [-8, 1.5, -11] },
  { id: 'bed1', label: 'Office (Bed 1)', pos: [6.1, 19, 28], target: [6.1, 1.5, 7] },
  { id: 'bed2', label: 'Bedroom 2', pos: [22, 20, 28], target: [21, 1.5, 7] },
  { id: 'bed3', label: 'Bedroom 3', pos: [35, 19, -24], target: [23, 1.5, -7] },
  { id: 'backyard', label: 'Back Patio & Pool', pos: [18, 52, -108], target: [22, 0, -52] },
];

export const WALLS = [
  // ================= EXTERIOR PERIMETER =================
  // NORTH exterior wall (Living/Dining side: x = -29.4, z = -14.0 -> +14.0, length 28.0)
  {
    x1: -29.4, z1: -14.0, x2: -29.4, z2: 14.0, ext: true,
    openings: [
      { s1: 4.5, s2: 9.5, bottom: 3.3, top: 6.7, type: 'window' },
    ],
  },

  // EAST (Backyard) exterior wall — PART 1: Dining & Galley Kitchen (z = -14.0, x = -29.4 -> -2.4, length 27.0)
  {
    x1: -29.4, z1: -14.0, x2: -2.4, z2: -14.0, ext: true,
    openings: [
      { s1: 3.2, s2: 9.2, bottom: 0, top: 6.9, type: 'frenchDoor' },
      { s1: 16.2, s2: 20.0, bottom: 3.6, top: 6.7, type: 'window' },
    ],
  },

  // EAST (Backyard) BUMP-OUT STEP OUT (x = -2.4, z = -14.0 -> -17.6, length 3.6)
  { x1: -2.4, z1: -14.0, x2: -2.4, z2: -17.6, ext: true, openings: [] },

  // EAST (Backyard) BUMPED-OUT WALL ONLY across Laundry + Utility ½ Bath (z = -17.6, x = -2.4 -> +8.6, length 11.0)
  {
    x1: -2.4, z1: -17.6, x2: 8.6, z2: -17.6, ext: true,
    openings: [
      { s1: 0.8, s2: 5.0, bottom: 2.8, top: 6.8, type: 'window' },
      { s1: 7.9, s2: 9.6, bottom: 4.6, top: 6.8, type: 'window' },
    ],
  },

  // EAST (Backyard) BUMP-OUT STEP BACK IN after Utility ½ Bath (x = 8.6, z = -17.6 -> -14.0, length 3.6)
  { x1: 8.6, z1: -17.6, x2: 8.6, z2: -14.0, ext: true, openings: [] },

  // EAST (Backyard) exterior wall — PART 3: Rectangular Full Bath 2 & Bedroom 3 (z = -14.0, x = 8.6 -> 28.4, length 19.8)
  {
    x1: 8.6, z1: -14.0, x2: 28.4, z2: -14.0, ext: true,
    openings: [
      // Bath 2 high window over toilet (x = 13.2..15.2 => s = 4.6..6.6)
      { s1: 4.6, s2: 6.6, bottom: 4.6, top: 6.8, type: 'window' },
      // Bed 3 backyard glass door (x = 19.8..22.8 => s = 11.2..14.2)
      { s1: 11.2, s2: 14.2, bottom: 0, top: 6.9, type: 'glassDoor' },
    ],
  },

  // SOUTH exterior wall (Driveway side: x = 28.4, z = -14.0 -> +14.0, length 28.0)
  {
    x1: 28.4, z1: -14.0, x2: 28.4, z2: 14.0, ext: true,
    openings: [
      { s1: 4.5, s2: 9.5, bottom: 3.0, top: 6.8, type: 'window' },
    ],
  },

  // WEST (Front Porch) exterior wall (z = 14.0, split around Living Room Plant Alcove Bay Window x = -22.5..-12.5)
  { x1: -29.4, z1: 14.0, x2: -22.5, z2: 14.0, ext: true, openings: [] },
  {
    x1: -22.5, z1: 14.0, x2: -21.0, z2: 16.2, ext: true,
    openings: [{ s1: 0.35, s2: 2.3, bottom: 2.2, top: 6.8, type: 'window' }],
  },
  {
    x1: -21.0, z1: 16.2, x2: -14.0, z2: 16.2, ext: true,
    openings: [{ s1: 0.4, s2: 6.6, bottom: 2.2, top: 6.8, type: 'window' }],
  },
  {
    x1: -14.0, z1: 16.2, x2: -12.5, z2: 14.0, ext: true,
    openings: [{ s1: 0.35, s2: 2.3, bottom: 2.2, top: 6.8, type: 'window' }],
  },
  {
    x1: -12.5, z1: 14.0, x2: 28.4, z2: 14.0, ext: true,
    openings: [
      // Front door centered at x = -2.1 (s = 8.9..11.9, 3.0 ft wide)
      { s1: 8.9, s2: 11.9, bottom: 0, top: 6.9, type: 'frontDoor' },
      // Office (Bed 1) double window centered at x = 6.1 (s = 16.1..21.1)
      { s1: 16.1, s2: 21.1, bottom: 2.8, top: 6.8, type: 'window' },
      // Bed 2 double window centered at x = 21.5 (s = 31.5..36.5)
      { s1: 31.5, s2: 36.5, bottom: 2.8, top: 6.8, type: 'window' },
    ],
  },

  // ================= INTERIOR WALLS =================
  // Dining / Kitchen divider (x = -17.0, z = -14.0 -> -4.0)
  {
    x1: -17.0, z1: -14.0, x2: -17.0, z2: -4.0,
    openings: [{ s1: 3.0, s2: 7.0, bottom: 0, top: 6.9, type: 'casedOpening' }],
  },
  // Kitchen / Living wall (z = -4.0, x = -17.0 -> -4.2)
  { x1: -17.0, z1: -4.0, x2: -4.2, z2: -4.0, openings: [] },
  // Entry / Living wall (x = -4.2, z = -4.0 -> 14.0)
  {
    x1: -4.2, z1: -4.0, x2: -4.2, z2: 14.0,
    openings: [
      { s1: 1.0, s2: 7.2, bottom: 0, top: 6.8, type: 'closetOpening' },
      { s1: 9.2, s2: 15.8, bottom: 0, top: 7.1, type: 'casedOpening' },
    ],
  },
  // Entry closet back & front return
  { x1: -6.2, z1: -4.0, x2: -6.2, z2: 4.0, openings: [] },
  { x1: -6.2, z1: 4.0, x2: -4.2, z2: 4.0, openings: [] },
  // Entry / Office divider
  { x1: 0.0, z1: 0.0, x2: 0.0, z2: 14.0, openings: [] },
  // Pantry front door wall
  {
    x1: 0.0, z1: -7.2, x2: 0.0, z2: -4.0,
    openings: [{ s1: 0.4, s2: 2.8, bottom: 0, top: 6.8, type: 'pantryDoor' }],
  },
  // Pantry / Laundry hookup wall
  { x1: 0.0, z1: -7.2, x2: 2.8, z2: -7.2, openings: [] },
  // Laundry / Utility half-bath divider
  {
    x1: 3.4, z1: -17.6, x2: 3.4, z2: -13.7,
    openings: [{ s1: 0.8, s2: 3.1, bottom: 0, top: 6.8, type: 'door' }],
  },
  // Laundry+Pantry / Bath 1 divider
  { x1: 2.8, z1: -13.7, x2: 2.8, z2: -4.0, openings: [] },
  // Bath 1 / Half-bath divider
  { x1: 2.8, z1: -13.7, x2: 9.6, z2: -13.7, openings: [] },

  // Clean straight divider between Hall Bath 1 and rectangular Full Bath 2 (x = 9.6, z = -14.0..-4.0)
  { x1: 9.6, z1: -14.0, x2: 9.6, z2: -4.0, openings: [] },

  // Bath 2 / Bedroom 3 divider (x = 16.4, z = -14.0..0.0)
  {
    x1: 16.4, z1: -14.0, x2: 16.4, z2: 0.0,
    openings: [{ s1: 10.6, s2: 13.4, bottom: 0, top: 6.8, type: 'door' }],
  },

  // Bedroom Hallway walls
  {
    x1: 0.0, z1: -4.0, x2: 16.4, z2: -4.0,
    openings: [
      { s1: 5.0, s2: 7.4, bottom: 0, top: 6.8, type: 'door' },
      // Bath 2 door at x = 12.4..14.8, clear of the soaking tub on x = 9.8..12.2
      { s1: 12.4, s2: 14.8, bottom: 0, top: 6.8, type: 'door' },
    ],
  },
  {
    x1: 0.0, z1: 0.0, x2: 28.4, z2: 0.0,
    openings: [
      { s1: 5.0, s2: 7.6, bottom: 0, top: 6.8, type: 'door' },
      { s1: 13.2, s2: 15.8, bottom: 0, top: 6.8, type: 'door' },
    ],
  },
  // Office / Bed 2 divider
  { x1: 12.2, z1: 0.0, x2: 12.2, z2: 14.0, openings: [] },
];
