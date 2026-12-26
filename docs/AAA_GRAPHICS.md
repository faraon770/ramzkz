# RMZ KZ — AAA-inspired graphics pass

## Direction

The driving scene uses a restrained night-Almaty direction: dark blue-grey
surfaces, warm sodium lamps, gold lane markings, and a thin glass-like UI layer.
The memorable detail is the warm light reflected in wet asphalt, keeping the
road readable without turning the scene into a neon arcade palette.

## Changes

- Added shared PBR material and renderer configuration helpers in
  `src/rendering/` (ACES tone mapping, sRGB output, soft shadows, wetness-aware
  asphalt and emissive lamps).
- Improved procedural road materials with wet sheen, stronger lane-marking
  response, tunnel ceiling lamps, and existing bridge/tunnel meshes retained.
- Upgraded the UI with a restrained premium panel treatment, focus-visible
  controls, responsive touch targets, contrastier status text, and subtle
  motion/lighting accents.
- Kept the change integration-safe: `src/main.ts` was not modified. The new
  rendering helpers are intended for the next scene integration pass.

## Visual evidence

No before/after browser screenshots were captured in this isolated pass because
the current scene bootstrap is intentionally unchanged and does not yet import
the new rendering helpers. The code was verified by TypeScript build and unit
tests; screenshot capture belongs to the integration pass that wires the road
network and environment into the live scene.
