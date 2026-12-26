"""Convert extracted surfaces to offline, independently compressed anatomical layers."""

import base64
import gzip
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

import fast_simplification as simplify
import numpy as np
from embreex.mesh_construction import TriangleMesh
from embreex.rtcore_scene import EmbreeScene

source = Path(sys.argv[1])
dest = Path(sys.argv[2])
dest.mkdir(parents=True, exist_ok=True)


def region(key, name, labels):
    short = name.split(".")[0]
    side = {"r": "phải", "l": "trái"}.get(name[-1], "")
    if key == "bone":
        if short in ("Sacrum", "Coccyx", "Hip bone"):
            return "Chậu, cùng và cụt"
        if "Vertebral column" in labels:
            if short.startswith(("Atlas", "Axis", "Vertebra C")):
                return "Đốt sống cổ"
            if short.startswith("Vertebra T"):
                return "Đốt sống ngực"
            if short.startswith("Vertebra L"):
                return "Đốt sống thắt lưng"
        if short in (
            "Arytenoid cartilage",
            "Thyroid cartilage",
            "Cricoid cartilage",
            "Corniculate cartilage",
        ):
            return "Sụn thanh quản"
        if short == "Xiphoid process":
            return "Xương ức"
        if "ethmoid bone" in short:
            return "Sọ và mặt"
        if "Ribs" in labels or "rib" in name:
            return "Xương sườn và sụn sườn"
        if "sternum" in name.lower():
            return "Xương ức"
        if "Head" in labels:
            return "Sọ và mặt"
        if short in ("Clavicle", "Scapula"):
            return "Đai vai"
        if short in ("Tibia", "Fibula", "Patella", "Ulna", "Radius"):
            return {
                "Tibia": "Xương chày",
                "Fibula": "Xương mác",
                "Patella": "Xương bánh chè",
                "Ulna": "Xương trụ",
                "Radius": "Xương quay",
            }[short]
        if short in ("Humerus", "Femur"):
            return ("Xương cánh tay " if short == "Humerus" else "Xương đùi ") + side
        if any(" hand" in tag or "upper limb" in tag for tag in labels):
            return "Bàn tay và cổ tay"
        if any(" foot" in tag or "lower limb" in tag for tag in labels):
            return "Bàn chân và cổ chân"
    if key == "muscle":
        if "bursa" in name.lower():
            return "Túi hoạt dịch"
        if re.search(
            "fascia|aponeurosis|tendon|retinaculum|tract", name, re.IGNORECASE
        ):
            return "Gân và mạc"
        for pattern, group in [
            ("biceps brachii", "Cơ nhị đầu cánh tay"),
            ("triceps brachii", "Cơ tam đầu cánh tay"),
            ("deltoid muscle", "Cơ delta"),
            ("trapezius", "Cơ thang"),
            ("pectoralis major", "Cơ ngực lớn"),
            ("rectus abdominis", "Cơ thẳng bụng"),
            ("gluteus maximus", "Cơ mông lớn"),
            ("gastrocnemius", "Cơ bụng chân"),
            ("rectus femoris|vastus", "Cơ tứ đầu đùi"),
        ]:
            if re.search(pattern, name, re.IGNORECASE):
                return group
        if "Head" in labels:
            return "Cơ vùng đầu"
    if key == "heart":
        if "leaflet" in name.lower():
            return "Các lá van có trong mẫu"
        if "papillary" in name:
            return "Cơ nhú"
        return {
            "Right atrium": "Tâm nhĩ phải",
            "Right ventricle": "Tâm thất phải",
            "Left atrium": "Tâm nhĩ trái",
            "Left ventricle": "Tâm thất trái",
        }[name]
    if key == "brain":
        if "Cerebellum" in labels and not name.startswith("Base of peduncle"):
            return "Tiểu não"
        if "Brainstem" in labels or name.startswith(
            ("Medulla oblongata", "Base of peduncle")
        ):
            return "Thân não"
        for prefix, label in [
            ("Frontal", "trán"),
            ("Parietal", "đỉnh"),
            ("Occipital", "chẩm"),
            ("Temporal", "thái dương"),
        ]:
            if prefix + " lobe" in labels:
                return "Thùy " + label + " " + side
        if name.startswith("White matter of telencephalon"):
            return "Chất trắng đại não"
        if name.startswith("Hippocampus"):
            return "Hồi hải mã"
        if short == "Amygdaloid body":
            return "Hạch hạnh nhân"
        if short == "Hypothalamus":
            return "Vùng hạ đồi"
        if short in (
            "Caudate nucleus",
            "Putamen",
            "Globus pallidus",
            "Lentiform nucleus",
        ):
            return "Các nhân nền đại não"
        if short in ("Optic tract", "Optic chiasm"):
            return "Giao thoa và dải thị giác"
        if name.startswith("Thalamus"):
            return "Đồi thị"
        if name == "Corpus callosum":
            return "Thể chai"
    if key == "artery":
        if "lung" in name or "pulmonary" in name.lower():
            return "Động mạch phổi"
        if "coronary" in name or "of heart" in name or "interventricular" in name:
            return "Động mạch vành"
        if "aorta" in name or name == "Aortic arch":
            return "Động mạch chủ"
        if short in ("Superior mesenteric artery", "Inferior mesenteric artery"):
            return "Động mạch mạc treo tràng"
        if "carotid" in name:
            return "Động mạch cảnh"
        if "renal artery" in name and "suprarenal" not in name:
            return "Động mạch thận"
    if key == "vein":
        if name == "Hepatic portal vein":
            return "Tĩnh mạch cửa gan"
        if "vena cava" in name:
            return "Tĩnh mạch chủ"
        if "lung" in name or "pulmonary" in name:
            return "Tĩnh mạch phổi"
        if name == "Coronary sinus" or "ventricle" in name or "cardiac" in name:
            return "Tĩnh mạch tim"
    if key == "lung":
        return (
            "Thùy "
            + {"Superior": "trên", "Middle": "giữa", "Inferior": "dưới"}[
                name.split()[0]
            ]
            + (" phải" if "right" in name else " trái")
        )
    if key == "bronchi":
        return ("Phế quản chính " if "main bronchus" in name else "Các nhánh bên ") + (
            "phải" if "right" in name.lower() or name.endswith(".r") else "trái"
        )
    if key in ("Kidney", "Ureter", "adrenal"):
        return (
            {"Kidney": "Thận", "Ureter": "Niệu quản", "adrenal": "Tuyến thượng thận"}[
                key
            ]
            + " "
            + side
        )
    if key == "colon":
        return (
            "Kết tràng "
            + {
                "Ascending": "lên",
                "Descending": "xuống",
                "Transverse": "ngang",
                "Sigmoid": "sigma",
            }[name.split()[0]]
        )
    if key == "pituitary":
        return "Thùy trước" if name == "Adenohypophysis" else "Thùy sau"
    if key == "cord":
        return {
            "White": "Chất trắng",
            "Posterior": "Sừng sau",
            "Anterior": "Sừng trước",
        }[name.split()[0]]
    return ""


def cardiac(name):
    if name in ("Ascending aorta", "Aortic arch"):
        return "Động mạch chủ"
    if name in (
        "Pulmonary trunk",
        "Bifurcation of pulmonary trunk",
        "Right pulmonary artery",
        "Left pulmonary artery",
    ):
        return "Thân và nhánh động mạch phổi"
    if "pulmonary vein" in name:
        return "Tĩnh mạch phổi"
    if name == "Superior vena cava":
        return "Tĩnh mạch chủ trên"
    if "coronary" in name or "of heart" in name or "interventricular" in name:
        return "Động mạch vành"
    if (
        "cardiac vein" in name
        or "vein of left ventricle" in name
        or name == "Coronary sinus"
    ):
        return "Tĩnh mạch tim"


def prepare(k, n, v, t, ratio):
    if k == "brain" and n == "Hypothalamus":
        # The source contains a stray point far below the brain. Keep only cranial faces.
        t = t[(v[t, 2] > 1.53).all(1)]
    if ratio < 1 and len(t) > 80:
        v, t = simplify.simplify(v, t, target_count=max(60, int(len(t) * ratio)))
    v = np.rint((v[:, [0, 2, 1]] * [1, 1, -1] - [0, 0.855, 0]) * 32000)
    assert np.abs(v).max() < 32767
    v = v.astype(np.int32)
    a, b, c = v[t].astype(np.int64).transpose(1, 0, 2)
    crosses = np.cross(b - a, c - a)
    t = t[np.any(crosses, axis=1)]
    if not len(t):
        return None
    # Mirrored exports can have reversed winding.
    if k not in ("heart", "skin") and np.einsum("ij,ij->", crosses, a - v.mean(0)) < 0:
        t = t[:, ::-1]
    # Reindex in first-use order to keep adjacent triangle deltas small.
    used, first, inv = np.unique(t.ravel(), return_index=True, return_inverse=True)
    order = first.argsort()
    return v[used[order]], order.argsort()[inv].reshape(-1, 3).astype(np.int32)


def occlusion(v, t, scale):
    # Baked visibility in the outward hemisphere, local to one organ.
    v = v.astype("f") / 32000
    a, b, c = v[t].transpose(1, 0, 2)
    face = np.cross(b - a, c - a)
    normals = np.zeros_like(v)
    for i in range(3):
        np.add.at(normals, t[:, i], face)
    normals /= np.maximum(1e-12, np.linalg.norm(normals, axis=1, keepdims=True))
    scene = EmbreeScene()
    _mesh = TriangleMesh(scene, v, t)
    origin = v + normals * 0.00014
    total = np.zeros(len(v), "f")
    occ = total.copy()
    for i in range(48):
        z = (i + 0.5) / 24 - 1
        angle = i * 2.399963
        r = np.sqrt(1 - z * z)
        direction = np.array([r * np.cos(angle), r * np.sin(angle), z], dtype="f")
        d = np.maximum(0, (normals * direction).sum(1))
        take = d > 0
        dist = scene.run(
            origin[take], np.tile(direction, (take.sum(), 1)), query="DISTANCE"
        )
        total += d
        occ[take] += d[take] * np.maximum(0, 1 - np.minimum(dist, scale) / scale)
    strength = occ / np.maximum(total, 1e-6)
    return np.rint(np.clip(1 - 0.86 * strength, 0.16, 1) * 255).astype("u1")


def encode(triangles):
    delta = np.diff(triangles.ravel(), prepend=np.int32(0))
    zz = (delta << 1) ^ (delta >> 31)
    lengths = 1 + (zz > 127).astype("i") + (zz > 16383)
    assert zz.max() < 2**21
    start = lengths.cumsum() - lengths
    buf = np.empty(lengths.sum(), "u1")
    for i in range(3):
        mask = lengths > i
        buf[start[mask] + i] = ((zz[mask] >> (7 * i)) & 127) + 128 * (
            lengths[mask] > i + 1
        )
    return buf.tobytes()


def pack(k, parts):
    pos = []
    faces = []
    ranges = []
    n = 0
    for label, pieces in parts.items():
        count = 0
        num = 0
        for v, t in pieces:
            pos.append(v)
            faces.append(t + n)
            num += len(v)
            count += t.size
            n += len(v)
        ranges.append([label, num, count])
    v = np.vstack(pos)
    t = np.vstack(faces)
    ao = occlusion(v, t, 0.014 if k in ["brain", "heart", "bronchi"] else 0.032)
    raw = (
        np.diff(v.T, axis=1, prepend=0).astype("<i2").tobytes()
        + ao.tobytes()
        + encode(t)
    )
    payload = base64.b64encode(gzip.compress(raw, 7, mtime=0)).decode()
    print(k, n, len(t), len(payload), flush=True)
    return (
        [ranges, payload, len(ranges) - len(companions)]
        if k == "heart"
        else [ranges, payload]
    )


ratios = {
    "diaphragm": 0.39,
    "brain": 0.42,
    "heart": 0.85,
    "bone": 0.36,
    "muscle": 0.135,
    "vein": 0.085,
    "artery": 0.062,
    "cord": 0.43,
    "bronchi": 0.36,
    "colon": 0.45,
    "Jejunum": 0.79,
    "Oesophagus": 0.33,
}
companions = set()
buckets = defaultdict(lambda: defaultdict(list))
for i, (k, n, labels) in enumerate(json.loads((source / "items.json").read_text())):
    if "?" in n or (k == "brain" and "ventricle" in n.lower()):
        continue
    data = np.load(source / f"{i}.npz")
    v, t = data["v"], data["t"]
    if k == "muscle" and n == "Diaphragm":
        k = "diaphragm"
    group = region(k, n, labels)
    factor = ratios.get(k, 1)
    if k == "brain" and "White matter" in n:
        factor = 0.18
    if k == "muscle" and group:
        factor = 0.21
    if k in ("vein", "artery"):
        if label := cardiac(n):
            partner = prepare(k, n, v, t, 0.26 if len(v) > 1000 else 1)
            if partner:
                companions.add(label)
                buckets["heart"][label].append(partner)
        if len(v) < 800:
            factor = 0.5
    piece = prepare(k, n, v, t, factor)
    if piece:
        buckets[k][group].append(piece)

core = []
for k, groups in buckets.items():
    if len(groups) > 1 and "" in groups:
        groups["Phần còn lại"] = groups.pop("")
    if k == "heart":
        # The whole-body vascular layer already contains the accompanying vessels.
        groups = dict(sorted(groups.items(), key=lambda item: item[0] in companions))
    block = pack(k, groups)
    line = (
        "atlasData["
        + json.dumps(k)
        + "]="
        + json.dumps(block, ensure_ascii=False)
        + ";\n"
    )
    if k in ("heart", "muscle", "bone", "artery", "vein"):
        (dest / "geometry").mkdir(exist_ok=True)
        (dest / "geometry" / (k + ".js")).write_text(line)
    else:
        core.append(line)
(dest / "models.js").write_text("".join(core))
