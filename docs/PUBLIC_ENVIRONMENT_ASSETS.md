# Public environment assets

The runtime has an explicit public-asset registry in
`src/environment/publicAssets.ts` and an HDRI loader in
`src/environment/environmentMaps.ts`.

Poly Haven `Zwartkops Straight Sunset` and `Clarens Night 01` are bundled as
1K HDR files. They are loaded through `RGBELoader`, converted through
`PMREMGenerator`, and assigned to `scene.environment` for PBR reflections.

ambientCG is recorded as an approved CC0 source for future asphalt/concrete
maps. No remote texture is fetched at runtime in this change, keeping the PWA
deterministic and avoiding a hidden network dependency.

License statements were checked on the official [Poly Haven license page](https://polyhaven.com/license),
[Zwartkops asset page](https://polyhaven.com/a/zwartkops_straight_sunset),
[Clarens asset page](https://polyhaven.com/a/clarens_night_01), and
[ambientCG license documentation](https://docs.ambientcg.com/license/).
