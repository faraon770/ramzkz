# RMZ KZ UI and camera visual pass

## Scope

This pass changes only the presentation layer. `src/main.ts` and gameplay systems are unchanged.

## HUD layout

- The speed/gear/fuel cluster is a compact glass panel in the upper-left while driving.
- Steering and pedals stay on a single bottom control rail, with `safe-area-inset-*` padding for iPhone landscape and notches.
- The route bar is anchored below the controls instead of occupying the road view.
- Landscape devices under 520 px high use a reduced HUD and 42 px touch controls.
- Focus-visible states remain available for keyboard navigation.

## Camera anchors

- `chase` is raised and pulled back to frame the full body, including the wheel line, instead of placing the camera close to the rear bumper.
- `hood` and `cockpit` use explicit forward anchors.
- `photo` keeps its independently configurable pose.
- `getAnchor()` returns cloned poses, so callers cannot mutate shared camera defaults.
- Chase distance scales with vehicle length/height supplied through `CameraRigOptions`.

## Verification

The visual QA spec captures desktop and mobile menu/garage/drive states. The camera unit tests cover all modes, smoothing, and complete-vehicle chase framing. Generated screenshots are stored under `test-results/visual-qa/` and are intentionally excluded from the source commit.
