import * as THREE from 'three';

/**
 * Furniture catalog — all dimensions stored in INCHES (W × D × H) for real-world US moving accuracy.
 * Converted to feet (/ 12) when building 3D meshes!
 */
export const FURNITURE_CATALOG = [
  // ---- LIVING ROOM ----
  { id: 'sofa3', name: '3-Seat Sofa', cat: 'Living', w: 84, d: 36, h: 33, color: '#5b6d7c', shape: 'sofa' },
  { id: 'sectional', name: 'L-Sectional Sofa', cat: 'Living', w: 102, d: 68, h: 33, color: '#6b7280', shape: 'sectional' },
  { id: 'loveseat', name: 'Loveseat', cat: 'Living', w: 62, d: 35, h: 33, color: '#708090', shape: 'sofa' },
  { id: 'armchair', name: 'Accent Armchair', cat: 'Living', w: 34, d: 34, h: 34, color: '#a87c5a', shape: 'armchair' },
  { id: 'coffee_table', name: 'Coffee Table', cat: 'Living', w: 48, d: 26, h: 18, color: '#8c6239', shape: 'table' },
  { id: 'tv_console', name: 'TV Stand + 65" TV', cat: 'Living', w: 66, d: 18, h: 52, color: '#3f352e', shape: 'tv_unit' },
  { id: 'plant_shelf', name: 'Plant Shelf + House Plants', cat: 'Living', w: 54, d: 14, h: 32, color: '#9c7248', shape: 'plant_shelf' },
  { id: 'house_plant', name: 'Potted House Plant', cat: 'Living', w: 16, d: 16, h: 38, color: '#3f7d44', shape: 'house_plant' },
  { id: 'bookshelf', name: 'Tall Bookshelf', cat: 'Living', w: 34, d: 13, h: 72, color: '#7c5636', shape: 'bookshelf' },
  { id: 'floor_lamp', name: 'Floor Lamp', cat: 'Living', w: 16, d: 16, h: 64, color: '#e5d8bc', shape: 'lamp' },
  { id: 'rug_large', name: 'Area Rug (8×10 ft)', cat: 'Living', w: 120, d: 96, h: 1, color: '#8b9d8b', shape: 'rug', isRug: true },
  { id: 'rug_med', name: 'Area Rug (5×7 ft)', cat: 'Living', w: 84, d: 60, h: 1, color: '#b49e82', shape: 'rug', isRug: true },

  // ---- DINING & KITCHEN ----
  { id: 'dining_6', name: '6-Seat Dining Set', cat: 'Dining', w: 72, d: 40, h: 30, color: '#8d5d38', shape: 'dining6' },
  { id: 'dining_round', name: '4-Seat Round Table', cat: 'Dining', w: 48, d: 48, h: 30, color: '#9c6c42', shape: 'diningRound' },
  { id: 'sideboard', name: 'Sideboard / Buffet', cat: 'Dining', w: 60, d: 18, h: 34, color: '#7a5233', shape: 'dresser' },
  { id: 'fridge', name: 'Refrigerator (36")', cat: 'Dining', w: 36, d: 33, h: 70, color: '#cdd3d8', shape: 'fridge' },
  { id: 'kitchen_cart', name: 'Kitchen Island Cart', cat: 'Dining', w: 42, d: 24, h: 36, color: '#d8ccb8', shape: 'table' },

  // ---- BEDROOMS ----
  { id: 'bed_king', name: 'King Bed', cat: 'Bedroom', w: 76, d: 80, h: 46, color: '#4f6478', shape: 'bed' },
  { id: 'bed_queen', name: 'Queen Bed', cat: 'Bedroom', w: 60, d: 80, h: 46, color: '#587266', shape: 'bed' },
  { id: 'bed_full', name: 'Full / Double Bed', cat: 'Bedroom', w: 54, d: 75, h: 44, color: '#7a6375', shape: 'bed' },
  { id: 'bed_twin', name: 'Twin Bed', cat: 'Bedroom', w: 38, d: 75, h: 42, color: '#5b738c', shape: 'bed' },
  { id: 'nightstand', name: 'Nightstand', cat: 'Bedroom', w: 22, d: 18, h: 25, color: '#7e593c', shape: 'dresser' },
  { id: 'dresser_wide', name: '6-Drawer Dresser', cat: 'Bedroom', w: 60, d: 19, h: 33, color: '#7e593c', shape: 'dresser' },
  { id: 'chest_tall', name: 'Tall 5-Drawer Chest', cat: 'Bedroom', w: 34, d: 19, h: 52, color: '#7e593c', shape: 'dresser' },
  { id: 'wardrobe', name: 'Wardrobe / Armoire', cat: 'Bedroom', w: 40, d: 22, h: 74, color: '#dfd9cc', shape: 'wardrobe' },

  // ---- OFFICE & GAMING ----
  { id: 'desk_gaming', name: 'PC / Gaming Desk (60")', cat: 'Office', w: 60, d: 30, h: 30, color: '#2b2f38', shape: 'desk_pc' },
  { id: 'desk_l', name: 'L-Shaped Corner Desk', cat: 'Office', w: 66, d: 55, h: 30, color: '#3b3530', shape: 'desk_l' },
  { id: 'office_chair', name: 'Ergonomic Office Chair', cat: 'Office', w: 26, d: 26, h: 45, color: '#22262e', shape: 'office_chair' },
  { id: 'file_cabinet', name: 'Filing Cabinet', cat: 'Office', w: 18, d: 22, h: 28, color: '#475569', shape: 'dresser' },

  // ---- LAUNDRY, PATIO & MOVING ----
  { id: 'washer', name: 'Washing Machine', cat: 'Utility', w: 27, d: 30, h: 39, color: '#eef0f2', shape: 'washer' },
  { id: 'dryer', name: 'Dryer', cat: 'Utility', w: 27, d: 30, h: 39, color: '#eef0f2', shape: 'dryer' },
  { id: 'moving_boxes', name: 'Moving Box Stack', cat: 'Utility', w: 24, d: 24, h: 42, color: '#c49a6c', shape: 'boxes' },
  { id: 'cat_tree', name: 'Pet Bed / Cat Tree', cat: 'Utility', w: 24, d: 24, h: 54, color: '#b5a48b', shape: 'cat_tree' },
  { id: 'patio_set', name: 'Patio Table + 4 Chairs', cat: 'Utility', w: 54, d: 54, h: 30, color: '#4c5750', shape: 'diningRound' },
  { id: 'grill', name: 'Backyard BBQ Grill', cat: 'Utility', w: 50, d: 24, h: 46, color: '#272a30', shape: 'grill' },
];

export const CATEGORIES = ['All', 'Living', 'Dining', 'Bedroom', 'Office', 'Utility'];

/**
 * Creates a detailed, multi-part Three.js Group for any furniture item,
 * normalized so its footprint spans [-w/2..+w/2] in X, [-d/2..+d/2] in Z, and [0..h] in Y (in feet).
 */
export function createFurnitureMesh(item) {
  const w = item.w / 12;
  const d = item.d / 12;
  const h = item.h / 12;

  const group = new THREE.Group();
  const mainMat = new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.72 });
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x4b3626, roughness: 0.6 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xbac2ca, metalness: 0.65, roughness: 0.3 });
  const screenMat = new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.18, metalness: 0.2 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f1, roughness: 0.55 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.85 });

  const box = (bw, bh, bd, x, y, z, mat = mainMat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
    m.position.set(x, y, z);
    m.castShadow = !item.isRug;
    m.receiveShadow = true;
    group.add(m);
    return m;
  };

  switch (item.shape) {
    case 'sofa': {
      const seatH = h * 0.45;
      const armW = Math.min(0.6, w * 0.12);
      const backD = d * 0.24;
      // Base + seat cushions
      box(w, seatH * 0.55, d * 0.94, 0, seatH * 0.42, 0, mainMat);
      box(w - armW * 2, seatH * 0.4, d * 0.78, 0, seatH * 0.85, d * 0.08, mainMat);
      // Backrest
      box(w, h * 0.62, backD, 0, seatH + h * 0.22, -d / 2 + backD / 2, mainMat);
      // Arms
      box(armW, h * 0.58, d * 0.96, -w / 2 + armW / 2, h * 0.36, 0, mainMat);
      box(armW, h * 0.58, d * 0.96, w / 2 - armW / 2, h * 0.36, 0, mainMat);
      // Legs
      [[-w / 2 + 0.2, -d / 2 + 0.2], [w / 2 - 0.2, -d / 2 + 0.2], [-w / 2 + 0.2, d / 2 - 0.2], [w / 2 - 0.2, d / 2 - 0.2]].forEach(([lx, lz]) => {
        box(0.14, 0.22, 0.14, lx, 0.11, lz, darkWood);
      });
      break;
    }

    case 'sectional': {
      const seatH = h * 0.45;
      const depthMain = d * 0.48;
      const chaiseW = w * 0.34;
      // Main sofa section along back (-Z)
      box(w, seatH, depthMain, 0, seatH / 2 + 0.1, -d / 2 + depthMain / 2, mainMat);
      box(w, h * 0.55, depthMain * 0.28, 0, seatH + h * 0.24, -d / 2 + depthMain * 0.14, mainMat);
      // Left arm
      box(0.55, h * 0.56, depthMain, -w / 2 + 0.28, h * 0.35, -d / 2 + depthMain / 2, mainMat);
      // Chaise lounge extending forward on right (+X)
      box(chaiseW, seatH, d, w / 2 - chaiseW / 2, seatH / 2 + 0.1, 0, mainMat);
      box(0.55, h * 0.56, d * 0.75, w / 2 - 0.28, h * 0.35, -d * 0.12, mainMat);
      break;
    }

    case 'armchair': {
      box(w, h * 0.35, d * 0.9, 0, h * 0.28, 0, mainMat);
      box(w, h * 0.65, d * 0.24, 0, h * 0.66, -d / 2 + d * 0.12, mainMat);
      box(w * 0.18, h * 0.56, d * 0.9, -w / 2 + w * 0.09, h * 0.42, 0, mainMat);
      box(w * 0.18, h * 0.56, d * 0.9, w / 2 - w * 0.09, h * 0.42, 0, mainMat);
      break;
    }

    case 'table': {
      box(w, 0.14, d, 0, h - 0.07, 0, mainMat);
      const lx = w / 2 - 0.2;
      const lz = d / 2 - 0.2;
      [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([px, pz]) => {
        box(0.14, h - 0.14, 0.14, px, (h - 0.14) / 2, pz, mainMat);
      });
      break;
    }

    case 'tv_unit': {
      const standH = h * 0.44;
      box(w, standH, d, 0, standH / 2, 0, mainMat);
      // Pedestal + 65" flat-screen TV
      box(w * 0.28, 0.12, d * 0.5, 0, standH + 0.06, -d * 0.08, screenMat);
      box(0.25, 0.55, 0.2, 0, standH + 0.35, -d * 0.12, screenMat);
      box(w * 0.84, h * 0.52, 0.14, 0, standH + 0.35 + h * 0.26, -d * 0.12, screenMat);
      break;
    }

    case 'plant_shelf': {
      // Waist-height rectangular slatted/tiered plant shelving overflowing with lush house plants!
      const shelfH = h;
      // Frame legs + 3 rectangular tiers (bottom, mid, top waist-height)
      box(w, 0.1, d, 0, shelfH - 0.05, 0, mainMat);
      box(w, 0.09, d * 0.94, 0, shelfH * 0.52, 0, mainMat);
      box(w, 0.09, d * 0.94, 0, 0.35, 0, mainMat);
      const lx = w / 2 - 0.12;
      const lz = d / 2 - 0.12;
      [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([px, pz]) => {
        box(0.11, shelfH, 0.11, px, shelfH / 2, pz, darkWood);
      });

      // Plant pots & foliage palettes
      const potColors = [0xc26d4b, 0xe8e2d5, 0x6b8273, 0xb86042, 0x4b5563, 0xd4a373];
      const leafMats = [
        new THREE.MeshStandardMaterial({ color: 0x2f6f3e, roughness: 0.7 }),
        new THREE.MeshStandardMaterial({ color: 0x3f8c49, roughness: 0.68 }),
        new THREE.MeshStandardMaterial({ color: 0x529b50, roughness: 0.65 }),
        new THREE.MeshStandardMaterial({ color: 0x265c36, roughness: 0.72 }),
      ];

      function addMiniPlant(px, py, pz, style, idx) {
        const potMat = new THREE.MeshStandardMaterial({ color: potColors[idx % potColors.length], roughness: 0.65 });
        const leafMat = leafMats[idx % leafMats.length];
        const potH = style === 'tall' ? 0.55 : 0.4;
        const potR = style === 'tall' ? 0.28 : 0.22;
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(potR, potR * 0.75, potH, 12), potMat);
        pot.position.set(px, py + potH / 2, pz);
        pot.castShadow = true;
        group.add(pot);

        if (style === 'tall') {
          // Tall snake plant / leafy tropical blades
          for (let b = 0; b < 7; b++) {
            const a = (b / 7) * Math.PI * 2;
            const blade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.25 + (b % 3) * 0.22, 5), leafMat);
            blade.position.set(px + Math.cos(a) * 0.08, py + potH + 0.55, pz + Math.sin(a) * 0.08);
            blade.rotation.z = Math.cos(a) * 0.24;
            blade.rotation.x = Math.sin(a) * 0.24;
            blade.castShadow = true;
            group.add(blade);
          }
        } else if (style === 'trailing') {
          // Lush bushy crown + trailing pothos vines draping off front!
          const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 1), leafMat);
          crown.scale.set(1.2, 0.85, 1.1);
          crown.position.set(px, py + potH + 0.22, pz);
          crown.castShadow = true;
          group.add(crown);
          for (let v = 0; v < 4; v++) {
            const vx = px + (v - 1.5) * 0.14;
            const vine = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 7), leafMat);
            vine.scale.set(0.8, 2.2, 0.8);
            vine.position.set(vx, py + potH - 0.15 - (v % 2) * 0.18, pz + d * 0.35);
            group.add(vine);
          }
        } else {
          // Lush multi-frond fern / monstera cluster
          for (let f = 0; f < 5; f++) {
            const a = (f / 5) * Math.PI * 2 + idx;
            const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), leafMat);
            leaf.scale.set(1.3, 0.75, 1.0);
            leaf.position.set(px + Math.cos(a) * 0.2, py + potH + 0.25 + (f % 2) * 0.16, pz + Math.sin(a) * 0.18);
            leaf.castShadow = true;
            group.add(leaf);
          }
        }
      }

      // Pack top tier with 5–6 lush varied plants!
      const topCount = Math.max(3, Math.round(w * 1.15));
      const styles = ['bush', 'tall', 'trailing', 'bush', 'trailing', 'tall'];
      for (let i = 0; i < topCount; i++) {
        const t = topCount === 1 ? 0.5 : i / (topCount - 1);
        const px = -w * 0.41 + t * (w * 0.82);
        const pz = (i % 2 === 0 ? -0.1 : 0.12) * d;
        addMiniPlant(px, shelfH, pz, styles[i % styles.length], i);
      }
      // Also pack middle tier with 3–4 leafy plants!
      const midCount = Math.max(2, Math.round(w * 0.75));
      for (let i = 0; i < midCount; i++) {
        const t = midCount === 1 ? 0.5 : i / (midCount - 1);
        const px = -w * 0.36 + t * (w * 0.72);
        addMiniPlant(px, shelfH * 0.52 + 0.05, 0, i % 2 === 0 ? 'trailing' : 'bush', i + 3);
      }
      break;
    }

    case 'house_plant': {
      const potMat = new THREE.MeshStandardMaterial({ color: 0xc26d4b, roughness: 0.65 });
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.42, w * 0.3, h * 0.32, 16), potMat);
      pot.position.y = h * 0.16;
      pot.castShadow = true;
      group.add(pot);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(w * 0.36, 1), mainMat);
        leaf.scale.set(1.2, 0.9, 1.0);
        leaf.position.set(Math.cos(a) * w * 0.22, h * 0.52 + (i % 3) * h * 0.14, Math.sin(a) * d * 0.22);
        leaf.castShadow = true;
        group.add(leaf);
      }
      break;
    }

    case 'bookshelf': {
      box(w, h, 0.08, 0, h / 2, -d / 2 + 0.04, mainMat);
      box(0.1, h, d, -w / 2 + 0.05, h / 2, 0, mainMat);
      box(0.1, h, d, w / 2 - 0.05, h / 2, 0, mainMat);
      for (let i = 0; i <= 5; i++) {
        box(w, 0.08, d, 0, 0.08 + (i / 5) * (h - 0.12), 0, mainMat);
      }
      break;
    }

    case 'lamp': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.42, w * 0.45, 0.1, 16), darkWood);
      base.position.y = 0.05;
      group.add(base);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, h * 0.82, 10), metalMat);
      pole.position.y = h * 0.44;
      group.add(pole);
      const shade = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.35, w * 0.5, h * 0.22, 16, 1, true), mainMat);
      shade.material.side = THREE.DoubleSide;
      shade.position.y = h * 0.87;
      group.add(shade);
      break;
    }

    case 'rug': {
      const rug = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), mainMat);
      rug.position.y = 0.025;
      rug.receiveShadow = true;
      group.add(rug);
      const border = new THREE.Mesh(new THREE.BoxGeometry(w - 0.35, 0.045, d - 0.35), pillowMat);
      border.material = mainMat.clone();
      border.material.color.offsetHSL(0, 0, 0.07);
      border.position.y = 0.028;
      border.receiveShadow = true;
      group.add(border);
      break;
    }

    case 'dining6': {
      // Table
      box(w, 0.14, d, 0, h - 0.07, 0, mainMat);
      const lx = w / 2 - 0.25;
      const lz = d / 2 - 0.25;
      [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([px, pz]) => {
        box(0.16, h - 0.14, 0.16, px, (h - 0.14) / 2, pz, mainMat);
      });
      // 6 chairs tucked around table
      const chairPositions = [
        [-w * 0.28, -d / 2 - 0.45, 0], [0, -d / 2 - 0.45, 0], [w * 0.28, -d / 2 - 0.45, 0],
        [-w * 0.28, d / 2 + 0.45, Math.PI], [0, d / 2 + 0.45, Math.PI], [w * 0.28, d / 2 + 0.45, Math.PI],
      ];
      chairPositions.forEach(([cx, cz, ry]) => {
        const cg = new THREE.Group();
        cg.position.set(cx, 0, cz);
        cg.rotation.y = ry;
        const seat = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 1.3), darkWood);
        seat.position.y = 1.45;
        cg.add(seat);
        const back = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.4, 0.12), darkWood);
        back.position.set(0, 2.2, -0.6);
        cg.add(back);
        group.add(cg);
      });
      break;
    }

    case 'diningRound': {
      const top = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, 0.14, 24), mainMat);
      top.position.y = h - 0.07;
      top.castShadow = true;
      group.add(top);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.5, h - 0.14, 16), mainMat);
      ped.position.y = (h - 0.14) / 2;
      group.add(ped);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const cg = new THREE.Group();
        cg.position.set(Math.cos(a) * (w / 2 + 0.55), 0, Math.sin(a) * (d / 2 + 0.55));
        cg.rotation.y = -a - Math.PI / 2;
        const seat = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.12, 1.25), darkWood);
        seat.position.y = 1.45;
        cg.add(seat);
        const back = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.35, 0.12), darkWood);
        back.position.set(0, 2.15, -0.58);
        cg.add(back);
        group.add(cg);
      }
      break;
    }

    case 'fridge': {
      box(w, h, d * 0.92, 0, h / 2, -d * 0.04, mainMat);
      // French doors + freezer drawer seams
      box(w * 0.48, h * 0.64, 0.12, -w * 0.25, h * 0.66, d / 2 - 0.06, metalMat);
      box(w * 0.48, h * 0.64, 0.12, w * 0.25, h * 0.66, d / 2 - 0.06, metalMat);
      box(w * 0.96, h * 0.31, 0.12, 0, h * 0.17, d / 2 - 0.06, metalMat);
      // Handles
      box(0.06, 1.2, 0.12, -0.15, h * 0.62, d / 2 + 0.06, screenMat);
      box(0.06, 1.2, 0.12, 0.15, h * 0.62, d / 2 + 0.06, screenMat);
      break;
    }

    case 'bed': {
      // Frame + Headboard
      box(w, 0.75, d, 0, 0.52, 0, darkWood);
      box(w + 0.12, h, 0.25, 0, h / 2, -d / 2 + 0.12, darkWood);
      // White mattress
      box(w - 0.18, 0.85, d - 0.35, 0, 1.32, 0.1, whiteMat);
      // Comforter blanket covering lower 72%
      box(w - 0.08, 0.92, d * 0.68, 0, 1.36, d * 0.15, mainMat);
      // Pillows
      const pCount = w >= 4.2 ? 2 : 1;
      for (let i = 0; i < pCount; i++) {
        const px = pCount === 2 ? (i === 0 ? -w * 0.23 : w * 0.23) : 0;
        box(w / pCount - 0.55, 0.38, 1.25, px, 1.9, -d / 2 + 1.05, pillowMat);
      }
      break;
    }

    case 'dresser': {
      box(w, h, d, 0, h / 2, 0, mainMat);
      const rows = h > 3.2 ? 5 : h > 2.2 ? 3 : 2;
      const cols = w > 3.6 ? 2 : 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const dw = (w - 0.25) / cols - 0.08;
          const dh = (h - 0.25) / rows - 0.08;
          const dx = -w / 2 + 0.16 + dw / 2 + c * (dw + 0.08);
          const dy = 0.16 + dh / 2 + r * (dh + 0.08);
          box(dw, dh, 0.06, dx, dy, d / 2 + 0.02, mainMat);
          box(0.28, 0.06, 0.1, dx, dy, d / 2 + 0.06, metalMat);
        }
      }
      break;
    }

    case 'wardrobe': {
      box(w, h, d, 0, h / 2, 0, mainMat);
      box(w * 0.47, h - 0.2, 0.06, -w * 0.24, h / 2, d / 2 + 0.02, mainMat);
      box(w * 0.47, h - 0.2, 0.06, w * 0.24, h / 2, d / 2 + 0.02, mainMat);
      box(0.06, 0.7, 0.1, -0.14, h * 0.52, d / 2 + 0.07, metalMat);
      box(0.06, 0.7, 0.1, 0.14, h * 0.52, d / 2 + 0.07, metalMat);
      break;
    }

    case 'desk_pc': {
      // Tabletop + sleek legs
      box(w, 0.14, d, 0, h - 0.07, 0, mainMat);
      box(0.14, h - 0.14, d * 0.85, -w / 2 + 0.25, (h - 0.14) / 2, 0, screenMat);
      box(0.14, h - 0.14, d * 0.85, w / 2 - 0.25, (h - 0.14) / 2, 0, screenMat);
      // Dual monitors + PC tower + keyboard!
      box(1.9, 1.15, 0.08, -0.95, h + 0.85, -d * 0.26, screenMat);
      box(1.9, 1.15, 0.08, 0.95, h + 0.85, -d * 0.22, screenMat);
      box(0.2, 0.4, 0.15, -0.95, h + 0.2, -d * 0.28, metalMat);
      box(0.2, 0.4, 0.15, 0.95, h + 0.2, -d * 0.24, metalMat);
      box(1.4, 0.06, 0.5, -0.1, h + 0.04, d * 0.15, screenMat); // keyboard
      box(0.75, 1.65, 1.5, w / 2 - 0.55, h + 0.82, -d * 0.05, screenMat); // PC tower
      break;
    }

    case 'desk_l': {
      const mainD = d * 0.46;
      const returnW = w * 0.42;
      box(w, 0.14, mainD, 0, h - 0.07, -d / 2 + mainD / 2, mainMat);
      box(returnW, 0.14, d, w / 2 - returnW / 2, h - 0.07, 0, mainMat);
      box(0.14, h - 0.14, mainD * 0.85, -w / 2 + 0.2, (h - 0.14) / 2, -d / 2 + mainD / 2, screenMat);
      box(returnW * 0.85, h - 0.14, 0.14, w / 2 - returnW / 2, (h - 0.14) / 2, d / 2 - 0.2, screenMat);
      box(0.14, h - 0.14, 0.14, w / 2 - 0.2, (h - 0.14) / 2, -d / 2 + 0.2, screenMat);
      // Monitor on main surface
      box(2.1, 1.2, 0.08, -w * 0.12, h + 0.82, -d / 2 + 0.55, screenMat);
      break;
    }

    case 'office_chair': {
      // Base star + cylinder
      const base = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.45, w * 0.45, 0.12, 5), screenMat);
      base.position.y = 0.12;
      group.add(base);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.2, 10), metalMat);
      stem.position.y = 0.72;
      group.add(stem);
      box(w * 0.82, 0.22, d * 0.82, 0, 1.42, 0, mainMat);
      box(w * 0.75, h * 0.55, 0.22, 0, 1.55 + h * 0.28, -d * 0.36, mainMat);
      break;
    }

    case 'washer':
    case 'dryer': {
      box(w, h, d, 0, h / 2, 0, mainMat);
      box(w, 0.45, 0.35, 0, h + 0.22, -d / 2 + 0.2, mainMat);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.32, w * 0.32, 0.12, 20), item.shape === 'washer' ? screenMat : metalMat);
      drum.rotation.x = Math.PI / 2;
      drum.position.set(0, h * 0.52, d / 2 + 0.03);
      group.add(drum);
      break;
    }

    case 'boxes': {
      box(w, h * 0.48, d, 0, h * 0.24, 0, mainMat);
      box(w * 0.82, h * 0.42, d * 0.82, 0.08, h * 0.48 + h * 0.21, -0.05, mainMat);
      // Tape stripe
      box(w + 0.02, 0.12, 0.18, 0, h * 0.46, 0, pillowMat);
      break;
    }

    case 'cat_tree': {
      box(w, 0.18, d, 0, 0.09, 0, mainMat);
      const post1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, h * 0.65, 12), darkWood);
      post1.position.set(-w * 0.2, h * 0.35, 0);
      group.add(post1);
      const post2 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, h * 0.92, 12), darkWood);
      post2.position.set(w * 0.22, h * 0.48, 0);
      group.add(post2);
      box(w * 0.72, 0.18, d * 0.72, -w * 0.12, h * 0.68, 0, mainMat);
      box(w * 0.62, 0.24, d * 0.62, w * 0.2, h * 0.95, 0, mainMat);
      break;
    }

    case 'grill': {
      box(w * 0.58, h * 0.45, d * 0.85, 0, h * 0.25, 0, mainMat);
      box(w, 0.12, d * 0.85, 0, h * 0.58, 0, metalMat);
      const hood = new THREE.Mesh(new THREE.CylinderGeometry(d * 0.42, d * 0.42, w * 0.58, 14, 1, false, 0, Math.PI), mainMat);
      hood.rotation.z = Math.PI / 2;
      hood.position.set(0, h * 0.6, 0);
      group.add(hood);
      break;
    }

    default: {
      // Custom item box
      box(w, h, d, 0, h / 2, 0, mainMat);
      break;
    }
  }

  return group;
}
