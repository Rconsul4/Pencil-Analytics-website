"""Writes the website into the root folder.

    python3 source/build.py                    index.html, and the old addresses that lead to it
    python3 source/build.py --preview FILE     the whole site as one file, to look at before it goes live

The words are in source/index.html, the look in assets/site.css, the scroll in assets/site.js and the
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


def site():
    (ROOT / "index.html").write_text(PAGE, "utf8")
    for old, part in MOVED.items():
        (ROOT / old).write_text(
            f'<!DOCTYPE html>\n<meta charset="utf-8">\n<title>Pencil Analytics</title>\n'
            f'<link rel="canonical" href="https://pencilanalytics.org/">\n'
            f'<meta http-equiv="refresh" content="0; url=index.html{part}">\n<a href="index.html{part}">This page has moved</a>\n',
            "utf8",
        )


def preview(target):
    text = lambda name: (ROOT / "assets" / name).read_text("utf8")
    page = PAGE.replace('<link rel="stylesheet" href="assets/site.css">', f"<style>{text('site.css')}</style>")
    for name in ("dots.js", "site.js"):
        page = page.replace(f'<script src="assets/{name}"></script>', f"<script>{text(name)}</script>")
    page = re.sub(r'<link rel="(icon|canonical)"[^>]*>\n?', "", page)
    page = re.sub(r"<title>.*?</title>", '<title>New Pencil Analytics website</title>\n<meta name="claude:search" content="A draft of the new Pencil Analytics website: one continuous scroll where dots build hollow objects for portfolio management, price and brand positioning, pricing tools and engines, dashboards, simulation, forecasts, the Hexagon System, industries and contact.">', page, count=1)
    Path(target).write_text(page, "utf8")


if __name__ == "__main__":
    if sys.argv[1:2] == ["--preview"]:
        preview(sys.argv[2])
    else:
        site()
