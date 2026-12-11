# Third-party assets

## Poly Haven — CC0 (public domain, no attribution required)

From [Poly Haven](https://polyhaven.com).

| File                                                   | Asset                                                                         |
| ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| `env/rural_asphalt_road_1k.hdr`                        | HDRI "Rural Asphalt Road" (1k)                                                |
| `textures/asphalt/asphalt_02_*_1k.jpg`                 | Texture "Asphalt 02" — diffuse, normal (GL), roughness (1k)                   |
| `textures/grass/aerial_grass_rock_*_1k.jpg`            | Texture "Aerial Grass Rock" — diffuse, normal (GL), roughness (1k)            |
| `env/city/kloofendal_48d_partly_cloudy_puresky_1k.hdr` | HDRI "Kloofendal 48d Partly Cloudy (Pure Sky)" (1k) — spring morning          |
| `env/city/qwantani_noon_puresky_1k.hdr`                | HDRI "Qwantani Noon (Pure Sky)" (1k) — summer noon                            |
| `env/city/kloofendal_overcast_puresky_1k.hdr`          | HDRI "Kloofendal Overcast (Pure Sky)" (1k) — autumn rain                      |
| `env/city/kloppenheim_07_puresky_1k.hdr`               | HDRI "Kloppenheim 07 (Pure Sky)" (1k) — autumn night                          |
| `env/city/snow_field_puresky_1k.hdr`                   | HDRI "Snow Field (Pure Sky)" (1k) — winter day                                |
| `env/city/kloppenheim_02_puresky_1k.hdr`               | HDRI "Kloppenheim 02 (Pure Sky)" (1k) — winter night                          |
| `textures/city/red_brick_03_diff_1k.jpg`               | Texture "Red Brick 03" — diffuse (1k), painted into building facades          |
| `textures/city/beige_wall_002_diff_1k.jpg`             | Texture "Beige Wall 002" — diffuse (1k), painted into building facades        |
| `textures/city/concrete_diff_1k.jpg`                   | Texture "Concrete" — diffuse (1k), facades and shop pillars                   |
| `textures/city/concrete_pavement_*_1k.jpg`             | Texture "Concrete Pavement" — diffuse, normal (GL), roughness (1k), sidewalks |

## OpenStreetMap (ODbL)

| File                        | Data                                                                                                                                                                                                                                                                                                                                                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `city/ub-peace-avenue.json` | Buildings, streets, parks, trees and statues of central Ulaanbaatar along Peace Avenue, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License](https://opendatacommons.org/licenses/odbl/). Baked by `scripts/ub-city/bake.mjs`; this derived file is shared under the same licence. Landmark colours are added by hand in `scripts/ub-city/features.mjs`. |

## Microsoft Rocketbox — MIT License

| File                                                                               | Asset                                                                                                                                                                                                                                            |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `models/people/rocketbox/f04.glb`, `f07`, `f09`, `f14`, `m03`, `m07`, `m10`, `m20` | Avatars `Female_Adult_04/07/09/14` and `Male_Adult_03/07/10/20` from [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), converted from FBX to GLB with their colour textures resized (body 1024 px, head and hair 512 px). |
| `models/people/rocketbox/walk-f.glb`, `walk-m.glb`, `idle-f.glb`, `idle-m.glb`     | Animations `f/m_walk_neutral_01` (motion-extracted, in place) and `f/m_idle_neutral_01` from the same library, resampled; only the pelvis keeps its position keys.                                                                               |

MIT License — Copyright (c) 2020 Microsoft. Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation files, to deal in the Software without
restriction, subject to including the copyright notice and this permission notice in all copies or
substantial portions. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.
Full text: https://github.com/microsoft/Microsoft-Rocketbox/blob/master/LICENSE.md

## WebXR Input Profiles — MIT License

| File                                              | Asset                                                                                                                                 |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `models/hands/left.glb`, `models/hands/right.glb` | "generic-hand" rigged hand models from [`@webxr-input-profiles/assets`](https://github.com/immersive-web/webxr-input-profiles) 1.0.20 |

MIT License — Copyright (c) 2019 Amazon. Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation files, to deal in the Software without
restriction, subject to including the copyright notice and this permission notice in all copies or
substantial portions. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.
Full text: https://github.com/immersive-web/webxr-input-profiles/blob/main/LICENSE.md

## Sketchfab — CC BY 4.0 (attribution required)

| File                       | Asset                                                                                                                                                                                                       |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `models/car/Hatchback.glb` | Based on "Toyota Prius 2012" (https://sketchfab.com/3d-models/toyota-prius-2012-04eaf6b288cc466785365b7d985e3b29) by [Doz3](https://sketchfab.com/Doz3), licensed under CC-BY-4.0.                          |
| `models/car/Jeep.glb`      | Based on "Toyota_land_cruiser" (https://sketchfab.com/3d-models/toyota-land-cruiser-5d9786f638b24c8ead09bb158dc8812d) by [Jean-llace cars™](https://sketchfab.com/JeanWallace10), licensed under CC-BY-4.0. |
| `models/car/Sedan.glb`     | Based on "2015 Lexus GS" (https://sketchfab.com/3d-models/2015-lexus-gs-5a1cb47a136d45a3a760f33711eb3bef) by [DisneyCars](https://sketchfab.com/supercarmodels), licensed under CC-BY-4.0.                  |

Licence: [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Changes made:
emblems and lettering removed, wheel-cap logos replaced with plain silver, scaled to metres, turned
to face -z and re-centred, wheels and the hatchback's steering wheel split into parts of their own, meshes merged and simplified, textures
resized to 1k WebP, meshopt-compressed; body paint recoloured at runtime. Toyota, Prius, Land Cruiser
and Lexus are trademarks of Toyota Motor Corporation; the app shows no brand.
