# Citrus House 3D Planner

**1740 Citrus Ave, Chico, CA 95926** • **3 Bed / 2.5 Bath** • **~1,580 sq ft** • **True 1:1 Foot Scale**

Interactive Three.js floorplan and move-in studio built from a handheld walkthrough video, refined with Zillow photos, and geodetically calibrated to Butte County GIS (`APN 003-572-029-000`) and aerial imagery.

[**Launch Live App →**](https://citrus-house-3d-planner-uwiibdn7za-ue.a.run.app)

<p align="center">
  <img src="docs/assets/citrus-house-360.gif" alt="360-degree turntable view of the 1740 Citrus Ave 3D house model" width="760" />
  <br />
  <sub><em>360° dollhouse turntable of the calibrated 1:1 property — main house, front Valley Oak, 25.8' south driveway, 34.6' kidney pool, and 27' × 24' ADU.</em></sub>
</p>

## Features

- **4 Interactive Views** — **Dollhouse** cutaway (default), **Full Walls** with gable roof overhangs and porch pillars, **2D Plan** overhead blueprint, and **Walk Inside** first-person WASD walkthrough.
- **Move-In & Furniture Studio** — **Move Furniture** drag-lock (locked by default so orbiting never bumps pieces), snap-to-grid (Free / 3" / 6" / 1'), live collision highlights, tape measure, rotate/resize controls, and custom furniture builder by exact inches.
- **True Geographic Orientation & Sun Map** — Locked to `39.74°N` (`59° ENE` backyard, `239° WSW` front porch) with a 3D backyard compass rose, live HUD compass dial, 24-hour sun/moon arc, and a planting **Sun Map** showing daily direct sunlight hours across the yard.
- **Chico Realism Environment** — Instanced 3D swaying grass, Valley Oaks & sycamores, seasonal lighting/weather (including Chico tule fog, rain, and autumn foliage), holiday decor, pool-party mode, and three parked driveway vehicles (Subaru BRZ, Toyota Camry, and beater Subaru Outback).
- **Save & Share** — Auto-saves to `localStorage`, generates shareable URL hash links, exports/imports JSON layouts, and captures PNG snapshots.

## Scale Evolution (Chapters 1–4)

The model started from a single handheld phone video and converged on a single true-foot ruler across the entire parcel. Read the full write-up in [**docs/SCALE_EVOLUTION.md**](docs/SCALE_EVOLUTION.md).

| Feature | v1: Phone Video (`b8af086`) | v2: Google Earth (`a415b18`) | v3: 1:1 Geodetic (`e565ee6`) |
| --- | --- | --- | --- |
| **Scale Multiplier** | `1.0` (eyeballed) | `HOUSE_SCALE = 1.12` (interior only) | **`HOUSE_SCALE = 1.0` (true 1:1 ft)** |
| **Main House Walls** | `49.0' × 28.0'` | `54.9' × 31.4'` | **`57.8' × 28.0'`** |
| **Roof Envelope** | Unmodeled | Separate porch/patio add-ons | **`59.7' × 39.95'` unified gable** |
| **Washer / Dryer** | `scale: 0.5` (`14" × 15"`) | `scale: 0.5` (`14" × 15"`) | **Full-size `27" × 30"`** |
| **Kidney Pool (water)** | `~16' × 10'` (90° off) | `~19.5' × 12.2'` (`1.22×`) | **`34.6'` long** (`47.6' × 34.6'` deck) |
| **Backyard Depth** | `30'` (`z = -44`) | `52'` (`z = -66`) | **`75.5'` (`z = -89.5`)** |
| **ADU** | None | `22' × 15'` | **`27' × 24'` body** (`~29' × 26'` roof) |

1. **Chapter 1 — The Cell Phone Walkthrough (`b8af086`):** Dead-on `28.0'` front-to-back depth on day one, while wide-angle foreshortening compressed width to `49.0'` and forced 50%-scale mini laundry appliances.
2. **Chapter 2 — Zillow Photos, Google Earth & the `1.12×` Shortcut (`a415b18`):** Fixed the layout, added the ADU, cars, and porch/patio roofs, and applied `HOUSE_SCALE = 1.12` based on eave-to-eave roof dimensions (`19.19 m × 12.95 m`) — accidentally stretching interior depth to `31.4'` and creating a two-ruler split with `exteriorGroup`.
3. **Chapter 3 — Locking to Chico's Real Compass (`b4e0965` → `3ff6fe9`):** Added true heading (`59° ENE`), 24h solar/lunar tracking, planting Sun Map, mobile bottom sheets, Move Furniture lock, and Cloud Run hosting.
4. **Chapter 4 — "5–10% Too Small" → True 1:1 Feet (`e565ee6`):** Cross-checked Butte County GIS and leaf-off aerials, separated the `59.7' × 39.95'` roof from the `57.8' × 28.0'` walls, unified everything under `HOUSE_SCALE = 1.0`, rescaled the pool, yard, ADU, and driveway, and restored full-size `27" × 30"` washer/dryer.

## Run Locally

```bash
npm install
npm run dev
```

Build and serve production output locally:

```bash
npm run build
npm start        # serves dist/ via server.mjs on $PORT (default 8080)
```

## Project Layout

- `src/houseData.js` — 1:1 architectural wall/room coordinates and shared pillar/post constants
- `src/houseBuilder.js` — procedural house shell, roof overhangs, fixtures, fences, ADU, and kidney pool
- `src/presets.js` — default room staging, washer/dryer dimensions, and URL hash encoding
- `src/furnitureCatalog.js` — furniture catalog definitions and Three.js mesh builders
- `src/solarCompass.js` — Chico (`39.74°N`) solar/lunar math, 3D compass rose, and Sun Map overlay
- `src/prototypes/proto1.js` — Chico Realism flora, swaying grass, sky dome, and weather
- `src/drivewayCars.js` — 1:1 parked vehicles on the south concrete driveway
- `src/themes/` — seasonal lighting, holiday decor, and pool-party props
- `server.mjs` — zero-dependency static server for Google Cloud Run
- `docs/SCALE_EVOLUTION.md` — full Chapters 1–4 calibration chronicle
