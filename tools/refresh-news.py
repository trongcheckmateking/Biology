import gzip
import html
import json
import re
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen

topics = {
    "Tim mạch": "heart health",
    "Đái tháo đường": "diabetes prevention",
    "Hô hấp": "lung health",
    "Giấc ngủ": "sleep quality",
}


def read(url):
    with urlopen(
        Request(url, headers={"User-Agent": "BioRoots public bibliography/1.0"}),
        timeout=24,
    ) as r:
        data = r.read(2_000_000)
        return gzip.decompress(data) if data[:2] == b"\x1f\x8b" else data


def clean(text):
    return " ".join(re.sub("<[^>]+>", "", html.unescape(text)).split())


def get_news():
    news = []
    for row in ET.fromstring(read("https://suckhoedoisong.vn/y-te.rss")).findall(
        ".//item"
    ):
        link = row.findtext("link", "")
        if (
            urlsplit(link).scheme != "https"
            or urlsplit(link).netloc != "suckhoedoisong.vn"
        ):
            continue
        news.append(
            {
                "title": clean(row.findtext("title", "")),
                "url": link,
                "date": parsedate_to_datetime(row.findtext("pubDate"))
                .date()
                .isoformat(),
            }
        )
        if len(news) == 8:
            break
    return news


def papers(pair):
    label, words = pair
    query = f'SRC:MED AND TITLE:"{words}" AND PUB_TYPE:"Review" AND HAS_ABSTRACT:Y AND NOT PUB_TYPE:"Retracted Publication" sort_date:y'
    data = json.loads(
        read(
            "https://www.ebi.ac.uk/europepmc/webservices/rest/search?"
            + urlencode({"query": query, "format": "json", "pageSize": 7})
        )
    )
    result = []
    for row in data["resultList"]["result"]:
        title = clean(row["title"])
        if (
            not row.get("journalTitle")
            or not row.get("firstPublicationDate")
            or not row["id"].isdigit()
            or re.search(
                r"\b(calves|calf|mice|rats|porcine|chickens|canine|bovine|swine|veterinary|cattle)\b",
                title,
                re.IGNORECASE,
            )
            or row["firstPublicationDate"] > date.today().isoformat()
        ):
            continue
        result.append(
            {
                "title": title,
                "date": row["firstPublicationDate"],
                "journal": clean(row["journalTitle"]),
                "pmid": row["id"],
            }
        )
        if len(result) == 4:
            break
    return {"label": label, "term": words, "papers": result}


if __name__ == "__main__":
    with ThreadPoolExecutor(3) as ex:
        result = {"news": get_news(), "groups": list(ex.map(papers, topics.items()))}
    assert len(result["news"]) >= 4 and all(
        len(g["papers"]) >= 2 for g in result["groups"]
    )
    notes=json.loads(Path("content/bulletin-summaries.json").read_text())
    items=result["news"]+[p for g in result["groups"] for p in g["papers"]]
    if any((r.get("url") or r.get("pmid")) not in notes for r in items):
        Path("bulletin-candidates.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
        raise SystemExit("Review bulletin-candidates.json and add summaries by URL or PMID before publishing.")
    Path("content/bulletin.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n"
    )
    print(
        "Updated",
        len(result["news"]),
        "news and",
        sum(len(g["papers"]) for g in result["groups"]),
        "paper links",
    )
