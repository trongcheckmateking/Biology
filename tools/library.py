"""Build the GitHub reference library from checked-in sources, without a network."""

import argparse
import html
import json
import re
import xml.etree.ElementTree as ET
from collections import defaultdict
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "tai-lieu"
PAPERS = BASE / "bai-bao"
SITE = "https://trongcheckmateking.github.io/Biology/"
BOOK = "https://openstax.org/books/anatomy-and-physiology-2e/pages/"
LOTUS = "10.1007/s004250050096"


def load(name):
    return json.loads((ROOT / "content" / (name + ".json")).read_text(encoding="utf-8"))


def require(condition, message):
    if not condition:
        raise ValueError(message)


def link(label, url):
    label = html.escape(str(label), quote=False).replace("[", r"\[").replace("]", r"\]")
    return f"[{label}](<{url}>)"


def join(items):
    return " · ".join(dict.fromkeys(items))


def ris_records():
    data = (PAPERS / "bioroots.ris").read_text(encoding="utf-8")
    records = {}
    for block in data.strip().split("\n\n"):
        lines = block.splitlines()
        require(lines[0] == "TY  - JOUR" and lines[-1] == "ER  -", lines[0])
        item = {"AU": []}
        for line in lines[1:-1]:
            key, text = line.split("  - ", 1)
            if key == "AU":
                item["AU"].append(text)
            else:
                require(key not in item, line)
                item[key] = text
        code = item.get("AN") or item["DO"]
        require(code not in records and item["AU"] and item["TI"], code)
        if code != LOTUS:
            require(
                code.isdigit()
                and item["UR"] == f"https://pubmed.ncbi.nlm.nih.gov/{code}/",
                code,
            )
        records[code] = item
    return records


def full_text(records):
    """Match each original file to its publication and verify the CC BY statement."""
    files = {}
    for path in sorted((PAPERS / "toan-van").glob("*.xml")):
        raw = path.read_bytes()
        # Read the article without resolving the external JATS DTD.
        require(b"<!ENTITY" not in raw and b"<?xml-stylesheet" not in raw, path)
        meta = ET.fromstring(raw)
        require(meta.find("body") is not None, path)
        front = meta.find("front/article-meta")
        ids = {i.get("pub-id-type"): i.text for i in front.findall("article-id")}
        code = ids["pmid"]
        article = records[code]
        require(code not in files and article["DO"].lower() == ids["doi"].lower(), path)
        require(
            article["L2"] == f"https://pmc.ncbi.nlm.nih.gov/articles/{path.stem}/", path
        )
        rights = ET.tostring(front.find("permissions"), encoding="unicode")
        versions = re.findall(r"creativecommons.org/licenses/by/([1-4]\.0)", rights)
        require(
            versions or "Creative Commons Attribution License (CC BY)" in rights, path
        )
        require("creativecommons.org/licenses/by-" not in rights, path)
        label = "CC BY" + (" " + versions[0] if versions else "")
        files[code] = link(f"XML · {label}", "toan-van/" + path.name)
    return files


def encyclopedia():
    groups = load("encyclopedia/domains")
    standard = load("encyclopedia/references")["backgroundLinks"]
    genetic = load("genetics/references")["inheritanceLinks"]
    lines = [
        "# Nguồn theo bài đọc",
        "[Tài liệu BioRoots](../README.md) · [Bài báo](../bai-bao/README.md)",
    ]
    used = defaultdict(list)
    papers = {}
    cited = set()
    total = 0
    for group in groups:
        refs = genetic if group["id"] == "genetics" else standard
        lines.extend(
            ["## " + group["name"], join(link(*pair) for pair in group["sources"])]
        )
        for slug in group["topics"]:
            topic = load(f"encyclopedia/{group['id']}/{slug}")
            route = SITE + "#t/" + slug
            lines.append("### " + link(topic["title"], route))
            rows = []
            for i, (heading, _, keys) in enumerate(topic["notes"]):
                url = f"{route}/{i}"
                sources = []
                for key in keys if isinstance(keys, list) else [keys]:
                    title, address = refs[key]
                    sources.append(link(title, address))
                    cited.add(address)
                    total += 1
                    if "/article/MED/" in address:
                        code = address.rsplit("/", 1)[1]
                        used[code].append(link(topic["title"] + " · " + heading, url))
                rows.append(f"- **{link(heading, url)}** — {join(sources)}")
            lines.append("\n".join(rows))
    other = {}
    for title, url in [*standard.values(), *genetic.values()]:
        if "/article/MED/" in url:
            papers[url.rsplit("/", 1)[1]] = title
        if url not in cited:
            other[url] = title
    lines.extend(
        [
            "## Nguồn bổ sung trong danh mục",
            "\n".join("- " + link(title, url) for url, title in other.items()),
        ]
    )
    print(f"{total} citations across {len(groups)} domains")
    return lines, papers, used


def atlas():
    models = load("atlas/specimens")
    evidence = load("atlas/sources")
    lessons = load("courses/lessons")
    lines = [
        "# Nguồn của Atlas và bài học",
        "[Tài liệu BioRoots](../README.md) · [Bài báo](../bai-bao/atlas.md)",
    ]
    used = defaultdict(list)

    def chapter(key):
        return link("OpenStax §" + key, BOOK + lessons["readings"][key])

    for code, model in models.items():
        item = evidence["evidenceByOrgan"][code]
        route = SITE + "atlas.html?sheet=" + quote(code)
        title = link(model["title"], route)
        lines.append("## " + title)
        sources = [chapter(ch) for ch in item["book"]]
        if item.get("guide"):
            sources.append(link(*evidence["healthGuides"][item["guide"]]))
        if model["refs"].get("slide"):
            sources.append(
                link("Tiêu bản", "https://histologyguide.com" + model["refs"]["slide"])
            )
        lines.append(join(sources))
        lines.append(
            "\n".join(
                "- "
                + link(evidence["reviews"][pmid][0], "../bai-bao/atlas.md#pmid-" + pmid)
                for pmid in item["reviews"]
            )
        )
        for pmid in item["reviews"]:
            used[pmid].append(title)
    lines.extend(
        [
            "## Nguồn riêng của từng cấu trúc",
            "\n".join(
                f"- {name} — {link(*entry)}"
                for name, entry in load("atlas/layer-references").items()
            ),
        ]
    )
    lines.append("## Bài quan sát")
    for i, course in enumerate(lessons["courses"]):
        lines.append("### " + course["title"])
        rows = []
        for j, step in enumerate(course["steps"]):
            name = link(step["heading"], SITE + f"atlas.html?part={i}&view={j}")
            rows.append(f"- {name} — " + join(chapter(k) for k in step["sources"]))
        lines.append("\n".join(rows))
    lines.extend(
        [
            "## Dược liệu",
            join(
                link(x["name"], "https://www.nccih.nih.gov/health/" + x["slug"])
                for x in load("herbs/profiles")["herbs"]
            ),
        ]
    )
    return lines, used


def catalogue(records, files, locations):
    links = [
        "# Thư viện bài báo BioRoots",
        link("Tìm kiếm theo chủ đề và đọc toàn văn trên BioRoots", SITE + "#tin/thu-vien"),
        f"**{len(records)} công trình khoa học** · **{len(files)} bản XML tại chỗ** · [Về thư mục tài liệu](../README.md)",
        """| Chuyên mục | Tìm gì ở đây |
| --- | --- |
| [Atlas 3D](atlas.md) | Tóm tắt tiếng Việt và mô hình sử dụng từng nghiên cứu |
| [Bách khoa](bach-khoa.md) | Nguồn khoa học theo bài đọc, cấu trúc mô và hiệu ứng lá sen |
| [Bản tin](ban-tin.md) | Tin từ báo Sức khỏe và Đời sống, nghiên cứu về tim mạch, đái tháo đường, hô hấp và giấc ngủ |
| [Dẫn nguồn theo từng mục](../nguon/bach-khoa.md) | Bài đọc, giáo trình, cơ quan y tế và nguồn tại Việt Nam |
| [Nguồn theo mô hình](../nguon/atlas.md) | Chương sách, tiêu bản mô học và các bài quan sát |""",
        "## Nhập tài liệu vào Zotero",
        "Mở [bioroots.ris](bioroots.ris), chọn **Download raw file** trên GitHub rồi chọn **File → Import** trong Zotero. Tệp chứa thông tin thư mục của các công trình khoa học. Tin báo chí được liệt kê riêng trong [bản tin](ban-tin.md).",
        f"Đã đối chiếu {len(records) - 1} hồ sơ có PMID với [Europe PMC](https://europepmc.org/) và [bài về lá sen năm 1997](https://api.crossref.org/works/{LOTUS}) với Crossref. Có {sum('DO' in r for r in records.values())} hồ sơ có DOI và {sum('L2' in r for r in records.values())} hồ sơ có địa chỉ PubMed Central. Các liên kết ngoài có thể yêu cầu quyền truy cập.",
        "## Đọc bài và tải dữ liệu",
        "Chọn tên tiếng Việt để mở mục trích dẫn. Cột **Đọc** dẫn tới bài trên PubMed Central. Cột **Tải** dẫn tới bản XML gốc do Europe PMC cung cấp. Tệp XML lưu văn bản và cấu trúc bài theo chuẩn JATS, hình và phụ lục có thể được dẫn chiếu riêng.",
        "Bản XML trong kho giữ nguyên ghi công và giấy phép của tác giả. Khi sử dụng lại, hãy kiểm tra mục `permissions` trong từng tệp và điều kiện riêng của hình, bảng, tài liệu bổ sung. Những bài có giấy phép chỉ ghi CC BY được giữ nguyên cách ghi đó. Giấy phép mã nguồn BioRoots không thay thế giấy phép của bài báo.",
        "Các tóm tắt là phần biên soạn của BioRoots. Đối chiếu mã bài báo là bước kiểm tra thư mục. Nội dung y sinh còn cần chuyên gia thẩm định độc lập.",
        "## Toàn văn CC BY trong kho",
    ]
    table = ["| Công trình | Năm | Đọc | Tải |", "| --- | --- | --- | --- |"]
    for key in sorted(files, key=lambda k: records[k]["PY"], reverse=True):
        name, path = locations[key]
        title = link(name.replace("|", "–"), f"{path}#pmid-{key}")
        full = link("PMC", records[key]["L2"])
        table.append(f"| {title} | {records[key]['PY']} | {full} | {files[key]} |")
    links.append("\n".join(table))
    return links


def build():
    records = ris_records()
    files = full_text(records)
    reading, papers, used = encyclopedia()
    sources, models = atlas()
    atlas_refs = load("atlas/sources")["reviews"]
    atlas_notes = load("atlas-summaries")
    news = load("bulletin")
    summaries = load("bulletin-summaries")
    research = load("research")
    require(set(research["papers"]) == set(records), "Research catalogue differs from RIS")
    locations = {}
    sections = {}

    def card(path, key, name, context, note=None):
        lines = sections[path]
        info = records[key]
        require(key not in locations, "Duplicate paper: " + key)
        locations[key] = (name, path)
        heading = "PMID " + key if key.isdigit() else "Hiệu ứng lá sen"
        authors = info["AU"]
        author = authors[0] + (" và cộng sự" if len(authors) > 1 else "")
        description = f"{author} · {info['JO']} · {info['PY']}"
        slug = key if key.isdigit() else "sen-1997"
        links = [link("Mở trên BioRoots", SITE + "#tin/thu-vien/" + slug)]
        if key.isdigit():
            links.append(link("PubMed", info["UR"]))
        if info.get("DO"):
            links.append(link("DOI " + info["DO"], "https://doi.org/" + info["DO"]))
        if info.get("L2"):
            links.append(link("Đọc trên PMC", info["L2"]))
        if key in files:
            links.append(files[key])
        notice = research["corrections"].get(key)
        if notice:
            require(re.fullmatch(r"PMC[0-9]+", notice), notice)
            links.append(link("Đính chính của tạp chí", f"https://pmc.ncbi.nlm.nih.gov/articles/{notice}/"))
        lines.extend(
            ["### " + heading, "**" + name + "**", html.escape(info["TI"]), description]
        )
        note = note or research["papers"][key][2]
        if key in research["scopeOnly"]:
            note = "*Giới thiệu theo thông tin thư mục.* " + note
        lines.append(note)
        if context:
            lines.append(join(context))
        lines.append(join(links))

    def section(path, name):
        sections[path] = [
            "# " + name,
            "[Danh mục bài báo](README.md) · [Tài liệu BioRoots](../README.md)",
        ]

        return path

    reviews = section("atlas.md", "Nghiên cứu dùng trong Atlas 3D")
    articles = section("bach-khoa.md", "Bài báo theo chủ đề bách khoa")
    bulletin = section("ban-tin.md", "Bản tin y tế và nghiên cứu")
    for pmid, item in sorted(
        atlas_refs.items(), key=lambda pair: pair[1][4], reverse=True
    ):
        require(records[pmid]["DO"].lower() == item[5].lower(), pmid)
        require(records[pmid]["PY"] == str(item[4]) and models[pmid], pmid)
        card(reviews, pmid, item[0], models[pmid], atlas_notes[pmid])

    lotus = link("Bài đọc về lá sen", SITE + "#sen")
    used["21977427"].append(lotus)
    for key, title in papers.items():
        card(articles, key, title, used[key] or ["Nguồn đọc thêm trong danh mục."])
    sections[articles].append("## Tài liệu về bề mặt lá sen và cấu trúc mô")
    card(articles, LOTUS, "Bề mặt tự làm sạch của lá sen", [lotus])
    by_pmc = {
        item["L2"].strip("/").split("/")[-1]: k
        for k, item in records.items()
        if "L2" in item
    }
    for name, (text, url) in load("atlas/layer-references").items():
        match = re.search(r"/articles/(PMC\d+)/", url)
        if match:
            card(articles, by_pmc[match[1]], name, [link(text, url)])

    sections[bulletin].append("## Việt Nam · Báo Sức khỏe và Đời sống")
    for item in news["news"]:
        label, note = summaries[item["url"]]
        sections[bulletin].extend(
            [
                "### " + label,
                note,
                item["date"] + " · " + link(item["title"], item["url"]),
            ]
        )
    for i, group in enumerate(news["groups"]):
        sections[bulletin].append("## " + group["label"])
        for item in group["papers"]:
            pmid = item["pmid"]
            name, note = summaries[pmid]
            card(
                bulletin,
                pmid,
                name,
                [link("Bản tin " + group["label"], SITE + "#tin/" + str(i + 1))],
                note,
            )

    seen = locations.keys()
    require(
        seen == records.keys(),
        "Unreferenced RIS entries: " + str(records.keys() - seen),
    )
    print(
        f"{len(seen)} publications, {len(files)} JATS files, {len(news['news'])} news articles"
    )
    return {
        "bai-bao/README.md": catalogue(records, files, locations),
        "nguon/bach-khoa.md": reading,
        "nguon/atlas.md": sources,
        **{"bai-bao/" + name: text for name, text in sections.items()},
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--check", action="store_true", help="Report stale catalogues without writing"
    )
    args = parser.parse_args()
    for name, blocks in build().items():
        output = BASE / name
        text = "\n\n".join(blocks) + "\n"
        if args.check:
            require(output.read_text(encoding="utf-8") == text, f"Out of date: {name}")
        else:
            output.parent.mkdir(parents=True, exist_ok=True)
            output.write_text(text, encoding="utf-8")


if __name__ == "__main__":
    main()
