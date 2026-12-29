# Changelog

## 2026-12-28 — 1:1 True-Foot Scale Calibration (1740 Citrus Ave)

- **True 1:1 Feet (`HOUSE_SCALE = 1.0`):** Replaced the `1.12x` global multiplier with geodetically verified aerial + Butte County GIS (`APN 003-572-029-000`) measurements: main house walls `57.8' × 28.0'` (`59.7' × 39.95'` gable roof envelope covering both the recessed front brick porch and covered back brick patio), `1,645 sq ft` centerline / `~1,580 sq ft` net interior.
- **Full Exterior Calibration:** Rescaled kidney-bean pool (`34.6'` water / `47.6' × 34.6'` asymmetric terracotta deck at `(42.5, -60.5)`), pushed rear pool fence to `75.5'` behind house, resized ADU (`27' × 24'` body / `~29' × 26'` roof), set south driveway to `25.8' × 53.5'` with 1:1 unstretched vehicles, aligned 5 front porch brick pillars / 4 back patio posts via shared constants, and recalibrated grass/trees/hedges/planters/compass/solar shell/themes.
- **Presets & Fixes:** Bumped storage key to `v5`, updated default furniture placement with full-size `27" × 30"` washer & dryer (`scale: 1`), and fixed Pool Party floatie drift anchors in `src/themes/poolPartyTheme.js`.

## 2026-12-19 — Chico Realism, Seasons & Exterior Updates

- **Floorplan & Scale Calibration:** Scaled house footprint (`1.12x`) to match Google Earth measurements (`19.19 m × 12.95 m`), refined laundry/utility bath bump-out, rectangular Full Bath 2, double-wide 28-ft south driveway, and covered front porch / back patio roofs.
- **Pool & Backyard Layout:** Moved the kidney-bean pool ~10 ft west and ~10 ft south, enlarged it (`1.22x`), and pushed back the backyard fence. Added the east-turning partition fence to separate the mother-in-law back house (ADU) so only the main house has pool access.
- **Front Yard & Foliage:** Centered the front Valley Oak trunk, flared roots, and canopy on the raised dirt root mound. Aligned grass exclusions, hedges, planters, and trees in `src/prototypes/proto1.js` to the scaled house footprint to eliminate clipping into rooms, driveway, and pool.
- **Cleanup:** Removed ground yardsticks/rulers and retired unused environment prototypes in favor of the unified `Chico Realism` environment (3D wind-swaying grass, clouds, 24h sun/moon/stars cycle, and weather modes).
- **Seasons, Holidays & Vehicles:** Added Chico seasonal lighting (`src/themes/seasonalLighting.js`), holiday decor (`src/themes/holidayDecor.js`), Pool Party props (`src/themes/poolPartyTheme.js`), and the three driveway cars (`src/drivewayCars.js`: Subaru BRZ, Toyota Camry, and Subaru Outback).
