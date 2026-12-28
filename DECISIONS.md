# Decisions — 《凡人修仙传：青元剑诀》 (PixelCore Edition)

- **Deliverable:** game — 2D side-scrolling lit pixel-art Xianxia action-cultivation game (`480×270` internal view, `1920×270` 4-zone continuous world), runnable via `index.html` + `main.js` (and Vite `npm run dev` / `npm run build`), plus verified PixelCore captures.
- **Budget:** 35 min (first lit playable version by ~14 min, look rounds until ~28 min, final capture & handover in last 7 min).
- **Frame:** `480×270` (16:9, whole-number integer scale to 960×540 / 1440×810 / 1920×1080). Smallest readable unit: Han Li's face & eyes and orbiting Qingyuan flying swords (Han Li `28 px` tall ≈ 10.4% of 270 px height; flying swords `7×2 px`). Scrolling camera follows Han Li horizontally across `1920×270` (4 screens).
- **Opening view:** Centered near `start: [0.06, 0.78]` (x ≈ 115 px in screen 1, `0..480` px) — **黄枫谷主峰玉台 (Huangfeng Valley Jade Terrace)**: Han Li in cyan-jade Taoist robes with flowing silk ribbon and orbiting Qingyuan flying swords stands on the white-jade terrace beside the glowing Eight-Trigrams spirit array, the Cultivation Stele, the tilted-roof Stargazing Pavilion with warm lantern, an autumn yellow maple, and distant floating immortal islands & spirit cranes in celadon mist.
- **Input:** Refactor the existing 3D Three.js/Sculta repository `ljnchn/fanren` (*A Mortal's Journey to Immortality: Qingyuan Sword Art*) onto the PixelCore WebGL2 lit pixel-art engine, preserving all 4 zones, 8 cultivation realms, 7 skills, 3 spirit herbs, Green Bottle ripening, Heavenly Tribulation lightning, 3 enemy types (Demon Wolf, Blood Sha Puppet, 2-phase BOSS Thousand-Year Ink Flood Dragon), 4 main quests, pentatonic Web Audio SFX, and Guofeng HUD.
- **Hero:** `hanli`, ~4% area (with orbiting sword aura & jade terrace hero stage ~14% visual focal cluster), warmer-skin and bright celadon-jade robe + glowing emerald swords contrasting cleanly against the cool misty mountain midground behind him (`hero: true` in `boxes()`).
- **Planes:**
  - `sky` (z 0.99, parallax 0): Celadon-jade immortal dawn sky (`L 68..88`), holds the lightest light near the horizon sun glow (shifts to storm indigo during Heavenly Tribulation).
  - `far` (depth 0.85, z 0.86, parallax 0.18, haze 0.56, detail 0.42): Distant misty karst peaks + floating immortal islands with miniature pavilion silhouettes + drifting cloud sea; value range `L 42..72`.
  - `mid` (depth 0.50, z 0.64, parallax 0.45, haze 0.30, detail 0.68): Midground layered emerald ridges, distant bamboo slopes, waterfall cliffs, and circling Spirit Cranes; value range `L 26..64`.
  - `play` (depth 0, z 0.42–0.56, parallax 1.0, haze 0, detail 1.0): Ground strata & terraced stone slabs (`cast: 'slab'`), Huangfeng Peak white-jade architecture, Green Bamboo Grove, Emerald Spirit Pond with real reflection & waterfall, Blood Forbidden Altar obsidian pillars, Han Li, Spirit Herbs, Enemies, and BOSS Ink Flood Dragon; holds the darkest darks (`L 6..88`).
  - `fore` (depth -0.35, z 0.22, parallax 1.25, haze 0, detail 0.7): Sparse dark-ink pine/bamboo edge framing (< 8% frame share, never obscuring Han Li at opening).
- **Edges:** Open sky above and calm mountain horizon leading eastward along the jade mountain path; sparse dark-ink foliage framing only at the far left/right transitions. No dark vignette corners.
- **Shapes:**
  1. `sky_backdrop` (`sky`): Full upper backdrop `[0, 0, 1, 0.76]`.
  2. `far_peaks` (`far`): Undulating silhouette karst range across all 4 zones (`outline`), plus 3 floating immortal islands (`far_island_1..3`) with stepped rock bellies and pavilion tops.
  3. `mid_ridges` (`mid`): Layered emerald-slate mountain slopes, bamboo valley hills, and waterfall cliff wall (`outline`).
  4. `ground_huangfeng` (`play`, `cast: 'slab'`): White-jade stepped main terrace `[0, 0.78, 0.25, 0.22]` with smooth slopes leading east.
  5. `ground_bamboo` (`play`, `cast: 'slab'`): Terraced mossy earth & stepped bamboo cliffs `[0.25, 0.76, 0.25, 0.24]` with raised stone platforms for jumping/flying.
  6. `ground_pond_west`, `ground_pond_stones`, `ground_pond_east` (`play`, `cast: 'slab'`): Sunken spirit pond banks (`0.50..0.75`) with stepping-stone ledges over the reflective water basin.
  7. `ground_blood` (`play`, `cast: 'slab'`): Dark basalt forbidden ground `[0.75, 0.76, 0.25, 0.24]` rising gently to the eastern Blood Altar dais.
  8. `sect_archway`, `stargazing_pavilion`, `cultivation_stele`, `jade_terrace_altar` (`play`): Huangfeng Peak architectural landmarks with tilted roofs (`formPlane`), carved jade columns, and glowing runes.
  9. `bamboo_canopy_band` (`mid`/`play`), `waterfall_cliff` (`play`), `blood_pillars` (`play`, `cast: 'form'`), `blood_altar_core` (`play`): Zone-defining landmarks.
- **Forms:**
  - Ground slabs: `formRelief` with horizontal rock/jade strata + `formPlane({ pitch: 60 })` top walking crust.
  - Pavilion & Archway roofs: `formPlane({ pitch: 52 })` tiled courses; pillars `formRound({ of: 'cylinder' })`; cliffs & floating islands `formRelief` with multi-frequency bumps.
  - Spirit Pond water: flat reflective plane (`reflect: 0.65`, `gloss: 0.7`, `receive: 0.35`) paired with `createMedium` `cut()` surface and `createReflection`.
- **Materials:**
  - White Jade Terrace: warm cream-jade ramp, `courses` pattern (cell 0.03), `gloss: 0.22`, `cast: 'slab'`.
  - Pavilion Roofs: dark celadon-slate glazed tile ramp, `tiles` pattern (cell 0.025), `gloss: 0.32`, `occ: OCC_COVER`.
  - Bamboo Valley Earth & Cliffs: mossy earth & slate ramp, `courses`/`clumps`, matte (`gloss: 0.06`), `cast: 'slab'`.
  - Blood Basalt & Pillars: deep obsidian-plum basalt ramp with crimson cracks, `courses`, `wear: 0.4`, `cast: 'form'`.
  - Emissives (strictly small & purposeful): Eight-Trigrams runes (`emis: 105`), Stargazing Pavilion lantern (`emis: 120`), Spirit Herbs (`emis: 115`), Lotus Lanterns (`emis: 115`), Blood Altar sigils (`emis: 120`).
- **Light:**
  - Key sun: `azimuth: 122`, `elevation: 48`, warm immortal dawn gold `#fff1d0`, intensity `1.15`, cast shadows enabled (`cast: 'form'` on buildings/pillars, `bakeOcclusion` contact shadows).
  - Fill: `near: 0.42`, `far: 0.52` (rich readable celadon-indigo shadows, never crushed black).
  - Haze: `#8ebcb8`, `from: 0.15`, `to: 0.56`.
  - Local lamps (`createLamp` under `createLife`): Pavilion warm amber lantern, Eight-Trigrams jade glow, Bamboo grove spirit-herb shimmer, Pond lotus lantern + emerald water glow, Blood Altar crimson lanterns + altar core glow, plus dynamic combat spell lights (Flying Swords, Gold Seal, Divine Thunder, Demon Core).
  - Reflections: `createReflection` / `bakeReflection` across the Emerald Spirit Pond (`x = 1000..1360`, waterline `y = 222`).
- **Motion:**
  - Shared `createWind` driving: drifting cloud sea (`far`), swaying bamboo stalks & grass reeds (`play`), Han Li's cyan silk ribbon (`createHero` cloth), autumn maple leaves & spirit pollen (`createMarks`), waterfall spray & mist (`createLobes`), pond ripples (`createMedium`), blood altar embers (`createMarks`).
  - `far`/`mid` movers: drifting cloud lobes (`plane: far`), circling Spirit Cranes (`createBody` `winged`, `plane: mid`), floating immortal spirit boat bobbing gently (`mid`).
  - `play` movers: Han Li (`createHero` + `createPlatformer` + sword-flight hover mode), orbiting Qingyuan Flying Swords, Demon Wolves (`onFour`), Blood Sha Puppets (`onTwo`), 2-phase BOSS Thousand-Year Ink Flood Dragon (`bending`), 7 active combat spells, and 4-bolt Heavenly Tribulation (`createLightning`).
- **Calls:**
  - Han Li → `createHero` + `createBody` (`onTwo`) + `createPlatformer`
  - Demon Wolves → `createBody` (`onFour`, adapted from `FOX` with obsidian-wolf coat & crimson eyes)
  - Blood Sha Puppets → `createBody` (`onTwo`, dark iron armor + crimson core)
  - BOSS Thousand-Year Ink Flood Dragon → `createBody` (`bending`, adapted from `EEL` with ink-obsidian scales, horns & glowing eyes)
  - Spirit Cranes → `createBody` (`winged`, adapted from `CROW` with white/jade crane plumage & red crown)
  - Swaying Bamboo & Pond Reeds → `createThreads` (`standing`)
  - Cloud Sea & Waterfall Mist → `createLobes` (`roll` / `rise`) + `paintLobes`
  - Emerald Spirit Pond & Waterfall → `createMedium` (`cut`, `fall`) + `createReflection`
  - Spirit Pollen, Sword Sparks, Blood Embers → `createMarks` (`falling`, `shed`) + `createParticles`
  - Lanterns & Altar/Herb Glows → `createLamp`
  - Evil-Warding Divine Thunder & Heavenly Tribulation → `createLightning`
  - Wind → `createWind` + `createLife`
- **Event:** Gameplay-driven (and `?demo=1` autopilot traverses Huangfeng Peak → Bamboo Forest → Spirit Pond → Blood Altar, casting Qingyuan Flying Swords, collecting herbs, and engaging enemies).
- **Palette:** Song-dynasty **青绿山水 (Celadon-Jade Mineral Wash) + Warm Gold Lanterns + Rare Blood-Altar Crimson** (≤ 256 colors, refined with `tone.mjs fit`). Chosen specifically for *A Mortal's Journey to Immortality* (Qingyuan Sword Art's emerald-cyan qi, Huangfeng Valley's golden maple & white jade, Emerald Pond's teal mirror water, and the Blood Forbidden Ground's crimson contrast) instead of generic orange-and-blue.
- **Outline:** Single dark ink-jade outline (`0x0c1418`) on actors/creatures/props; world architecture & terrain remain outline-free per Law 7.
- **Sound:** Pure Web Audio pentatonic guzheng ambient music + 16 synthesized Xianxia combat/cultivation SFX (`src/core/AudioSystem.js`).
- **Anchor:** `none` (judged against this spec and `plan.json`).
- **Regions to check:**
  1. `jade_terrace` — Huangfeng Peak white-jade terrace strata & sunlit top crust (`[0.0, 0.78, 0.24, 0.22]`).
  2. `stargazing_pavilion` — Tilted glazed-tile roof, wooden columns, and warm lantern spill (`[0.12, 0.46, 0.09, 0.32]`).
  3. `far_immortal_peaks` — Hazed distant karst peaks & floating immortal island (`[0.02, 0.14, 0.20, 0.42]`).
  4. `mid_valley_ridge` — Midground celadon-emerald slopes with readable value separation from both `far` and `play` (`[0.0, 0.48, 0.25, 0.30]`).
  5. `sky_dawn` — Calm sunlit celadon-jade sky gradient with cloud depth (`[0.0, 0.0, 0.25, 0.32]`).
- **Out of scope:** 3D WebGPU/Three.js meshes, Sculta `.glb` assets, sprite sheets, external image textures, and multiplayer networking.
