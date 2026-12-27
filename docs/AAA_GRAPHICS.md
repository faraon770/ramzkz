# RMZ KZ — AAA-inspired graphics pass

## Direction

The default driving scene is a clear daylight Almaty highway. The visual anchor
is a broad eight-lane road with a physical median, repeated lane dashes,
shoulder lines, guardrails and infrastructure that remains legible at speed.
Night and wet-road palettes remain available as explicit rendering options.

## Changes

- Added a daylight-first PBR palette using `MeshPhysicalMaterial`, procedural
  normal/roughness maps, clearcoat, ACES filmic tone mapping, sRGB output and
  physically-correct lights.
- Rebuilt road segments with four lanes in each direction, a raised median,
  dashed lane markings, shoulder markings, guardrail beams/posts and retained
  bridge, tunnel and interchange structures.
- Added dedicated environment collections for Almaty buildings, trees and
  street lamps while retaining mountains, signs and the fuel station.
- Kept the change integration-safe: `src/main.ts` was not modified.

## Visual evidence

This scope intentionally does not alter `src/main.ts`, so the live bootstrap
still renders its legacy scene until a separate integration task imports the
world/environment/rendering factories. The new modules are covered by unit
contracts and are ready for that integration without silently changing gameplay.
