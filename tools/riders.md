# DEV riders

The two model derivatives in `docs/map/riders.js` come from Grab3D, distributed under CC0.

- [Kid in Snowsuit](https://grab3d.com/models/characters/kid-in-snowsuit/) — rigged GLB, SHA-256 `b1da4b376aaa8d5476c7a982a0cf48fc489843925ef0cc16ab9845a5236f4586`
- [Fisherman](https://grab3d.com/models/characters/fisherman/) — rigged GLB, SHA-256 `3986f102ad6828cd1b54c24cfda640dbab4b55d577f2c13eb4967bf8830b387a`

The originals stay outside the deployed tree. In Blender 4.3.2 each rest mesh was welded at 0.05 mm and reduced to 8,400 triangles. Original vertex weights were transferred by nearest position, retaining three joints. Base color was baked from five nearby texture samples with a small normal-based shading term. Source walking animations are unused.

Each record holds bind joint positions in metres, a vertex count and little-endian base64 data. Positions are signed 16-bit millimetres, followed by 8 bytes per vertex (RGB, three joint indices and two weights, with the third by difference), then unsigned 16-bit triangle indices.

The runtime in `rider-rig.js` solves the arms and legs from seat, boot and oar positions. The weight buffer and triangle stream are reused. First-person views omit the head and upper torso.

## Shore tackle

Grab3D publishes the [fishing rod](https://grab3d.com/models/sports/fishing-rod/) and [trout trophy plaque](https://grab3d.com/models/props/caught-fish-trophy-board/) under CC0. The `tackle.js` derivative splits the float from the rod, omits the stand, replaces the hanging line with a dynamic line, and isolates the fish from the plaque. Colors are sampled from source textures. The fish is an illustrative game asset, not a survey of local fish species.
