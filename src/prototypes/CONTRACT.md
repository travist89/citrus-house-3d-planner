# Flora / Sky / Weather Prototype Contract

Each prototype lives in `src/prototypes/protoN.js` and exports:

```js
export const PROTOTYPE_INFO = { id: 'protoN', label: 'Short Name', description: '...' };
export function createPrototype(ctx) { ... return api; }
```

`ctx` = `{ THREE, scene, renderer, camera, hemiLight, sunLight, fillLight, grassMesh, exteriorGroup }`

Returned `api`:
- `group` — THREE.Group the prototype adds (main adds it to scene)
- `setSeason(themeId)` — one of `spring | summer | pool_party | fall | halloween | winter | christmas`
- `setTimeOfDay(hours)` — 0..24 (6 sunrise, 12 noon, 18 sunset, 0 midnight). Must move sun & moon, set light colors/intensities, sky colors, stars.
- `setWeather(mode)` — `clear | cloudy | rain | fog | storm | snow` (implement what you can; unknown = clear)
- `update(dt, elapsed)` — per-frame animation (wind sway, particles, clouds)
- `dispose()` — remove everything added, restore `scene.background`, `scene.fog`, light settings, `renderer.toneMappingExposure`, and grass material color to their values at creation time.

World coordinates (1:1 true feet, Y up, HOUSE_SCALE = 1.0):
- House footprint: x -29.4..28.4 (57.8 ft), z -14.0..14.0 (28.0 ft). Back bump-out x -2.4..8.6 reaches z -17.6. Front bay window x -22.5..-12.5 reaches z 16.2. Main gable roof envelope: x -30.35..29.35 (59.7 ft), z -20.6..19.35 (39.95 ft).
- Front covered brick porch z 14.0..19.2 (5 pillars at z 18.55, x -28.2/-10.8/0.4/13.8/27.4). Front walkway x -2.1, z 19.1..38.1. Street beyond z ~40.
- South concrete driveway: x 28.7..54.5 (25.8 ft wide), z -14.0..39.5 (53.5 ft long) — keep clear (1:1 cars parked there).
- Back brick patio x -29.4..16.4, z -23.4..-14.0 (covered overhang to z -20.6, Bed 3 strip x 16.4..28.4, z -20.4..-14.0). Backyard brick path x 2.6, z -23.3..-46.7.
- Backyard fences: z = -46.5 for x -29.5..12.5 (red gate x 0.6..4.6); ADU partition x = 12.5 for z -89.5..-46.5; rear pool fence z = -89.5 for x 12.5..60.5; south fence x = 60.5 for z -89.5..-14.0; north side fence x = -29.5 for z -46.5..-14.0. Shed at (-24.5, -42.2).
- ADU (27'×24' body / ~29'×26' roof) centered at (-5.5, 0, -69.5) with side patio slab east to x 12.0.
- Real-scale kidney pool centered (42.5, 0, -60.5), water ~34.6' long (12.5'–21.5' wide), asymmetric terracotta deck ~47.6'×34.6' (x ~25.2..59.8, z ~-83.5..-36.5). Keep plants out of it.
- Existing front yard tree trunk + mound at (12.5, 0, 26.5). Grass plane 240×260 centered (10, -0.22, -24).
- North side yard x -39..-30.5. Neighbors / street trees beyond the fences.

Reference images (read them!): `C:/Users/travi/.gemini/antigravity/brain/9c86b378-89c4-4ce3-9fcd-45edd5b590e2/.user_uploaded/` (Zillow: huge mature shade trees out front on a dirt/mulch mound, large leafy trees and dense green hedges/ivy behind wood + green chain-link fences around a kidney pool with terracotta deck, lush lawn, low shrubs along front, Chico Vecino neighborhood with big valley oaks/sycamores/ash). Video frames: `C:/Users/travi/.gemini/antigravity/brain/9c86b378-89c4-4ce3-9fcd-45edd5b590e2/scratch/*.jpg`.

Location: 1740 Citrus Ave, Chico CA 95926 (lat 39.74 N), Chico Vecino neighborhood near Enloe. Hot dry summers, mild rainy winters, frost rare, deciduous trees go bare in winter, fall color Nov.

Rules: only create your own file. Use `ctx.THREE` (or `import * as THREE from 'three'`), and optionally `three/examples/jsm/...` addons. Keep it performant (InstancedMesh, merged geometry). Verify syntax with `node --check src/prototypes/protoN.js`.
