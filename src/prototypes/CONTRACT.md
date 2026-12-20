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

World coordinates (feet, Y up). House is scaled 1.12x already:
- House footprint: x -26.9..28.0, z -15.7..15.7. Back bump-out x -2.2..8.4 reaches z -19.6. Front bay window x -21.3..-11.2 reaches z 18.1. Roof/walls up to y ~9.2.
- Front covered brick porch z 14..20 (pillars at z 19.4). Front walkway x -2, z 20..36. Street beyond z ~38.
- Massive concrete driveway (SOUTH) x 25.25..53.25, z -14..36 — keep clear (cars parked there).
- Back covered brick patio x -24..23.5, z -24.5..-14. Backyard brick path x -1.5, z -24..-45.
- Backyard fence: z = -44 for x -26..11.6 (red gate at x ~ -1.5); z = -66 for x 9.5..53.5; x = 53.5 for z -66..-14; x = -26 for z -44..-12. Shed at (-21.5, -40.5).
- Kidney pool centered (24, 0, -53.5), rotated 90°, footprint ~ x 14..34, z -63..-44 incl. terracotta deck. Keep plants out of it.
- Existing front yard tree trunk + mound at (11.5, 0, 25.5). Grass plane 180x170 centered (0,-0.22,-16).
- North side yard x -40..-27. Neighbors / street trees beyond the fences.

Reference images (read them!): `C:/Users/travi/.gemini/antigravity/brain/9c86b378-89c4-4ce3-9fcd-45edd5b590e2/.user_uploaded/` (Zillow: huge mature shade trees out front on a dirt/mulch mound, large leafy trees and dense green hedges/ivy behind wood + green chain-link fences around a kidney pool with terracotta deck, lush lawn, low shrubs along front, Chico Vecino neighborhood with big valley oaks/sycamores/ash). Video frames: `C:/Users/travi/.gemini/antigravity/brain/9c86b378-89c4-4ce3-9fcd-45edd5b590e2/scratch/*.jpg`.

Location: 1740 Citrus Ave, Chico CA 95926 (lat 39.74 N), Chico Vecino neighborhood near Enloe. Hot dry summers, mild rainy winters, frost rare, deciduous trees go bare in winter, fall color Nov.

Rules: only create your own file. Use `ctx.THREE` (or `import * as THREE from 'three'`), and optionally `three/examples/jsm/...` addons. Keep it performant (InstancedMesh, merged geometry). Verify syntax with `node --check src/prototypes/protoN.js`.
