"""Blender 4.3: export the named surfaces of the 2023 Z-Anatomy blend."""

import json
import re
import sys
from pathlib import Path

import bpy
import numpy as np

out = Path(sys.argv[sys.argv.index("--") + 1])
out.mkdir(exist_ok=True, parents=True)
graph = bpy.context.evaluated_depsgraph_get()
items = []


def category(obj):
    name = obj.name
    if obj.type not in ("MESH", "CURVE") or re.search(
        r"\.[gij]$|Hairs|genital|penis|scrot|pudendal|perineal", name, re.IGNORECASE
    ):
        return
    labels = {c.name for c in obj.users_collection}
    if "1: Skeletal system" in labels:
        return "bone"
    if "4: Muscular system" in labels:
        return "muscle"
    if "5: Cardiovascular system" in labels:
        if "Heart" in labels:
            return "heart"
        return (
            "vein"
            if "vein" in (name + str(labels)).lower() or name == "Coronary sinus"
            else "artery"
        )
    if "9: Regions of human body" in labels:
        return "skin"
    if name == "Spleen":
        return name
    if "7: Nervous system & Sense organs" in labels:
        if name.endswith("of spinal cord"):
            return "cord"
        if labels.intersection(
            {
                "Brain",
                "Brainstem",
                "Cerebellum",
                "Neo-cortex",
                "Telencephalon",
                "Right cerebal hemisphere",
            }
        ) or name.startswith("Medulla oblongata"):
            return "brain"
    if "8: Visceral systems" not in labels:
        return
    if "Lungs" in labels:
        return "lung"
    if "bronchus" in name.lower():
        return "bronchi"
    if name in ("Adenohypophysis", "Neurohypophysis"):
        return "pituitary"
    if name.startswith("Suprarenal gland."):
        return "adrenal"
    if name.endswith(" colon"):
        return "colon"
    base = name.split(".")[0]
    if base in (
        "Liver",
        "Gallbladder",
        "Pancreas",
        "Stomach",
        "Kidney",
        "Urinary bladder",
        "Trachea",
        "Thyroid gland",
        "Ureter",
        "Oesophagus",
        "Duodenum",
        "Jejunum",
    ):
        return base


for obj in bpy.context.scene.objects:
    k = category(obj)
    if not k:
        continue
    if obj.type == "MESH" and len(obj.data.vertices) < 4:
        continue
    # Keep the low-poly cages for the large superficial layers. Evaluate viscera and curves.
    evaluated = (
        obj.type == "CURVE"
        or k not in ("bone", "muscle", "skin", "artery", "vein")
        or obj.name == "Diaphragm"
    )
    source = obj.evaluated_get(graph) if evaluated else obj
    m = source.to_mesh()
    if m and m.polygons:
        m.transform(source.matrix_world)
        v = np.empty((len(m.vertices), 3), "f")
        m.vertices.foreach_get("co", v.ravel())
        t = np.empty((len(m.loop_triangles), 3), "i")
        m.loop_triangles.foreach_get("vertices", t.ravel())
        np.savez(out / f"{len(items)}.npz", v=v, t=t)
        items.append([k, obj.name, sorted(c.name for c in obj.users_collection)])
    source.to_mesh_clear()
(out / "items.json").write_text(json.dumps(items))
