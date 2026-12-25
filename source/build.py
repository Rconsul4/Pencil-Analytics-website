"""Writes the website's pages from source/ into the root folder.

    python3 source/build.py                    the pages, as they are served
    python3 source/build.py --preview FILE     the whole site as one file, to look at before it goes live

Edit a page in source/pages/, the frame round every page in source/layout.html, the look in
assets/site.css and the movement in assets/site.js. Then run this. Python 3 only, nothing to install.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "source"
# file, name in the menu
PAGES = [
    ("index", "Overview"),
    ("what-we-do", "What we do"),
    ("hexagon", "Hexagon System"),
    ("fmcg-retail", "FMCG & retail"),
    ("insurance", "Insurance"),
    ("energy", "Oil & gas"),
    ("about", "Who we are"),
    ("reach", "Reach out"),
]
# addresses of the site before this one: they lead to the new page
MOVED = {
    "Home.dc.html": "index",
    "FMCG-Retail.dc.html": "fmcg-retail",
    "Insurance-Support.dc.html": "insurance",
    "Reach-Out.dc.html": "reach",
}


def read(name):
    """A page's title and description (its first two lines) and its body."""
    title, description, body = (SRC / "pages" / f"{name}.html").read_text("utf8").split("\n", 2)
    return title.strip(), description.strip(), body


def links(current, href):
    return "".join(
        f'<a href="{href(n)}"{" aria-current=page" if n == current else ""}>{label.replace("&", "&amp;")}</a>'
        for n, label in PAGES
    )


def fill(**parts):
    page = (SRC / "layout.html").read_text("utf8")
    for key, value in parts.items():
        page = page.replace("{{" + key + "}}", value)
    return page


def site():
    href = lambda n: f"{n}.html"
    for name, _ in PAGES:
        title, description, body = read(name)
        (ROOT / f"{name}.html").write_text(
            fill(title=title, description=description, canonical="" if name == "index" else f"{name}.html",
                 menu=links(name, href), links=links(None, href), body=f"<main>\n{body}</main>"),
            "utf8",
        )
    for old, new in MOVED.items():
        (ROOT / old).write_text(
            f'<!DOCTYPE html>\n<meta charset="utf-8">\n<title>Pencil Analytics</title>\n'
            f'<link rel="canonical" href="https://pencilanalytics.org/{new}.html">\n'
            f'<meta http-equiv="refresh" content="0; url={new}.html">\n<a href="{new}.html">This page has moved</a>\n',
            "utf8",
        )


def preview(target):
    href = lambda n: f"#{n}"
    body = "".join(
        f'<main data-page="{n}"{"" if n == "index" else " hidden"}>{read(n)[2]}</main>' for n, _ in PAGES
    )
    body = re.sub(r'href="([a-z-]+)\.html"', r'href="#\1"', body)
    page = fill(title="New Pencil Analytics website", description=read("index")[1], canonical="",
                menu=links("index", href), links=links(None, href), body=body)
    page = page.replace('<link rel="stylesheet" href="assets/site.css">', "<style>" + (ROOT / "assets/site.css").read_text("utf8") + "</style>")
    page = page.replace('<script src="assets/site.js"></script>', "<script>" + (ROOT / "assets/site.js").read_text("utf8") + "</script>")
    page = re.sub(r'<link rel="(icon|canonical)"[^>]*>\n?', "", page)
    page = page.replace("</title>", '</title>\n<meta name="claude:search" content="A draft of the new Pencil Analytics website, all pages in one file: overview with a clickable honeycomb of departments, services, the Hexagon System with panels to drag, industries, who we are and contact. Navy, red and amber.">', 1)
    Path(target).write_text(page, "utf8")


if __name__ == "__main__":
    if sys.argv[1:2] == ["--preview"]:
        preview(sys.argv[2])
    else:
        site()
