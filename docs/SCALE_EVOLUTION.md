# Scale Evolution — 1740 Citrus Ave 3D Model

How the 3D model of **1740 Citrus Ave, Chico, CA 95926** (`APN 003-572-029-000`) evolved from a handheld cell phone walkthrough video into a geodetically calibrated 1:1 true-foot digital twin.

## At a Glance: v1 → v2 → v3

| Feature | v1: Cell Phone Video (`b8af086`) | v2: Google Earth + Zillow (`a415b18`) | v3: Geodetic 1:1 Calibration (`e565ee6`) |
| --- | --- | --- | --- |
| **Scale Multiplier** | `1.0` (eyeballed) | `HOUSE_SCALE = 1.12` (interior only) | **`HOUSE_SCALE = 1.0` (true 1:1 feet)** |
| **Main House Walls** | `49.0' × 28.0'` | `54.9' × 31.4'` *(49×28 stretched 1.12×)* | **`57.8' × 28.0'`** |
| **Roof Envelope** | Unmodeled overhang | Porch `50'×6.8'` + Patio `48'×10.8'` add-ons | **`59.7' × 39.95'` unified gable** |
| **Living Area** | `~1,370 sq ft` (UI) | `~1,721 sq ft` gross *(UI still said `1,370`)* | **`~1,580 sq ft` net** (`1,645` centerline) |
| **Back Bump-Out** | `27'` wide (Laundry, ½ Bath, Bath 2, Bed 3) | Laundry + ½ Bath only (`~10.6'` scaled) | **Laundry + ½ Bath (`11.0' × 3.6'`)** |
| **Washer / Dryer** | `scale: 0.5` (`14" × 15"` mini) | `scale: 0.5` (`14" × 15"` mini) | **Full-size `27" × 30"` (`scale: 1`)** |
| **South Driveway** | `14.5' × 53.5'` (single-wide) | `28.0' × 50.0'` (double-wide + 3 cars) | **`25.8' × 53.5'`** (1:1 cars, zero overlap) |
| **Backyard Depth** *(to rear pool fence)* | `30'` (`z = -44`) | `52'` (`z = -66`) | **`75.5'` (`z = -89.5`)** |
| **Kidney Pool (water)** | `~16' × 10'` (rotated 90° off) | `~19.5' × 12.2'` (rotated right, `1.22×`) | **`34.6'` long** (`12.5'–21.5'` wide; `47.6' × 34.6'` deck) |
| **Mother-in-Law ADU** | None | `22' × 15'` | **`27' × 24'` body** (`~29' × 26'` roof) |

---

## Chapter 1: The Cell Phone Walkthrough (`b8af086` — Dec 19, 2026)

The initial model was reconstructed from the Dec 7 handheld walkthrough video (`PXL_20261207_212808173.mp4`) combined with verbal notes about room roles and layout.

- **Dead-on core depth from day one:** The front-to-back interior depth came out to **`28.0'`**, which later matched aerial and GIS wall measurements literally to the foot.
- **Wide-angle lens compression:** Walking the length of a ranch home on a cell phone camera naturally foreshortens long spans, squeezing the north-to-south width down to **`49.0'`** (`~15%` narrower than the true `57.8'`). That squeeze showed up most vividly in [`src/presets.js`](../src/presets.js), where the washer and dryer had to be shrunk to **`scale: 0.5`** (`14" × 15"` mini appliances) just to squeeze into the laundry alcove.
- **Exterior guesswork without overhead imagery:**
  - The rear bump-out stretched `27'` wide across Laundry, Utility ½ Bath, Full Bath 2, and Bedroom 3.
  - The south driveway was modeled as a single-lane `14.5' × 53.5'` slab.
  - The backyard ended only `30'` behind the house (`z = -44`), with no mother-in-law ADU modeled yet.
  - The kidney-bean pool was a compact `~16' × 10'` centered at `(23.5, 0, -33.5)` and oriented 90° off from reality.
  - UI living area displayed `~1,370 sq ft` (`49 × 28 = 1,372`).

---

## Chapter 2: Zillow Photos, Google Earth & the `1.12×` Shortcut (`a415b18` — Dec 19, 2026)

Next came verbal layout corrections, Zillow interior and pool photos, and a Google Earth measurement of **`19.19 m × 12.95 m`** (`~63.0' × 42.5'`).

- **Major structural wins:**
  - Full Bath 2 became rectangular and Bedroom 3 pulled flush with the main back wall (`z = -14`), leaving the rear bump-out strictly on **Laundry + Utility ½ Bath**.
  - Covered front porch (`50.0' × 6.8'`) and back patio (`48.0' × 10.8'`) roofs were added.
  - The south driveway expanded to a double-wide `28.0' × 50.0'` pad with three parked vehicles (`drivewayCars.js`: Subaru BRZ, Toyota Camry, and beater Subaru Outback).
  - The backyard fence moved back to `z = -66` (`52'` behind the house), the **mother-in-law ADU** (`22' × 15'`) and its east-turning partition fence were added, and the kidney pool rotated 90° into the correct orientation and grew `1.22×` (`~19.5' × 12.2'` water).
  - The `Chico Realism` environment arrived with 3D swaying grass, Valley Oaks, seasons, holiday/pool-party decor, and a 24-hour sky cycle.
- **The sneaky `HOUSE_SCALE = 1.12` trap:** Rather than rewriting every room coordinate in `src/houseData.js`, `src/houseBuilder.js` scaled `houseGroup` uniformly by `1.12×` in X and Z. That shortcut introduced two subtle problems:
  1. **Eaves mistaken for walls:** The Google Earth `63.0' × 42.5'` measurement captured the **eave-to-eave roof** (which shelters both the recessed front porch and the covered back patio), not the enclosed living space. Scaling the interior by `1.12×` accidentally stretched the already-accurate `28.0'` depth out to **`31.4'`** (`~1,721 sq ft` gross, though the UI header still read `~1,370 sq ft`), while the `54.9'` width remained **`~5%` narrower** than reality.
  2. **Two competing rulers:** Only `houseGroup` received the `1.12×` multiplier — `exteriorGroup` (porches, patio, driveway, fences, pool, ADU) stayed unscaled. As a result, the scaled south bedroom wall (`x = 28.0`) quietly overlapped the driveway edge (`x = 25.25`), and the washer/dryer stayed stuck at `scale: 0.5`.

---

## Chapter 3: Locking to Chico's Real Compass (`b4e0965` → `3ff6fe9` — Dec 27–28, 2026)

With the layout settling in, the model was anchored geographically to **1740 Citrus Ave, Chico, CA 95926 (`39.74°N`)** and shipped to the web:

- **True geographic orientation (`b4e0965`):** Added [`src/solarCompass.js`](../src/solarCompass.js) with a 3D backyard compass rose, live HUD compass dial, true solar/lunar arcs, and a planting **Sun Map** (`backyard = 59° ENE`, `front porch = 239° WSW`).
- **90° alignment fix & Cloud Run (`dfa1157`):** Corrected a 90° offset in the 3D compass rose alignment and added `server.mjs` + `.gcloudignore` to serve `dist/` cleanly on Google Cloud Run.
- **Usability polish (`3ff6fe9`, `67f1aee`, `dbe19c1`):** Positioned the 3D compass between the pool and brick walkway, defaulted room labels off, added mobile-friendly bottom sheets and touch handling, and introduced **Move Furniture** mode (drag locked by default).

---

## Chapter 4: The "5–10% Too Small" Hunch → True 1:1 Geodetic Feet (`e565ee6` — Dec 28–29, 2026)

Looking at the deployed model, Travis noticed it felt *"too small by about 5–10 percent."* Cross-checking the scene against **Butte County Assessor GIS (`APN 003-572-029-000`)**, **leaf-off 2014/2025 + 2026 Esri/Google aerial imagery** (seeing straight through the winter Valley Oak canopy to roof ridges, porch columns, pool coping, ADU walls, and fences), and Zillow/Apartments.com's **`1,580 sq ft`** listing proved that hunch spot-on.

- **Separating roof from walls:** The unified gable roof envelope measured **`59.7' × 39.95'`**, while the enclosed walls underneath measured **`57.8' × 28.0'`** — confirming the v2 width was `~5%` short (`54.9'` vs `57.8'`) and bringing the interior depth right back to **Day 1's exact `28.0'`** (`1,645 sq ft` centerline / **`~1,580 sq ft` net interior**).
- **One ruler across the entire parcel:** Retired `HOUSE_SCALE = 1.12` in favor of **`HOUSE_SCALE = 1.0` (true 1:1 world feet)** across `houseData.js`, `houseBuilder.js`, `drivewayCars.js`, `proto1.js`, `solarCompass.js`, `holidayDecor.js`, `poolPartyTheme.js`, and `src/prototypes/CONTRACT.md`:
  - Shared constants aligned all **5 front brick porch pillars** (`z = 18.55`) and **4 back patio support posts** (`z = -20.2`).
  - Back bump-out tightened cleanly to **`11.0' × 3.6'`** (Laundry + Utility ½ Bath).
  - South driveway calibrated to **`25.8' × 53.5'`** (`x: 28.7..54.5`) with true 1:1 unstretched vehicles and zero wall overlap.
  - Rear pool fence moved out to its measured **`75.5'`** behind the house (`z = -89.5`).
  - Kidney-bean pool jumped from a `~19.5'` miniature to its real **`34.6'` water length** (`12.5'–21.5'` wide) inside an asymmetric **`47.6' × 34.6'`** terracotta deck at `(42.5, 0, -60.5)`.
  - Mother-in-law ADU scaled to **`27' × 24'`** body (`~29' × 26'` roof) centered at `(-5.5, 0, -69.5)` with its side patio slab to `x = 12.0`.
  - Pool Party floatie drift anchors were re-pinned inside the true pool contour, and storage bumped to `citrus_house_3d_layout_v5`.
- **Full-size laundry victory:** With true room width restored, the washer and dryer finally graduated from `scale: 0.5` dollhouse toys back to **full-size `27" × 30"` appliances (`scale: 1`)**.
