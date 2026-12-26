"""Writes the website into the root folder.

    python3 source/build.py                    index.html, and the old addresses that lead to it
    python3 source/build.py --preview FILE     the home page as one file, to look at before it goes live
    python3 source/build.py --preview FILE cell   the page of the cell as one file

The words are in source/index.html and, for the page of the cell, in source/hexagon-cell.html (its parts only:
the frame around them is the one of index.html), the look in assets/site.css, the scroll in assets/site.js and the
hollow objects made of dots in assets/dots.js. Python 3 only, nothing to install.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGE = (ROOT / "source/index.html").read_text("utf8")
# addresses of the site before this one: they lead to the part of the page that replaced them
MOVED = {
    "Home.dc.html": "",
    "FMCG-Retail.dc.html": "#industries",
    "Insurance-Support.dc.html": "#industries",
    "Reach-Out.dc.html": "#contact",
    "fmcg-retail.html": "#industries",
    "insurance.html": "#industries",
    "reach.html": "#contact",
}


CELL_NAME = "Hexagon as a living cell"
CELL_ABOUT = "The Hexagon System shown as a living cell: the membrane is access, the nucleus holds your rules, the mitochondria turn data into figures, and the Golgi reviews what leaves."


def cell_page():
    """The page of the cell: the frame of the home page around its own parts."""
    parts = (ROOT / "source/hexagon-cell.html").read_text("utf8")
    head, rest = PAGE.split('<div class="steps">\n')
    page = head + '<div class="steps">\n' + parts + rest[rest.index('</div>\n<div class="way">'):]
    page = page.replace('<main id="story">', '<main id="story" data-fine="1.4">')
    page = re.sub(r"<title>.*?</title>", f"<title>{CELL_NAME} | Pencil Analytics</title>", page)
    page = re.sub(r'(<meta (?:name="description"|property="og:description") content=")[^"]*', lambda m: m[1] + CELL_ABOUT, page)
    page = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m[1] + CELL_NAME, page)
    page = page.replace('href="https://pencilanalytics.org/"', 'href="https://pencilanalytics.org/hexagon-cell.html"')
    head, rest = page.split('<main id="story"')  # the menu leads back to the website; the parts of this page keep their own addresses
    page = re.sub(r'<a href="(#\w+)">', r'<a href="index.html\1">', head).replace('<a href="hexagon-cell.html">', '<a href="#nucleus" aria-current="page">') + '<main id="story"' + rest
    return page.replace('<script src="assets/site.js">', '<script src="assets/cell.js"></script>\n<script src="assets/site.js">')


def site():
    (ROOT / "hexagon-cell.html").write_text(cell_page(), "utf8")
    (ROOT / "index.html").write_text(PAGE, "utf8")
    for old, part in MOVED.items():
        (ROOT / old).write_text(
            f'<!DOCTYPE html>\n<meta charset="utf-8">\n<title>Pencil Analytics</title>\n'
            f'<link rel="canonical" href="https://pencilanalytics.org/">\n'
            f'<meta http-equiv="refresh" content="0; url=index.html{part}">\n<a href="index.html{part}">This page has moved</a>\n',
            "utf8",
        )


def preview(target, cell=False):
    text = lambda name: (ROOT / "assets" / name).read_text("utf8")
    page = (cell_page() if cell else PAGE).replace('<link rel="stylesheet" href="assets/site.css">', f"<style>{text('site.css')}</style>")
    for name in ("dots.js", "cell.js", "site.js"):
        page = page.replace(f'<script src="assets/{name}"></script>', f"<script>{text(name)}</script>")
    page = re.sub(r'<link rel="(icon|canonical)"[^>]*>\n?', "", page)
    if cell:  # one file has no neighbours: its links lead to the live site
        page = page.replace('href="index.html', 'href="https://pencilanalytics.org/')
    else:
        page = page.replace('href="hexagon-cell.html"', 'href="https://pencilanalytics.org/hexagon-cell.html"')
        page = re.sub(r"<title>.*?</title>", '<title>New Pencil Analytics website</title>\n<meta name="claude:search" content="A draft of the new Pencil Analytics website: one continuous scroll where dots build hollow objects for portfolio management, price and brand positioning, pricing tools and engines, dashboards, simulation, forecasts, the Hexagon System, industries and contact.">', page, count=1)
    Path(target).write_text(page, "utf8")


if __name__ == "__main__":
    if sys.argv[1:2] == ["--preview"]:
        preview(sys.argv[2], sys.argv[3:] == ["cell"])
    else:
        site()
