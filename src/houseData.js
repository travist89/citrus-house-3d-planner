/**
 * Exact architectural floorplan data reconstructed from the Dec 7, 2026 walkthrough video
 * (PXL_20261207_212808173.mp4 — Citrus Ave ranch home, Chico, CA)
 * refined with Travis's room roles, proportions, and 27ft backyard bump-out.
 *
 * Coordinate convention:
 *   1 world unit = 1 foot
 *   X: North/Living (-24) -> South/Bedrooms & Driveway (+25)  [49 ft wide]
 *   Z: East/Backyard (-14, bumping out to -17.5 from x=-2..+25) -> West/Front Porch (+14)
 *   Y: Floor (0) -> Ceiling (8.2 ft)
 */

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
    camPos: [-16, 15, 22],
    camTarget: [-14, 1.5, 5],
    walkPos: [-13, 5.2, 10],
    walkLook: [-18, 4.5, -4],
  },
  {
    id: 'dining',
    name: 'Dining Area',
    subtitle: 'French doors to brick patio',
    x: -24, z: -14, w: 10, d: 10,
    floor: 'oak',
    camPos: [-22, 14, -22],
    camTarget: [-18, 1.5, -8],
    walkPos: [-18, 5.2, -3],
    walkLook: [-18, 4.5, -13],
  },
  {
    id: 'entry',
    name: 'Entry Hall',
    subtitle: 'Sliding closet on north wall',
    x: -4, z: -4, w: 4, d: 18,
    floor: 'hallTile',
    camPos: [-2, 14, 24],
    camTarget: [-2, 1.5, 4],
    walkPos: [-2, 5.2, 12.5],
    walkLook: [-2, 4.8, -10],
  },
  {
    id: 'kitchen',
    name: 'Galley Kitchen',
    subtitle: 'Skylight • Gas range • Pantry',
    x: -14, z: -14, w: 12, d: 10,
    floor: 'diamondTile',
    camPos: [-8, 14, 6],
    camTarget: [-8.5, 2, -9],
    walkPos: [-12.5, 5.2, -9],
    walkLook: [-2, 4.6, -9],
  },
  {
    id: 'laundry',
    name: 'Laundry',
    subtitle: 'Bumped-out back window + W/D hookups',
    x: -2, z: -17.5, w: 5, d: 10.3,
    floor: 'diamondTile',
    camPos: [0.5, 15, -26],
    camTarget: [0.5, 2, -12.5],
    walkPos: [-0.5, 5.2, -11],
    walkLook: [3, 4.5, -14],
  },
  {
    id: 'halfbath',
    name: 'Utility ½ Bath',
    subtitle: 'Water heater • Toilet • Sink',
    x: 3, z: -17.5, w: 4.5, d: 3.8,
    floor: 'diamondTile',
    camPos: [5.25, 13, -24],
    camTarget: [5.25, 2, -15.6],
    walkPos: [3.8, 5.2, -15.5],
    walkLook: [7.2, 4.5, -15.5],
  },
  {
    id: 'hallway',
    name: 'Bedroom Hallway',
    subtitle: 'Wood-look plank tile',
    x: 0, z: -4, w: 14.5, d: 4,
    floor: 'hallTile',
    camPos: [7, 15, 8],
    camTarget: [7, 1.5, -2],
    walkPos: [1, 5.2, -2],
    walkLook: [14, 4.8, -2],
  },
  {
    id: 'bath1',
    name: 'Hall Bath 1',
    subtitle: 'Spacious walk-in glass shower',
    x: 2.5, z: -13.7, w: 6.5, d: 9.7,
    floor: 'bathTile',
    camPos: [5.75, 15, 4],
    camTarget: [5.75, 2, -8.8],
    walkPos: [5.75, 5.2, -4.5],
    walkLook: [5.75, 4.5, -12],
  },
  {
    id: 'bath2',
    name: 'Full Bath 2',
    subtitle: 'Soaking tub + separate shower',
    x: 9, z: -17.5, w: 5.5, d: 13.5,
    floor: 'bathTile',
    camPos: [11.75, 16, 4],
    camTarget: [11.75, 2, -10.5],
    walkPos: [11.75, 5.2, -4.8],
    walkLook: [11.75, 4.5, -15],
  },
  {
    id: 'bed1',
    name: 'Office (Bed 1)',
    subtitle: 'Front-center • Front yard double window',
    x: 0, z: 0, w: 10.5, d: 14,
    floor: 'oak',
    camPos: [5.25, 16, 24],
    camTarget: [5.25, 1.5, 7],
    walkPos: [5.25, 5.2, 2],
    walkLook: [5.25, 4.5, 13],
  },
  {
    id: 'bed2',
    name: 'Bedroom 2 (South-Front)',
    subtitle: 'Built-in 4-drawer closet • Driveway side',
    x: 10.5, z: 0, w: 14.5, d: 14,
    floor: 'oak',
    camPos: [19, 17, 25],
    camTarget: [17.75, 1.5, 7],
    walkPos: [14, 5.2, 2],
    walkLook: [19, 4.5, 13],
  },
  {
    id: 'bed3',
    name: 'Bedroom 3 (South-Back)',
    subtitle: 'Bumped-out • Backyard glass door • Built-in shelves',
    x: 14.5, z: -17.5, w: 10.5, d: 17.5,
    floor: 'oak',
    camPos: [30, 18, -26],
    camTarget: [19.75, 1.5, -8.5],
    walkPos: [16, 5.2, -2.5],
    walkLook: [20, 4.5, -16],
  },
];

export const CAMERA_PRESETS = [
  { id: 'overview', label: 'Whole House', pos: [-6, 50, 44], target: [-4, 0, -2] },
  { id: 'living', label: 'Living & Dining', pos: [-26, 20, 22], target: [-15, 1.5, 0] },
  { id: 'kitchen', label: 'Kitchen & Laundry', pos: [-6, 19, 10], target: [-5, 1.5, -11] },
  { id: 'bed1', label: 'Office (Bed 1)', pos: [5, 18, 25], target: [5.25, 1.5, 7] },
  { id: 'bed2', label: 'Bedroom 2', pos: [20, 18, 25], target: [18, 1.5, 7] },
  { id: 'bed3', label: 'Bedroom 3', pos: [33, 19, -26], target: [19.5, 1.5, -8.5] },
  { id: 'backyard', label: 'Back Patio & Pool', pos: [12, 28, -56], target: [8, 0, -25] },
];

/**
 * Wall segments: { x1, z1, x2, z2, ext?: boolean, openings?: Array<{ s1, s2, bottom, top, type }> }
 * s1, s2 are measured in feet from (x1, z1).
 */
export const WALLS = [
  // ================= EXTERIOR PERIMETER =================
  // NORTH exterior wall (Living/Dining side: x = -24, z = -14 -> +14, length 28)
  {
    x1: -24, z1: -14, x2: -24, z2: 14, ext: true,
    openings: [
      { s1: 4.5, s2: 9.5, bottom: 3.3, top: 6.7, type: 'window' },
    ],
  },

  // EAST (Backyard) exterior wall — PART 1: Dining & Galley Kitchen (z = -14, x = -24 -> -2, length 22)
  {
    x1: -24, z1: -14, x2: -2, z2: -14, ext: true,
    openings: [
      // Dining French double glass doors (x = -20.8..-15.2 => s = 3.2..8.8)
      { s1: 3.2, s2: 8.8, bottom: 0, top: 6.9, type: 'frenchDoor' },
      // Kitchen sink window (x = -10.5..-7.0 => s = 13.5..17.0)
      { s1: 13.5, s2: 17.0, bottom: 3.6, top: 6.7, type: 'window' },
    ],
  },

  // EAST (Backyard) SQUARE BUMP-OUT STEP (x = -2, z = -14 -> -17.5, length 3.5)
  { x1: -2, z1: -14, x2: -2, z2: -17.5, ext: true, openings: [] },

  // EAST (Backyard) exterior wall — PART 2: 27ft BUMPED-OUT WALL across Laundry, Utility ½ Bath, Full Bath 2, and Bedroom 3 (z = -17.5, x = -2 -> +25, length 27)
  {
    x1: -2, z1: -17.5, x2: 25, z2: -17.5, ext: true,
    openings: [
      // Laundry double window aligned w/ Entry Hall (x = -1.4..+2.4 => s = 0.6..4.4)
      { s1: 0.6, s2: 4.4, bottom: 2.8, top: 6.8, type: 'window' },
      // Utility Half-Bath high window (x = 4.9..6.4 => s = 6.9..8.4)
      { s1: 6.9, s2: 8.4, bottom: 4.6, top: 6.8, type: 'window' },
      // Bath 2 high window over toilet (x = 11.7..13.5 => s = 13.7..15.5)
      { s1: 13.7, s2: 15.5, bottom: 4.6, top: 6.8, type: 'window' },
      // Bed 3 backyard glass door on bumped-out back wall (x = 17.4..20.2 => s = 19.4..22.2)
      { s1: 19.4, s2: 22.2, bottom: 0, top: 6.9, type: 'glassDoor' },
    ],
  },

  // SOUTH exterior wall (Driveway side: x = 25, z = -17.5 -> +14, length 31.5)
  {
    x1: 25, z1: -17.5, x2: 25, z2: 14, ext: true,
    openings: [
      // Bed 3 South double window overlooking Driveway (z = -11.5..-6.0 => s = 6.0..11.5)
      { s1: 6.0, s2: 11.5, bottom: 3.0, top: 6.8, type: 'window' },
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
      // Front entry door (x = -3.5..-0.5 => s = 6.5..9.5)
      { s1: 6.5, s2: 9.5, bottom: 0, top: 6.9, type: 'frontDoor' },
      // Office (Bed 1) Front double window (x = 3..7.6 => s = 13..17.6)
      { s1: 13.0, s2: 17.6, bottom: 2.8, top: 6.8, type: 'window' },
      // Bed 2 Front double window facing brick porch pillar (x = 16..20.8 => s = 26..30.8)
      { s1: 26.0, s2: 30.8, bottom: 2.8, top: 6.8, type: 'window' },
    ],
  },

  // ================= INTERIOR WALLS =================
  // Dining / Kitchen divider (x = -14, z = -14 -> -4, length 10)
  {
    x1: -14, z1: -14, x2: -14, z2: -4,
    openings: [
      { s1: 3.0, s2: 7.0, bottom: 0, top: 6.9, type: 'casedOpening' },
    ],
  },

  // Kitchen South/West wall / Living Room wall (z = -4, x = -14 -> -4, length 10)
  { x1: -14, z1: -4, x2: -4, z2: -4, openings: [] },

  // Entry Hallway North wall (x = -4, z = -4 -> +14, length 18)
  {
    x1: -4, z1: -4, x2: -4, z2: 14,
    openings: [
      { s1: 1.0, s2: 7.2, bottom: 0, top: 6.8, type: 'closetOpening' },
      { s1: 9.2, s2: 15.8, bottom: 0, top: 7.1, type: 'casedOpening' },
    ],
  },
  // Back wall of Entry Hallway sliding closet
  { x1: -6, z1: -4, x2: -6, z2: 4, openings: [] },
  { x1: -6, z1: 4, x2: -4, z2: 4, openings: [] },

  // Entry Hallway South wall / Office (Bed 1) North wall (x = 0, z = 0 -> +14, length 14)
  { x1: 0, z1: 0, x2: 0, z2: 14, openings: [] },

  // Frosted-Glass Pantry enclosure (x = 0..2.5, z = -7.2..-4)
  {
    x1: 0, z1: -7.2, x2: 0, z2: -4,
    openings: [
      { s1: 0.4, s2: 2.8, bottom: 0, top: 6.8, type: 'pantryDoor' },
    ],
  },
  // Pantry back wall / Laundry W/D hookup wall (z = -7.2, x = 0..2.5)
  { x1: 0, z1: -7.2, x2: 2.5, z2: -7.2, openings: [] },

  // Laundry / Utility Half-Bath divider (x = 3, z = -17.5..-13.7, length 3.8)
  {
    x1: 3, z1: -17.5, x2: 3, z2: -13.7,
    openings: [
      // Doorway from Laundry into Utility Half-Bath (z = -16.6..-14.4 => s = 0.9..3.1)
      { s1: 0.9, s2: 3.1, bottom: 0, top: 6.8, type: 'door' },
    ],
  },

  // Hall Bath 1 wall separating Laundry/Pantry from spacious Hall Bath 1 (x = 2.5, z = -13.7..-4)
  { x1: 2.5, z1: -13.7, x2: 2.5, z2: -4, openings: [] },

  // Divider between compact Utility Half-Bath (East/bump-out) and spacious Hall Bath 1 (West)
  { x1: 2.5, z1: -13.7, x2: 9.0, z2: -13.7, openings: [] },

  // Utility Half-Bath South wall / Bath 2 stall shower alcove divider (x = 7.5, z = -17.5..-13.7)
  { x1: 7.5, z1: -17.5, x2: 7.5, z2: -13.7, openings: [] },

  // Hall Bath 1 / Bath 2 divider (x = 9.0, z = -13.7..-4)
  { x1: 9.0, z1: -13.7, x2: 9.0, z2: -4, openings: [] },

  // Bath 2 / Bedroom 3 divider (x = 14.5, z = -17.5..0, length 17.5)
  {
    x1: 14.5, z1: -17.5, x2: 14.5, z2: 0,
    openings: [
      // Door at South end of Bedroom Hallway into Bed 3 (z = -3.4..-0.6 => s = 14.1..16.9)
      { s1: 14.1, s2: 16.9, bottom: 0, top: 6.8, type: 'door' },
    ],
  },

  // Bedroom Hallway Back/East wall (z = -4, x = 0..14.5, length 14.5)
  {
    x1: 0, z1: -4, x2: 14.5, z2: -4,
    openings: [
      // Hall Bath 1 door (x = 4.4..6.8 => s = 4.4..6.8)
      { s1: 4.4, s2: 6.8, bottom: 0, top: 6.8, type: 'door' },
      // Bath 2 door (x = 10.6..13.0 => s = 10.6..13.0)
      { s1: 10.6, s2: 13.0, bottom: 0, top: 6.8, type: 'door' },
    ],
  },

  // Bedroom Hallway Front/West wall (z = 0, x = 0..25, length 25)
  {
    x1: 0, z1: 0, x2: 25, z2: 0,
    openings: [
      // Office (Bed 1) door (x = 4.5..7.1 => s = 4.5..7.1)
      { s1: 4.5, s2: 7.1, bottom: 0, top: 6.8, type: 'door' },
      // Bed 2 door across from Bath 2 (x = 11.4..14.0 => s = 11.4..14.0)
      { s1: 11.4, s2: 14.0, bottom: 0, top: 6.8, type: 'door' },
    ],
  },

  // Office (Bed 1) / Bedroom 2 divider (x = 10.5, z = 0..14)
  { x1: 10.5, z1: 0, x2: 10.5, z2: 14, openings: [] },
];
