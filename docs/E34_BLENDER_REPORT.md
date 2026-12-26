# Original E34-era vehicle generation report

## Result

Blender was not available in the execution environment. The command lookup and standard Windows installation paths were checked on 27 December 2026; no `blender.exe` was found. Therefore this worktree intentionally contains **no generated GLB, `.blend`, or screenshot**. It would be misleading to describe an unexecuted script as a finished vehicle asset.

## Reproducible deliverable

[`scripts/blender/generate_e34_original.py`](../scripts/blender/generate_e34_original.py) is a Blender 3.6+ `bpy` script. When run from this repository it will:

- build an original, non-badged E34-era sport-sedan silhouette;
- separate the body, hood, trunk, roof, windows, lights, trim, seats, dashboard, steering wheel, four tyres and four rims into named objects;
- add an original KZ-style plate text (`KZ 001 RMZ`);
- set metallic paint, smoked glass, rubber, alloy, leather and emissive lamp materials;
- create deterministic cockpit and hood camera anchors;
- export `public/assets/vehicles/e34/e34_original.glb`;
- write `public/assets/vehicles/e34/e34_review.png` and a source `.blend` for review.

Run:

```powershell
blender --background --python scripts/blender/generate_e34_original.py
```

## Quality gate

The model has not passed visual inspection because Blender could not execute. Required follow-up after Blender becomes available:

1. Run the script and inspect the generated GLB in Blender or the browser.
2. Check the review render for body proportions, wheel placement, glass transparency, lamp readability, cabin silhouette and plate legibility.
3. Record triangle count, dimensions, material count and a front/side/rear/interior screenshot set.
4. Only then register it as an approved production asset; until that point it is an unverified source asset.

## Scope and naming

This is an original game asset inspired by the proportions and era of a 1990s executive sport sedan. It contains no manufacturer emblem, badge, copied texture, downloaded mesh or claim of an exact BMW model. The source and output are named `e34_original` for project tracking only.
