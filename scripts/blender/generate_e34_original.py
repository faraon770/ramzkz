"""Generate an original, non-infringing E34-era sport-sedan inspired vehicle.

Run with Blender 3.6+:
    blender --background --python scripts/blender/generate_e34_original.py

The script uses only bpy and exports a self-contained GLB plus review renders.
It deliberately uses an original name and no manufacturer badges or logos.
"""

from __future__ import annotations

import math
import os
from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "assets" / "vehicles" / "e34"
OUT.mkdir(parents=True, exist_ok=True)


def mat(name, color, metallic=0.0, roughness=0.45, transmission=0.0, emission=None):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1.0)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = transmission
    if emission:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = 3.0
    return m


PAINT = mat("Original deep graphite paint", (0.055, 0.075, 0.095), metallic=0.82, roughness=0.22)
TRIM = mat("Satin black trim", (0.012, 0.015, 0.018), metallic=0.15, roughness=0.3)
RUBBER = mat("Tyre rubber", (0.008, 0.009, 0.01), roughness=0.78)
RIM = mat("Brushed alloy wheels", (0.35, 0.39, 0.42), metallic=0.9, roughness=0.2)
GLASS = mat("Smoked safety glass", (0.025, 0.07, 0.09), metallic=0.05, roughness=0.1, transmission=0.35)
LEATHER = mat("Interior charcoal leather", (0.045, 0.035, 0.028), roughness=0.52)
LIGHT = mat("Warm headlamp", (0.9, 0.78, 0.48), emission=(1.0, 0.72, 0.32))
RED = mat("Tail lamp red", (0.35, 0.012, 0.008), emission=(1.0, 0.02, 0.01))
PLATE = mat("Kazakhstan plate", (0.88, 0.9, 0.84), roughness=0.3)
PLATE_DARK = mat("Plate lettering", (0.02, 0.025, 0.03), roughness=0.5)


def cube(name, loc, scale, material, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = o.modifiers.new("Soft manufactured edges", "BEVEL")
        mod.width = bevel
        mod.segments = 3
    o.data.materials.append(material)
    return o


def uv_sphere(name, loc, scale, material):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(material)
    return o


def cylinder(name, loc, radius, depth, material, rotation=(math.pi / 2, 0, 0), vertices=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc, rotation=rotation)
    o = bpy.context.object
    o.name = name
    o.data.materials.append(material)
    bevel = o.modifiers.new("Edge softness", "BEVEL")
    bevel.width = 0.025
    bevel.segments = 2
    return o


def text_obj(name, body, loc, size, material, rotation=(math.pi / 2, 0, 0)):
    bpy.ops.object.text_add(location=loc, rotation=rotation)
    o = bpy.context.object
    o.name = name
    o.data.body = body
    o.data.align_x = "CENTER"
    o.data.size = size
    o.data.extrude = 0.008
    o.data.materials.append(material)
    return o


def wheel(x, y, steer=False):
    side = "L" if x < 0 else "R"
    axle = "F" if y > 0 else "R"
    tire = cylinder(f"Wheel_{axle}_{side}_tire", (x, y, 0.38), 0.37, 0.24, RUBBER)
    rim = cylinder(f"Wheel_{axle}_{side}_rim", (x, y + (0.125 if x < 0 else -0.125), 0.38), 0.23, 0.255, RIM)
    rim.rotation_euler[2] = math.pi / 2
    tire.rotation_euler[2] = math.pi / 2
    for i in range(5):
        a = i * 2 * math.pi / 5
        spoke = cube(f"Wheel_{axle}_{side}_spoke_{i}", (x + math.cos(a) * 0.1, y + (0.14 if x < 0 else -0.14), 0.38 + math.sin(a) * 0.1), (0.025, 0.035, 0.12), RIM, 0.01)
        spoke.rotation_euler[1] = a
    return tire


def build_vehicle():
    # Coordinates: X width, Y forward, Z up. Overall proportions: 4.72 x 1.76 x 1.38 m.
    body = cube("E34_Original_main_body", (0, 0, 0.78), (0.84, 2.05, 0.42), PAINT, 0.14)
    hood = cube("E34_Original_long_hood", (0, 1.25, 1.08), (0.77, 0.72, 0.12), PAINT, 0.08)
    trunk = cube("E34_Original_short_trunk", (0, -1.42, 1.02), (0.76, 0.42, 0.16), PAINT, 0.07)
    roof = cube("E34_Original_cabin_roof", (0, -0.05, 1.45), (0.7, 0.9, 0.1), PAINT, 0.12)
    roof.rotation_euler[0] = math.radians(-2)
    for x in (-0.73, 0.73):
        cube("Side_sill_left" if x < 0 else "Side_sill_right", (x, 0, 0.57), (0.09, 1.45, 0.11), TRIM, 0.03)
    # Windows are separated so material and cabin silhouette remain readable.
    cube("Windshield", (0, 0.62, 1.43), (0.62, 0.045, 0.28), GLASS, 0.03).rotation_euler[0] = math.radians(-14)
    cube("Rear_window", (0, -0.73, 1.44), (0.61, 0.045, 0.25), GLASS, 0.03).rotation_euler[0] = math.radians(12)
    for x in (-0.715, 0.715):
        cube("Front_side_window", (x, 0.34, 1.43), (0.02, 0.38, 0.22), GLASS, 0.02)
        cube("Rear_side_window", (x, -0.43, 1.43), (0.02, 0.38, 0.22), GLASS, 0.02)
        cube("Window_belt_trim", (x, -0.05, 1.18), (0.025, 0.84, 0.025), TRIM, 0.01)
    # Interior: seats, dashboard, steering wheel and center console.
    cube("Dashboard", (0, 0.55, 1.12), (0.58, 0.12, 0.17), TRIM, 0.04)
    cube("Center_console", (0, 0.0, 0.95), (0.16, 0.5, 0.1), TRIM, 0.03)
    for x in (-0.38, 0.38):
        for y in (-0.48, 0.46):
            cube("Cabin_seat", (x, y, 1.0), (0.25, 0.24, 0.25), LEATHER, 0.08)
    cylinder("Steering_wheel", (-0.42, 0.52, 1.27), 0.16, 0.035, TRIM, rotation=(0, math.pi / 2, 0))
    # Front/rear lighting and grille details.
    for x in (-0.5, 0.5):
        cube("Front_projector_lamp", (x, 2.06, 0.94), (0.22, 0.035, 0.13), LIGHT, 0.03)
        cube("Rear_tail_lamp", (x, -2.06, 0.91), (0.24, 0.035, 0.12), RED, 0.025)
        cube("Front_indicator", (x * 0.75, 2.07, 0.79), (0.09, 0.04, 0.04), LIGHT, 0.01)
    cube("Front_grille", (0, 2.075, 0.9), (0.18, 0.025, 0.13), TRIM, 0.02)
    cube("Rear_diffuser", (0, -2.06, 0.63), (0.42, 0.04, 0.08), TRIM, 0.02)
    # Four independently named wheels and a subtle original aero lip.
    for x in (-0.79, 0.79):
        for y in (-1.32, 1.32):
            wheel(x, y)
    cube("Original_front_lip", (0, 2.05, 0.63), (0.62, 0.08, 0.06), TRIM, 0.03)
    cube("Original_rear_spoiler", (0, -1.86, 1.23), (0.58, 0.08, 0.045), TRIM, 0.02)
    # KZ-style plate presentation without reproducing a real vehicle badge.
    for y, label in ((2.125, "KZ 001 RMZ"), (-2.125, "KZ 001 RMZ")):
        plate = cube("KZ_plate_front" if y > 0 else "KZ_plate_rear", (0, y, 0.74), (0.28, 0.018, 0.075), PLATE, 0.015)
        text_obj("KZ_plate_text", label, (0, y + (0.02 if y > 0 else -0.02), 0.735), 0.055, PLATE_DARK)
    # Empty anchors make later game integration deterministic.
    for name, loc in (("Anchor_root", (0, 0, 0)), ("Anchor_cockpit", (0, 0.35, 1.22)), ("Anchor_camera_hood", (0, 1.6, 1.1))):
        bpy.ops.object.empty_add(type="PLAIN_AXES", location=loc)
        bpy.context.object.name = name


def setup_review_scene():
    bpy.ops.object.camera_add(location=(6.0, 7.0, 3.8))
    camera = bpy.context.object
    camera.name = "Review_camera"
    camera.rotation_euler = (math.radians(68), 0, math.radians(140))
    bpy.context.scene.camera = camera
    bpy.ops.object.light_add(type="AREA", location=(3.5, 3.0, 6.0))
    bpy.context.object.data.energy = 1200
    bpy.context.object.data.shape = "DISK"
    bpy.context.object.data.size = 5.0
    bpy.ops.object.light_add(type="AREA", location=(-4.0, -2.0, 3.0))
    bpy.context.object.data.energy = 700
    bpy.context.object.data.color = (0.2, 0.35, 1.0)
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0))
    floor = bpy.context.object
    floor.name = "Review_ground"
    floor.data.materials.append(mat("Review asphalt", (0.025, 0.03, 0.035), roughness=0.7))


def main():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    build_vehicle()
    setup_review_scene()
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.render.resolution_x = 1200
    scene.render.resolution_y = 800
    scene.render.resolution_percentage = 100
    scene.render.filepath = str(OUT / "e34_review.png")
    scene.world.color = (0.015, 0.02, 0.03)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "e34_original_source.blend"))
    bpy.ops.export_scene.gltf(filepath=str(OUT / "e34_original.glb"), export_format="GLB", export_materials="EXPORT")
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
