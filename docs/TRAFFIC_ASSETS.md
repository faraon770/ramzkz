# Traffic assets

The traffic runtime now has a legal asset-selection contract, but no binary
model is claimed to be bundled until it is actually downloaded, reviewed, and
placed in `public/assets/traffic/`.

## Approved sources

| Pack | License | Official page | Browser status |
| --- | --- | --- | --- |
| Kenney Car Kit | CC0 1.0 | https://kenney.nl/assets/car-kit | approved source, files not vendored |
| Quaternius Cars Pack | CC0 1.0 | https://quaternius.com/packs/cars.html | approved source, files not vendored |

Both official pages state CC0 and allow use in commercial projects. The
repository intentionally stores the source and license URLs rather than a
guessed download endpoint. This prevents a fake or unreviewed asset from
appearing in the game.

## Runtime contract

`TrafficManager.spawn()` attaches an `asset` selection hook to each NPC. The
hook contains a pack and variant, and has no `localUrl` until the corresponding
GLB is present. The renderer must call `isTrafficAssetLoadable()` before using
the GLTF loader. If it returns false, the vehicle remains unbound; it must not
be replaced by a red box or presented as a branded car.

After manual/legal download and review:

1. Put optimized GLB files under `public/assets/traffic/<pack>/`.
2. Add the real relative URL to the binding created by the integration layer.
3. Record filenames, author/source, conversion and optimization in `CREDITS.md`.
4. Run `npm test`, `npm run build`, and visual Playwright QA.

No binary assets were fabricated or downloaded into this commit.
